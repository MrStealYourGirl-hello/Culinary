"use client";

import { useApp, ORDER_STATUSES, STATUS_STYLES } from "./Providers";

const LOW_STOCK_LIMIT = 5;

export default function AdminDashboard() {
    const { orders, stock } = useApp();

    const activeOrders = orders.filter((o) => o.status !== "Cancelled");
    const totalSales = activeOrders.reduce((sum, o) => sum + o.total, 0);
    const pending = orders.filter((o) => o.status === "Pending").length;
    const lowStock = stock
        .filter((i) => i.quantity < LOW_STOCK_LIMIT)
        .sort((a, b) => a.quantity - b.quantity);

    const itemMap = new Map<
        number,
        { name: string; emoji: string; units: number; revenue: number }
    >();
    for (const order of activeOrders) {
        for (const line of order.lines) {
            const existing = itemMap.get(line.item.id);
            if (existing) {
                existing.units += line.qty;
                existing.revenue += line.item.price * line.qty;
            } else {
                itemMap.set(line.item.id, {
                    name: line.item.name,
                    emoji: line.item.emoji,
                    units: line.qty,
                    revenue: line.item.price * line.qty,
                });
            }
        }
    }
    const topItems = Array.from(itemMap.values())
        .sort((a, b) => b.units - a.units)
        .slice(0, 5);

    const cards = [
        { icon: "💰", label: "Total sales", value: `₦${totalSales.toFixed(2)}` },
        { icon: "📦", label: "Orders", value: orders.length },
        { icon: "⌛", label: "Pending", value: pending },
        { icon: "⚠️", label: "Low stock", value: lowStock.length },
    ];

    return (
        <section className="mt-6 space-y-4">
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
                {cards.map((c) => (
                    <div
                        key={c.label}
                        className="rounded-xl border bg-white p-4 text-center shadow-sm"
                    >
                        <div className="text-2xl">{c.icon}</div>
                        <p className="mt-1 text-2xl font-bold text-orange-600">
                            {c.value}
                        </p>
                        <p className="text-sm text-gray-600">{c.label}</p>
                    </div>
                ))}
            </div>

            <div className="grid gap-4 md:grid-cols-2">
                <div className="rounded-xl border bg-white p-4 shadow-sm">
                    <h2 className="font-semibold">Order status breakdown</h2>
                    <div className="mt-3 space-y-2 text-sm">
                        {ORDER_STATUSES.map((status) => {
                            const count = orders.filter((o) => o.status === status).length;
                            return (
                                <div
                                    key={status}
                                    className="flex items-center justify-between"
                                >
                                    <span
                                        className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${STATUS_STYLES[status]}`}
                                    >
                                        {status}
                                    </span>
                                    <span className="font-semibold">{count}</span>
                                </div>
                            );
                        })}
                    </div>
                </div>

                <div className="rounded-xl border bg-white p-4 shadow-sm">
                    <h2 className="font-semibold">Top selling items</h2>
                    {topItems.length === 0 ? (
                        <p className="mt-3 text-sm text-gray-600">
                            No completed or active item sales yet.
                        </p>
                    ) : (
                        <div className="mt-3 space-y-2 text-sm">
                            {topItems.map((item) => (
                                <div
                                    key={item.name}
                                    className="flex items-center justify-between border-b pb-1.5 last:border-b-0 last:pb-0"
                                >
                                    <span>
                                        {item.emoji} {item.name}
                                    </span>
                                    <span className="text-xs text-gray-600">
                                        <strong>{item.units}</strong> sold · ₦
                                        {item.revenue.toLocaleString()}
                                    </span>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>

            <div className="rounded-xl border bg-white p-4 shadow-sm">
                <h2 className="font-semibold">Low stock alerts</h2>
                {lowStock.length === 0 ? (
                    <p className="mt-2 rounded-md bg-green-50 p-3 text-sm text-green-700">
                        ✅ All items are well stocked.
                    </p>
                ) : (
                    <div className="mt-2">
                        {lowStock.map((i) => (
                            <div
                                key={i.id}
                                className="flex items-center justify-between border-b py-2 text-sm last:border-b-0"
                            >
                                <span>
                                    {i.emoji} {i.name}
                                </span>
                                <span
                                    className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${
                                        i.quantity === 0
                                            ? "bg-red-100 text-red-700"
                                            : "bg-orange-100 text-orange-700"
                                    }`}
                                >
                                    {i.quantity === 0
                                        ? "Out of stock"
                                        : `Only ${i.quantity} left`}
                                </span>
                            </div>
                        ))}
                        <p className="mt-2 text-xs text-gray-600">
                            Use Edit in the stock list below to restock.
                        </p>
                    </div>
                )}
            </div>
        </section>
    );
}
