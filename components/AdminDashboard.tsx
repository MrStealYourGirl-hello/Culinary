"use client";

import { useApp } from "./Providers";

const LOW_STOCK_LIMIT = 5;

export default function AdminDashboard() {
    const { orders, stock } = useApp();

    const totalSales = orders
       .filter((o) => o.status !== "Cancelled")
       .reduce((sum, o) => sum + o.total, 0);
       
    const pending = orders.filter((o) => o.status === "Pending").length;
    const lowStock  = stock
      .filter((i) => i.quantity < LOW_STOCK_LIMIT)
      .sort((a,b) => a.quantity - b.quantity);

    const cards = [
        { icon: "💰", label: "Total sales", value: `₦${totalSales.toFixed(2)}` },
        { icon: "📦", label: "Orders", value: orders.length },
        { icon: "⌛", label: "Pending", value: pending },
        { icon: "⚠️", label: "Low stock", value: lowStock.length },
    ];

    return (
        <section className="mt-6">
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
                {cards.map((c) => (
                    <div key={c.label} className="rounded-xl border bg-white p-4 text-center shadow-sm">
                        <div className="text-2xl">{c.icon}</div>
                        <p className="mt-1 text-2xl font-bold text-orange-600">{c.value}</p>
                        <p className="text-sm text-gray-600">{c.label}</p>
                    </div>
                ))}
            </div>

            <div className="mt-4 rounded-xl border bg-white p-4 shadow-sm">
                <h2 className="font-semibold">Low stock alerts</h2>
                {lowStock.length === 0 ? (
                    <p className="mt-2 rounded-md bg-green-50 p-3 text-sm text-green-700">
                        ✅ All items are well stocked.
                    </p>
                ) : (
                    <div className="mt-2">
                        {lowStock.map((i) => (
                            <div key={i.id}
                            className="flex items-center justify-between border-b py-2 text-sm last:border-b-0"
                            >
                              <span>
                                {i.emoji} {i.name}
                              </span>
                              <span className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${
                                i.quantity === 0
                                  ? "bg-red-100 text-red-700"
                                  : "bg-orange-100 text-orange-700"
                              }`}>
                                  {i.quantity === 0 ? "Out of stock" : `Only ${i.quantity} left`}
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