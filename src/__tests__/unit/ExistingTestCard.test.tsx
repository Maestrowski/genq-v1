import { render, screen, fireEvent } from "@testing-library/react";
import { describe, it, expect, vi } from "vitest";
import { ExistingTestCard } from "@/src/components/quiz/ExistingTestCard";
const mockCompletedTest = {
    id: "test-1",
    title: "Midterm Exam",
    dateCreated: "13/08/2026",
    isCompleted: true,
};
const mockIncompleteTest = {
    id: "test-2",
    title: "Quiz 1",
    dateCreated: "13/08/2026",
    isCompleted: false,
};
describe("ExistingTestCard Component", () => {
    it("should render Retake Quiz and View History for completed tests", () => {
        const onRetakeMock = vi.fn();
        render(
            <ExistingTestCard
                test={mockCompletedTest}
                onStartQuiz={vi.fn()}
                onViewHistory={vi.fn()}
                onRetake={onRetakeMock}
            />
        );
        expect(screen.getByText("Retake Quiz")).toBeInTheDocument();
        expect(screen.getByText("View progress")).toBeInTheDocument();
        fireEvent.click(screen.getByText("Retake Quiz"));
        expect(onRetakeMock).toHaveBeenCalledWith("test-1");
    });
    it("should render Start Quiz for incomplete tests", () => {
        const onStartMock = vi.fn();
        render(
            <ExistingTestCard
                test={mockIncompleteTest}
                onStartQuiz={onStartMock}
                onViewHistory={vi.fn()}
                onRetake={vi.fn()}
            />
        );
        expect(screen.getByText("Start Quiz")).toBeInTheDocument();
        fireEvent.click(screen.getByText("Start Quiz"));
        expect(onStartMock).toHaveBeenCalledWith("test-2");
    });
});