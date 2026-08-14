"use client";

import { useRef } from "react";
import { EyeIcon, PlusIcon } from "@heroicons/react/24/outline";
import { CourseFileItem } from "@/src/types/course";

interface SidebarProps {
    files: CourseFileItem[];
    onAddFiles?: (files: FileList) => void;
    onPreviewFile?: (file: CourseFileItem) => void;
}

//The left side of the course page once you upload the files to generate the course.
//You can upload files even after generating the course.
export function Sidebar({ files, onAddFiles, onPreviewFile }: SidebarProps) {
    const fileInputRef = useRef<HTMLInputElement>(null);

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files.length > 0) {
            onAddFiles?.(e.target.files);
            e.target.value = "";
        }
    };
    return (
        <div className="w-full lg:w-80 shrink-0 border-b border-[#EDD1B0] pb-6 lg:border-b-0 lg:border-r lg:pr-6 lg:pb-0">
            <div className="mb-4 flex items-center justify-between">
                <h3 className="text-lg font-semibold text-[#F8F9FA]">
                    Uploaded Files ({files.length})
                </h3>
                {onAddFiles && (
                    <>
                        <input
                            type="file"
                            multiple
                            accept=".pdf, .docx, .txt, .md"
                            ref={fileInputRef}
                            onChange={handleFileChange}
                            className="hidden"
                        />
                        <button
                            type="button"
                            onClick={() => fileInputRef.current?.click()}
                            title="Add files"
                            className="flex items-center gap-1 rounded-lg border border-[#EDD1B0]/50 bg-[#EDD1B0]/10 px-2 py-1 text-xs text-[#EDD1B0] transition hover:bg-[#EDD1B0]/20">
                            <PlusIcon className="h-4 w-4" />
                            <span>Add</span>
                        </button>
                    </>
                )}
            </div>
            {files.length === 0 ? (
                <div className="rounded-xl border border-dashed border-[#EDD1B0] p-6 text-center text-xs text-neutral-500">
                    No files uploaded yet.
                </div>
            ) : (
                <div className="flex flex-col gap-2 max-h-[400px] overflow-y-auto pr-1">
                    {files.map((file) => (
                        <div
                            key={file.id}
                            className="flex items-center justify-between rounded-lg border border-[#EDD1B0]/30 bg-[#1A1A1A] p-3 text-sm text-[#F8F9FA]">
                            <div
                                onClick={() => onPreviewFile?.(file)}
                                className="min-w-0 flex-1 truncate pr-2">
                                <p className="truncate font-medium text-xs text-[#F8F9FA]">
                                    {file.name}
                                </p>
                                <p className="text-[10px] text-neutral-500">{file.size}</p>
                            </div>
                            <div className="flex items-center gap-1.5 shrink-0">
                                {onPreviewFile && (
                                    <button
                                        type="button"
                                        title="Preview file"
                                        onClick={() => onPreviewFile(file)}
                                        className="text-neutral-400 hover:text-blue-400 transition">
                                        <EyeIcon className="h-4 w-4" />
                                    </button>
                                )}
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    )
}