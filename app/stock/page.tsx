"use client";

import { useState } from "react";
import { useApp } from "@/components/Providers";
import AddToCartButton from "@/components/AddToCartButton"; 


function stockBadge(q: number) {
    if (q == 0)
        return { label: "Item unavailable", style: "bg-red-100 text-red-700"};
    if (q < 5)
        return { label: `Only ${q} left`, style: "bg-orange-100 text-orange-700"};
       return { label: `${q} in stock`, style: "bg-green-100 text-green-700"};
}

export default function StockPage() {
    const { stock } = useApp();
    const categories = ["All", ...Array.from(new Set(stock.map((i) => i.category)))];
    const [query, setQuery] = useState("");
    const [category, setCategory] = useState("All");

    const filtered = stock.filter(
        (item) =>
            item.name.toLowerCase().includes(query.trim().toLowerCase()) &&
        (category === "All" || item.category === category)
    );


    return (
        <main className="mx-auto max-w-5xl px-6 py-10 text-gray-900">
            <h1 className="text-3xl font-bold">Items Available</h1>
            <p className="mb-6 mt-1 text-gray-700"> Log in to add items to your order. </p>

            <input
               type="text"
               placeholder="🔍 Search for items..."
               value={query}
               onChange={(e) => setQuery(e.target.value)}
               className="w-full rounded-md border border-gray-300 bg-white p-2.5 text-gray-900 placeholder-gray-400 outline-none focus:border-orange-500 focus:ring-2 focus:ring-orange-200" 
            />

            <div className="mb-8 mt-4 flex flex-wrap gap-2">
                {categories.map((c) => (
                    <button key={c} onClick={() => setCategory(c)} className={`rounded-full border px-4 py-1.5 text-sm ${category === c ? "border-orange-600 bg-orange-600 text-white" : "border-gray-300 bg-white hover:bg-orange-50"}`}>
                        {c}
                    </button>
                ))}
            </div>

            {filtered.length === 0 && (
                <p className="py-10 text-center text-gray-600">No items match your search</p>
            )}

            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {filtered.map((item) =>{
                    const badge = stockBadge(item.quantity);
                    return (
                      <div key={item.id} className={`flex flex-col rounded-xl border bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:shadow-md ${item.quantity === 0 ? "opacity-60" : ""}`}>
                        <div className="mb-3 flex h-24 items-center justify-center rounded-lg bg-orange-50 text-5xl">
                            {item.emoji}
                        </div>
                        <h3 className="font-semibold">{item.name}</h3>
                        <p className="text-xs text-gray-500">{item.category}</p>
                        <div className="mt-2 flex items-center justify-between">
                            <span className="text-xl font-bold text-orange-600">₦{item.price}</span>
                            <span className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${badge.style}`}> {badge.label} </span>
                        </div>
                        <div className="mt-4">
                            <AddToCartButton item={item} />
                        </div>
                      </div>
                    );
                })}
            </div>
        </main>
    );
}























            