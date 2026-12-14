"use client";

import { useState } from "react";

const input = "w-full rounded-md border border-gray-300 bg-white p-2.5 text-gray-900 placeholder-gray-400 outline-none focus:border-orange-500 focus:ring-2 focus:ring-orange-200";

export default function ContactPage() {
    const [sent, setSent] = useState(false);

    const handleSubmit = (e: React.FormEvent ) => {
        e.preventDefault();
        setSent(true);
    };

    return (
        <main className="mx-auto max-w-xl px-6 py-12 text-green-900">
            <h1 className="text-3xl font-bold">Contact us</h1>
            <p className="mt-2 text-gray-700">
                🚩 2199 Minning Quaters, Jos, Plateau State
                <br />
                📞 +234 000 000 0000
            </p>

            {sent ? (
                <p className="mt-6 rounded-md bg-green-50 p-4 text-green-700">
                    ✅ Thanks! We&apos;ll get back to you soon.
                </p>
            ) : (
                <form onSubmit={handleSubmit} className="mt-6 grid gap-4">
                    <input required placeholder="Your name" className={input} />
                    <input required type="email" placeholder="Your email" className={input} />
                    <textarea required rows={4} placeholder="Your message" className={input} />
                    <button className="rounded-md bg-orange-600 py-2.5 font-medium text-white hover:bg-orange-500">
                        Send message
                    </button>
                </form>
            
            )}
        </main>
    );
}