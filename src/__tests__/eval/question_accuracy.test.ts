import { describe, it, expect } from "vitest";
import { PromptTemplate } from "@langchain/core/prompts";
import { geminiModel } from "@/src/lib/ai/gemini";

const rawBiologyLecture = `
Photosynthesis occurs in two stages: Light-Dependent Reactions and the Calvin Cycle (Light-Independent).
The light-dependent reactions take place inside the thylakoid membranes of chloroplasts, using light energy to split water into oxygen, ATP, and NADPH.
The Calvin cycle occurs in the stroma of chloroplasts, using ATP and NADPH to convert carbon dioxide into G3P (precursor to glucose).
`;
const questionGenPrompt = PromptTemplate.fromTemplate(`
Generate 2 multiple-choice questions based on the biology text below.
Text:
{sourceText}
Return ONLY a JSON array of objects (no code fences):
[
  {{
    "questionText": "string",
    "choices": ["A) Choice 1", "B) Choice 2", "C) Choice 3", "D) Choice 4"],
    "correctAnswer": "B) Choice 2",
    "explanation": "string"
  }}
]
`);
const answerVerifierPrompt = PromptTemplate.fromTemplate(`
Source Document:
---
{sourceText}
---
Question: "{questionText}"
Choices: {choices}
Claimed Correct Option: "{correctAnswer}"
Verify if the Claimed Correct Option is 100% factually accurate based on the Source Document.
Return ONLY a JSON object (no code fences):
{{
  "isAccurate": boolean,
  "reasoning": "string"
}}`);
describe("Dynamic Quiz Question & Answer Accuracy", () => {
  it("should dynamically generate quiz questions and verify >= 85% answer accuracy", async () => {
    // 1. Generate questions dynamically
    const genChain = questionGenPrompt.pipe(geminiModel);
    const genRes = await genChain.invoke({ sourceText: rawBiologyLecture });
    const questions = JSON.parse((genRes.content as string).replace(/```json/g, "").replace(/```/g, "").trim());
    console.log(`\n❓ Generated ${questions.length} Quiz Questions dynamically:`);
    // 2. Verify answer accuracy
    const verifierChain = answerVerifierPrompt.pipe(geminiModel);
    let accurateCount = 0;
    for (const q of questions) {
      console.log(`   - Q: "${q.questionText}" | Answer: "${q.correctAnswer}"`);
      const vRes = await verifierChain.invoke({
        sourceText: rawBiologyLecture,
        questionText: q.questionText,
        choices: JSON.stringify(q.choices),
        correctAnswer: q.correctAnswer,
      });
      const vData = JSON.parse((vRes.content as string).replace(/```json/g, "").replace(/```/g, "").trim());
      if (vData.isAccurate) accurateCount++;
    }
    const accuracyScore = accurateCount / questions.length;
    console.log(`\n📊 [Question Accuracy Metric]: ${(accuracyScore * 100).toFixed(1)}%`);
    expect(accuracyScore).toBeGreaterThanOrEqual(0.85);
  }, 30000);
});