"use client";

import { XMarkIcon, DocumentTextIcon, DocumentIcon } from "@heroicons/react/24/outline";
import type { CourseFileItem } from "@/src/types/course";

interface CourseFilePreviewModalProps {
    file: CourseFileItem;
    onClose: () => void;
}

//The box in which you can preview the files you have uploaded and are generated. 
export function CourseFilePreviewModal({ file, onClose }: CourseFilePreviewModalProps) {
    const fileExtension = file.name.split(".").pop()?.toLowerCase() || "";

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
                <div className="mt-4 flex-1 overflow-y-auto rounded-xl border border-neutral-800 bg-[#121212] p-4 min-h-[350px]">
                    {file.content ? (
                        <pre className="whitespace-pre-wrap text-xs text-[#F8F9FA]/90 leading-relaxed">
                            {file.content}
                        </pre>
                    ) : file.url ? (
                        <iframe
                            src={file.url}
                            title={file.name}
                            className="h-[450px] w-full rounded-lg border-0 bg-white" />
                    ) : (
                        <div className="py-16 text-center text-xs text-neutral-400">
                            <p className="text-sm font-medium text-[#F8F9FA] mb-1">
                                {file.name}
                            </p>
                            <p>No preview content stored here</p>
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