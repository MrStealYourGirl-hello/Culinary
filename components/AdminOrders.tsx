"use client"

import { useApp, ORDER_STATUSES, STATUS_STYLES, type Order, type OrderStatus, } from "./Providers";

function OrderCard({ o, isNew }: { o: Order; isNew?: boolean }) {
    const { updateOrderStatus } = useApp();

    return (
        <div className={`mb-3 rounded-xl border bg-white p-4 shadow-sm ${ isNew ? "border-orange-400" : ""}`}>
            <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-medium">👤 {o.customer}</span>
                <span className="font-semibold text-orange-600">₦{o.total}</span>
            </div>
            <p className="text-xs text-gray-600">Placed {o.date}</p>
                
            {o.delivery.eventDate && (
                <div className="mt-2 rounded-md bg-orange-50 p-2 text-sm">
                    <p>📅 {o.delivery.eventDate}</p>
                    <p>🚩 {o.delivery.address}</p>
                    <p>📞{" "}
                        <a href={`tel:${o.delivery.phone}`} className="underline">
                            {o.delivery.phone}
                        </a>
                    </p>
                    {o.delivery.notes && <p>📝 {o.delivery.notes}</p>}
                </div>
            )}

            <div className="mt-2 flex flex-wrap gap-2">
                {o.lines.map((l) => (
                    <span key={l.item.id} className="rounded-full bg-orange-50 px-3 py-1 text-xs">
                        {l.item.emoji} {l.item.name} x {l.qty}
                    </span>
                ))}
            </div>

            <div className="mt-3 flex items-center gap-2">
                <span className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${STATUS_STYLES[o.status]}`}>
                    {o.status}
                </span>
                {o.status !== "Cancelled" && (
                <select 
                value={o.status}
                onChange={(e) => updateOrderStatus(o.id, e.target.value as OrderStatus)}
                className="rounded-md border border-gray-300 bg-white px-2 py-1 text-xs text-gray-900"
                >
                   {ORDER_STATUSES.map((s) => (
                    <option key={s} value={s}>{s}</option>
                   ))}
                </select>
                )}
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
                    <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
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
                <p className="rounded-xl bg-green-50 p-4 text-sm text-green-700">✅ No new orders. Successfully cleared.</p>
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