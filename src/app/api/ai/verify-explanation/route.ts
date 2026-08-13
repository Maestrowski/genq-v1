import { NextRequest, NextResponse } from "next/server";
import { geminiModel } from "@/src/lib/ai/gemini";
import { extractTextFromCourseFiles } from "@/src/lib/ai/textExtractor";
import { createServerClient } from "@/src/lib/supabase/server";
import { PromptTemplate } from "@langchain/core/prompts";
const supabase = createServerClient();
export async function POST(req: NextRequest) {
    try {
        const { courseId, testId, questionId, questionType, questionText, correctAnswer, explanation, rating } = await req.json();
        if (!courseId || !questionText || !explanation || !rating) {
            return NextResponse.json(
                { error: "courseId, questionText, explanation, and rating are required" },
                { status: 400 }
            );
        }
        //Fetch course files
        const { data: fileRecords, error: fileError } = await supabase
            .from("course_files")
            .select("name, file_path")
            .eq("course_id", courseId);
        if (fileError || !fileRecords || fileRecords.length === 0) {
            return NextResponse.json(
                { error: "No course files found for verification" },
                { status: 404 }
            );
        }
        //Extract uploaded course text
        const courseText = await extractTextFromCourseFiles(fileRecords);
        if (!courseText.trim()) {
            return NextResponse.json(
                { error: "Could not extract text from course files" },
                { status: 400 }
            );
        }

        const prompt = PromptTemplate.fromTemplate(`
You are an expert academic auditor verifying an AI-generated quiz explanation against original course notes.
Source Course Notes:
---
{courseText}
---
Question: "{questionText}"
Correct Answer: "{correctAnswer}"
Current AI Explanation: "{explanation}"
User Feedback: {rating}
Task:
1. Search the source course notes for the specific text chunk relevant to this question.
2. Verify whether the Current AI Explanation is 100% accurate according to the source course notes.
3. Extract exact quotes from the source course notes that validate or correct the explanation.
4. Provide a final verdict if the feedback is correct or not
Return ONLY a JSON object (no markdown, no code fences):
{{
  "isAccurate": boolean,
  "verificationNote": "Detailed audit explanation of why the source notes confirm or dispute the explanation.",
  "sourceCitation": "Exact quote from the uploaded source text chunk.",
  "feedbackVerdict": "A concise single sentence stating clearly if the user's feedback is correct or incorrect.",
  "userDeservesCredit": boolean,
  "regradeReason": "User correctly identified that..."
}}`);

        const chain = prompt.pipe(geminiModel);
        const aiResponse = await chain.invoke({
            courseText: courseText.slice(0, 40000),
            questionText,
            correctAnswer: Array.isArray(correctAnswer) ? correctAnswer.join(", ") : String(correctAnswer || ""),
            explanation,
            rating,
        });
        // 1. Check if this question was ALREADY regraded in a previous feedback
        const { data: existingFeedback } = await supabase
            .from("explanation_feedback")
            .select("verification_result")
            .eq("course_id", courseId)
            .eq("question_id", questionId);
        const alreadyRegraded = existingFeedback?.some(
            (f) => f.verification_result?.userDeservesCredit === true
        ) || false;
        // 2. Parse the JSON response
        let verificationResult;
        try {
            const cleanedText = (aiResponse.content as string)
                .replace(/```json/g, "")
                .replace(/```/g, "")
                .trim();
            verificationResult = JSON.parse(cleanedText);
        } catch (parseErr) {
            console.error("Verification JSON parse error:", parseErr, aiResponse.content);
            return NextResponse.json(
                { error: "Failed to parse verification response" },
                { status: 500 }
            );
        }
        // 3. Log feedback to database
        const { data: { user } } = await supabase.auth.getUser();
        await supabase.from("explanation_feedback").insert({
            user_id: user?.id || null,
            question_id: questionId || null,
            course_id: courseId,
            rating,
            verification_result: verificationResult,
        });
        // 4. Perform Auto-Regrade ONLY IF not already regraded
        let scoreAdjusted = false;
        let pointsAwarded = 0;
        if (verificationResult.userDeservesCredit && testId && !alreadyRegraded) {
            const QUESTION_POINTS: Record<string, number> = {
                ranking: 10,
                multiple: 8,
                blank: 6,
                single: 4,
                true_false: 2,
            };
            pointsAwarded = QUESTION_POINTS[questionType] || 4;
            const { data: latestResult } = await supabase
                .from("user_quiz_results")
                .select("id, score, total_questions")
                .eq("quiz_id", testId)
                .order("created_at", { ascending: false })
                .limit(1)
                .maybeSingle();
            if (latestResult) {
                const newScore = Math.min(
                    latestResult.total_questions,
                    (latestResult.score || 0) + pointsAwarded
                );
                const newProficiency = latestResult.total_questions > 0
                    ? Math.round((newScore / latestResult.total_questions) * 100)
                    : 100;
                const { error: updateErr } = await supabase
                    .from("user_quiz_results")
                    .update({
                        score: newScore,
                        proficiency_score: newProficiency,
                    })
                    .eq("id", latestResult.id);
                if (!updateErr) {
                    scoreAdjusted = true;
                }
            }
        } else if (alreadyRegraded) {
            verificationResult.regradeReason = "This question has already been audited and regraded. Points can only be credited once.";
        }
        return NextResponse.json({
            status: "success",
            verification: verificationResult,
            scoreAdjusted,
            pointsAwarded,
            alreadyRegraded,
        });
    } catch (error: any) {
        console.error("Verification Error:", error);
        return NextResponse.json(
            { error: error.message },
            { status: 500 }
        );
    }
}