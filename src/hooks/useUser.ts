"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/src/lib/supabase/client";

export function useUser() {
    const supabase = createClient();
    const [session, setSession] = useState<{
        isLoggedIn: boolean;
        userName: string;
        loading: boolean;
    }>({
        isLoggedIn: false,
        userName: "user",
        loading: true,
    });

    useEffect(() => {
        //Fetch user
        supabase.auth.getUser().then(({ data: { user } }) => {
            if (user) {
                setSession({
                    isLoggedIn: true,
                    userName: user.user_metadata?.username,
                    loading: false,
                });
            } else {
                setSession({
                    isLoggedIn: false,
                    userName: "user",
                    loading: false,
                });
            }
        });
        //Listen for real time state changes (such as logout events)
        const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, currentSession) => {
            if (currentSession?.user) {
                setSession({
                    isLoggedIn: true,
                    userName: currentSession.user.user_metadata?.username,
                    loading: false,
                });
            } else {
                setSession({
                    isLoggedIn: false,
                    userName: "user",
                    loading: false,
                });
            }
        });
        return () => {
            subscription.unsubscribe();
        };
    }, []);
    return session;
}