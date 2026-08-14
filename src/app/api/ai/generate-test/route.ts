import { NextRequest, NextResponse } from "next/server";
import { geminiModel } from "@/src/lib/ai/gemini";
import { extractTextFromCourseFiles } from "@/src/lib/ai/textExtractor";
import { createServerClient } from "@/src/lib/supabase/server";
import { PromptTemplate } from "@langchain/core/prompts";

const supabase = createServerClient();

export async function POST(req: NextRequest) {
    try {
        const { courseId, testId, settings } = await req.json();

        if (!courseId || !testId) {
            return NextResponse.json({ error: "courseID and testId are required" }, { status: 400 });
        }

        //Fetch file list for this course
        const { data: fileRecords, error: fileError } = await supabase
            .from("course_files")
            .select("name, file_path")
            .eq("course_id", courseId);

        if (fileError || !fileRecords || fileRecords.length === 0) {
            return NextResponse.json({ error: "No course files found to generate questions" }, {
                status: 404
            });
        }
        const fullCourseText = await extractTextFromCourseFiles(fileRecords);
        if (!fullCourseText.trim()) {
            return NextResponse.json({ error: "No course files found to generate questions" }, {
                status: 400
            });
        }
        const numQuestions = settings?.numberOfQuestions || 10;
        const requestedFormats = settings?.formats || ["Single choice"];

        const formatTypesMap: Record<string, string> = {
            "Single choice": "single",
            "Multiple choice": "multiple",
            "Fill in the blank": "blank",
            "Fill in the blanks": "blank",
            "Ranking": "ranking",
            "True / False": "true_false",
            "True/False": "true_false",
        };

        const allowedTypes = requestedFormats.map((f: string) => formatTypesMap[f] || "single");

        const prompt = PromptTemplate.fromTemplate(`
            You are an expert academic examiner.
            Generate exactly {numQuestions} high-quality test questions based ONLY on the course text provided below.
            
            ALLOWED QUESTION TYPES: {allowedTypes}
            
            COURSE TEXT:
            {courseText}
            
            STRICT REQUIREMENTS:
            - Use ONLY facts explicitly stated in the course text. Do NOT use outside knowledge beyond the course text.
            - For "single" type: choices should have 4 options, correctAnswer is 1 matching string.
            - For "single" type: choices should have 4 options. Ensure the position of the correct answer is uniformly randomised across A,B,C and D.
            - For "true_false" type: choices should be ["True", "False"], correctAnswer is "True" or "False".
            - For "blank" type: questionText contains "___", choices is null, correctAnswer is the word/phrase.
            - For "multiple" type: choices has 4 options, correctAnswer is array of correct option strings.
            - For "ranking" type: choices is null, rankingItems is array of 4 items in CORRECT sequential order.
            - Include a concise "explanation" for every question citing the course text.
            
            Return ONLY valid JSON matching this exact schema (no markdown, just raw JSON array):
            [
                {{
                    "type": "single",
                    "questionText": "What is...?",
                    "choices": ["Option A", "Option B", "Option C", "Option D"],
                    "correctAnswer": "Option A",
                    "rankingItems": null,
                    "subtopic": "Light-dependent reactions",
                    "explanation": "According to the notes..."
                }}
            ]`
        );
        const chain = prompt.pipe(geminiModel);
        const aiResponse = await chain.invoke({
            numQuestions,
            allowedTypes: allowedTypes.join(","),
            courseText: fullCourseText.slice(0, 40000),
        });

        let generatedQuestions: any[] = [];
        try {
            const cleanedText = (aiResponse.content as string)
                .replace(/```json/g, "")
                .replace(/```/g, "")
                .trim();
            generatedQuestions = JSON.parse(cleanedText);
        } catch (parseErr) {
            console.error("JSON parse error:", parseErr, aiResponse.content);
            return NextResponse.json({ error: "Failed to parse AI question output" },
                { status: 500 }
            );
        }
        const rowsToInsert = generatedQuestions.map((q) => {
            let processedChoices = q.choices;
            if (Array.isArray(processedChoices) && (q.type === "single" || q.type === "multiple")) {
                processedChoices = [...processedChoices].sort(() => Math.random() - 0.5);
            }
            return {
                quiz_id: testId,
                type: q.type || "single",
                question_text: q.questionText,
                choices: processedChoices || null,
                correct_answer: typeof q.correctAnswer === "object" ? JSON.stringify(q.correctAnswer) : String(q.correctAnswer),
                ranking_items: q.rankingItems || null,
                explanation: q.explanation || "Based on uploaded course material.",
            };
        });
        const { error: insertError } = await supabase
            .from("questions")
            .insert(rowsToInsert);
        if (insertError) {
            console.error("Error inserting generated questions:", insertError);
            return NextResponse.json({ error: insertError.message }, {
                status: 500
            });
        }
        return NextResponse.json({
            status: "success",
            count: rowsToInsert.length,
        });
    } catch (error: any) {
        console.error("Quiz Generation Error:", error);
        return NextResponse.json({ error: error.message },
            { status: 500 }
        );
    }
}