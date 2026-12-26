"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "@/components/AuthProvider";
import PageBackground from "@/components/PageBackground";
import Logo from "@/components/Logo";


const input = "w-full rounded-md border border-gray-300 bg-white p-2.5 text-gray-900 placeholder-gray-400 outline-none focus:border-orange-500 focus:ring-2 focus:ring-orange-200";

export default function SignupPage() {
    const { register } = useAuth();
    const [busy, setBusy] = useState(false);
    const [info, setInfo] = useState("");
    const router = useRouter();
    const [name, setName] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [confirm, setConfirm] = useState("");
    const [show, setShow] = useState(false);
    const [error, setError] = useState("");

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (name.trim().length < 2) return setError("Enter your name.");
        if (!email.includes("@") || !email.includes("."))
            return setError ("Enter a valid email address.");
        if (password.length < 6)
            return setError("Password must be at least 6 characters.");
        if (password !== confirm) return setError("Passwords don't match.");
        
        setError("");
        setBusy(true);
        const result = await register(name, email, password);
        setBusy(false);
        if (result.error) return setError(result.error);
        if (result.needsConfirmation)
          return setInfo(
            "Account created! Check your email, tap the confirmation link, then log in."
        );
        router.push("/stock");
    };

    return (
        <main className="relative isolate flex min-h-[80vh] items-center justify-center overflow-hidden px-4 py-8">
          <PageBackground />
          
            <form onSubmit={handleSubmit} className="w-full max-w-sm rounded-2xl bg-white p-8 text-gray-900 shadow-lg">
              <div className="mb-6 text-center">
                 <Logo className="mx-auto h-24 w-auto rounded-xl" />
                 <h1 className="mt-2 text-2xl font-bold">Create account</h1>
                 <p className="text-sm text-gray-700">
                    Sign up to start placing orders
                 </p>
              </div>

              <label className="mb-1 block text-sm font-medium">Full name</label>
              <input
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Your name"
                className={`${input} mb-4`} 
              />
              <label className="mb-1 block text-sm font-medium">Email</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className={`${input} mb-4`} 
              />
              <label className="mb-1 block text-sm font-medium">Password</label>
              <div className="relative mb-4">
                <input
                  type={show ? "text": "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="At least 6 characters"
                  className={input} 
                />
                <button type="button" onClick={() => setShow(!show)} className="absolute right-3 top-1/2 -translate-y-1/2 text-sm text-orange-600">
                    {show ? "Hide" : "Show"}
                </button>
              </div>

              <label className="mb-1  block text-sm font-medium">
                Confirm password
              </label>
              <input
                type={show ? "text" : "password"}
                value={confirm}
                onChange={(e) => setConfirm(e.target.value)}
                className={`${input} mb-4`}
              />

              {error && (
                <p className="mb-4 rounded-md bg-red-50 p-2 text-sm text-red-600">
                    {error}
                </p>
              )}
               
               {info && (
                 <p className="mb-4 rounded-md bg-green-50 p-2 text-sm text-green-700">
                  {info}
                 </p>
               )}

              <button disabled={busy} className="w-full rounded-md bg-orange-600 py-2.5 font-medium text-white hover:bg-orange-500 disabled:opacity-60">
                {busy ? "Creating account..." : "Sign up"}
              </button>

              <p className="mt-4 text-center text-sm text-gray-700">
                Already have an account?{" "}
                <Link href="/login" className="font-medium text-orange-600 underline">
                    Log in
                </Link>
              </p>
            </form>
        </main>
    );
}