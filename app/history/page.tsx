"use client";

import { useState } from "react";
import Link from "next/link";
import { useApp, orderRef, ORDER_STATUSES, PAYMENT_STYLES, STATUS_STYLES } from "@/components/Providers";

export default function HistoryPage() {
    const { user, orders, reorder } = useApp();
    const [filter, setFilter ] = useState("All");

    if (!user) {
        return (
            <main className="mx-auto max-w-md px-6 pt-20 text-center text-gray-900">
                <div className="text-5xl">🔒</div>
                <h1 className="mt-3 text-2xl font-bold">Log in to see your history</h1>
                <Link href="/login" className="mt-6 inline-block rounded-md bg-orange-600 px-6 py-2.5 font-medium text-white hover:bg-orange-500">
                   Log in 
                </Link>
            </main>
        );
    }

const mine = orders.filter((o) => o.customer === user);
const spent = mine 
    .filter((o) => o.status !== "Cancelled")
    .reduce((sum, o) => sum + o.total, 0);
const shown = 
  filter === "All" ? mine : mine.filter((o) => o.status === filter);

return (
    <main className="mx-auto max-w-2xl px-6 py-10 text-gray-900">
        <h1 className="text-3xl font-bold">Transaction history</h1>

        <div className="mt-6 grid grid-cols-2 gap-4">
            <div className="rounded-xl border bg-white p-4 text-center shadow-sm">
                <p className="text-2xl font-bold text-orange-600">{mine.length}</p>
                <p className="text-sm text-gray-600">Orders</p>
            </div>
            <div className="rounded-xl border bg-white p-4 text-center shadow-sm">
               <p className="text-2xl font-bold text-orange-600">
                 ₦{spent.toFixed(2)}
               </p>
               <p className="text-sm text-gray-600">Total spent</p>
            </div>
        </div>

        <div className="mb-4 mt-6 flex flex-wrap gap-2">
           {["All", ...ORDER_STATUSES].map((s) => (
            <button key={s} onClick={() => setFilter(s)} className={`rounded-full border px-4 py-1.5 text-sm ${filter === s ? "border-orange-600 bg-orange-600 text-white" : "border-gray-300 bg-white hover:bg-orange-50"}`}>
                {s}
            </button>
           ))}
        </div>

        {shown.length === 0 && (
            <p className="py-8 text-center text-gray-600">No transactions found.</p>
        )}

        {shown.map((o) => (
            <div key={o.id} className="mb-3 rounded-xl border bg-white p-4 shadow-sm">
                <div className="flex items-center justify-between gap-2">
                    <span className="font-medium">{orderRef(o.id)}</span>
                    <span className={`font-semibold ${o.status === "Cancelled" ? "text-gray-500 line-through" : "text-orange-600"}`}>
                        ₦{o.total.toFixed(2)}
                    </span>
                </div>
                <p className="text-xs text-gray-600">{o.date}</p>
                <p className="mt-2 text-sm">
                    {o.lines.map((l) => `${l.item.name} x ${l.qty}`).join(", ")}
                </p>
                <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2">
                        <span className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${STATUS_STYLES[o.status]}`}>
                            {o.status}
                        </span>
                        <span className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${PAYMENT_STYLES[o.paymentStatus]}`}>
                            {o.paymentStatus}
                        </span>
                    </div>
                    <div className="flex items-center gap-4 text-sm">
                        {o.paymentStatus !== "Paid" && o.status !== "Cancelled" && (
                            <Link href={`/payment?orderId=${o.id}`} className="font-medium text-orange-600 hover:underline">
                                💳 Pay now
                            </Link>
                        )}
                        <button
                            onClick={() => reorder(o)}
                            className="text-orange-600 hover:underline"
                        >
                            🔄 Reorder
                        </button>
                        <Link href={`/receipt/${o.id}`} className="text-orange-600 hover:underline">
                            🧾 Receipt
                        </Link>
                    </div>
                </div>
            </div>
        ))}
    </main>
);
}