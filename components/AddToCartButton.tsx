"use client";

import Link from "next/link";
import type { Item } from "@/data/stock";
import { useApp } from "./Providers";

export default function AddToCartButton({ item }: { item: Item }) {
    const { user, cart, addToCart, updateQty } = useApp();

    if (item.quantity === 0) {
        return (
            <button disabled className="w-full cursor-not-allowed rounded-md bg-gray-200 py-2 text-sm text-gray-500">
                Unavailable
            </button>
        );
    }

    if (!user) {
        return (
            <Link href="/login" className="block w-full rounded-md border border-orange-600 py-2 text-center text-sm font-medium text-orange-600 hover:bg-orange-50">
                Log in to order
            </Link>
        );
    }

    const inCart = cart.find((l) => l.item.id === item.id)?.qty ?? 0;
    const maxed = inCart >= item.quantity;

    if (inCart > 0) {
        return (
            <div className="flex items-center justify-between gap-2 rounded-md border border-orange-600 p-1">
                <button
                    onClick={() => updateQty(item.id, -1)}
                    aria-label={`Remove one ${item.name}`}
                    className="h-8 w-8 rounded bg-orange-50 font-bold text-orange-600 hover:bg-orange-100"
                >
                    -
                </button>
                <span className="text-xs font-semibold text-orange-600">
                    {maxed ? `Max (${inCart})` : `${inCart} in order`}
                </span>
                <button
                    onClick={() => updateQty(item.id, 1)}
                    disabled={maxed}
                    aria-label={`Add one ${item.name}`}
                    className="h-8 w-8 rounded bg-orange-600 font-bold text-white hover:bg-orange-500 disabled:cursor-not-allowed disabled:opacity-40"
                >
                    +
                </button>
            </div>
        );
    }

    return (
        <button
            onClick={() => addToCart(item)}
            className="w-full rounded-md bg-orange-600 py-2 text-sm font-medium text-white hover:bg-orange-500"
        >
            Add to order
        </button>
    );
}