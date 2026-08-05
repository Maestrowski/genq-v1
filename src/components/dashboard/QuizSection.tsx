"use client";

import { useState, useEffect } from "react";
import type { Quiz } from "@/src/types/quiz";
import { QuizCard } from "./QuizCard";
import { CreateQuizCard } from "./CreateQuizCard";
import { Search, Filter } from "lucide-react";

interface QuizSectionProps {
    myQuizzes: Quiz[];
    publicQuizzes: Quiz[];
}

export function QuizSection({ myQuizzes, publicQuizzes }: QuizSectionProps) {
    const [activeTab, setActiveTab] = useState<"my" | "public">("my");
    const [searchQuery, setSearchQuery] = useState("");
    const [selectedTag, setSelectedTag] = useState<string>("All");
    const [isFilterOpen, setIsFilterOpen] = useState(false);
    const [customQuizzes, setCustomQuizzes] = useState<Quiz[]>([]);

    //Load newly generated quizzes from localStorage on load
    useEffect(() => {
        const saved = localStorage.getItem("gen_quiz");
        if (saved) {
            try {
                const parsed = JSON.parse(saved);
                const validQuizzes = parsed.filter((q: Quiz) => q.title && q.title.trim() !== "");
                setCustomQuizzes(validQuizzes);
            } catch (e) {
                console.error("Failed to parse saved quizzes", e);
            }
        }
    }, []);

    //All my quizzes (newly + original)
    const allMyQuizzes = [...customQuizzes, ...myQuizzes];

    const allPublicQuizzes = [
        ...customQuizzes.filter((q: any) => q.isPublic),
        ...publicQuizzes,
    ]

    //Base quiz list without any filters or search bars
    const baseQuizzes = activeTab == "my" ? allMyQuizzes : allPublicQuizzes;

    //Extract tags from the tab quizzes
    const availableTags = ["All", ...Array.from(new Set(baseQuizzes.map((q) => q.tag).filter(Boolean))) as string[]];

    // Logic for filtering quizzes through a search query 
    const filteredQuizzes = baseQuizzes.filter((quiz) => {
        const matchesSearch =
            quiz.title.toLowerCase().includes(searchQuery.toLowerCase().trim());
        const matchesTag = selectedTag === "All" || quiz.tag === selectedTag;
        return matchesSearch && matchesTag;
    }
    );

    const handleDeleteQuiz = (id: string) => {
        const updated = customQuizzes.filter((q) => q.id !== id);
        setCustomQuizzes(updated);
        localStorage.setItem("gen_quiz", JSON.stringify(updated));
    };

    return (
        <section className="py-8">
            {/* Navigation Header */}
            <div className="mb-6 flex items-center gap-4 border-b border-neutral-800 pb-4">
                {/* Toggle Quiz Type (My quizzes or public)*/}
                <button
                    type="button"
                    onClick={() => {
                        setActiveTab("my");
                        setSelectedTag("All");
                    }}
                    className={`text-2xl font-semibold transition-colors ${activeTab === "my" ? "text-[#F8F9FA] underline decoration-[#EDD1B0] underline-offset-8" : "text-neutral-500 hover:text-neutral-300"}`}>
                    My Quizzes
                </button>
                <button
                    type="button"
                    onClick={() => {
                        setActiveTab("public");
                        setSelectedTag("All");
                    }}
                    className={`text-2xl font-semibold transition-colors ${activeTab === "public" ? "text-[#F8F9FA] underline decoration-[#EDD1B0] underline-offset-8" : "text-neutral-500 hover:text-neutral-300"}`}>
                    Public Quizzes
                </button>
                {/* Filter tags */}
                <div className="ml-auto flex items-center gap-3">
                    <div className="relative">
                        <button
                            type="button"
                            onClick={() => setIsFilterOpen(!isFilterOpen)}
                            className="flex items-center gap-2 rounded-full border border-[#EDD1B0]/70 bg-[#EDD1B0]/10 px-4 py-2 text-sm text-[#F8F9FA] transition hover:scale-[1.02] hover:bg-[#EDD1B0]/20">
                            <Filter size={16}
                                className={`text-[#EDD1B0] transition-transform duration-200 ${isFilterOpen ? "rotate-180" : ""
                                    }`}
                            />
                        </button>
                        {/* Filter Dropdown Menu */}
                        {isFilterOpen && (
                            <div className="absolute right-0 mt-2 z-50 w-48 rounded-xl border border-[#EDD1B0]/40 bg-[#1A1A1A] p-2 shadow-2xl">
                                <div className="px-2 py-1 text-[10px] font-bold uppercase tracking-wider text-neutral-500">
                                    Filter by tag
                                </div>
                                {availableTags.map((tag) => (
                                    <button
                                        key={tag}
                                        type="button"
                                        onClick={() => {
                                            setSelectedTag(tag);
                                            setIsFilterOpen(false);
                                        }}
                                        className={`flex w-full items-center justiify-between rounded-lg px-3 py-1.5 text-xs transition ${selectedTag === tag
                                            ? "bg-[#EDD1B0]/20 font-medium text-[#EDD1B0]"
                                            : "text-[#F8F9FA]/80 hover:bg-neutral-800"
                                            }`}>
                                        <span>{tag === "All" ? "All Tags" : tag}</span>
                                    </button>
                                ))}
                            </div>
                        )}
                    </div>
                </div>
                {/* Quiz Search Bar */}
                <div className="relative w-full sm:w-64 sm:w-64">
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
                {activeTab === "my" && !searchQuery && selectedTag === "All" &&
                    <CreateQuizCard />}
                {filteredQuizzes.map((quiz) => (
                    <QuizCard key={quiz.id} quiz={quiz} />
                ))}
            </div>
            {/* Empty state */}
            {filteredQuizzes.length === 0 && (
                <div className="py-12 text-center text-sm text-neutral-500">
                    No quizzes found matching your filter criteria.
                </div>
            )}
        </section>
    );
}