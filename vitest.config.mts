import { defineConfig } from "vitest/config";
import react from "@vitejs/plugin-react";
import path from "path";
import { loadEnv } from "vite";
export default defineConfig(({ mode }) => {
    // Load .env.local environment variables into process.env for Vitest
    const env = loadEnv(mode, process.cwd(), "");
    process.env = { ...process.env, ...env };
    return {
        plugins: [react()],
        test: {
            environment: "jsdom",
            globals: true,
            setupFiles: ["./vitest.setup.ts"],
            alias: {
                "@": path.resolve(import.meta.dirname, "./"),
            },
        },
    };
});