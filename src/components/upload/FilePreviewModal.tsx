"use client";

import { useState, useEffect } from "react";
import { XMarkIcon, DocumentTextIcon, DocumentIcon } from "@heroicons/react/24/outline";
import type { UploadedFile } from "./FileSidebar";

interface FilePreviewModalProps {
    file: UploadedFile;
    onClose: () => void;
}

//The box where you read your uploaded material in a preview section that can be toggled on/off.
export function FilePreviewModal({ file, onClose }: FilePreviewModalProps) {
    const [textContent, setTextContent] = useState<string | null>(null);
    const [pdfUrl, setPdfUrl] = useState<string | null>(null);
    const [loading, setLoading] = useState(true);
    const fileExtension = file.name.split(".").pop()?.toLowerCase() || "";
    const isTextFile = ["txt", "md"].includes(fileExtension)

    //Logic for previewing uploaded files.
    useEffect(() => {
        setLoading(true);
        //Check if the uploaded file is text based.
        if (isTextFile) {
            //A preview format for text-based files (.txt .md or pasted text files)
            const reader = new FileReader();
            reader.onload = (e) => {
                setTextContent(e.target?.result as string);
                setLoading(false);
            };
            reader.readAsText(file.file);
            //A preview format for PDF files.
        } else if (fileExtension === "pdf") {
            //Fetch the URL from the uploaded file.
            const url = URL.createObjectURL(file.file);
            setPdfUrl(url);
            setLoading(false);
            return () => URL.revokeObjectURL(url);
        } else {
            setLoading(false);
        }
    }, [file, fileExtension, isTextFile]);

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm">
            <div className="flex max-h-[85vh] w-full max-w-4xl flex-col rounded-2xl border border-[#EDD1B0]/40 bg-[#1A1A1A] p-6 shadow-2xl">
                <div className="flex items-center justify-between pb-4 border-b border-[#EDD1B0]">
                    <div className="flex items-center gap-3 truncate pr-4">
                        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#EDD1B0]/10 text-[#EDD1B0]">
                            {fileExtension === "pdf"
                                ? <DocumentIcon className="h-4 w-4" />
                                : <DocumentTextIcon className="h-4 w-4" />}
                        </div>
                        <div className="truncate">
                            <h3 className="truncate text-base font-semibold text-[#F8F9FA]">{file.name}</h3>
                            <p className="text-xs text-neutral-400">{file.size}</p>
                        </div>
                    </div>
                    <button
                        type="button"
                        onClick={onClose}
                        className="rounded-lg p-1.5 text-neutral-400 transition hover:bg-neutral-800 hover:text-white">
                        <XMarkIcon className="h-5 w-5" />
                    </button>
                </div>
                <div className="mt-4 flex-1 overflow-y-auto rounded-xl border border-neutral-800 bg-[#121212] p-4">
                    {loading ? (
                        <div className="py-12 text-center text-xs text-neutral-400">
                            Loading Preview...
                        </div>
                    ) : textContent !== null ? (
                        <pre className="whitespace-pre-wrap font-sans text-xs text-[#F8F9FA]/90 leading-relaxed">
                            {textContent || "{Empty file}"}
                        </pre>
                    ) : pdfUrl ? (
                        <iframe
                            src={pdfUrl}
                            title={file.name}
                            className="h-[450px] w-full rounded-lg border-0" />
                    ) : (
                        <div className="py-12 text-center text-xs text-neutral-400">
                            Preview unavailable for .{fileExtension} files.
                        </div>
                    )}
                </div>
                <div className="mt-4 flex justify-end">
                    <button
                        type="button"
                        onClick={onClose}
                        className="rounded-full bg-[#EDD1B0] px-5 py-2 text-xs font-semibold text-[#121212] transition hover:bg-[#E4C29C]">
                        Close Preview
                    </button>
                </div>
            </div>
        </div>
    );
}