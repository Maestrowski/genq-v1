"use client";
import { useState } from "react";
import type { ExistingTest } from "@/src/types/course";
import { ShareIcon, CheckIcon } from "@heroicons/react/24/outline";
interface ExistingTestCardProps {
    test: ExistingTest;
    courseId?: string;
    isPublic?: boolean;
    onStartQuiz?: (id: string) => void;
    onViewHistory?: (id: string) => void;
    onRetake?: (id: string) => void;
}
export function ExistingTestCard({
    test,
    courseId,
    isPublic,
    onStartQuiz,
    onViewHistory,
    onRetake,
}: ExistingTestCardProps) {
    const [copied, setCopied] = useState(false);
    const shortId = test.id ? test.id.slice(0, 6) : "";
    const handleShareTest = async (e: React.MouseEvent) => {
        e.stopPropagation();
        if (!courseId) return;
        const testShareUrl = `${window.location.origin}/quiz/${courseId}/test/${test.id}`;
        // Mobile / Web Share API
        if (navigator.share) {
            try {
                await navigator.share({
                    title: `Take ${test.title} on GenQ!`,
                    url: testShareUrl,
                });
                return;
            } catch (err) {
                // Fallback to clipboard if cancelled or unsupported
            }
        }
        // Clipboard fallback
        try {
            await navigator.clipboard.writeText(testShareUrl);
            setCopied(true);
            setTimeout(() => setCopied(false), 2000);
        } catch (err) {
            console.error("Failed to copy test link:", err);
        }
    };
    return (
        <div className="flex w-full min-h-[170px] flex-col justify-between rounded-xl border border-[#EDD1B0]/40 bg-[#1A1A1A] p-5 transition hover:border-[#EDD1B0]">
            <div>
                <div className="flex items-center justify-between">
                    <h4 className="text-base font-medium text-[#F8F9FA]">{test.title}</h4>
                    <div className="flex items-center gap-1.5">
                        {shortId && (
                            <span
                                title={`Full Test ID: ${test.id}`}
                                className="rounded bg-neutral-800/80 px-2 py-0.5 font-mono text-[10px] font-medium text-[#EDD1B0]/80 border border-neutral-700"
                            >
                                #{shortId}
                            </span>
                        )}
                        {/* Share Button (Only on Public Courses) */}
                        {isPublic && (
                            <button
                                type="button"
                                onClick={handleShareTest}
                                title="Share direct link to this test"
                                className="flex items-center gap-1 rounded bg-neutral-800/80 px-2 py-0.5 text-[10px] text-neutral-300 border border-neutral-700 transition hover:border-[#EDD1B0] hover:text-[#EDD1B0]"
                            >
                                {copied ? (
                                    <>
                                        <CheckIcon className="h-3 w-3 text-emerald-400" />
                                        <span className="text-emerald-400 font-semibold">Copied!</span>
                                    </>
                                ) : (
                                    <>
                                        <ShareIcon className="h-3 w-3" />
                                        <span>Share</span>
                                    </>
                                )}
                            </button>
                        )}
                    </div>
                </div>
                <p className="mt-1 text-[11px] text-neutral-500">
                    Created on {test.dateCreated}
                </p>
                <p className="text-[11px] text-neutral-400">
                    Created by: <span className="text-[#EDD1B0]/90">{test.createdBy || "Community"}</span>
                </p>
            </div>
            <div className="mt-4 flex items-center justify-between gap-2">
                {test.isCompleted ? (
                    <>
                        <button
                            type="button"
                            onClick={() => onViewHistory?.(test.id)}
                            className="flex-1 rounded-full border border-[#EDD1B0]/60 bg-transparent py-2 text-xs text-[#F9F8FA] transition hover:bg-[#EDD1B0]/20"
                        >
                            View progress
                        </button>
                        <button
                            type="button"
                            onClick={() => onRetake?.(test.id)}
                            className="flex-1 rounded-full border border-[#EDD1B0] bg-transparent py-1.5 text-xs text-[#F8F9FA] transition hover:bg-[#EDD1B0]/20"
                        >
                            Retake Quiz
                        </button>
                    </>
                ) : (
                    <button
                        type="button"
                        onClick={() => onStartQuiz?.(test.id)}
                        className="flex-1 rounded-full border border-[#EDD1B0] bg-transparent py-1.5 text-xs text-[#F8F9FA] transition hover:bg-[#EDD1B0]/20"
                    >
                        Start Quiz
                    </button>
                )}
            </div>
        </div>
    );
}