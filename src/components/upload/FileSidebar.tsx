import { XMarkIcon, EyeIcon } from "@heroicons/react/24/outline";

export interface UploadedFile {
    id: string;
    file: File;
    name: string;
    size: string;
}

interface FileSidebarProps {
    files: UploadedFile[];
    onRemoveFile: (id: string) => void;
    onPreviewFile?: (file: UploadedFile) => void;
}

//What you see once you upload any files
export function FileSidebar({ files, onRemoveFile, onPreviewFile }: FileSidebarProps) {
    return (
        <div className="w-full lg:w-72 shrink-0 border-b border-[#EDD1B0] pb-6 lg:border-b-0 lg:border-r lg:pr-6 lg:pb-0">
            <h3 className="mb-4 text-lg font-semibold text-[#F8F9FA]">
                Uploaded Files ({files.length})
            </h3>
            {files.length === 0 ? (
                <div className="rounded-xl border border-dashed border-neutral-800 p-6 text-center text-xs text-neutral-500">
                    No files uploaded yet. Select files using the dropzone.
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
                                <button
                                    type="button"
                                    onClick={() => onRemoveFile(file.id)}
                                    className="text-neutral-400 hover:text-red-400 transition">
                                    <XMarkIcon className="h-4 w-4" />
                                </button>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    )
}