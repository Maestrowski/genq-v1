import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { describe, it, expect, vi } from "vitest";
import { AIEvalReview } from "@/src/components/quiz/review/AIEvalReview";
import type { Question } from "@/src/types/assessment";
const mockQuestion: Question = {
    id: 1,
    dbId: "q-1",
    type: "single",
    questionText: "What is 2+2?",
    explanation: "2+2 equals 4.",
};
describe("AIEvalReview Component", () => {
    it("should render explanation text and feedback buttons initially", () => {
        render(
            <AIEvalReview
                question={mockQuestion}
                courseId="course-1"
                testId="test-1"
                onBackToQuestion={vi.fn()}
                onBackToOverview={vi.fn()}
            />
        );
        expect(screen.getByText("2+2 equals 4.")).toBeInTheDocument();
        expect(screen.getByText("Was this explanation helpful?")).toBeInTheDocument();
    });
    it("should display audit card and score adjustment when feedback triggers regrade", async () => {
        global.fetch = vi.fn().mockResolvedValue({
            ok: true,
            json: async () => ({
                verification: {
                    isAccurate: false,
                    verificationNote: "Explanation was flawed.",
                    sourceCitation: "Source quote here.",
                    feedbackVerdict: "The user's feedback is correct.",
                    userDeservesCredit: true,
                    regradeReason: "Question re-evaluated.",
                },
                scoreAdjusted: true,
                pointsAwarded: 4,
            }),
        });
        render(
            <AIEvalReview
                question={mockQuestion}
                courseId="course-1"
                testId="test-1"
                onBackToQuestion={vi.fn()}
                onBackToOverview={vi.fn()}
            />
        );
        fireEvent.click(screen.getByText("Report Inaccuracy"));
        await waitFor(() => {
            expect(screen.getByText("Source Verification Audit")).toBeInTheDocument();
            expect(screen.getByText("Score Auto-Adjusted")).toBeInTheDocument();
        });
    });
});