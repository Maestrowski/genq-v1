"use client";

import { useState } from "react";
import { ArrowUpIcon, ArrowDownIcon, Bars3Icon } from "@heroicons/react/24/outline";
import type { Question } from "@/src/types/assessment";

interface RankingQuestionProps {
    question: Question;
    rankedItems: string[];
    onReorder: (newItems: string[]) => void;
    isRevealed: boolean;
}

export function RankingQuestion({ question, rankedItems, onReorder, isRevealed }: RankingQuestionProps) {
    const correctOrder = question.rankingItems || [];
    const activeItems = rankedItems && rankedItems.length > 0
        ? rankedItems
        : (question.rankingItems || []);

    const [draggedIndex, setDraggedIndex] = useState<number | null>(null);
    const [dragOverIndex, setDragOverIndex] = useState<number | null>(null);

    //Handle option movement via up/down arrows 
    const moveItem = (index: number, direction: "up" | "down") => {
        if (isRevealed) return;
        const newItems = [...activeItems];
        const targetIndex = direction === "up" ? index - 1 : index + 1;
        if (targetIndex < 0 || targetIndex >= newItems.length) return;
        const temp = newItems[index];
        newItems[index] = newItems[targetIndex];
        newItems[targetIndex] = temp;
        onReorder(newItems);
    };

    //Handle drag and drop logic
    const handleDrop = (fromIndex: number, toIndex: number) => {
        if (fromIndex === toIndex || isRevealed) return;
        const newItems = [...activeItems];
        const [movedItem] = newItems.splice(fromIndex, 1);
        newItems.splice(toIndex, 0, movedItem);
        onReorder(newItems);
    }

    return (
        <div className="mt-6 flex flex-col gap-3 max-w-xl mx-auto">
            {activeItems.map((item, index) => {
                const isCorrectPosition = item === correctOrder[index];
                let itemStyle = "border-[#EDD1B0]/40 bg-[#1A1A1A] text-[#F8F9FA]";
                if (isRevealed) {
                    itemStyle = isCorrectPosition
                        ? "border-emerald-500 bg-emerald-500/10 text-emerald-300"
                        : "border-red-500 bg-red-500/10 text-red-300";
                } else if (dragOverIndex === index) {
                    itemStyle = "border-[#EDD1B0] bg-[#EDD1B0]/20 text-[#EDD1B0] scale-[1.02]"
                } else if (draggedIndex === index) {
                    itemStyle = "opacity-40 border-dashed border-[#EDD1B0]";
                }
                return (
                    <div
                        key={item}
                        draggable={!isRevealed}
                        onDragStart={() => {
                            if (isRevealed) return;
                            setDraggedIndex(index);
                        }}
                        onDragOver={(e) => {
                            e.preventDefault();
                            if (!isRevealed && dragOverIndex !== index) {
                                setDragOverIndex(index);
                            }
                        }}
                        onDragLeave={() => setDragOverIndex(null)}
                        onDrop={(e) => {
                            e.preventDefault();
                            if (draggedIndex !== null) {
                                handleDrop(draggedIndex, index);
                            }
                            setDraggedIndex(null);
                            setDragOverIndex(null);
                        }}
                        className={`flex items-center justify-between rounded-xl border p-4 transition-all duration-150 ${!isRevealed
                            ? "cursor-grab active:cursor-grabbing"
                            : ""} 
                            ${itemStyle}`}>
                        <div className="flex items-center gap-3">
                            {!isRevealed && (
                                <Bars3Icon className="h-4 w-4 text-neutral-500 shrink-0" />
                            )}
                            <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#EDD1B0]/15 text-[#EDD1B0] text-xs font-bold">
                                {index + 1}
                            </span>
                            <span className="text-sm font-medium">{item}</span>
                        </div>
                        {!isRevealed && (
                            <div className="flex items-center gap-1">
                                <button
                                    type="button"
                                    disabled={index === 0}
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        moveItem(index, "up")
                                    }}
                                    className="rounded-lg p-1.5 text-neutral-400 hover:bg-[#EDD1B0]/20 hover:text-[#EDD1B0] disabled:opacity-30 transition">
                                    <ArrowUpIcon className="h-4 w-4" />
                                </button>
                                <button
                                    type="button"
                                    disabled={index === activeItems.length - 1}
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        moveItem(index, "down")
                                    }}
                                    className="rounded-lg p-1.5 text-neutral-400 hover:bg-[#EDD1B0]/20 hover:text-[#EDD1B0] disabled:opacity-30 transition">
                                    <ArrowDownIcon className="h-4 w-4" />
                                </button>
                            </div>
                        )}
                    </div>
                );
            })}
        </div>
    );
}
