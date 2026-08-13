"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { CircleUserRound, LogOut, ChevronDown } from "lucide-react";
import { useUser } from "@/src/hooks/useUser";
import { createClient } from "@/src/lib/supabase/client";
import { usePathname } from "next/navigation";

interface HeaderProps {
    userName?: string;
    isLoggedIn?: boolean;
}

// Header of the website displaying logo and either user profile dropdown or auth buttons
export function Header({ userName: propUserName, isLoggedIn: propIsLoggedIn }: HeaderProps) {
    const router = useRouter();
    const supabase = createClient();
    const [isDropdownOpen, setIsDropdownOpen] = useState(false);
    const pathname = usePathname();

    //Check if user is logged in
    const { isLoggedIn, userName } = useUser();

    const handleSignOut = async () => {
        setIsDropdownOpen(false);
        // Sign out from Supabase session
        await supabase.auth.signOut();
        router.push("/");
        router.refresh();
    };

    return (
        <header className="flex items-center justify-between py-6">
            <Link
                href="/"
                className="text-4xl text-[#F8F9FA]">
                GenQ
            </Link>

            {isLoggedIn ? (
                /* Profile Dropdown Container */
                <div className="relative">
                    <button
                        onClick={() => setIsDropdownOpen(!isDropdownOpen)}
                        className="flex items-center gap-2 rounded-xl p-1.5 transition hover:bg-[#EDD1B0]/10"
                    >
                        <CircleUserRound size={36} className="text-[#EDD1B0]" />
                        <span className="text-2xl text-[#F8F9FA]">{userName}</span>
                        <ChevronDown
                            size={20}
                            className={`text-[#EDD1B0] transition-transform duration-200 ${isDropdownOpen ? "rotate-180" : ""
                                }`}
                        />
                    </button>

                    {/* Dropdown Menu Popup */}
                    {isDropdownOpen && (
                        <div className="absolute right-0 mt-2 w-48 rounded-xl border border-[#EDD1B0]/40 bg-[#1A1A1A] p-2 shadow-xl z-50">
                            <button
                                onClick={handleSignOut}
                                className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium text-red-400 transition hover:bg-red-500/10"
                            >
                                <LogOut size={18} />
                                <span>Sign Out</span>
                            </button>
                        </div>
                    )}
                </div>
            ) : (
                <div className="flex items-center gap-3">
                    <Link
                        href={`/auth/login?redirectTo=${encodeURIComponent(pathname)}`} // ← Pass current path
                        className="rounded-full border border-[#EDD1B0]/70 bg-[#EDD1B0]/10 px-6 py-2 text-[#F8F9FA] transition hover:scale-[1.02] hover:bg-[#EDD1B0]/20">
                        Log In
                    </Link>
                    <Link
                        href="/auth/signup"
                        className="rounded-full border border-[#EDD1B0]/70 bg-[#EDD1B0]/10 px-6 py-2 text-[#F8F9FA] transition hover:scale-[1.02] hover:bg-[#EDD1B0]/20"
                    >
                        Sign Up
                    </Link>
                </div>
            )}
        </header>
    );
}
