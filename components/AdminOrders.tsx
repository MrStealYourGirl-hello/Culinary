"use client"

import { useApp, type Order } from "./Providers";

function OrderCard({ o, isNew }: { o: Order; isNew?: boolean }) {
    return (
        <div className={`mb-3 rounded-xl border bg-white p-4 shadow-sm ${ isNew ? "border-orange-400" : ""}`}>
            <div className="flex flex-wrap justify-between gap-1 text-sm">
                <span className="font-medium">👤 {o.customer}</span>
                <span className="font-semibold text-orange-600">₦{o.total}</span>
            </div>
            <p className="text-xs text-gray-600">{o.date}</p>
            <div className="mt-2 flex flex-wrap gap-2">
                {o.lines.map((l) => (
                    <span key={l.item.id} className="rounded-full bg-orange-50 px-3 py-1 text-xs">
                        {l.item.emoji} {l.item.name} x {l.qty}
                    </span>
                ))}
            </div>
        </div>
    );
}

export default function AdminOrders() {
    const { orders, markOrdersSeen } = useApp();
    const fresh = orders.filter((o) => !o.seen);
    const older = orders.filter((o) => o.seen);
    const freshTotal = fresh.reduce((sum, o) => sum + o.total, 0);

    return (
        <section className="mt-6">
            {fresh.length > 0 ? (
                <div className="rounded-xl bg-orange-50 p-4">
                    <div className="mb-4 flex  flex-wrap items-center justify-between gap-2">
                        <div>
                        <h2 className="text-lg font-semibold">
                           🔔  {fresh.length} new {fresh.length === 1 ? "order" : "orders"}
                        </h2>
                        <p className="text-sm text-gray-700">
                            Total value: ₦{freshTotal}
                        </p>
                    </div>
                    <button onClick={markOrdersSeen} className="rounded-md bg-orange-600 px-4 py-1.5 text-sm text-white hover:bg-orange-500">
                        Mark all as Seen
                    </button>
                </div>
                {fresh.map((o) => (
                    <OrderCard key={o.id} o={o} isNew />
                ))}
                </div>
            ) : (
                <p className="rounded-xl bg-green-50 p-4 text-sm text-green-700">No new orders.</p>
            )}

            {older.length > 0 && (
                <details className="mt-4">
                    <summary className="cursor-pointer font-medium">
                        Previous orders ({older.length})
                    </summary>
                    <div className="mt-3">
                        {older.map((o) => (
                            <OrderCard key={o.id} o={o} />
                        ))}
                    </div>
                </details>
            )}
        </section>
    );
}