"use client"

import { useState } from "react"
import Link from "next/link";
import { useApp, type Order } from "@/components/Providers";

export default function OrdersPage() {
    const { user, cart, updateQty, removeFromCart, placeOrder, orders } = useApp();
    const [confirmed, setConfirmed] = useState<Order | null>(null);

    const handlePlace = () => {
        const order = placeOrder();
        if (order) setConfirmed(order);
    };

    if (!user) {
        return (
            <main className="mx-auto max-w-md px-6 py-20 text-center text-gray-900">
                <div className="text-5xl">🔒</div>
                <h1 className="mt-3 text-2xl font-bold">Log in to order</h1>
                <p className="mt-1 text-gray-700">You need an account to place orders.</p>
                <Link href="/login" className="mt-6 inline-block rounded-md bg-orange-600 px-6 py-2.5 font-medium text-white hover:bg-orange-500">
                  Log in
                </Link>
            </main>
        );
    }

    const total = cart.reduce((sum, l) => sum + l.item.price * l.qty, 0);

    return (
        <main className="mx-auto max-w-2xl px-6 py-10 text-gray-900">
            <h1 className="text-3xl font-bold">Your Order</h1>

            {confirmed && (
                <div className="fixed inset-0 z-20 flex items-center justify-center bg-black/50 px-4" onClick={() => setConfirmed(null)}>
                    <div className="w-full max-w-sm rounded-2xl bg-white p-6 text-gray-900 shadow-xl" onClick={(e) => e.stopPropagation()}>
                        <div className="text-center text-4xl">✅</div>
                        <h2 className="mt-2 text-center text-xl font-bold">Order confirmed!</h2>
                        <p className="text-center text-sm text-gray-600">{confirmed.date}</p>
                        <div className="my-4 border-y py-3 text-sm">
                            {confirmed.lines.map((l) => (
                                <div key={l.item.id} className="flex justify-between py-0.5">
                                    <span>{l.item.name} x {l.qty}</span>
                                    <span>₦{l.item.price * l.qty}</span>
                                </div>
                            ))}
                        </div>
                        <p className="mb-4 flex justify-between font-semibold">
                            <span>Total</span>
                            <span>₦{confirmed.total}</span>
                        </p>
                        <button onClick={() => setConfirmed(null)} className="w-full rounded-md bg-orange-600 py-2.5 font-medium text-white hover:bg-orange-500">
                            Done
                        </button>
                    </div>
                </div>
            )}

            {cart.length === 0 ? (
              <div className="mt-6 rounded-xl border border-dashed bg-white p-10 text-center">
                <div className="text-5xl">🛒</div>
                <p className="mt-2 text-gray-700">No orders placed.</p>
                <Link href="/stock" className="mt-4 inline-block rounded-md bg-orange-600 px-5 py-2 text-white hover:bg-orange-500">
                   Browse stock
                </Link>
              </div>
            ) : (
                <div className="mt-6 rounded-xl border bg-white p-5 shadow-sm">
                    {cart.map((l) => (
                        <div key={l.item.id} className="flex flex-wrap items-center justify-between gap-3 border-b py-3 last:border-b-0">
                           <div className="flex items-center gap-3">
                                <span className="text-3xl">{l.item.emoji}</span>
                            <div>
                            <p className="font-medium">{l.item.name}</p>
                            <p className="text-sm text-gray-600">₦{l.item.price} each</p>
                            </div>
                        </div>
                        <div className=" flex items-center gap-3">
                            <button onClick={() => updateQty(l.item.id, -1)} className="h-8 w-8 rounded-full border text-lg hover:bg-orange-50">
                                -
                            </button>
                            <span className="w-6 text-center">{l.qty}</span>
                            <button onClick={() => updateQty(l.item.id, 1)} disabled={l.qty >= l.item.quantity} className="h-8 w-8 rounded-full border text-lg hover:bg-orange-50 disabled:opacity-40">
                                +
                            </button>
                            <span className="w-16 text-right font-semibold">
                                <div className="flex items-center gap-3">
                                <span className="text-3xl">{l.item.emoji}</span>
                            </div>
                            <p className="font-medium">{l.item.name}</p>
                               ₦{l.item.price * l.qty}
                            </span>
                            <button onClick={() => removeFromCart(l.item.id)} className="text-sm text-red-600 hover:underline">
                                Remove
                            </button>
                        </div>
                    </div>            
                ))}

                <div className="mt-4 flex items-center justify-between border-t pt-4">
                    <span className="text-lg font-semibold">Total</span>
                    <span className="text-2xl font-bold text-orange-600">₦{total}</span>
                </div>
                <button onClick={handlePlace} className="mt-4 w-full rounded-md bg-orange-600 py-3 font-medium text-white hover:bg-orange-500">
                    Place order
                </button>
            </div>  
        )}

        <h2 className="mb-3 mt-10 text-xl font-semibold">Past Orders</h2>
        {orders.length === 0 && (
            <p className="text-gray-600">No orders yet.</p>
        )}
        {orders.map((o) => (
            <div key={o.id} className="mb-3 rounded-xl border bg-white p-4 shadow-sm">
                <div className="flex justify-between text-sm text-gray-600">
                    <span>{o.date}</span>
                    <span className="font-semibold text-gray-900">₦{o.total}</span>
                </div>
                <div className="mt-2 flex flex-wrap gap-2">
                    {o.lines.map((l) => (
                        <span key={l.item.id} className="rounded-full bg-orange-50 px-3 py-1 text-xs">
                            {l.item.emoji} {l.item.name} x {l.qty}
                        </span>
                    ))}
                </div>
            </div>
        ))}
     </main>
    );
}