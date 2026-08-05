import Link from "next/link";
import { Plus } from "lucide-react";
import { useSearchParams } from "next/navigation";

// A quiz card component that lets you create a new quiz
export function CreateQuizCard() {
    const searchParams = useSearchParams();
    const query = searchParams?.toString();
    const uploadHref = query ? `/upload?${query}` : "/upload";
    return (
        <Link
            href={uploadHref}
            className="flex w-56 shrink-0 flex-col items-center justify-center rounded-lg border border-[#EDD1B0]/70 bg-[#EDD1B0]/10 p-4 transition hover:scale-[1.02] hover:bg-[#EDD1B0]/20"
        >
            <span className="flex h-10 w-10 items-center justify-center rounded-full bg-[#EDD1B0]/20 text-[#F8F9FA]">
                <Plus size={20} />
            </span>
            <span className="mt-2 text-sm">Create a new quiz</span>
        </Link>
    );
}