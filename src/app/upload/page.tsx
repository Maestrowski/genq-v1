"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Header } from "@/src/components/dashboard/Header";
import { FileSidebar, type UploadedFile } from "@/src/components/upload/FileSidebar";
import { FileDropzone } from "@/src/components/upload/FileDropzone";
import { PasteTextModal } from "@/src/components/upload/PasteTextModal";
import { FilePreviewModal } from "@/src/components/upload/FilePreviewModal";
import { ArrowLeftIcon, PlusIcon, XMarkIcon } from "@heroicons/react/24/outline";
import { useUser } from "@/src/hooks/useUser";
import { createClient } from "@/src/lib/supabase/client";

//The page that lets you see the Upload Course page from the prototype
export default function CreateQuizPage() {
    const router = useRouter();
    const supabase = createClient();

    //Check if user is logged in
    const { isLoggedIn, userName } = useUser();

    //State management
    const [files, setFiles] = useState<UploadedFile[]>([]);
    const [title, setTitle] = useState("");
    const [tagInput, setTagInput] = useState("");
    const [tags, setTags] = useState<string[]>([]);
    const [isPrivate, setIsPrivate] = useState(true)
    const [isPublic, setIsPublic] = useState(false);
    const [pastedText, setPastedText] = useState("");
    const [showPasteModal, setShowPasteModal] = useState(false);
    const [errorMessage, setErrorMessage] = useState("");
    const [previewFile, setPreviewFile] = useState<UploadedFile | null>(null);
    const [isLoadingQuiz, setIsLoadingQuiz] = useState(false);

    //File formatting
    const formatFileSize = (bytes: number) => {
        if (bytes < 1024) return bytes + " B";
        if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + " KB";
        return (bytes / (1024 * 1024)).toFixed(1) + " MB";
    };

    //File handling
    const handleFileSelect = (selectedFilesList: FileList) => {
        const selectedFiles = Array.from(selectedFilesList);
        const newUploadedFiles: UploadedFile[] = selectedFiles.map((file) => ({
            id: Math.random().toString(36).substr(2, 9),
            file,
            name: file.name,
            size: formatFileSize(file.size),
        }));
        setFiles((prev) => [...prev,
        ...newUploadedFiles]);
    };

    //Remove a file
    const handleRemoveFile = (id: string) => {
        setFiles((prev) => prev.filter((f) => f.id !== id));
    };

    // Add a new tag to the list
    const handleAddTag = () => {
        const trimmed = tagInput.trim();
        if (trimmed && !tags.includes(trimmed)) {
            setTags([...tags, trimmed]);
            setTagInput("");
        }
    };

    // Remove a tag
    const handleRemoveTag = (tagToRemove: string) => {
        setTags(tags.filter((t) => t !== tagToRemove));
    };

    // Trigger add on Enter key without submitting the entire form
    const handleTagKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
        if (e.key === "Enter") {
            e.preventDefault();
            handleAddTag();
        }
    };

    //Course upload section
    const handleGenerateCourse = async (e: React.FormEvent) => {
        e.preventDefault();

        if (!title.trim()) {
            setErrorMessage("Quiz title is required.");
            return;
        }
        if (files.length === 0) {
            setErrorMessage("Please upload at least one file or paste course text.");
            return;
        }
        setErrorMessage("");
        setIsLoadingQuiz(true);

        try {
            // Fetch authenticated user
            const { data: { user } } = await supabase.auth.getUser();
            if (!user) {
                setErrorMessage("You must be logged in to create a course.");
                setIsLoadingQuiz(false);
                return;
            }
            // Insert course into Supabase with
            const { data: courseData, error: courseError } = await supabase
                .from("courses")
                .insert({
                    user_id: user.id,
                    creator_name: userName || user.user_metadata?.username || "Community",
                    title: title.trim(),
                    tag: tags.length > 0 ? tags.join(", ") : null,
                    is_public: isPublic,
                })
                .select()
                .single();
            if (courseError) throw courseError;
            // Upload files to Supabase Storage & DB
            for (const fileObj of files) {
                const filePath = `${user.id}/${courseData.id}/${fileObj.name}`;
                const { error: uploadError } = await supabase.storage
                    .from("course-files")
                    .upload(filePath, fileObj.file, {
                        upsert: true,
                        contentType: fileObj.file.type || "application/pdf",
                    });
                if (uploadError) {
                    console.error("Storage upload error:", uploadError.message || uploadError);
                }
                await supabase.from("course_files").insert({
                    course_id: courseData.id,
                    name: fileObj.name,
                    size: fileObj.size,
                    file_path: filePath,
                });
            }
            // Call summary generation
            await fetch("/api/ai/summarise-course", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ courseId: courseData.id }),
            }).catch(console.error);
            router.push(`/quiz/${courseData.id}`);
        } catch (error: any) {
            console.error("Error uploading files:", error?.message || error?.details || JSON.stringify(error));
            setErrorMessage(error?.message || "Failed to upload files. Please try again.");
            setIsLoadingQuiz(false);
        }
    };

    const handleSavePastedText = (text: string) => {
        const file = new File([text], `Pasted_Note_${files.length + 1}.txt`, { type: "text/plain" });
        const newUploadedFile: UploadedFile = {
            id: Math.random().toString(36).substring(2, 9),
            file,
            name: file.name,
            size: formatFileSize(file.size),
        };
        setFiles((prev) => [...prev, newUploadedFile]);
        setPastedText("")
    };

    if (isLoadingQuiz) {
        return (
            <main className="min-h-screen bg-[#121212] flex flex-col items-center justify-center">
                <div className="relative w-24 h-24 mb-6">
                    <div
                        className="absolute inset-0 rounded-full animate-spin"
                        style={{
                            background: "conic-gradient(from 0deg, transparent 0%, #EDD1B0 40%, #EDD1B0 60%, transparent 100%)",
                            mask: "radial-gradient(farthest-side, transparent calc(100% - 6px), #000 calc(100% - 6px))",
                            WebkitMask: "radial-gradient(farthest-side, transparent calc(100% - 6px), #000 calc(100% - 6px))",
                            animationDuration: "1.2s",
                        }}
                    />
                </div>
                <p className="text-[#EDD1B0] text-lg font-semibold tracking-wide">
                    Generating Course...
                </p>
            </main>
        );
    }

    return (
        <main className="min-h-screen bg-[#121212] px-4 pb-12">
            <div className="mx-auto max-w-6xl">
                <Header userName={userName} isLoggedIn={isLoggedIn} />
                {/* Back Button */}
                <button
                    type="button"
                    onClick={() => router.back()}
                    className="mb-4 flex items-center gap-2 text-neutral-400 hover:text-[#EDD1B0] transition-colors"
                >
                    <ArrowLeftIcon className="h-4 w-4" />
                    Back to Dashboard
                </button>
                <div className="mt-4 flex flex-col gap-6 rounded-2xl border border-[#EDD1B0] bg-[#161616] p-6 lg:flex-row">
                    {/* File List Sidebar Component*/}
                    <FileSidebar
                        files={files}
                        onRemoveFile={handleRemoveFile}
                        onPreviewFile={setPreviewFile}
                    />
                    {/* File Preview Modal Component*/}
                    {previewFile && (
                        <FilePreviewModal
                            file={previewFile}
                            onClose={() => setPreviewFile(null)}
                        />
                    )}
                    {/*Main Form*/}
                    <form
                        onSubmit={handleGenerateCourse}
                        className="flex-1 flex flex-col items-center">
                        {/* File Dropzone Component */}
                        <FileDropzone
                            onFileSelect={handleFileSelect}
                            onOpenPasteModal={() => setShowPasteModal(true)} />
                        <div className="mt-8 w-full max-w-xl flex flex-col gap-4">
                            {errorMessage && (
                                <p className="text-xs text-red-400 text-center font-medium">
                                    {errorMessage}
                                </p>
                            )}
                            {/* Quiz Title */}
                            <div>
                                <label
                                    className="block mb-1 text-xs font-medium text-neutral-400">
                                    Quiz Title
                                    <span className="text-red-400">*</span>
                                </label>
                                <input
                                    type="text" required
                                    placeholder="Title"
                                    value={title}
                                    onChange={(e) => setTitle(e.target.value)}
                                    className="w-full rounded-xl border border-[#EDD1B0]/30 bg-[#1A1A1A] px-4 py-3 text-sm text-[#F8F9FA] placeholder:text-neutral-500 focus:border-[#EDD1B0] focus:outline-none" />
                            </div>
                            {/* Multi-Tag Input */}
                            <div>
                                <label className="block mb-1 text-xs font-medium text-neutral-400">
                                    Tags
                                </label>
                                <div className="flex gap-2">
                                    <input
                                        type="text"
                                        placeholder="Add tag (e.g. Tech, AI, Biology) and press Enter"
                                        value={tagInput}
                                        onChange={(e) => setTagInput(e.target.value)}
                                        onKeyDown={handleTagKeyDown}
                                        className="flex-1 rounded-xl border border-[#EDD1B0]/30 bg-[#1A1A1A] px-4 py-2.5 text-sm text-[#F8F9FA] placeholder:text-neutral-500 focus:border-[#EDD1B0] focus:outline-none"
                                    />
                                    <button
                                        type="button"
                                        onClick={handleAddTag}
                                        className="flex items-center justify-center rounded-xl border border-[#EDD1B0]/50 bg-[#EDD1B0]/10 px-3.5 text-[#EDD1B0] transition hover:bg-[#EDD1B0]/20 hover:scale-105"
                                        title="Add tag"
                                    >
                                        <PlusIcon className="h-5 w-5" />
                                    </button>
                                </div>
                                {/* Rendered Tag Chips with Remove (X) Button */}
                                {tags.length > 0 && (
                                    <div className="mt-2.5 flex flex-wrap gap-2">
                                        {tags.map((t) => (
                                            <span
                                                key={t}
                                                className="inline-flex items-center gap-1.5 rounded-lg border border-[#EDD1B0]/30 bg-[#EDD1B0]/15 px-3 py-1 text-xs font-medium text-[#EDD1B0]"
                                            >
                                                {t}
                                                <button
                                                    type="button"
                                                    onClick={() => handleRemoveTag(t)}
                                                    className="rounded p-0.5 text-[#EDD1B0]/70 hover:bg-[#EDD1B0]/30 hover:text-[#F8F9FA] transition"
                                                >
                                                    <XMarkIcon className="h-3.5 w-3.5" />
                                                </button>
                                            </span>
                                        ))}
                                    </div>
                                )}
                            </div>
                            {/* Course Privacy*/}
                            <div className="mt-2 flex items-center justify-center gap-8">
                                { /* Private Checkbox*/}
                                <label
                                    className="flex items-center gap-2 cursor-pointer text-sm text-[#F8F9FA]">
                                    <input
                                        type="checkbox"
                                        checked={isPrivate}
                                        onChange={() => {
                                            setIsPrivate(!isPrivate);
                                            if (!isPrivate) setIsPublic(false)
                                        }}
                                        className="h-4 w-4 rounded accent-[#EDD1B0] cursor.pointer" />
                                    <span>Private</span>
                                </label>
                                {/* Public Checkbox*/}
                                <label
                                    className={`flex items-center gap-2 cursor-pointer text-sm text-[#F8F9FA] 
                                        ${isLoggedIn ? "cursor-not-allowed" : "cursor-pointer"
                                        } `}
                                    title={!isLoggedIn ? "Log in required" : ""}>
                                    <input
                                        type="checkbox"
                                        disabled={!isLoggedIn}
                                        checked={isPublic}
                                        onChange={() => {
                                            if (!isLoggedIn) return;
                                            setIsPublic(!isPublic);
                                            if (!isPublic) setIsPrivate(false)
                                        }}
                                        className="h-4 w-4 rounded accent-[#EDD1B0] cursor.pointer" />
                                    <span>Public
                                        {!isLoggedIn &&
                                            <span className="text-[10px] text-neutral-500">
                                                (Log in required)</span>}
                                        {isPublic && (
                                            <p className="mt-2 text-[11px] text-[#EDD1B0]/80 italic">
                                                Please ensure you have the right or permission to share these study materials publicly.
                                            </p>
                                        )}
                                    </span>
                                </label>
                            </div>
                            {/* Generate Button */}
                            <button
                                type="submit"
                                className="mt-4 w-full rounded-full bg-[#EDD1B0] py-3 text-center text-sm font-semibold text-[#121212] transition hover:bg-[#E4C29C]">
                                Generate Course
                            </button>
                        </div>
                    </form>
                </div>
            </div>
            {/*Paste Text Modal*/}
            {showPasteModal && (
                <PasteTextModal
                    pastedText={pastedText}
                    onChangeText={setPastedText}
                    onSave={handleSavePastedText}
                    onClose={() => setShowPasteModal(false)}
                />
            )}
        </main>
    );
}