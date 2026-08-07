import Link from "next/link";
import type { Quiz } from "@/src/types/quiz";
import { useSearchParams } from "next/navigation";

interface QuizCardProps {
    quiz: Quiz;
}

// A quiz card component that displays information about a quiz
export function QuizCard({ quiz }: QuizCardProps) {
    const searchParams = useSearchParams();
    const query = searchParams?.toString();
    const quizHref = query ? `/quiz/${quiz.id}?${query}` : `/quiz/${quiz.id}`;
    return (
        <Link
            href={quizHref}
            className="flex w-full flex-col justify-between rounded-xl border border-[#EDD1B0]/70 bg-[#EDD1B0]/10 p-5 min-h-[175px] transition hover:scale-[1.02] hover:bg-[#EDD1B0]/20"
        >
            {/*Title*/}
            <div className="h-12 flex items-start">
                <h3 className="text-base font-medium text-[#F8F9FA]">{quiz.title}</h3>
                {/*Tag*/}
            </div>
            {/*Confidence Score*/}
            <p className="mt-2 text-sm text-[#F8F9FA]/80">
                {quiz.confidenceScore !== null
                    ? `Confidence Score: ${quiz.confidenceScore}%`
                    : "Confidence Score: N/A"}
            </p>
            {/*Last updated*/}
            <p className="mt-6 text-xs text-neutral-500">
                Last Updated: {quiz.lastUpdated}
            </p>
            <div className="mt-2">
                {quiz.tag ? (
                    <span className="inline-block rounded-md bg-[#EDD1B0]/15 px-2.5 py-0.5 text-[11px] font-medium-text-[#EDD1B0]">
                        {quiz.tag}
                    </span>
                ) : (
                    <span className="mt-2 inline-block text-xs text-neutral-500 italic">
                        No tag
                    </span>
                )}
            </div>
        </Link>
    )
}