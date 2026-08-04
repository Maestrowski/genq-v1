import Link from "next/link";
import type { Quiz } from "@/src/types/quiz";

interface QuizCardProps {
    quiz: Quiz;
}

// A quiz card component that displays information about a quiz
export function QuizCard({ quiz }: QuizCardProps) {
    return (
        <Link
            href={`/quiz/${quiz.id}`}
            className="flex w-56 shrink-0 flex-col justify-between rounded-lg border border-[#EDD1B0]/70 bg-[#EDD1B0]/10 p-4 transition hover:scale-[1.02] hover:bg-[#EDD1B0]/20"
        >
            <div className="h-12 flex items-start">
                <h3 className="text-base font-medium text-[#F8F9FA]">{quiz.title}</h3>
            </div>
            <p className="mt-2 text-sm text-[#F8F9FA]/80">
                {quiz.confidenceScore !== null
                    ? `Confidence Score: ${quiz.confidenceScore}%`
                    : "Confidence Score: N/A"}
            </p>
            <p className="mt-6 text-xs text-neutral-500">
                Last Updated: {quiz.lastUpdated}
            </p>
        </Link>
    )
}