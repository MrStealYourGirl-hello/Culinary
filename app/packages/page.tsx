"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useApp } from "@/components/Providers";
import PageBackground from "@/components/PageBackground";
import ItemImage from "@/components/ItemImage";

type PackageTemplate = {
    id: string;
    name: string;
    image: string;
    desc: string;
    itemsPer10Guests: { itemId: number; qty: number }[];
};

const PACKAGES: PackageTemplate[] = [
    {
        id: "snack-box",
        name: "Snack & Refreshment Mix",
        image: "/images/package-snacks.jpg",
        desc: "Ideal for meetings, workshops, and quick gatherings.",
        itemsPer10Guests: [{ itemId: 4, qty: 10 }],
    },
    {
        id: "main-feast",
        name: "Main Meal Feast",
        image: "/images/package-feast.jpg",
        desc: "Hearty rice plates paired with fresh chicken portions.",
        itemsPer10Guests: [
            { itemId: 1, qty: 10 },
            { itemId: 2, qty: 2 },
        ],
    },
    {
        id: "full-event",
        name: "Complete Event Combo",
        image: "/images/package-combo.jpg",
        desc: "Full starter snacks plus main dishes for celebrations.",
        itemsPer10Guests: [
            { itemId: 1, qty: 10 },
            { itemId: 2, qty: 2 },
            { itemId: 4, qty: 10 },
        ],
    },
];

export default function PackagesPage() {
    const { user, stock, addPackageToCart } = useApp();
    const [guests, setGuests] = useState(20);

    const scale = Math.max(1, guests) / 10;

    return (
        <main className="relative isolate mx-auto max-w-5xl overflow-hidden px-6 py-10 text-gray-900">
            <PageBackground />
            <h1 className="text-3xl font-bold">Event Packages & Guest Calculator</h1>
            <p className="mt-1 text-gray-700">
                Choose your expected guest count to scale quantities and estimate cost per guest.
            </p>

            <div className="mt-6 rounded-xl border bg-white p-5 shadow-sm">
                <div className="flex flex-wrap items-center justify-between gap-4">
                    <div>
                        <label
                            htmlFor="guest-range"
                            className="block text-sm font-medium"
                        >
                            Estimated guests:{" "}
                            <span className="text-lg font-bold text-orange-600">
                                {guests}
                            </span>
                        </label>
                        <p className="text-xs text-gray-600">
                            Slide or enter a number between 5 and 200 guests
                        </p>
                    </div>
                    <div className="flex items-center gap-3">
                        <input
                            id="guest-range"
                            type="range"
                            min={5}
                            max={200}
                            step={5}
                            value={guests}
                            onChange={(e) => setGuests(Number(e.target.value))}
                            className="w-44 accent-orange-600"
                        />
                        <input
                            type="number"
                            min={1}
                            max={500}
                            value={guests}
                            aria-label="Number of guests"
                            onChange={(e) =>
                                setGuests(Math.max(1, Number(e.target.value) || 1))
                            }
                            className="w-20 rounded-md border border-gray-300 bg-white p-1.5 text-center text-sm text-gray-900"
                        />
                    </div>
                </div>
            </div>

            <div className="mt-8 grid gap-6 md:grid-cols-3">
                {PACKAGES.map((pkg) => {
                    const resolved = pkg.itemsPer10Guests
                        .map((entry) => {
                            const item = stock.find((s) => s.id === entry.itemId);
                            const neededQty = Math.max(1, Math.ceil(entry.qty * scale));
                            return { item, neededQty };
                        })
                        .filter(
                            (r): r is { item: NonNullable<typeof r.item>; neededQty: number } =>
                                Boolean(r.item)
                        );

                    const totalCost = resolved.reduce(
                        (sum, r) => sum + r.item.price * r.neededQty,
                        0
                    );
                    const costPerGuest = guests > 0 ? totalCost / guests : 0;
                    const anyInStock = resolved.some((r) => r.item.quantity > 0);
                    const anyShort = resolved.some(
                        (r) => r.item.quantity < r.neededQty
                    );

                    return (
                        <div
                            key={pkg.id}
                            className="flex flex-col justify-between rounded-xl border bg-white p-6 shadow-sm"
                        >
                            <div>
                                <div className="relative mb-3 h-40 w-full overflow-hidden rounded-lg">
                                    <Image
                                        src={pkg.image}
                                        alt={pkg.name}
                                        fill
                                        sizes="(max-width: 768px) 100vw, 33vw"
                                        className="object-cover"
                                    />
                                </div>
                                <h2 className="mt-3 text-xl font-bold">{pkg.name}</h2>
                                <p className="mt-1 text-sm text-gray-600">{pkg.desc}</p>

                                <div className="mt-4 space-y-2 border-y py-3 text-sm">
                                    {resolved.length === 0 ? (
                                        <p className="text-gray-500">
                                            Package items unavailable in current stock.
                                        </p>
                                    ) : (
                                        resolved.map(({ item, neededQty }) => (
                                            <div
                                                key={item.id}
                                                className="flex items-center justify-between gap-2"
                                            >
                                                <span className="flex items-center gap-2">
                                                    {item.image && (
                                                        <ItemImage
                                                            image={item.image}
                                                            emoji=""
                                                            name={item.name}
                                                            className="h-6 w-6 shrink-0 rounded"
                                                        />
                                                    )}
                                                    <span>
                                                        {item.name} × {neededQty}
                                                    </span>
                                                </span>
                                                <span
                                                    className={`text-xs ${
                                                        item.quantity >= neededQty
                                                            ? "text-gray-600"
                                                            : "text-red-600"
                                                    }`}
                                                >
                                                    {item.quantity === 0
                                                        ? "Out of stock"
                                                        : item.quantity < neededQty
                                                        ? `${item.quantity} avail.`
                                                        : `₦${item.price * neededQty}`}
                                                </span>
                                            </div>
                                        ))
                                    )}
                                </div>

                                <div className="mt-4">
                                    <p className="text-2xl font-bold text-orange-600">
                                        ₦{totalCost.toLocaleString()}
                                    </p>
                                    <p className="text-xs text-gray-600">
                                        Approx. ₦{costPerGuest.toFixed(0)} per guest
                                    </p>
                                    {anyShort && anyInStock && (
                                        <p className="mt-2 rounded bg-orange-50 px-2.5 py-1 text-xs text-orange-700">
                                            Some items have lower stock than scaled quantity; adding will cap at available stock.
                                        </p>
                                    )}
                                </div>
                            </div>

                            <div className="mt-5">
                                {!user ? (
                                    <Link
                                        href="/login"
                                        className="block w-full rounded-md border border-orange-600 py-2 text-center text-sm font-medium text-orange-600 hover:bg-orange-50"
                                    >
                                        Log in to order
                                    </Link>
                                ) : (
                                    <button
                                        onClick={() =>
                                            addPackageToCart(
                                                resolved.map((r) => ({
                                                    itemId: r.item.id,
                                                    qty: r.neededQty,
                                                }))
                                            )
                                        }
                                        disabled={!anyInStock}
                                        className="w-full rounded-md bg-orange-600 py-2.5 text-sm font-medium text-white hover:bg-orange-500 disabled:cursor-not-allowed disabled:opacity-40"
                                    >
                                        {anyInStock
                                            ? "Add package to order"
                                            : "Out of stock"}
                                    </button>
                                )}
                            </div>
                        </div>
                    );
                })}
            </div>
        </main>
    );
}
