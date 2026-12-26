"use client";

import { useState } from "react";
import Link from "next/link";  
import { useRouter } from "next/navigation";
import { useAuth } from "@/components/AuthProvider";
import PageBackground from "@/components/PageBackground";
import Logo from "@/components/Logo";

const input = "w-full rounded-md border border-gray-300 bg-white p-2.5 text-gray-900 placeholder-gray-400 outline-none focus:border-orange-500 focus:ring-2 focus:ring-orange-200";

export default function LoginPage() {
    const { login } = useAuth();
    const [busy, setBusy] = useState(false);
    const router = useRouter();
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [show, setShow] = useState(false);
    const [error, setError] = useState("");

    const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.includes("@")) return setError("Enter a valid email address.");
    if (!password) return setError("Enter your password.");
    setError("");
    setBusy(true);
    const err = await login(email, password);
    setBusy(false);
    if (err) return setError(err);
    router.push("/stock");
    };


    return (
        <main className="relative isolate flex min-h-[80vh] items-center justify-center overflow-hidden px-4">
            <PageBackground />
            <form onSubmit={handleSubmit} className="w-full max-w-sm rounded-2xl bg-white p-8 text-gray-900 shadow-lg">
                <div className="mb-6 text-center">
                    <Logo className="mx-auto h-24 w-auto rounded-xl" />
                    <h1 className="mt-2 text-2xl font-bold">Welcome back</h1>
                    <p className="text-sm text-gray-600">Log in to place your orders</p>
                </div>

                <label className="mb-1 block text-sm font-medium">Email</label>
                <input
                   type="email"
                   placeholder="you@example.com"
                   value={email}
                   onChange={(e) => setEmail(e.target.value)}
                   className={`${input} mb-4`}
                />
                 
                <label className="mb-1 block text-sm font-medium">Password</label>
                <div className="relative mb-4">
                   <input
                   type={show ? "text" : "password"}
                   placeholder="Your password"
                   value={password}
                   onChange={(e) => setPassword(e.target.value)}
                   className={input}
                />
                <button type="button" onClick={() =>  setShow(!show)} className="absolute right-3 top-1/2 -translate-y-1/2 text-sm text-orange-600">
                    {show ? "Hide" : "Show"}
                </button>
                </div>
                
                {error && (
                    <p className="mb-4 rounded-md bg-red-50 p-2 text-sm text-red-600">{error}</p>
                )}
                <button disabled={busy} className="w-full rounded-md bg-orange-600 py-2.5 font-medium text-white hover:bg-orange-500 disabled:opacity-60"> 
                    {busy ? "Logging in..." : "Log in"}
                </button>

                <p className="mt-4 text-center text-sm text-gray-700">
                    New here?{" "}
                    <Link href="/signup" className="font-medium text-orange-600 underline">
                      Create an account
                    </Link>
                </p>
            </form>
        </main>
    );
}