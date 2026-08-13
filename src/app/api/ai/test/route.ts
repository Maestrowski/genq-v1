import { NextResponse } from "next/server";
import { geminiModel } from "@/src/lib/ai/gemini";
import { PromptTemplate } from "@langchain/core/prompts";

export async function GET() {
    try {
        const prompt = PromptTemplate.fromTemplate(
            "Respond in 5 short sentences: Why is {topic} beneficial for studying?"
        );
        const chain = prompt.pipe(geminiModel);
        const response = await chain.invoke({ topic: "active recall testing" });

        return NextResponse.json({
            status: "success",
            message: "LangChain + Gemini is configured",
            aiResponse: response.content,
        });
    } catch (error: any) {
        console.error("Gemini API Test Error: ", error);
        return NextResponse.json({
            status: "error",
            message: "Failed to connect to Gemini API.",
            error: error.message,
        },
            { status: 500 });
    }
}