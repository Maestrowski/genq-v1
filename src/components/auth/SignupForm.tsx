"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { EyeIcon, EyeSlashIcon, ArrowLeftIcon } from "@heroicons/react/24/outline";
import { createClient } from "@/src/lib/supabase/client";

//Handle signup data (What information is required when creating a new account)
export function SignupForm() {
    const router = useRouter();
    const supabase = createClient();

    const [formData, setFormData] = useState({
        username: "",
        email: "",
        password: "",
        confirmPassword: ""
    });

    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    //Check if passwords match before submitting
    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError("");
        if (formData.password !== formData.confirmPassword) {
            setError("Passwords do not match");
            return;
        }
        // Supabase authentication to create user account and store in database
        const { data, error: signUpError } = await supabase.auth.signUp({
            email: formData.email,
            password: formData.password,
            options: {
                data: {
                    username: formData.username,
                },
            },
        });
        setLoading(false);
        if (signUpError) {
            setError(signUpError.message);
            return;
        }
        const username = formData.username;
        router.push(`/?loggedIn=true&user=${encodeURIComponent(username)}`);
    };

    return (
        <div className="mx-auto w-full max-w-lg p-6">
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
                <h1 className="text-5xl text-[#F8F9FA]">GenQ</h1>
                <p className="mt-2 text-2xl font-light text-[#F8F9FA]/90">Sign up today</p>
            </div>

            {/* Error Message */}
            {error && (
                <div className="mb-4 text-center text-sm text-red-400">
                    {error}
                </div>
            )}

            {/* Form */}
            <form onSubmit={handleSubmit} className="space-y-5">
                <div>
                    <label className="mb-1 block text-sm font-light text-[#F8F9FA]/70">
                        Username
                    </label>
                    <input
                        type="text"
                        required
                        value={formData.username}
                        onChange={(e) => setFormData({ ...formData, username: e.target.value })}
                        className="w-full rounded-xl border border-[#EDD1B0]/50 bg-[#121212]/10 p-2 text-[#F8F9FA] outline-none transition focus:border-[#EDD1B0] outline-none transition focus:border-[#EDD1B0]"
                    />
                </div>
                <div>
                    <label className="mb-1 block text-sm font-light text-[#F8F9FA]/70">
                        Email
                    </label>
                    <input
                        type="email"
                        required
                        value={formData.email}
                        onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                        className="w-full rounded-xl border border-[#EDD1B0]/50 bg-[#121212]/10 p-2 text-[#F8F9FA] outline-none transition focus:border-[#EDD1B0]"
                    />
                </div>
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
                            className="w-full rounded-xl border border-[#EDD1B0]/50 bg-[#121212]/10 p-2 text-[#F8F9FA] outline-none transition focus:border-[#EDD1B0]"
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
                <div>
                    <label className="mb-1 block text-sm font-light text-[#F8F9FA]/70">
                        Confirm Password
                    </label>
                    <div className="relative">
                        <input
                            type={showConfirmPassword ? "text" : "password"}
                            required
                            value={formData.confirmPassword}
                            onChange={(e) => setFormData({ ...formData, confirmPassword: e.target.value })}
                            className="w-full rounded-xl border border-[#EDD1B0]/50 bg-[#121212]/10 p-2 text-[#F8F9FA] outline-none transition focus:border-[#EDD1B0]"
                        />
                        {/* Eye Toggle Button */}
                        <button
                            type="button"
                            onClick={() => setShowConfirmPassword((prev) => !prev)}
                            className="absolute right-3 top-1/2 -translate-y-1/2 text-neutral-400 hover:text-[#EDD1B0] transition-colors">
                            {showConfirmPassword ? (
                                <EyeSlashIcon className="h-5 w-5" />
                            ) : (
                                <EyeIcon className="h-5 w-5" />
                            )}
                        </button>
                    </div>
                </div>
                <button type="submit"
                    className="mt-8 w-full rounded-full border border-[#797979] bg-[#EDD1B0]/90 py-3 text-xl font-normal text-[#121212] transition hover:bg-[#EDD1B0]/80">
                    Sign Up
                </button>
            </form>
            <p className="mt-6 text-center text-sm font-light text-[#F8F9FA]/90">
                Do you an account?
                <Link href="/auth/login"
                    className="ml-2 text-[#EDD1B0] hover:underline">
                    Sign in
                </Link>
            </p>
        </div>
    )
}