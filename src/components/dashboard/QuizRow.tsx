import { ChevronRight } from "lucide-react";
import type { Quiz } from "@/src/types/quiz";
import { QuizCard } from "./QuizCard";
import { CreateQuizCard } from "./CreateQuizCard";

interface QuizRowProps {
    title: string;
    quizzes: Quiz[];
    showCreateCard?: boolean;
}

//Display that shows all the quiz courses in a row.
export function QuizRow({ title, quizzes, showCreateCard = false }: QuizRowProps) {
    return (
        <section className="border-b border-neutral-800 py-8">
            <h2 className="mb-4 text-2xl">{title}</h2>
            <div className="flex items-center gap-4">
                <div className="flex flex-1 gap-4 overflow-x-auto p-2 m-2">
                    {showCreateCard && <CreateQuizCard />}
                    {quizzes.map((quiz) => (
                        <QuizCard key={quiz.id} quiz={quiz} />
                    ))}
                </div>
                <button
                    type="button"
                    aria-label={`View all ${title.toLowerCase()}`}
                    className="flex h-10 w-10 shrink-0 items-center justify-center rounded-md border border-[#EDD1B0]/70 text-[#F8F9FA]"
                ><ChevronRight size={20} />
                </button>
            </div>
        </section>
    );
}