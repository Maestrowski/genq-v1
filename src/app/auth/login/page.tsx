import { LoginForm } from "@/src/components/auth/LoginForm";
import { Suspense } from "react";

//Layout for the login page
export default function LoginPage() {
    return (
        <main className="flex min-h-screen items-center justify-center bg-black px-4">
            <Suspense fallback={<div className="text-sm text-[#EDD1B0]">Loading...</div>}>
                <LoginForm />
            </Suspense>
        </main>
    );
}