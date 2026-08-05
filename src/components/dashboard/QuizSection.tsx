"use client";

import { useState } from "react";
import type { Quiz } from "@/src/types/quiz";
import { QuizCard } from "./QuizCard";
import { CreateQuizCard } from "./CreateQuizCard";
import { Search } from "lucide-react";

interface QuizSectionProps {
    myQuizzes: Quiz[];
    featuredQuizzes: Quiz[];
}

export function QuizSection({ myQuizzes, featuredQuizzes }: QuizSectionProps) {
    const [activeTab, setActiveTab] = useState<"my" | "featured">("my");

    const [searchQuery, setSearchQuery] = useState("");

    //Base quiz list without any filters or search bars
    const baseQuizzes = activeTab == "my" ? myQuizzes : featuredQuizzes;

    // Logic for filtering quizzes through a search query 
    const filteredQuizzes = baseQuizzes.filter((quiz) =>
        quiz.title.toLowerCase().includes(searchQuery.toLowerCase().trim())
    );

    return (
        <section className="py-8">
            {/* Navigation Header */}
            <div className="mb-6 flex items-center gap-4 border-b border-neutral-800 pb-4">
                {/* Toggle Quiz Type (My quizzes or featured)*/}
                <button
                    type="button"
                    onClick={() => setActiveTab("my")}
                    className={`text-2xl font-semibold transition-colors ${activeTab === "my" ? "text-[#F8F9FA] underline decoration-[#EDD1B0] underline-offset-8" : "text-neutral-500 hover:text-neutral-300"}`}>
                    My Quizzes
                </button>
                <button
                    type="button"
                    onClick={() => setActiveTab("featured")}
                    className={`text-2xl font-semibold transition-colors ${activeTab === "featured" ? "text-[#F8F9FA] underline decoration-[#EDD1B0] underline-offset-8" : "text-neutral-500 hover:text-neutral-300"}`}>
                    Featured Quizzes
                </button>
                {/* Quiz Search Bar */}
                <div className="relative w-full sm:w-64 sm:ml-auto">
                    <Search
                        size={18}
                        className="absolute left-3 top-1/2 -translate-y-1/2 text-neutral-400" />
                    <input
                        type="text"
                        placeholder="Search Quizzes..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="w-full rounded-xl border-border-[#EDD1B0]/30 bg-[#1A1A1A] py-2 pl-9 pr-4 text-sm text-[#F8F9FA] placeholder:text-neutral-500 focus:border-[#EDD1B0] focus:outline-none" />
                </div>
            </div>
            {/* Grid quiz card display*/}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
                {activeTab === "my" &&
                    <>
                        <CreateQuizCard />
                        {myQuizzes.map((quiz) => (
                            <QuizCard key={quiz.id} quiz={quiz} />
                        ))}
                    </>
                }
                {activeTab === "featured" &&
                    featuredQuizzes.map((quiz) => (
                        <QuizCard key={quiz.id} quiz={quiz} />
                    ))
                }
            </div>

        </section>
    );
}