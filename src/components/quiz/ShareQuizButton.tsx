"use client";
import { useState } from "react";
import { ShareIcon, CheckIcon, LockClosedIcon } from "@heroicons/react/24/outline";
interface ShareQuizButtonProps {
    courseId: string;
    isPublic: boolean;
}
export function ShareQuizButton({ courseId, isPublic }: ShareQuizButtonProps) {
    const [copied, setCopied] = useState(false);
    const handleShare = async () => {
        if (!isPublic) return;
        const shareUrl = `${window.location.origin}/quiz/${courseId}`;
        // Web Share API (mobile/modern browsers)
        if (navigator.share) {
            try {
                await navigator.share({
                    title: "Check out this course on GenQ!",
                    url: shareUrl,
                });
                return;
            } catch (err) {
                // User cancelled or browser rejected web share fallback to clipboard
            }
        }
        // Clipboard fallback
        try {
            await navigator.clipboard.writeText(shareUrl);
            setCopied(true);
            setTimeout(() => setCopied(false), 2000);
        } catch (err) {
            console.error("Failed to copy link:", err);
        }
    };
    // If private: show disabled button with lock icon
    if (!isPublic) {
        return (
            <button
                type="button"
                disabled
                title="Private courses cannot be shared. Make your course public first to share."
                className="inline-flex items-center gap-1.5 rounded-full border border-neutral-800 bg-neutral-900/50 px-3 py-1.5 text-xs text-neutral-500 cursor-not-allowed opacity-60">
                <LockClosedIcon className="h-3.5 w-3.5" />
                <span>Private Course</span>
            </button>
        );
    }
    // If public: show share button
    return (
        <button
            type="button"
            onClick={handleShare}
            className="inline-flex items-center gap-1.5 rounded-full border border-neutral-700 bg-neutral-900/80 px-3 py-1.5 text-xs text-neutral-300 transition hover:border-[#EDD1B0] hover:text-[#EDD1B0]">
            {copied ? (
                <>
                    <CheckIcon className="h-3.5 w-3.5 text-emerald-400" />
                    <span className="text-emerald-400 font-semibold">Link Copied!</span>
                </>
            ) : (
                <>
                    <ShareIcon className="h-3.5 w-3.5" />
                    <span>Share</span>
                </>
            )}
        </button>
    );
}