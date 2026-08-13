import { render, screen, fireEvent } from "@testing-library/react";
import { describe, it, expect, vi } from "vitest";
import { ShareQuizButton } from "@/src/components/quiz/ShareQuizButton";
describe("ShareQuizButton Component", () => {
    it("should render disabled lock state when course is private", () => {
        render(<ShareQuizButton courseId="123" isPublic={false} />);
        const button = screen.getByRole("button");
        expect(button).toBeDisabled();
        expect(screen.getByText("Private Course")).toBeInTheDocument();
    });
    it("should render active share button when course is public", () => {
        render(<ShareQuizButton courseId="123" isPublic={true} />);
        const button = screen.getByRole("button");
        expect(button).not.toBeDisabled();
        expect(screen.getByText("Share")).toBeInTheDocument();
    });
    it("should copy link to clipboard when clicked on a public course", async () => {
        const writeTextMock = vi.fn().mockResolvedValue(undefined);
        Object.assign(navigator, {
            clipboard: { writeText: writeTextMock },
        });
        render(<ShareQuizButton courseId="course-123" isPublic={true} />);
        const button = screen.getByRole("button");
        fireEvent.click(button);
        expect(writeTextMock).toHaveBeenCalledWith(expect.stringContaining("/quiz/course-123"));
        expect(await screen.findByText("Link Copied!")).toBeInTheDocument();
    });
});