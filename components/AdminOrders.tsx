"use client";

import { useState } from "react";
import Link from "next/link";
import {
    useApp,
    orderRef,
    ORDER_STATUSES,
    PAYMENT_STYLES,
    STATUS_STYLES,
    type Order,
    type OrderStatus,
} from "./Providers";

function OrderCard({ o, isNew }: { o: Order; isNew?: boolean }) {
    const { updateOrderStatus } = useApp();

    return (
        <div
            className={`mb-3 rounded-xl border bg-white p-4 shadow-sm ${
                isNew ? "border-orange-400" : ""
            }`}
        >
            <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-medium">
                    👤 {o.customer}{" "}
                    <span className="text-xs text-gray-500">({orderRef(o.id)})</span>
                </span>
                <span className="font-semibold text-orange-600">₦{o.total}</span>
            </div>
            <p className="text-xs text-gray-600">Placed {o.date}</p>

            {o.delivery.eventDate && (
                <div className="mt-2 rounded-md bg-orange-50 p-2 text-sm">
                    <p>📅 {o.delivery.eventDate}</p>
                    <p>🚩 {o.delivery.address}</p>
                    <p>
                        📞{" "}
                        <a href={`tel:${o.delivery.phone}`} className="underline">
                            {o.delivery.phone}
                        </a>
                    </p>
                    {o.delivery.notes && <p>📝 {o.delivery.notes}</p>}
                </div>
            )}

            <div className="mt-2 flex flex-wrap gap-2">
                {o.lines.map((l) => (
                    <span
                        key={l.item.id}
                        className="rounded-full bg-orange-50 px-3 py-1 text-xs"
                    >
                        {l.item.emoji} {l.item.name} x {l.qty}
                    </span>
                ))}
            </div>

            <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                    <span
                        className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${
                            STATUS_STYLES[o.status]
                        }`}
                    >
                        {o.status}
                    </span>
                    <span
                        className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${
                            PAYMENT_STYLES[o.paymentStatus]
                        }`}
                    >
                        {o.paymentStatus}
                    </span>
                    {o.status !== "Cancelled" && (
                        <select
                            aria-label={`Update status for ${orderRef(o.id)}`}
                            value={o.status}
                            onChange={(e) =>
                                updateOrderStatus(o.id, e.target.value as OrderStatus)
                            }
                            className="rounded-md border border-gray-300 bg-white px-2 py-1 text-xs text-gray-900"
                        >
                            {ORDER_STATUSES.map((s) => (
                                <option key={s} value={s}>
                                    {s}
                                </option>
                            ))}
                        </select>
                    )}
                </div>
                <Link
                    href={`/receipt/${o.id}`}
                    className="text-xs font-medium text-orange-600 hover:underline"
                >
                    🧾 Receipt
                </Link>
            </div>
        </div>
    );
}

function escapeCsv(val: string | number) {
    const str = String(val).replace(/"/g, '""');
    return `"${str}"`;
}

function exportOrdersCsv(orders: Order[]) {
    const headers = [
        "Order Ref",
        "Placed Date",
        "Customer",
        "Status",
        "Payment Status",
        "Payment Ref",
        "Event Date",
        "Phone",
        "Address",
        "Items",
        "Total (NGN)",
    ];
    const rows = orders.map((o) => [
        orderRef(o.id),
        o.date,
        o.customer,
        o.status,
        o.paymentStatus,
        o.paymentRef ?? "",
        o.delivery.eventDate,
        o.delivery.phone,
        o.delivery.address,
        o.lines.map((l) => `${l.item.name} x ${l.qty}`).join("; "),
        o.total,
    ]);
    const csv = [headers, ...rows]
        .map((row) => row.map(escapeCsv).join(","))
        .join("\n");

    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `catering-orders-${new Date().toISOString().slice(0, 10)}.csv`;
    link.click();
    URL.revokeObjectURL(url);
}

export default function AdminOrders() {
    const { orders, markOrdersSeen } = useApp();
    const [query, setQuery] = useState("");
    const [statusFilter, setStatusFilter] = useState<string>("All");

    const q = query.trim().toLowerCase();
    const matchesFilters = (o: Order) => {
        const statusOk = statusFilter === "All" || o.status === statusFilter;
        const queryOk =
            !q ||
            o.customer.toLowerCase().includes(q) ||
            orderRef(o.id).toLowerCase().includes(q) ||
            o.delivery.address.toLowerCase().includes(q) ||
            o.delivery.phone.toLowerCase().includes(q);
        return statusOk && queryOk;
    };

    const filteredAll = orders.filter(matchesFilters);
    const fresh = filteredAll.filter((o) => !o.seen);
    const older = filteredAll.filter((o) => o.seen);
    const freshTotal = fresh.reduce((sum, o) => sum + o.total, 0);

    return (
        <section className="mt-6">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                <input
                    type="text"
                    placeholder="🔍 Search orders by customer, ref, phone, or address..."
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    className="min-w-[220px] flex-1 rounded-md border border-gray-300 bg-white p-2 text-sm text-gray-900 placeholder-gray-400 outline-none focus:border-orange-500"
                />
                <button
                    onClick={() => exportOrdersCsv(filteredAll)}
                    disabled={filteredAll.length === 0}
                    className="rounded-md border border-orange-600 px-3 py-2 text-sm font-medium text-orange-600 hover:bg-orange-50 disabled:cursor-not-allowed disabled:opacity-40"
                >
                    📥 Export CSV ({filteredAll.length})
                </button>
            </div>

            <div className="mb-4 flex flex-wrap gap-2">
                {["All", ...ORDER_STATUSES].map((s) => (
                    <button
                        key={s}
                        onClick={() => setStatusFilter(s)}
                        className={`rounded-full border px-3 py-1 text-xs font-medium ${
                            statusFilter === s
                                ? "border-orange-600 bg-orange-600 text-white"
                                : "border-gray-300 bg-white hover:bg-orange-50"
                        }`}
                    >
                        {s}
                    </button>
                ))}
            </div>

            {fresh.length > 0 ? (
                <div className="rounded-xl bg-orange-50 p-4">
                    <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                        <div>
                            <h2 className="text-lg font-semibold">
                                🔔 {fresh.length} new{" "}
                                {fresh.length === 1 ? "order" : "orders"}
                            </h2>
                            <p className="text-sm text-gray-700">
                                Total value: ₦{freshTotal}
                            </p>
                        </div>
                        <button
                            onClick={markOrdersSeen}
                            className="rounded-md bg-orange-600 px-4 py-1.5 text-sm text-white hover:bg-orange-500"
                        >
                            Mark all as Seen
                        </button>
                    </div>
                    {fresh.map((o) => (
                        <OrderCard key={o.id} o={o} isNew />
                    ))}
                </div>
            ) : (
                <p className="rounded-xl bg-green-50 p-4 text-sm text-green-700">
                    ✅ No new orders matching current filters.
                </p>
            )}

            {older.length > 0 && (
                <details className="mt-4" open={Boolean(q || statusFilter !== "All")}>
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
