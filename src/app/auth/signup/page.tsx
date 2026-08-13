import { SignupForm } from "@/src/components/auth/SignupForm";

//Layout for the sign up page
export default function SignupPage() {
    return (
        <main className="flex min-h-screen items-center justify-center bg-black px-4">
            <SignupForm />
        </main>
    );
}