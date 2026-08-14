import Link from "next/link";
import type { Quiz } from "@/src/types/quiz";
import { useSearchParams } from "next/navigation";

interface QuizCardProps {
    quiz: Quiz;
}

// A quiz card component that displays information about a quiz
export function QuizCard({ quiz }: QuizCardProps) {

    const tagsList = quiz.tags;
    const visibleTags = tagsList.slice(0, 2);
    const remainingCount = tagsList.length - visibleTags.length;

    return (
        <Link
            href={`/quiz/${quiz.id}`}
            className="flex w-full flex-col justify-between rounded-xl border border-[#EDD1B0]/70 bg-[#EDD1B0]/10 p-5 min-h-[175px] transition hover:scale-[1.02] hover:bg-[#EDD1B0]/20"
        >
            <div className="h-12 flex items-start">
                <h3 className="text-base font-medium text-[#F8F9FA]">{quiz.title}</h3>
            </div>
            <p className="mt-2 text-sm text-[#F8F9FA]/80">
                {quiz.confidenceScore !== null
                    ? `Confidence Score: ${quiz.confidenceScore}%`
                    : "Confidence Score: N/A"}
            </p>
            <div className="mt-4 flex items-center justify-between text-xs text-neutral-400">
                <span className="truncate max-w-[150px]">
                    By: <span className="text-[#EDD1B0]/90">{quiz.uploadedBy || "Community"}</span>
                </span>
                <span className="text-[11px] text-neutral-500">{quiz.lastUpdated}</span>
            </div>
            <div className="mt-2 flex flex-wrap items-center gap-1.5">
                {visibleTags.length > 0 ? (
                    <>
                        {visibleTags.map((tag, idx) => (
                            <span
                                key={idx}
                                className="inline-block rounded-md bg-[#EDD1B0]/15 px-2 py-0.5 text-[11px] font-medium text-[#EDD1B0]"
                            >
                                {tag}
                            </span>
                        ))}
                        {remainingCount > 0 && (
                            <span
                                title={tagsList.slice(2).join(", ")}
                                className="inline-block rounded-md bg-neutral-800 px-1.5 py-0.5 text-[10px] font-medium text-neutral-400"
                            >
                                +{remainingCount}
                            </span>
                        )}
                    </>
                ) : (
                    <span className="text-xs text-neutral-500 italic">No tag</span>
                )}
            </div>
        </Link>
    )
}