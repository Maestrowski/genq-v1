import { describe, it, expect, vi } from "vitest";
import { NextRequest } from "next/server";
import { FakeListChatModel } from "@langchain/core/utils/testing";
// Mock Supabase Server Client
vi.mock("@/src/lib/supabase/server", () => ({
    createServerClient: () => ({
        auth: {
            getUser: async () => ({ data: { user: { id: "user-123" } } }),
        },
        from: (table: string) => {
            if (table === "course_files") {
                return {
                    select: () => ({
                        eq: async () => ({
                            data: [{ name: "lecture.txt", file_path: "lecture.txt" }],
                            error: null,
                        }),
                    }),
                };
            }
            if (table === "explanation_feedback") {
                return {
                    select: () => ({
                        eq: () => ({
                            eq: async () => ({ data: [], error: null }),
                        }),
                    }),
                    insert: async () => ({ error: null }),
                };
            }
            if (table === "user_quiz_results") {
                return {
                    select: () => ({
                        eq: () => ({
                            order: () => ({
                                limit: () => ({
                                    maybeSingle: async () => ({
                                        data: { id: "res-1", score: 10, total_questions: 20 },
                                    }),
                                }),
                            }),
                        }),
                    }),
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
                    data: { text: async () => "Maks is 22 years old. Birthday is 4th Sept. Will be 23." },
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
                isAccurate: false,
                verificationNote: "Birthday statement occurs before turning 23.",
                sourceCitation: "My birthday is on 4th September",
                feedbackVerdict: "The user's feedback is correct.",
                userDeservesCredit: true,
                regradeReason: "User correctly identified chronological order.",
            }),
        ],
    }),
}));
import { POST } from "@/src/app/api/ai/verify-explanation/route";
describe("POST /api/ai/verify-explanation Integration", () => {
    it("should return 400 Bad Request when required parameters are missing", async () => {
        const req = new NextRequest("http://localhost/api/ai/verify-explanation", {
            method: "POST",
            body: JSON.stringify({ courseId: "c-1" }),
        });
        const res = await POST(req);
        expect(res.status).toBe(400);
    });
    it("should return verification audit result and mark scoreAdjusted as true", async () => {
        const req = new NextRequest("http://localhost/api/ai/verify-explanation", {
            method: "POST",
            body: JSON.stringify({
                courseId: "c-1",
                testId: "t-1",
                questionId: "q-100",
                questionType: "ranking",
                questionText: "Rank statements in order",
                correctAnswer: ["Step 1", "Step 2"],
                explanation: "Initial explanation",
                rating: "thumbs_down",
            }),
        });
        const res = await POST(req);
        expect(res.status).toBe(200);
        const data = await res.json();
        expect(data.status).toBe("success");
        expect(data.verification.userDeservesCredit).toBe(true);
        expect(data.scoreAdjusted).toBe(true);
        expect(data.pointsAwarded).toBe(10); // Ranking = 10 pts
    });
});