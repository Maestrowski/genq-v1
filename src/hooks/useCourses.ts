"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/src/lib/supabase/client";

export interface SupabaseCourse {
    id: string;
    user_id: string;
    title: string;
    is_public: boolean;
    created_at: string;
}

export function useCourses() {
    const supabase = createClient();
    const [myCourses, setMyCourses] = useState<SupabaseCourse[]>([]);
    const [publicCourses, setPublicCourses] = useState<SupabaseCourse[]>([]);
    const [loading, setLoading] = useState(true);

    const fetchCourses = async () => {
        setLoading(true);
        const { data: { user } } = await supabase.auth.getUser();
        const { data, error } = await supabase
            .from("courses")
            .select("*")
            .order("created_at", { ascending: false });
        if (!error && data) {
            if (user) {
                setMyCourses(data.filter((c) => c.user_id === user.id));
                setPublicCourses(data.filter((c) => c.is_public && c.user_id !== user.id));
            } else {
                setMyCourses([]);
                setPublicCourses(data.filter((c) => c.is_public));
            }
        }
        setLoading(false);
    };
    useEffect(() => {
        fetchCourses();
    }, []);
    return { myCourses, publicCourses, loading, refreshCourses: fetchCourses };
}