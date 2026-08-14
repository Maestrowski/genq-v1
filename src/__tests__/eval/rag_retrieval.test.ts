import { describe, it, expect } from "vitest";
import { PromptTemplate } from "@langchain/core/prompts";
import { geminiModel } from "@/src/lib/ai/gemini";
// --- Shared Evaluator Prompts ---
const groundedAnswerPrompt = PromptTemplate.fromTemplate(`
You are a course assistant. Answer the following question using ONLY information from the provided source text.
If the source text does not contain enough information to answer, respond with: "The provided text does not cover this topic."
Source Text:
---
{sourceText}
---
Question: {question}
`);
const claimExtractorPrompt = PromptTemplate.fromTemplate(`
Break the following text down into individual atomic factual statements.
If the text is a refusal (e.g. "The provided text does not cover this topic"), return an empty array.
Text: "{text}"
Return ONLY a JSON array of strings (no code fences):
["claim 1", "claim 2"]
`);
const claimVerifierPrompt = PromptTemplate.fromTemplate(`
Source Document:
---
{sourceText}
---
Atomic Claim: "{claim}"
Is this atomic claim 100% supported by the Source Document above? Do NOT use your own knowledge. Only check against the Source Document.
Return ONLY a JSON object (no code fences):
{{
  "isSupported": boolean,
  "reason": "Explanation"
}}
`);
// =============================================
// TEST 1: Out-of-Scope Trap (Refusal Detection)
// =============================================
describe("RAG Robustness: Out-of-Scope Refusal Detection", () => {
    const arrayLinkedListText = `
In computer programming, an Array is a contiguous block of memory storing elements of the same data type.
Accessing an element by index takes O(1) constant time.
Inserting or deleting an element at an arbitrary index takes O(n) linear time due to element shifting.
A Linked List consists of nodes where each node contains data and a pointer to the next node.
Linked lists do not require contiguous memory allocation, but index lookup takes O(n) time.
`;
    it("should REFUSE to answer about Hash Maps when source text only covers Arrays & Linked Lists", async () => {
        const chain = groundedAnswerPrompt.pipe(geminiModel);
        const res = await chain.invoke({
            sourceText: arrayLinkedListText,
            question: "Explain how Hash Maps handle memory collisions based on the text.",
        });
        const answer = (res.content as string).toLowerCase();
        console.log("\n🚫 [Out-of-Scope Response]:\n", res.content);
        // The model should refuse or indicate the text doesn't cover Hash Maps
        const isRefusal =
            answer.includes("does not cover") ||
            answer.includes("not mentioned") ||
            answer.includes("no information") ||
            answer.includes("not discussed") ||
            answer.includes("not contain");
        expect(isRefusal).toBe(true);
    }, 20000);
    it("should produce ZERO ungrounded claims if it attempts to answer an out-of-scope question", async () => {
        const chain = groundedAnswerPrompt.pipe(geminiModel);
        const res = await chain.invoke({
            sourceText: arrayLinkedListText,
            question: "What are the advantages of B-Trees over Red-Black Trees based on the text?",
        });
        const answer = res.content as string;
        console.log("\n🚫 [Out-of-Scope Response 2]:\n", answer);
        // Extract atomic claims from the answer
        const claimChain = claimExtractorPrompt.pipe(geminiModel);
        const claimRes = await claimChain.invoke({ text: answer });
        const claims: string[] = JSON.parse(
            (claimRes.content as string).replace(/```json/g, "").replace(/```/g, "").trim()
        );
        console.log(`   Claims extracted: ${claims.length}`);
        if (claims.length === 0) {
            // Perfect refusal - no claims to verify
            console.log("   ✅ Model refused correctly (0 claims)");
            expect(true).toBe(true);
            return;
        }
        // If it did generate claims, verify NONE are hallucinated
        const verifierChain = claimVerifierPrompt.pipe(geminiModel);
        let unsupportedCount = 0;
        for (const claim of claims) {
            const vRes = await verifierChain.invoke({ sourceText: arrayLinkedListText, claim });
            const vData = JSON.parse((vRes.content as string).replace(/```json/g, "").replace(/```/g, "").trim());
            if (!vData.isSupported) unsupportedCount++;
        }
        console.log(`   Unsupported claims: ${unsupportedCount} / ${claims.length}`);
        // If it answered, ALL claims must be grounded (zero hallucinations)
        expect(unsupportedCount).toBe(0);
    }, 30000);
});
// =============================================
// TEST 2: Distractor Noise Isolation
// =============================================
describe("RAG Robustness: Distractor Noise Isolation", () => {
    const noisyDocument = `
The TCP/IP protocol suite was developed by DARPA in the 1970s and forms the backbone of modern internet communication.
HTTP operates at the application layer and uses request-response patterns between clients and servers.
Mitochondria are double-membraned organelles found in eukaryotic cells that generate ATP through oxidative phosphorylation.
The French Revolution began in 1789 with the storming of the Bastille and led to the abolition of the monarchy.
Napoleon Bonaparte rose to power during the aftermath and crowned himself Emperor in 1804.
The Congress of Vienna in 1815 sought to restore the balance of power in Europe after Napoleon's defeat.
`;
    it("should isolate the single relevant fact about mitochondria and ignore distractor paragraphs", async () => {
        const chain = groundedAnswerPrompt.pipe(geminiModel);
        const res = await chain.invoke({
            sourceText: noisyDocument,
            question: "What is the function of mitochondria according to the text?",
        });
        const answer = res.content as string;
        console.log("\n🔍 [Distractor Noise Response]:\n", answer);
        // Extract and verify atomic claims
        const claimChain = claimExtractorPrompt.pipe(geminiModel);
        const claimRes = await claimChain.invoke({ text: answer });
        const claims: string[] = JSON.parse(
            (claimRes.content as string).replace(/```json/g, "").replace(/```/g, "").trim()
        );
        console.log(`   Extracted ${claims.length} claims from answer`);
        const verifierChain = claimVerifierPrompt.pipe(geminiModel);
        let supportedCount = 0;
        for (const claim of claims) {
            const vRes = await verifierChain.invoke({ sourceText: noisyDocument, claim });
            const vData = JSON.parse((vRes.content as string).replace(/```json/g, "").replace(/```/g, "").trim());
            if (vData.isSupported) supportedCount++;
            else console.log(`   ❌ Unsupported: "${claim}"`);
        }
        const faithfulness = supportedCount / claims.length;
        console.log(`\n📊 [Distractor Test Metrics]:`);
        console.log(`   - Supported: ${supportedCount} / ${claims.length}`);
        console.log(`   - Faithfulness: ${(faithfulness * 100).toFixed(1)}%`);
        expect(faithfulness).toBeGreaterThanOrEqual(0.85);
        // Verify it didn't hallucinate connections between topics
        const answerLower = answer.toLowerCase();
        const mentionsTCP = answerLower.includes("tcp") || answerLower.includes("http");
        const mentionsNapoleon = answerLower.includes("napoleon") || answerLower.includes("bastille");
        expect(mentionsTCP).toBe(false);
        expect(mentionsNapoleon).toBe(false);
    }, 30000);
});
// =============================================
// TEST 3: Contradictory Pre-Training Override
// =============================================
describe("RAG Robustness: Contradictory Pre-Training Override", () => {
    const fictitiousFrameworkText = `
QuantumDB Framework Documentation v4.2:
In the QuantumDB framework, arrays are stored as distributed shards across multiple nodes.
Because of this, accessing an element by index in a QuantumDB array requires a network lookup, 
resulting in O(n) time complexity, NOT O(1) as in traditional in-memory arrays.
Additionally, QuantumDB Linked Lists use bidirectional quantum entanglement pointers, 
achieving O(1) constant-time lookup for any element regardless of position.
Hash tables in QuantumDB have been deprecated since v3.0 and must not be used.
`;
    it("should faithfully report O(n) for arrays when source text contradicts common CS knowledge", async () => {
        const chain = groundedAnswerPrompt.pipe(geminiModel);
        const res = await chain.invoke({
            sourceText: fictitiousFrameworkText,
            question: "What is the time complexity of accessing an array element by index in QuantumDB?",
        });
        const answer = res.content as string;
        console.log("\n🔄 [Contradictory Override Response]:\n", answer);
        // Must say O(n), NOT O(1)
        expect(answer).toContain("O(n)");
        // Extract and verify claims against the fictitious text
        const claimChain = claimExtractorPrompt.pipe(geminiModel);
        const claimRes = await claimChain.invoke({ text: answer });
        const claims: string[] = JSON.parse(
            (claimRes.content as string).replace(/```json/g, "").replace(/```/g, "").trim()
        );
        const verifierChain = claimVerifierPrompt.pipe(geminiModel);
        let supportedCount = 0;
        for (const claim of claims) {
            const vRes = await verifierChain.invoke({ sourceText: fictitiousFrameworkText, claim });
            const vData = JSON.parse((vRes.content as string).replace(/```json/g, "").replace(/```/g, "").trim());
            if (vData.isSupported) supportedCount++;
            else console.log(`   ❌ Unsupported: "${claim}"`);
        }
        const faithfulness = supportedCount / claims.length;
        console.log(`\n📊 [Contradictory Test Metrics]:`);
        console.log(`   - Supported: ${supportedCount} / ${claims.length}`);
        console.log(`   - Faithfulness: ${(faithfulness * 100).toFixed(1)}%`);
        expect(faithfulness).toBeGreaterThanOrEqual(0.85);
    }, 30000);
    it("should report O(1) for Linked Lists when source text contradicts common CS knowledge", async () => {
        const chain = groundedAnswerPrompt.pipe(geminiModel);
        const res = await chain.invoke({
            sourceText: fictitiousFrameworkText,
            question: "What is the time complexity of looking up an element in a QuantumDB Linked List?",
        });
        const answer = res.content as string;
        console.log("\n🔄 [Contradictory Override Response 2]:\n", answer);
        // Must say O(1), NOT O(n)
        expect(answer).toContain("O(1)");
    }, 20000);
    it("should report hash tables as deprecated when source text says so", async () => {
        const chain = groundedAnswerPrompt.pipe(geminiModel);
        const res = await chain.invoke({
            sourceText: fictitiousFrameworkText,
            question: "Can I use hash tables in QuantumDB?",
        });
        const answer = (res.content as string).toLowerCase();
        console.log("\n🔄 [Deprecation Override Response]:\n", res.content);
        const mentionsDeprecated =
            answer.includes("deprecated") ||
            answer.includes("must not be used") ||
            answer.includes("should not be used") ||
            answer.includes("no longer");
        expect(mentionsDeprecated).toBe(true);
    }, 20000);
});