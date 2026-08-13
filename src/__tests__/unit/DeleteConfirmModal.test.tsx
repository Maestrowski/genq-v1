import { render, screen, fireEvent } from "@testing-library/react";
import { describe, it, expect, vi } from "vitest";
import { DeleteConfirmModal } from "@/src/components/quiz/DeleteConfirmModal";
describe("DeleteConfirmModal Component", () => {
    it("should render modal with course title and action buttons", () => {
        render(
            <DeleteConfirmModal
                title="Biology 101"
                onConfirm={vi.fn()}
                onClose={vi.fn()}
                isDeleting={false}
            />
        );
        expect(screen.getByText(/Biology 101/i)).toBeInTheDocument();
        expect(screen.getByRole("button", { name: /cancel/i })).toBeInTheDocument();
    });
    it("should invoke onConfirm when Delete is clicked", () => {
        const onConfirmMock = vi.fn();
        render(
            <DeleteConfirmModal
                title="Biology 101"
                onConfirm={onConfirmMock}
                onClose={vi.fn()}
                isDeleting={false}
            />
        );
        fireEvent.click(screen.getByRole("button", { name: /delete/i }));
        expect(onConfirmMock).toHaveBeenCalledTimes(1);
    });
    it("should disable buttons when isDeleting is true", () => {
        render(
            <DeleteConfirmModal
                title="Biology 101"
                onConfirm={vi.fn()}
                onClose={vi.fn()}
                isDeleting={true}
            />
        );
        const deleteBtn = screen.getByRole("button", { name: /deleting/i });
        expect(deleteBtn).toBeDisabled();
    });
});