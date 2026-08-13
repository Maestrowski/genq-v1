import { describe, it, expect } from "vitest";
// QUESTION_POINTS configuration matching application grading logic
const QUESTION_POINTS: Record<string, number> = {
    ranking: 10,
    multiple: 8,
    blank: 6,
    single: 4,
    true_false: 2,
};
function calculateEarnedPoints(
    type: string,
    secondsTaken: number,
    streak: number
): { points: number; newStreak: number } {
    const base = QUESTION_POINTS[type] || 4;
    let questionPoints = base;
    let newStreak = streak + 1;
    // Speed bonus (+1 pt for <= 30 seconds)
    if (secondsTaken > 0 && secondsTaken <= 30) {
        questionPoints += 1;
    }
    // Streak bonus (+1 pt for 3 or more consecutive correct answers)
    if (newStreak >= 3) {
        questionPoints += 1;
    }
    return { points: questionPoints, newStreak };
}
function calculateProficiencyScore(earned: number, max: number): number {
    if (max <= 0) return 100;
    const ratio = earned / max;
    return Math.min(100, Math.round(ratio * 100));
}
describe("Quiz Scoring Engine", () => {
    it("should assign correct base points for each question type", () => {
        expect(calculateEarnedPoints("ranking", 45, 0).points).toBe(10);
        expect(calculateEarnedPoints("multiple", 45, 0).points).toBe(8);
        expect(calculateEarnedPoints("blank", 45, 0).points).toBe(6);
        expect(calculateEarnedPoints("single", 45, 0).points).toBe(4);
        expect(calculateEarnedPoints("true_false", 45, 0).points).toBe(2);
    });
    it("should award speed bonus when answered in 30 seconds or less", () => {
        const result = calculateEarnedPoints("single", 20, 0); // 4 base + 1 speed = 5
        expect(result.points).toBe(5);
    });
    it("should award streak bonus on 3rd consecutive correct answer", () => {
        const result = calculateEarnedPoints("single", 45, 2); // 4 base + 1 streak = 5
        expect(result.points).toBe(5);
        expect(result.newStreak).toBe(3);
    });
    it("should award both speed and streak bonus simultaneously", () => {
        const result = calculateEarnedPoints("ranking", 15, 2); // 10 base + 1 speed + 1 streak = 12
        expect(result.points).toBe(12);
    });
    it("should correctly compute proficiency score capped at 100%", () => {
        expect(calculateProficiencyScore(8, 10)).toBe(80);
        expect(calculateProficiencyScore(12, 10)).toBe(100);
        expect(calculateProficiencyScore(0, 0)).toBe(100);
    });
});