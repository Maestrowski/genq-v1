"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

export function LoginForm() {
    const router = useRouter();
    const [formData, setFormData] = useState({
        email: "",
        password: ""
    });
    const [error, setError] = useState("");

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        // TODO: Connect with Supabase
        console.log("Logging in with:", formData);
        const email = formData.email.toLowerCase();
        const users = JSON.parse(localStorage.getItem("genq_users") || "{}");
        const savedName = users[email];
        const username = savedName || formData.email.split("@")[0] || "user";
        router.push(`/?loggedIn=true&user=${encodeURIComponent(username)}`);
    };

    return (
        <div className="mx-auto w-full max-w-md p-6">
            <div className="mb-8 text-center">
                <h1 className="text-4xl text-[#F8F9FA]">GenQ</h1>
                <p className="mt-2 text-xl font-light text-[#F8F9FA]/90">Sign in to your account</p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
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
                <div>
                    <label className="mb-1 block text-sm font-light text-[#F8F9FA]/70">
                        Password
                    </label>
                    <input
                        type="password"
                        required
                        value={formData.password}
                        onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                        className="w-full rounded-xl border border-[#EDD1B0]/50 bg-[#121212]/10 p-2 text-[#F8F9FA] outline-none transition focus:border-[#EDD1B0] outline-none transition focus:border-[#EDD1B0]"
                    />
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
        </div>
    );
}