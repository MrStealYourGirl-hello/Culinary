"use client"

import { useState } from "react"
import Link from "next/link";
import { useApp, STATUS_STYLES, type Order } from "@/components/Providers";
import OrderProgress from "@/components/OrderProgress";
import ItemImage from "@/components/ItemImage";

const input = "w-full rounded-md border border-gray-300 bg-white p-2.5 text-sm text-gray-900 placeholder:text-gray-400 outline-none focus:border-orange-500 focus:ring-2 focus:ring-orange-500 ";
export default function OrdersPage() {
    const { user, currentAccount, cart, updateQty, removeFromCart, placeOrder, orders, cancelOrder, reorder } = useApp();
    const [confirmed, setConfirmed] = useState<Order | null>(null);
    const [eventDate, setEventDate] = useState("");
    const [address, setAddress] = useState(() => currentAccount?.address ?? "");
    const [phone, setPhone] = useState(() => currentAccount?.phone ?? "");
    const [notes, setNotes] = useState("");
    const [error, setError] = useState("");
    const [confirmCancelId, setConfirmCancelId] = useState<number | null>(null);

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

    const today = new Date().toISOString().split("T")[0];
    const total = cart.reduce((sum, l) => sum + l.item.price * l.qty, 0);
    const myOrders = orders.filter((o) => o.customer === user);

    const handlePlace = () => {
        if (!eventDate) return setError("Please select an event or delivery date.");
        if (eventDate < today) return setError("The date cannot be in the past.");
        if (address.trim().length < 5) return setError("Please enter a delivery address.");
        if (phone.replace(/\D/g, "").length < 7) return setError("Please enter a valid phone number.");


        const order = placeOrder({
            eventDate,
            address: address.trim(),
            phone: phone.trim(),
            notes: notes.trim(),
        });
        if (order) {
          setConfirmed(order);
          setError("");
          setEventDate("");
          setAddress("");
          setPhone("");
          setNotes("");
        }
      };

    return (
        <main className="mx-auto max-w-2xl px-6 py-10 text-gray-900">
            <h1 className="text-3xl font-bold">Your Order</h1>

            {confirmed && (
                <div className="fixed inset-0 z-20 flex items-center justify-center bg-black/50 px-4" onClick={() => setConfirmed(null)}>
                    <div className="w-full max-w-sm rounded-2xl bg-white p-6 text-gray-900 shadow-xl" onClick={(e) => e.stopPropagation()}>
                        <div className="text-center text-4xl">✅</div>
                        <h2 className="mt-2 text-center text-xl font-bold">Order confirmed!</h2>
                        <p className="mt-1 text-center text-orange-600 font-bold">
                            Thank you for choosing Catering Service 🍽️
                        </p>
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

                        <div className="mb-4 rounded-md bg-orange-50 p-3 text-sm">
                            <p>📅 {confirmed.delivery.eventDate}</p>
                            <p>🚩 {confirmed.delivery.address}</p>
                            <p>📞 {confirmed.delivery.phone}</p>
                        </div>

                        <Link href={`/receipt/${confirmed.id}`} className="mb-2 block text-center text-sm text-orange-600 underline">
                            🧾 View receipt
                        </Link>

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
                                <ItemImage
                                  image={l.item.image}
                                  emoji={l.item.emoji}
                                  name={l.item.name}
                                  className="h-12 w-12 rounded-md text-2xl"
                                />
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

                <div className="mb-3 mt-10 flex items-center justify-between gap-2">
                    <h2 className="text-xl font-semibold">Delivery details</h2>
                    {(currentAccount?.address || currentAccount?.phone) && (
                        <button
                            type="button"
                            onClick={() => {
                                if (currentAccount.address) setAddress(currentAccount.address);
                                if (currentAccount.phone) setPhone(currentAccount.phone);
                            }}
                            className="text-xs font-medium text-orange-600 hover:underline"
                        >
                            Use saved profile details
                        </button>
                    )}
                </div>
                <div className="grid gap-3">
                    <div>
                        <label className="mb-1 block text-sm font-medium">Event / Delivery Date</label>
                        <input
                            type="date"
                            min={today}
                            value={eventDate}
                            onChange={(e) => setEventDate(e.target.value)}
                            className={input} 
                        />
                    </div>
                    <div>
                        <label className="mb-1 block text-sm font-medium">Delivery address</label>
                        <input
                            value={address}
                            onChange={(e) => setAddress(e.target.value)}
                            placeholder="Street, area, city"
                            className={input} 
                        />
                    </div>
                    <div>
                        <label className="mb-1 block text-sm font-medium">Phone number</label>
                        <input
                            type="tel"
                            value={phone}
                            onChange={(e) => setPhone(e.target.value)}
                            placeholder="Phone number"
                            className={input} 
                        />
                    </div>
                    <div>
                        <label className="mb-1 block text-sm font-medium">Notes (optional)</label>
                        <textarea
                            rows={2}
                            value={notes}
                            onChange={(e) => setNotes(e.target.value)}
                            placeholder="Gate code, delivery time, special requests, etc."
                            className={input} 
                        />
                    </div>
                </div>

                {error && (
                    <p className="mt-3 rounded-md bg-red-50 p-2 text-sm text-red-600">{error}</p>
                )}

                <button onClick={handlePlace} className="mt-4 w-full rounded-md bg-orange-600 py-3 font-medium text-white hover:bg-orange-500">
                    Place order
                </button>
            </div>  
        )}

        <h2 className="mb-3 mt-10 text-xl font-semibold">Past Orders</h2>
        {myOrders.length === 0 && <p className="text-gray-600">No orders yet.</p>}
        {myOrders.map((o) => (
            <div key={o.id} className="mb-3 rounded-xl border bg-white p-4 shadow-sm">
                <div className="flex items-center justify-between gap-2">
                <span className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${STATUS_STYLES[o.status]}`}>
                    {o.status}
                </span>
                <span className="font-semibold text-orange-600">₦{o.total}</span>
                </div>
                <p className="mt-2 text-xs text-gray-600">Placed {o.date}</p>
                {o.delivery.eventDate && (
                    <p className="mt-1 text-sm">
                       📅 {o.delivery.eventDate} .  🚩 {o.delivery.address}
                    </p>
                )}
                <div className="mt-2 flex flex-wrap gap-2">
                    {o.lines.map((l) => (
                        <span key={l.item.id} className="rounded-full bg-orange-50 px-3 py-1 text-xs">
                            {l.item.emoji} {l.item.name} x {l.qty}
                        </span>
                    ))}
                </div>
                <OrderProgress status={o.status} />
                <div className="mt-3 flex flex-wrap items-center gap-4 text-sm">
                    <Link href={`/receipt/${o.id}`} className="text-orange-600 hover:underline">
                        🧾 Receipt
                    </Link>
                    <button
                        onClick={() => reorder(o)}
                        className="text-orange-600 hover:underline"
                    >
                        🔄 Reorder
                    </button>
                    {o.status === "Pending" && (
                        confirmCancelId === o.id ? (
                            <span className="flex items-center gap-2">
                                Cancel this order?
                                <button
                                    onClick={() => {
                                        cancelOrder(o.id);
                                        setConfirmCancelId(null);
                                    }}
                                    className="rounded-md bg-red-600 px-3 py-1 text-white hover:bg-red-500"
                                >
                                    Yes
                                </button>
                                <button
                                    onClick={() => setConfirmCancelId(null)}
                                    className="rounded-md border px-3 py-1 hover:bg-red-50"
                                >
                                    No
                                </button>
                            </span>
                        ) : (
                            <button
                                onClick={() => setConfirmCancelId(o.id)}
                                className="text-red-600 hover:underline"
                            >
                                Cancel order
                            </button>
                        )
                    )}
                </div>
            </div>
        ))}
         </main>
    );
}