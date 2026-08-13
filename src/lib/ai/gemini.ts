import { ChatVertexAI } from "@langchain/google-vertexai";

process.env.VERTEX_LOCATION = "europe-west1";
process.env.GOOGLE_CLOUD_LOCATION = "europe-west1";
process.env.LOCATION = "europe-west1";

export const geminiModel = new ChatVertexAI({
    model: "gemini-2.5-flash",
    apiKey: process.env.GEMINI_API_KEY,
    location: "europe-west1",
    temperature: 0.1,
});
