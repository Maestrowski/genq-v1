"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { EyeIcon, EyeSlashIcon } from "@heroicons/react/24/outline";
import { createClient } from "@/src/lib/supabase/client";

//Handle signup data (What information is required when creating a new account)
export function ResetPasswordForm() {
    const router = useRouter();
    const supabase = createClient();

    const [password, setPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");
    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError("");

        if (password !== confirmPassword) {
            setError("Passwords do not match");
            return;
        }

        setLoading(true);
        const { error: updateError } = await supabase.auth.updateUser({
            password: password,
        });
        setLoading(false);
        if (updateError) {
            setError(updateError.message);
        } else {
            router.push("/auth/login");
        }
    };

    return (
        <div className="mx-auto w-full max-w-md p-6">
            <div className="mb-8 text-center">
                <h1 className="text-4xl text-[#F8F9FA]">GenQ</h1>
                <p className="mt-2 text-xl font-light text-[#F8F9FA]/90">
                    Set new password
                </p>
            </div>
            {error && (
                <div className="mb-4 text-center text-sm text-red-400">
                    {error}
                </div>
            )}
            <form
                onSubmit={handleSubmit}
                className="space-y-4">
                <div>
                    <label className="mb-1 block text-sm font-light text-[#F8F9FA]/70">
                        New Password
                    </label>
                    <div className="relative">
                        <input
                            type={showPassword ? "text" : "password"}
                            required
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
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
                            value={confirmPassword}
                            onChange={(e) => setConfirmPassword(e.target.value)}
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
                <button
                    type="submit"
                    disabled={loading}
                    className="mt-6 w-full rounded-full border border-[#797979] bg-[#EDD1B0]/90 py-3 text-xl font-normal text-[#121212] transition hover:bg-[#EDD1B0]/80 disabled:opacity-50">
                    {loading ? "Updating password..." : "Update password"}
                </button>
            </form>
        </div>
    )
}
