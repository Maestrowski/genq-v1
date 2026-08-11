"use client";

import { TrashIcon, XMarkIcon } from "@heroicons/react/24/outline";

interface DeleteConfirmModalProps {
    title: string;
    onConfirm: () => void;
    onClose: () => void;
    isDeleting?: boolean;
}

export function DeleteConfirmModal({ title, onConfirm, onClose, isDeleting = false, }: DeleteConfirmModalProps) {
    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm">
            <div className="w-full max-w-md rounded-2xl border border-red-500/30 bg-[#161616] p-6 shadow-2xl">
                <div className="flex items-center justify-between pb-4 border-border-neutral-800">
                    <div className="flex items-center gap-3">
                        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-red-500/10 text-red-400">
                            <TrashIcon className="h-5 w-5" />
                        </div>
                        <h3 className="text-lg font-bold text-[#F8F9FA]">Delete Course</h3>
                    </div>
                    <button
                        type="button"
                        onClick={onClose}
                        className="rounded-lg p-1.5 text-neutral-400 hover:bg-neutral-800 hover:text-white transition">
                        <XMarkIcon className="h-5 w-5" />
                    </button>
                </div>
                <div className="py-5">
                    <p className="text-sm text-neutral-300 leading-relaxed">
                        Are you sure you want to delete
                        <strong className="text-[#EDD1B0]">
                            {" " + title}
                        </strong>?
                    </p>
                    <p className="mt-2 text-xs text-neutral-400">
                        This action cannot be undone and all quizzes and files uploaded will be permanently removed
                    </p>
                </div>
                <div className="flex items-center justify-end gap-3 pt-4 border-t border-neutral-800">
                    <button
                        type="button"
                        onClick={onClose}
                        disabled={isDeleting}
                        className="rounded-lg border border-neutral-700 bg-neutral-900 px-4 py-2 text-sm font-medium text-neutral-200 hover:bg-neutral-800 hover:text-white transition"
                    >
                        Cancel
                    </button>
                    <button
                        type="button"
                        onClick={onConfirm}
                        disabled={isDeleting}
                        className="rounded-lg bg-red-600 px-4 py-2 text-sm font-medium text-white hover:bg-red-700 hover:text-white transition disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                        {isDeleting ? "Deleting..." : "Delete Course"}
                    </button>
                </div>
            </div>
        </div>
    )
}