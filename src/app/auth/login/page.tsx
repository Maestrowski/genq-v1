import { LoginForm } from "@/src/components/auth/LoginForm";

//Layout for the login page
export default function LoginPage() {
    return (
        <main className="flex min-h-screen items-center justify-center bg-black px-4">
            <LoginForm />
        </main>
    );
}