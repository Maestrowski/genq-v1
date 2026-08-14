import { render, screen } from "@testing-library/react";
import { describe, it, expect, vi } from "vitest";
import { QuizCard } from "@/src/components/dashboard/QuizCard";
import type { Quiz } from "@/src/types/quiz";
// Mock next/navigation
vi.mock("next/navigation", () => ({
    useSearchParams: () => new URLSearchParams(),
}));
describe("QuizCard Component", () => {
    const mockQuizWithManyTags: Quiz = {
        id: "q-1",
        title: "Advanced Data Structures",
        tags: ["Tech", "AI", "Computer Science", "Algorithms"],
        confidenceScore: 88,
        lastUpdated: "14/08/2026",
        uploadedBy: "Maks",
    };
    it("should render title, confidence score, and author username", () => {
        render(<QuizCard quiz={mockQuizWithManyTags} />);
        expect(screen.getByText("Advanced Data Structures")).toBeInTheDocument();
        expect(screen.getByText("Confidence Score: 88%")).toBeInTheDocument();
        expect(screen.getByText("Maks")).toBeInTheDocument();
    });
    it("should display first 2 tags and a +2 badge for remaining tags", () => {
        render(<QuizCard quiz={mockQuizWithManyTags} />);
        expect(screen.getByText("Tech")).toBeInTheDocument();
        expect(screen.getByText("AI")).toBeInTheDocument();
        expect(screen.getByText("+2")).toBeInTheDocument();
    });
    it("should display 'No tag' when tags are empty", () => {
        const noTagQuiz: Quiz = {
            id: "q-2",
            title: "General Knowledge",
            tags: [],
            confidenceScore: null,
            lastUpdated: "14/08/2026",
            uploadedBy: "Community",
        };
        render(<QuizCard quiz={noTagQuiz} />);
        expect(screen.getByText("No tag")).toBeInTheDocument();
        expect(screen.getByText("Confidence Score: N/A")).toBeInTheDocument();
    });
});