import Link from "next/link";
import { Plus } from "lucide-react";

// A quiz card component that lets you create a new quiz
export function CreateQuizCard() {
    return (
        <Link
            href="/upload"
            className="flex w-56 shrink-0 flex-col items-center justify-center rounded-lg border border-[#EDD1B0]/70 bg-[#EDD1B0]/10 p-4 text-white transition hover:scale-[1.02] hover:bg-[#EDD1B0]/20"
        >
            <span className="flex h-10 w-10 items-center justify-center rounded-full bg-[#EDD1B0]/20 text-[#F8F9FA]">
                <Plus size={20} />
            </span>
            <span className="mt-2 text-sm">Create a new quiz</span>
        </Link>
    );
}