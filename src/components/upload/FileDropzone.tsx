import { useRef, useState } from "react";
import { Upload, FileText } from "lucide-react";

interface FileDropzoneProps {
    onFileSelect: (files: FileList) => void;
    onOpenPasteModal: () => void;
}

export function FileDropzone({ onFileSelect, onOpenPasteModal }: FileDropzoneProps) {
    const fileInputRef = useRef<HTMLInputElement>(null);
    const [isDragging, setIsDragging] = useState(false);

    //File pick selection
    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files.length > 0) {
            onFileSelect(e.target.files);
        }
    };

    //Drag Event
    const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
        e.preventDefault();
        e.stopPropagation();
        setIsDragging(true);
    };

    const handleDragLeave = (e: React.DragEvent<HTMLDivElement>) => {
        e.preventDefault();
        e.stopPropagation();
        setIsDragging(false);
    };

    const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
        e.preventDefault();
        e.stopPropagation();
        setIsDragging(false);

        if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
            onFileSelect(e.dataTransfer.files);
        }
    };

    return (
        <div
            onClick={() => fileInputRef.current?.click()}
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
            className={`w-full max-w-xl cursor-pointer rounded 2xl border-2 border-dashed bg-[#1A1A1A]/50 p-8 text-center transition-all ${isDragging
                ? "border-[#EDD1B0] bg-[#EDD1B0]/15 scale-[1.01]"
                : "border-neutral-700 bg-[#1A1A1A]/50 hover:border-[#EDD1B0]/60 hover:bg-[#1A1A1A]/25"
                }`}>
            <input
                ref={fileInputRef}
                type="file"
                multiple
                accept=".pdf,.txt,.docx,.md"
                onChange={handleChange}
                className="hidden"
            />
            <h2 className="text-xl font-medium text-[#F8F9FA]">
                {isDragging ? "Drop your files here" : "Upload your files"}
            </h2>
            <p className="mt-1 text-xs text-neutral-400">
                .pdf .docx .txt or .md only
            </p>
            <div className="mt-6 flex items-center justify-center gap-4">
                <button
                    type="button"
                    onClick={(e) => { e.stopPropagation(); fileInputRef.current?.click(); }}
                    className="flex items-center gap-2 rounded-full border border-[#EDD1B0]/70 bg-[#EDD1B0]/10 px-5 py-2 text-sm text-[#F8F9FA] transition hover:bg-[#EDD1B0]/20">
                    <Upload size={16} />
                    <span>Upload</span>
                </button>
                <button
                    type="button"
                    onClick={(e) => { e.stopPropagation(); onOpenPasteModal(); }}
                    className="flex items-center gap-2 rounded-full border border-[#EDD1B0]/70 bg-[#EDD1B0]/10 px-5 py-2 text-sm text-[#F8F9FA] transition hover:bg-[#EDD1B0]/20">
                    <FileText size={16} />
                    <span>Paste Text</span>
                </button>
            </div>
        </div>
    );
}