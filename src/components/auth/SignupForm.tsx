"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

//Handle signup data (What information is required when creating a new account)
export function SignupForm() {
    const router = useRouter();
    const [formData, setFormData] = useState({
        username: "",
        email: "",
        password: "",
        confirmPassword: ""
    });

    const [error, setError] = useState("");

    //Check if passwords match before submitting
    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (formData.password !== formData.confirmPassword) {
            setError("Passwords do not match");
            return;
        }
        // TODO: Connect with Supabase / Backend auth logic
        console.log("Signing up with:", formData);
        const username = formData.username || "user";
        const email = formData.email.toLowerCase();

        const users =
            JSON.parse(localStorage.getItem("genq_users") || "{}")
        users[email] = username;
        localStorage.setItem("genq_users", JSON.stringify(users));
        router.push(`/?loggedIn=true&user=${encodeURIComponent(username)}`);
    };

    return (
        <div className="mx-auto w-full max-w-lg p-6">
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
                    <input
                        type="password"
                        required
                        value={formData.password}
                        onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                        className="w-full rounded-xl border border-[#EDD1B0]/50 bg-[#121212]/10 p-2 text-[#F8F9FA] outline-none transition focus:border-[#EDD1B0]"
                    />
                </div>
                <div>
                    <label className="mb-1 block text-sm font-light text-[#F8F9FA]/70">
                        Confirm Password
                    </label>
                    <input
                        type="password"
                        required
                        value={formData.confirmPassword}
                        onChange={(e) => setFormData({ ...formData, confirmPassword: e.target.value })}
                        className="w-full rounded-xl border border-[#EDD1B0]/50 bg-[#121212]/10 p-2 text-[#F8F9FA] outline-none transition focus:border-[#EDD1B0]"
                    />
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