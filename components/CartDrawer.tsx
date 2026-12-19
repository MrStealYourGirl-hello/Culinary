"use client";

import Link from "next/link";
import { useApp } from "./Providers";

export default function CartDrawer({
    open,
    onClose,
}: {
    open: boolean;
    onClose: () => void;
}) {
    const { cart, updateQty, removeFromCart } = useApp();

    if (!open) return null;

    const total = cart.reduce((sum, l) => sum + l.item.price * l.qty, 0);
    const totalCount = cart.reduce((sum, l) => sum + l.qty, 0);

    return (
        <div
            className="fixed inset-0 z-30 flex justify-end bg-black/50"
            onClick={onClose}
            role="dialog"
            aria-modal="true"
            aria-label="Shopping cart"
        >
            <div
                className="flex h-full w-full max-w-md flex-col bg-white p-5 text-gray-900 shadow-2xl"
                onClick={(e) => e.stopPropagation()}
            >
                <div className="flex items-center justify-between border-b pb-3">
                    <h2 className="text-lg font-bold">
                        Your Cart ({totalCount})
                    </h2>
                    <button
                        onClick={onClose}
                        aria-label="Close cart"
                        className="rounded-md px-2 py-1 text-lg text-gray-600 hover:bg-orange-50"
                    >
                        ✕
                    </button>
                </div>

                <div className="flex-1 overflow-y-auto py-4">
                    {cart.length === 0 ? (
                        <div className="py-16 text-center">
                            <div className="text-5xl">🛒</div>
                            <p className="mt-3 text-sm text-gray-600">
                                Your cart is empty.
                            </p>
                            <Link
                                href="/stock"
                                onClick={onClose}
                                className="mt-4 inline-block rounded-md bg-orange-600 px-4 py-2 text-sm font-medium text-white hover:bg-orange-500"
                            >
                                Browse stock
                            </Link>
                        </div>
                    ) : (
                        <div className="space-y-3">
                            {cart.map((l) => (
                                <div
                                    key={l.item.id}
                                    className="flex items-center justify-between gap-3 rounded-lg border p-3"
                                >
                                    <div className="flex items-center gap-2.5">
                                        <span className="text-2xl">{l.item.emoji}</span>
                                        <div>
                                            <p className="text-sm font-medium">{l.item.name}</p>
                                            <p className="text-xs text-gray-600">
                                                ₦{l.item.price} each
                                            </p>
                                        </div>
                                    </div>

                                    <div className="flex items-center gap-2">
                                        <button
                                            onClick={() => updateQty(l.item.id, -1)}
                                            aria-label={`Decrease ${l.item.name} quantity`}
                                            className="h-7 w-7 rounded-full border text-sm hover:bg-orange-50"
                                        >
                                            -
                                        </button>
                                        <span className="w-5 text-center text-sm">
                                            {l.qty}
                                        </span>
                                        <button
                                            onClick={() => updateQty(l.item.id, 1)}
                                            disabled={l.qty >= l.item.quantity}
                                            aria-label={`Increase ${l.item.name} quantity`}
                                            className="h-7 w-7 rounded-full border text-sm hover:bg-orange-50 disabled:opacity-40"
                                        >
                                            +
                                        </button>
                                        <button
                                            onClick={() => removeFromCart(l.item.id)}
                                            aria-label={`Remove ${l.item.name}`}
                                            className="ml-1 text-xs text-red-600 hover:underline"
                                        >
                                            Remove
                                        </button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>

                {cart.length > 0 && (
                    <div className="border-t pt-4">
                        <div className="mb-3 flex items-center justify-between">
                            <span className="font-semibold">Subtotal</span>
                            <span className="text-xl font-bold text-orange-600">
                                ₦{total}
                            </span>
                        </div>
                        <Link
                            href="/orders"
                            onClick={onClose}
                            className="block w-full rounded-md bg-orange-600 py-2.5 text-center font-medium text-white hover:bg-orange-500"
                        >
                            Proceed to checkout →
                        </Link>
                    </div>
                )}
            </div>
        </div>
    );
}
