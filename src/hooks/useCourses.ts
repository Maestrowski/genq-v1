"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/src/lib/supabase/client";

export interface SupabaseCourse {
    id: string;
    user_id: string;
    creator_name?: string | null;
    title: string;
    tag?: string | null;
    tags?: string[];
    is_public: boolean;
    created_at: string;
    confidenceScore?: number | null;
}

export function useCourses() {
    const supabase = createClient();
    const [myCourses, setMyCourses] = useState<SupabaseCourse[]>([]);
    const [publicCourses, setPublicCourses] = useState<SupabaseCourse[]>([]);
    const [loading, setLoading] = useState(true);

    const fetchCourses = async () => {
        setLoading(true);
        const { data: { user } } = await supabase.auth.getUser();
        //Fetch all courses
        const { data: courseData, error } = await supabase
            .from("courses")
            .select("*")
            .order("created_at", { ascending: false });
        if (!error && courseData) {
            //Fetch latest confidence score
            const courseScores: Record<string, number> = {};
            if (user) {
                const { data: results } = await supabase
                    .from("user_quiz_results")
                    .select("proficiency_score, quizzes!inner(course_id)")
                    .eq("user_id", user.id)
                    .order("created_at", { ascending: false });
                if (results) {
                    results.forEach((r: any) => {
                        const courseId = r.quizzes?.course_id;
                        if (courseId && courseScores[courseId] === undefined) {
                            courseScores[courseId] = r.proficiency_score;
                        }
                    });
                }
            }
            const formattedCourses: SupabaseCourse[] = courseData.map((c) => ({
                ...c,
                confidenceScore: courseScores[c.id] ?? null,
            }));
            if (user) {
                setMyCourses(formattedCourses.filter((c) => c.user_id === user.id));
                setPublicCourses(formattedCourses.filter((c) => c.is_public && c.user_id !== user.id));
            } else {
                setMyCourses([]);
                setPublicCourses(formattedCourses.filter((c) => c.is_public));
            }
        }
        setLoading(false);
    };
    useEffect(() => {
        fetchCourses();
    }, []);
    return { myCourses, publicCourses, loading, refreshCourses: fetchCourses };
}