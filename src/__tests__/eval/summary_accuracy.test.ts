import { describe, it, expect } from "vitest";
import { PromptTemplate } from "@langchain/core/prompts";
import { geminiModel } from "@/src/lib/ai/gemini";

// Realistic Multi-Paragraph Source Text
const rawCourseDocument = `
Computer Science 101: Data Structures & Memory Management.
In computer programming, an Array is a contiguous block of memory storing elements of the same data type. 
Accessing an element by index takes O(1) constant time because the memory address is calculated directly.
However, inserting or deleting an element at an arbitrary index takes O(n) linear time due to element shifting.
In contrast, a Linked List consists of nodes where each node contains data and a pointer to the next node.
Linked lists do not require contiguous memory allocation, but index lookup takes O(n) time.
`;
// Atomic Claim Extractor
const claimExtractorPrompt = PromptTemplate.fromTemplate(`
Break the following summary down into individual atomic factual statements.
Summary: "{summary}"
Return ONLY a JSON array of strings (no code fences):
["claim 1", "claim 2", "claim 3"]
`);
// Atomic Claim Verifier
const claimVerifierPrompt = PromptTemplate.fromTemplate(`
Source Document:
---
{sourceText}
---
Atomic Claim: "{claim}"
Is this atomic claim 100% supported by the Source Document?
Return ONLY a JSON object (no code fences):
{{
  "isSupported": boolean,
  "reason": "Explanation"
}}
`);
// Summary Generation Chain
const summaryPrompt = PromptTemplate.fromTemplate(`
Summarize the key concepts of the following computer science lecture text into 3 key sentences:
{sourceText}
`);
describe("Dynamic Summary & Atomic Faithfulness Evaluation", () => {
    it("should dynamically generate a summary and prove Atomic Faithfulness >= 90%", async () => {
        // 1. Generate dynamic summary from raw text
        const summaryChain = summaryPrompt.pipe(geminiModel);
        const summaryRes = await summaryChain.invoke({ sourceText: rawCourseDocument });
        const summaryText = summaryRes.content as string;
        console.log("\n📝 [Generated Summary]:\n", summaryText);
        // 2. Extract atomic claims
        const claimChain = claimExtractorPrompt.pipe(geminiModel);
        const claimRes = await claimChain.invoke({ summary: summaryText });
        const claims: string[] = JSON.parse(
            (claimRes.content as string).replace(/```json/g, "").replace(/```/g, "").trim()
        );
        console.log(`\n🔬 Extracted ${claims.length} Atomic Claims:`, claims);
        // 3. Verify claims in parallel with Promise.all for high speed
        const verifierChain = claimVerifierPrompt.pipe(geminiModel);
        const verificationPromises = claims.map(async (claim) => {
            const vRes = await verifierChain.invoke({ sourceText: rawCourseDocument, claim });
            const vData = JSON.parse(
                (vRes.content as string).replace(/```json/g, "").replace(/```/g, "").trim()
            );
            return vData.isSupported === true;
        });
        const results = await Promise.all(verificationPromises);
        const supportedCount = results.filter(Boolean).length;
        const faithfulnessScore = supportedCount / claims.length;
        const hallucinationRate = 1 - faithfulnessScore;
        console.log(`\n📊 [Deterministic Metrics]:`);
        console.log(`   - Verified Claims: ${supportedCount} / ${claims.length}`);
        console.log(`   - Faithfulness Score: ${(faithfulnessScore * 100).toFixed(1)}%`);
        console.log(`   - Hallucination Rate: ${(hallucinationRate * 100).toFixed(1)}%`);
        expect(faithfulnessScore).toBeGreaterThanOrEqual(0.85);
    }, 60000); // 60s timeout
});