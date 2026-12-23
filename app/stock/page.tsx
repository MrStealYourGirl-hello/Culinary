"use client";

import { useState } from "react";
import { useApp } from "@/components/Providers";
import AddToCartButton from "@/components/AddToCartButton";
import ItemImage from "@/components/ItemImage";
import PageBackground from "@/components/PageBackground";

type SortOption = "default" | "price-asc" | "price-desc" | "name-asc";
type PriceRange = "all" | "under-2500" | "2500-4000" | "above-4000";

function stockBadge(q: number) {
    if (q == 0)
        return { label: "Item unavailable", style: "bg-red-100 text-red-700" };
    if (q < 5)
        return { label: `Only ${q} left`, style: "bg-orange-100 text-orange-700" };
    return { label: `${q} in stock`, style: "bg-green-100 text-green-700" };
}

function matchesPrice(price: number, range: PriceRange) {
    if (range === "under-2500") return price < 2500;
    if (range === "2500-4000") return price >= 2500 && price <= 4000;
    if (range === "above-4000") return price > 4000;
    return true;
}

export default function StockPage() {
    const { stock } = useApp();
    const categories = ["All", ...Array.from(new Set(stock.map((i) => i.category)))];
    const [query, setQuery] = useState("");
    const [category, setCategory] = useState("All");
    const [inStockOnly, setInStockOnly] = useState(false);
    const [priceRange, setPriceRange] = useState<PriceRange>("all");
    const [sortBy, setSortBy] = useState<SortOption>("default");

    const filtered = stock
        .filter(
            (item) =>
                item.name.toLowerCase().includes(query.trim().toLowerCase()) &&
                (category === "All" || item.category === category) &&
                (!inStockOnly || item.quantity > 0) &&
                matchesPrice(item.price, priceRange)
        )
        .sort((a, b) => {
            if (sortBy === "price-asc") return a.price - b.price;
            if (sortBy === "price-desc") return b.price - a.price;
            if (sortBy === "name-asc") return a.name.localeCompare(b.name);
            return 0;
        });

    const resetFilters = () => {
        setQuery("");
        setCategory("All");
        setInStockOnly(false);
        setPriceRange("all");
        setSortBy("default");
    };

    return (
        <main className="relative isolate mx-auto max-w-5xl overflow-hidden px-6 py-10 text-gray-900">
            <PageBackground/>
            <h1 className="text-3xl font-bold">Items Available</h1>
            <p className="mb-6 mt-1 text-gray-700">Log in to add items to your order.</p>

            <div className="grid gap-3 md:grid-cols-4">
                <input
                    type="text"
                    placeholder="🔍 Search for items..."
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    className="w-full rounded-md border border-gray-300 bg-white p-2.5 text-gray-900 placeholder-gray-400 outline-none focus:border-orange-500 focus:ring-2 focus:ring-orange-200 md:col-span-2"
                />
                <select
                    aria-label="Filter by price range"
                    value={priceRange}
                    onChange={(e) => setPriceRange(e.target.value as PriceRange)}
                    className="rounded-md border border-gray-300 bg-white p-2.5 text-sm text-gray-900 outline-none focus:border-orange-500"
                >
                    <option value="all">All prices</option>
                    <option value="under-2500">Under ₦2,500</option>
                    <option value="2500-4000">₦2,500 – ₦4,000</option>
                    <option value="above-4000">Above ₦4,000</option>
                </select>
                <select
                    aria-label="Sort items"
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value as SortOption)}
                    className="rounded-md border border-gray-300 bg-white p-2.5 text-sm text-gray-900 outline-none focus:border-orange-500"
                >
                    <option value="default">Sort: Featured</option>
                    <option value="price-asc">Price: Low → High</option>
                    <option value="price-desc">Price: High → Low</option>
                    <option value="name-asc">Name: A–Z</option>
                </select>
            </div>

            <div className="mb-6 mt-4 flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap gap-2">
                    {categories.map((c) => (
                        <button
                            key={c}
                            onClick={() => setCategory(c)}
                            className={`rounded-full border px-4 py-1.5 text-sm ${
                                category === c
                                    ? "border-orange-600 bg-orange-600 text-white"
                                    : "border-gray-300 bg-white hover:bg-orange-50"
                            }`}
                        >
                            {c}
                        </button>
                    ))}
                </div>

                <label className="flex cursor-pointer items-center gap-2 text-sm text-gray-700">
                    <input
                        type="checkbox"
                        checked={inStockOnly}
                        onChange={(e) => setInStockOnly(e.target.checked)}
                        className="h-4 w-4 accent-orange-600"
                    />
                    In stock only
                </label>
            </div>

            <p className="mb-4 text-xs text-gray-600">
                Showing {filtered.length} of {stock.length} items
            </p>

            {filtered.length === 0 && (
                <div className="py-10 text-center">
                    <p className="text-gray-600">No items match your filters</p>
                    <button
                        onClick={resetFilters}
                        className="mt-3 rounded-md border border-orange-600 px-4 py-1.5 text-sm font-medium text-orange-600 hover:bg-orange-50"
                    >
                        Reset filters
                    </button>
                </div>
            )}

            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {filtered.map((item) => {
                    const badge = stockBadge(item.quantity);
                    return (
                        <div
                            key={item.id}
                            className={`flex flex-col rounded-xl border bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:shadow-md ${
                                item.quantity === 0 ? "opacity-60" : ""
                            }`}
                        >
                            <ItemImage 
                               image={item.image}
                               emoji={item.emoji} 
                               name={item.name}
                               className="mb-3 flex h-32 w-full rounded-lg text-5xl"
                            />

                            <h3 className="font-semibold">{item.name}</h3>
                            <p className="text-xs text-gray-500">{item.category}</p>
                            <div className="mt-2 flex items-center justify-between">
                                <span className="text-xl font-bold text-orange-600">
                                    ₦{item.price}
                                </span>
                                <span
                                    className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${badge.style}`}
                                >
                                    {badge.label}
                                </span>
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
