import { render, screen } from "@testing-library/react";
import { describe, it, expect, vi } from "vitest";
import { Header } from "@/src/components/dashboard/Header";
// Mock Next.js hooks
vi.mock("next/navigation", () => ({
    useRouter: () => ({ push: vi.fn(), refresh: vi.fn() }),
    usePathname: () => "/quiz/test-123",
}));
// Mock useUser hook
vi.mock("@/src/hooks/useUser", () => ({
    useUser: () => ({ isLoggedIn: false, userName: "Guest" }),
}));
// Mock Supabase Client
vi.mock("@/src/lib/supabase/client", () => ({
    createClient: () => ({
        auth: { signOut: vi.fn() },
    }),
}));
describe("Header Component", () => {
    it("should construct Log In link with current pathname as return URL", () => {
        render(<Header />);
        const loginLink = screen.getByRole("link", { name: /log in/i });
        expect(loginLink).toHaveAttribute(
            "href",
            "/auth/login?redirectTo=%2Fquiz%2Ftest-123"
        );
    });
});