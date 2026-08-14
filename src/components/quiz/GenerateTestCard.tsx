"use client";

import { PlusIcon } from "@heroicons/react/24/outline";

interface GenerateTestCardProps {
    onClick: () => void;
}

export function GenerateTestCard({ onClick }: GenerateTestCardProps) {
    return (
        <button
            onClick={onClick}
            type="button"
            className="flex w-full min-h-[160px] flex-col items-center justify-center rounded-xl border border-[#EDD1B0]/60 bg-[#EDD1B0]/5 p-6 transition hover:scale-[1.02] hover:bg-[#EDD1B0]/15 hover:border-[#EDD1B0] text-center group">
            <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-[#EDD1B0]/20 text-[#EDD1B0] group-hover:bg-[#EDD1B0] group-hover:text-[#121212] transition-colors">
                <PlusIcon className="h-6 w-6" />
            </div>
            <span className="text-base font-semibold text-[#F8F9FA]">
                Custom Test
            </span>
        </button>
    );
}