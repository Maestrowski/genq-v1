"use client";

import { useState, useEffect } from "react";
import { X, FileText, File } from "lucide-react";
import type { UploadedFile } from "./FileSidebar";

interface FilePreviewModalProps {
    file: UploadedFile;
    onClose: () => void;
}

export function FilePreviewModal({ file, onClose }: FilePreviewModalProps) {
    const [textContent, setTextContent] = useState<string | null>(null);
    const [pdfUrl, setPdfUrl] = useState<string | null>(null);
    const [loading, setLoading] = useState(true);
    const fileExtension = file.name.split(".").pop()?.toLowerCase() || "";
    useEffect(() => {
        setLoading(true);
        if (fileExtension === "txt" || fileExtension === "md" || file.file.type === "text/plain") {
            //Read .txt file contents
            const reader = new FileReader();
            reader.onload = (e) => {
                setTextContent(e.target?.result as string);
                setLoading(false);
            };
            reader.readAsText(file.file);
        } else if (fileExtension === "pdf") {
            //Object URL for PDF preview
            const url = URL.createObjectURL(file.file);
            setPdfUrl(url);
            setLoading(false);
            return () => URL.revokeObjectURL(url);
        } else {
            setLoading(false);
        }
    }, [file, fileExtension]);

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm">
            <div className="flex max-h-[85vh] w-full max-w-4xl flex-col rounded-2xl border border-[#EDD1B0]/40 bg-[#1A1A1A] p-6 shadow-2xl">
                {/*Modal Header */}
                <div className="flex items-center justify-between pb-4 border-b border-[#EDD1B0] pb-4">
                    <div className="flex items-center gap-3 truncate pr-4">
                        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#EDD1B0]/10 text-[#EDD1B0]">
                            {fileExtension === "pdf" ? <File size={20} /> : <FileText size={20} />}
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
                        <X size={20} />
                    </button>
                </div>
                {/*Modal Content */}
                <div className="mt-4 flex-1 overflow-y-auto rounded-xl border border-neutral-800 bg-[#121212] p-4">
                    {loading ? (
                        <div className="py-12 text-center text-xs text-neutral-400">
                            Loading Preview...
                        </div>
                    ) : textContent != null ? (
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
                {/*Footer */}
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