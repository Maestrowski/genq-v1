import { createServerClient } from "@/src/lib/supabase/server";

const supabase = createServerClient();

export async function extractTextFromCourseFiles(files: { file_path: string; name: string }[]):
    Promise<string> {
    let combinedText = "";
    for (const fileRecord of files) {
        try {
            const { data, error } = await supabase.storage
                .from("course-files")
                .download(fileRecord.file_path);
            if (error || !data) {
                console.error(`Failed to download ${fileRecord.name}:`, error);
                continue;
            }
            if (fileRecord.name.endsWith(".txt") || fileRecord.name.endsWith(".md") || fileRecord.name.endsWith(".note")) {
                const text = await data.text();
                combinedText += `\n\n--- FILE: ${fileRecord.name} ---\n${text}`;
            }
            else if (fileRecord.name.endsWith(".pdf")) {
                const arrayBuffer = await data.arrayBuffer();

                const { extractText } = await import("unpdf");
                const { text } = await extractText(new Uint8Array(arrayBuffer));

                combinedText += `\n\n--- FILE: ${fileRecord.name} ---\n${text}`;
            }
        } catch (err) {
            console.error(`Error reading ${fileRecord.name}:`, err);
        }
    }
    return combinedText;
}


