import { describe, it, expect } from "vitest";
function formatChoices(rawChoices: any) {
    if (!Array.isArray(rawChoices)) return null;
    return rawChoices.map((opt: any, cIdx: number) => {
        if (typeof opt === "string") {
            return {
                id: opt,
                label: String.fromCharCode(65 + cIdx),
                text: opt,
            };
        }
        return opt;
    });
}
function isRankingCorrect(userAnswer: string[], correctAnswer: string[]): boolean {
    return JSON.stringify(userAnswer) === JSON.stringify(correctAnswer);
}
function isFillBlankCorrect(userAnswer: string, correctAnswer: string): boolean {
    return (userAnswer || "").trim().toUpperCase() === (correctAnswer || "").trim().toUpperCase();
}
describe("Question & Choice Formatter", () => {
    it("should format array of strings into labelled choice objects A, B, C, D", () => {
        const raw = ["Option 1", "Option 2", "Option 3"];
        const formatted = formatChoices(raw);
        expect(formatted).toEqual([
            { id: "Option 1", label: "A", text: "Option 1" },
            { id: "Option 2", label: "B", text: "Option 2" },
            { id: "Option 3", label: "C", text: "Option 3" },
        ]);
    });
    it("should parse stringified JSON choice arrays", () => {
        const rawString = JSON.stringify(["Apple", "Banana"]);
        const parsed = JSON.parse(rawString);
        expect(formatChoices(parsed)).toHaveLength(2);
    });
    it("should accurately compare ranking items order", () => {
        const correct = ["Step 1", "Step 2", "Step 3"];
        const userCorrect = ["Step 1", "Step 2", "Step 3"];
        const userWrong = ["Step 2", "Step 1", "Step 3"];
        expect(isRankingCorrect(userCorrect, correct)).toBe(true);
        expect(isRankingCorrect(userWrong, correct)).toBe(false);
    });
    it("should match fill-in-the-blank answers case-insensitively and ignore whitespace", () => {
        expect(isFillBlankCorrect("  photosynthesis ", "PHOTOSYNTHESIS")).toBe(true);
        expect(isFillBlankCorrect("mitochondria", "cell")).toBe(false);
    });
});