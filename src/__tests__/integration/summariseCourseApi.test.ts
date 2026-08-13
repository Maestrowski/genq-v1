import { describe, it, expect, vi } from "vitest";
import { NextRequest } from "next/server";
import { FakeListChatModel } from "@langchain/core/utils/testing";
// Mock Supabase Server Client
vi.mock("@/src/lib/supabase/server", () => ({
    createServerClient: () => ({
        from: (table: string) => {
            if (table === "course_files") {
                return {
                    select: () => ({
                        eq: async () => ({
                            data: [{ name: "course.txt", file_path: "course.txt" }],
                            error: null,
                        }),
                    }),
                };
            }
            if (table === "courses") {
                return {
                    update: () => ({
                        eq: async () => ({ error: null }),
                    }),
                };
            }
            return {};
        },
        storage: {
            from: () => ({
                download: async () => ({
                    data: { text: async () => "Computer Science covers Data Structures, Algorithms, and Operating Systems." },
                    error: null,
                }),
            }),
        },
    }),
}));
// Mock Gemini AI Model using LangChain's FakeListChatModel
vi.mock("@/src/lib/ai/gemini", () => ({
    geminiModel: new FakeListChatModel({
        responses: [
            JSON.stringify({
                summary: "This course covers foundational Computer Science topics.",
                taxonomy: [
                    { topic: "Core CS", subtopics: ["Data Structures", "Algorithms"] },
                ],
            }),
        ],
    }),
}));
import { POST } from "@/src/app/api/ai/summarise-course/route";
describe("POST /api/ai/summarise-course Integration", () => {
    it("should return 400 Bad Request if courseId is missing", async () => {
        const req = new NextRequest("http://localhost/api/ai/summarise-course", {
            method: "POST",
            body: JSON.stringify({}),
        });
        const res = await POST(req);
        expect(res.status).toBe(400);
    });
    it("should return AI summary and taxonomy topics for valid courseId", async () => {
        const req = new NextRequest("http://localhost/api/ai/summarise-course", {
            method: "POST",
            body: JSON.stringify({ courseId: "c-100" }),
        });
        const res = await POST(req);
        expect(res.status).toBe(200);
        const data = await res.json();
        expect(data.summary).toContain("Computer Science");
        expect(data.taxonomy).toHaveLength(1);
    });
});