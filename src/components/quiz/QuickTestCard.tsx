"use client";

import { BoltIcon } from "@heroicons/react/24/outline";

interface QuickTestCardProps {
    onClick: () => void;
}

export function QuickTestCard({ onClick }: QuickTestCardProps) {
    return (
        <button
            onClick={onClick}
            type="button"
            className="flex w-full min-h-[160px] flex-col items-center justify-center rounded-xl border border-[#EDD1B0] bg-[#EDD1B0] p-6 transition hover:scale-[1.02] hover:bg-[#E4C29C] text-center group">
            <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-[#121212] text-[#EDD1B0]">
                <BoltIcon className="h-6 w-6" />
            </div>
            <span className="text-base font-semibold text-[#121212]">
                Quick Test
            </span>
        </button>
    );
}