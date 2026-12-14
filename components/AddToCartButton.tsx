"use client";

import Link from "next/link";
import type { Item } from "@/data/stock";
import { useApp } from "./Providers";

export default function AddToCartButton({ item }: {item: Item}) {
    const { user, cart, addToCart } = useApp();

    if (item.quantity === 0) { 
        return (
         <button disabled className="w-full cursor-not-allowed rounded-md bg-gray-200 py-2 text-sm text-gray-500">
            Unavailable
         </button>
    );
}

    if (!user) {
        return (
         <Link href="/login" className="block w-full rounded-md border border-orange-600 py-2 text-center text-sm font-medium text-orange-600 hover:bg-orange-50"> Log in to order</Link>
    );
}

const inCart = cart.find((l) => l.item.id === item.id)?.qty ?? 0;
const maxed = inCart >= item.quantity;

    return (
        <button onClick={() => addToCart(item)} disabled={maxed} className="w-full rounded-md bg-orange-600 py-2 text-sm font-medium text-white hover:bg-orange-500 disabled:cursor-not-allowed disabled:opacity-50">
            {maxed ? "Max in order" : inCart > 0 ? `Add more (${inCart} in order)` : "Add to order"}
        </button>
    );
}