"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowLeftIcon } from "@heroicons/react/24/outline";
import { createClient } from "@/src/lib/supabase/client";

export function ForgotPasswordForm() {
    const router = useRouter();
    const supabase = createClient();
    const [email, setEmail] = useState("");
    const [error, setError] = useState("");
    const [message, setMessage] = useState("");
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError("");
        setMessage("");
        setLoading(true);

        const origin = window.location.origin;
        const { error: resetError } = await supabase.auth.resetPasswordForEmail(email, {
            redirectTo: `${origin}/auth/reset-password`
        });

        if (resetError) {
            setError(resetError.message);
        } else {
            setMessage("Check your email for a password reset link.");
        }
    };
    return (
        <div className="mx-auto w-full max-w-md p-6">
            <div className="mb-4">
                <button
                    type="button"
                    onClick={() => router.back()}
                    className="inline-flex items-center gap-1.5 text-xs text-[#EDD1B0] hover:text-[#F8F9FA] transition-colors">
                    <ArrowLeftIcon className="h-4 w-4" />
                    <span>Back</span>
                </button>
            </div>
            <div className="mb-8 text-center">
                <h1 className="text-4xl text-[#F8F9FA]">GenQ</h1>
                <p className="mt-2 text-xl font-light text-[#F8F9FA]/90">Reset your password</p>
            </div>
            {error && (
                <div className="mb-4 text-center text-sm font-medium text-red-400 bg-red-500/10 border border-red-500/20 rounded-xl p-3">
                    {error}
                </div>
            )}
            {message && (
                <div className="mb-4 text-center text-sm font-medium text-green-400 bg-green-500/10 border border-green-500/20 rounded-xl p-3">
                    {message}
                </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                    <label className="mb-1 block text-sm font-light text-[#F8F9FA]/70">
                        Email
                    </label>
                    <input
                        type="email"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        className="w-full rounded-xl border border-[#EDD1B0]/50 bg-[#121212]/10 p-2 text-[#F8F9FA] outline-none transition focus:border-[#EDD1B0]"
                    />
                </div>
                <button
                    type="submit"
                    disabled={loading}
                    className="w-full rounded-xl bg-[#EDD1B0] px-4 py-2 text-[#121212] hover:bg-[#eddab7] focus:bg-[#eddab7] disabled:opacity-50"
                >
                    {loading ? "Sending link" : "Reset Password"}
                </button>
            </form>
            <div className="mt-6 text-center">
                <Link href="/auth/login" className="text-sm text-[#EDD1B0] hover:text-[#F8F9FA]">
                    Back to login
                </Link>
            </div>
        </div>
    );
}