"use client";

import { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { EyeIcon, EyeSlashIcon, ArrowLeftIcon } from "@heroicons/react/24/outline";
import { createClient } from "@/src/lib/supabase/client";


export function LoginForm() {
    //Form for the sign in
    const router = useRouter();
    const supabase = createClient();
    const searchParams = useSearchParams();
    const redirectTo = searchParams.get("redirectTo") || "/";
    const [formData, setFormData] = useState({
        email: "",
        password: ""
    });
    const [showPassword, setShowPassword] = useState(false);
    const [error, setError] = useState("");
    const [message, setMessage] = useState("");
    const [loading, setLoading] = useState(false);

    //Login Logic
    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError("");
        setMessage("");
        setLoading(true);
        //Authenticate with Supabase
        const { data, error: signInError } = await supabase.auth.signInWithPassword({
            email: formData.email,
            password: formData.password,
        })
        setLoading(false);
        if (signInError) {
            setError(signInError.message);
            return;
        }
        const username =
            data.user?.user_metadata?.username
        router.push(redirectTo);
    };

    //Forgot password logic
    const handleForgotPassword = async () => {
        if (!formData.email) {
            setError("Please enter your email address first.");
            return;
        }
        setError("");
        setMessage("");
        setLoading(true);
        const { error: resetError } = await supabase.auth.resetPasswordForEmail(formData.email, {
            redirectTo: `${window.location.origin}/auth/reset-password`,
        });
        setLoading(false);
        if (resetError) {
            setError(resetError.message);
            return;
        }
        setMessage("Check your email for instructions on how to reset your password.");
    }

    return (
        //Form page layout
        <div className="mx-auto w-full max-w-md p-6">
            {/*Back button*/}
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
                <p className="mt-2 text-xl font-light text-[#F8F9FA]/90">Sign in to your account</p>
            </div>
            {/*Error message*/}
            {error && (
                <div className="mb-4 text-center text-sm font-medium text-red-400 bg-red-500/10 border border-red-500/20 rounded-xl p-3">
                    {error}
                </div>
            )}
            {/*Message*/}
            {message && (
                <div className="mb-4 text-center text-sm font-medium text-green-400 bg-green-500/10 border border-green-500/20 rounded-xl p-3">
                    {message}
                </div>
            )}
            <form onSubmit={handleSubmit} className="space-y-4">
                {/*Email form*/}
                <div>
                    <label className="mb-1 block text-sm font-light text-[#F8F9FA]/70">
                        Email
                    </label>
                    <input
                        type="email"
                        required
                        value={formData.email}
                        onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                        className="w-full rounded-xl border border-[#EDD1B0]/50 bg-[#121212]/10 p-2 text-[#F8F9FA] outline-none transition focus:border-[#EDD1B0] outline-none transition focus:border-[#EDD1B0]"
                    />
                </div>
                {/*Password form*/}
                <div>
                    <label className="mb-1 block text-sm font-light text-[#F8F9FA]/70">
                        Password
                    </label>

                    <div className="relative">
                        <input
                            type={showPassword ? "text" : "password"}
                            required
                            value={formData.password}
                            onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                            className="w-full rounded-xl border border-[#EDD1B0]/50 bg-[#121212]/10 p-2 text-[#F8F9FA] outline-none transition focus:border-[#EDD1B0] outline-none transition focus:border-[#EDD1B0]"
                        />
                        {/* Eye Toggle Button */}
                        <button
                            type="button"
                            onClick={() => setShowPassword((prev) => !prev)}
                            className="absolute right-3 top-1/2 -translate-y-1/2 text-neutral-400 hover:text-[#EDD1B0] transition-colors">
                            {showPassword ? (
                                <EyeSlashIcon className="h-5 w-5" />
                            ) : (
                                <EyeIcon className="h-5 w-5" />
                            )}
                        </button>
                    </div>
                </div>
                <button type="submit"
                    className="mt-8 w-full rounded-full border border-[#797979] bg-[#EDD1B0]/90 py-3 text-xl font-normal text-[#121212] transition hover:bg-[#EDD1B0]/80">
                    Log In
                </button>
            </form>
            <p className="mt-6 text-center text-sm font-light text-[#F8F9FA]/90">
                Don't have an account?
                <Link href="/auth/signup"
                    className="ml-2 text-[#EDD1B0] hover:underline">
                    Sign up
                </Link>
            </p>
            {/*Forgot Password Link*/}
            <div className="mt-3 text-center">
                <Link
                    href="/auth/forgot-password"
                    className="text-xs text-[#EDD1B0] hover:underline">
                    Forgot Password?
                </Link>
            </div>
        </div>
    );
}