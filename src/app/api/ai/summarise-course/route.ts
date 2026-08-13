import { NextRequest, NextResponse } from "next/server";
import { geminiModel } from "@/src/lib/ai/gemini";
import { extractTextFromCourseFiles } from "@/src/lib/ai/textExtractor";
import { createServerClient } from "@/src/lib/supabase/server";
import { PromptTemplate } from "@langchain/core/prompts";

const supabase = createServerClient();

export async function POST(req: NextRequest) {
    try {
        const { courseId } = await req.json();
        if (!courseId) {
            return NextResponse.json({ error: "courseId is required" }, { status: 400 });
        }
        //Fetch file list from Supabase
        const { data: fileRecords, error: fileError } = await supabase
            .from("course_files")
            .select("name, file_path")
            .eq("course_id", courseId);
        if (fileError || !fileRecords || fileRecords.length === 0) {
            return NextResponse.json({
                status: "success",
                summary: "No files uploaded for this course yet. Add files in the sidebar to generate an AI summary",
                taxonomy: [],
            });
        }
        //Extract raw text content from uploaded files
        const fullCourseText = await extractTextFromCourseFiles(fileRecords);
        if (!fullCourseText.trim()) {
            return NextResponse.json({
                error: "Could not extract text content from course files"
            }, {
                status: 400
            });
        }
        //Call AI model to produce summary and get a subtopic list JSON
        const prompt = PromptTemplate.fromTemplate(
            `You are an expert AI professor analysing course material.
            Using ONLY the course text provided below, generate:
            1. A clear and concise 1-paragraph course summary.
            2. A high-level subtopic taxonomy consisting of 1-3 main topic per file and 2-5 subtopics per main topic.
            GROUP RELATED CONCEPTS TOGETHER (for example, combine pros/cons or details into single subtopics). Do NOT create micro-subtopics
            
            COURSE TEXT:
            {courseText}
            
            Return ONLY in valid JSON with this exact schema (just pure raw JSON):
            {{
                "summary": "Paragraph 1... \\n\nParagraph 2...",
                "taxonomy": [
                    {{
                        "topic": "Main Topic Title",
                        "subtopics": ["Subtopic 1", "Subtopic 2", "Subtopic 3"]
                    }}
                ]
            }}`
        );
        const chain = prompt.pipe(geminiModel);
        const aiResponse = await chain.invoke({ courseText: fullCourseText.slice(0, 50000) });
        let parsedResult;
        try {
            const cleanedText = (aiResponse.content as string).replace(/```json/g, "").replace(/```/g, "").trim();
            parsedResult = JSON.parse(cleanedText);
        } catch (e) {
            console.error("JSON parse error:", e);
            parsedResult = {
                summary: aiResponse.content,
                taxonomy: [],
            };
        }
        //Save Summary and subtopics to Supabase
        await supabase
            .from("courses")
            .update({
                summary: parsedResult.summary,
                taxonomy: parsedResult.taxonomy,
            })
            .eq("id", courseId);
        return NextResponse.json({
            status: "success",
            summary: parsedResult.summary,
            taxonomy: parsedResult.taxonomy,
        });
    } catch (error: any) {
        console.error("Course Summarisation Error:", error);
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}