import { describe, it, expect, vi } from "vitest";
import { NextRequest } from "next/server";
import { FakeListChatModel } from "@langchain/core/utils/testing";

vi.mock("@/src/lib/supabase/server", () => ({
    createServerClient: () => ({
        from: (table: string) => {
            if (table === "courses") {
                return {
                    select: () => ({
                        eq: () => ({
                            single: async () => ({
                                data: { taxonomy: [{ topic: "Biology", subtopics: ["Photosynthesis"] }] },
                                error: null,
                            }),
                        }),
                    }),
                };
            }
            if (table === "course_files") {
                return {
                    select: () => ({
                        eq: async (col: string, val: string) => {
                            if (val === "empty-course") return { data: [], error: null };
                            return {
                                data: [{ name: "notes.txt", file_path: "notes.txt" }],
                                error: null,
                            };
                        },
                    }),
                };
            }
            return {
                insert: async () => ({ error: null }),
            };
        },
        storage: {
            from: () => ({
                download: async () => ({
                    data: { text: async () => "Photosynthesis converts light into energy." },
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
            JSON.stringify([
                {
                    type: "single",
                    questionText: "What does photosynthesis convert light into?",
                    choices: ["Energy", "Water", "Oxygen", "Nitrogen"],
                    correctAnswer: "Energy",
                    rankingItems: null,
                    explanation: "Photosynthesis converts light into energy.",
                },
            ]),
        ],
    }),
}));
import { POST } from "@/src/app/api/ai/generate-test/route";
describe("POST /api/ai/generate-test Integration", () => {
    it("should return 400 Bad Request if courseId or testId is missing", async () => {
        const req = new NextRequest("http://localhost/api/ai/generate-test", {
            method: "POST",
            body: JSON.stringify({ courseId: "" }),
        });
        const res = await POST(req);
        expect(res.status).toBe(400);
        const data = await res.json();
        expect(data.error).toContain("required");
    });
    it("should return 404 Not Found if no course files exist for the course", async () => {
        const req = new NextRequest("http://localhost/api/ai/generate-test", {
            method: "POST",
            body: JSON.stringify({ courseId: "empty-course", testId: "t-100" }),
        });
        const res = await POST(req);
        expect(res.status).toBe(404);
    });
    it("should generate questions and return 200 success when valid courseId & testId are provided", async () => {
        const req = new NextRequest("http://localhost/api/ai/generate-test", {
            method: "POST",
            body: JSON.stringify({
                courseId: "c-1",
                testId: "t-1",
                settings: { numberOfQuestions: 1, formats: ["Single choice"] },
            }),
        });
        const res = await POST(req);
        expect(res.status).toBe(200);
        const data = await res.json();
        expect(data.status).toBe("success");
        expect(data.count).toBe(1);
    });
});