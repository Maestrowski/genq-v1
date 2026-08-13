import { describe, it, expect, vi } from "vitest";
// Mock Supabase Server Client
vi.mock("@/src/lib/supabase/server", () => ({
    createServerClient: () => ({
        storage: {
            from: () => ({
                download: async (path: string) => {
                    if (path === "error.txt") return { data: null, error: new Error("File not found") };
                    return {
                        data: {
                            text: async () => `Content of ${path}`,
                        },
                        error: null,
                    };
                },
            }),
        },
    }),
}));
import { extractTextFromCourseFiles } from "@/src/lib/ai/textExtractor";
describe("Text Extractor Utility", () => {
    it("should extract and combine text from .txt and .md files", async () => {
        const files = [
            { file_path: "notes.txt", name: "notes.txt" },
            { file_path: "readme.md", name: "readme.md" },
        ];
        const result = await extractTextFromCourseFiles(files);
        expect(result).toContain("--- FILE: notes.txt ---");
        expect(result).toContain("--- FILE: readme.md ---");
        expect(result).toContain("Content of notes.txt");
    });
    it("should handle file download errors gracefully without crashing", async () => {
        const files = [
            { file_path: "error.txt", name: "error.txt" },
            { file_path: "valid.txt", name: "valid.txt" },
        ];
        const result = await extractTextFromCourseFiles(files);
        expect(result).not.toContain("error.txt");
        expect(result).toContain("valid.txt");
    });
});