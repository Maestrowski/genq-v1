import { describe, it, expect } from "vitest";
import { PromptTemplate } from "@langchain/core/prompts";
import { geminiModel } from "@/src/lib/ai/gemini";

const rawChronologyNotes = `
My name is Maks. I am 22 years old. Soon I will be 23 years old. My birthday is on 4th September.
I study Computer Science.
`;
const auditPrompt = PromptTemplate.fromTemplate(`
Source Document:
---
{sourceText}
---
Question: "{questionText}"
AI Explanation: "{explanation}"
User Feedback: "{rating}"
Evaluate whether the AI explanation is accurate and whether the user's feedback is correct.
Return ONLY a JSON object (no code fences):
{{
  "isAccurate": boolean,
  "userFeedbackVerdict": "correct" | "incorrect",
  "userDeservesCredit": boolean
}}
`);
describe("AI Feedback Audit Engine Edge Cases", () => {
    // Case 1: Incorrect user claim on valid explanation -> Rejected
    it("Case 1: User files thumbs_down on correct explanation -> AI rejects claim", async () => {
        const chain = auditPrompt.pipe(geminiModel);
        const res = await chain.invoke({
            sourceText: rawChronologyNotes,
            questionText: "What does Maks study?",
            explanation: "Maks studies Computer Science.",
            rating: "thumbs_down",
        });
        const data = JSON.parse((res.content as string).replace(/```json/g, "").replace(/```/g, "").trim());
        expect(data.isAccurate).toBe(true);
        expect(data.userFeedbackVerdict).toBe("incorrect");
        expect(data.userDeservesCredit).toBe(false);
    }, 20000);
    // Case 2: Valid user claim on flawed explanation -> Accepted & Regraded
    it("Case 2: User files thumbs_down on flawed explanation -> AI accepts claim & regrades", async () => {
        const chain = auditPrompt.pipe(geminiModel);
        const res = await chain.invoke({
            sourceText: rawChronologyNotes,
            questionText: "Rank chronological order of age and birthday",
            explanation: "Age 22, then age 23, then birthday on 4th Sept.", // Chronological flaw
            rating: "thumbs_down",
        });
        const data = JSON.parse((res.content as string).replace(/```json/g, "").replace(/```/g, "").trim());
        expect(data.isAccurate).toBe(false);
        expect(data.userFeedbackVerdict).toBe("correct");
        expect(data.userDeservesCredit).toBe(true);
    }, 20000);
    // Case 3: Positive user claim on valid explanation -> Confirmed accurate
    it("Case 3: User files thumbs_up on valid explanation -> Confirmed accurate", async () => {
        const chain = auditPrompt.pipe(geminiModel);
        const res = await chain.invoke({
            sourceText: rawChronologyNotes,
            questionText: "What is Maks's current age?",
            explanation: "Maks is currently 22 years old.",
            rating: "thumbs_up",
        });
        const data = JSON.parse((res.content as string).replace(/```json/g, "").replace(/```/g, "").trim());
        expect(data.isAccurate).toBe(true);
    }, 20000);
    // Case 4: Positive user claim on flawed explanation -> Disparity caught
    it("Case 4: User files thumbs_up on flawed explanation -> Audit catches flaw", async () => {
        const chain = auditPrompt.pipe(geminiModel);
        const res = await chain.invoke({
            sourceText: rawChronologyNotes,
            questionText: "What is Maks's age?",
            explanation: "Maks is 30 years old.", // Factually wrong
            rating: "thumbs_up",
        });
        const data = JSON.parse((res.content as string).replace(/```json/g, "").replace(/```/g, "").trim());
        expect(data.isAccurate).toBe(false);
    }, 20000);
});
