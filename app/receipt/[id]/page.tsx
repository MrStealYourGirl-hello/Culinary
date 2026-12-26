"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useApp, orderRef, PAYMENT_STYLES, STATUS_STYLES } from "@/components/Providers";
import { useAuth } from "@/components/AuthProvider";
import OrderProgress from "@/components/OrderProgress";
import Logo from "@/components/Logo";

export default function ReceiptPage() {
    const { id } = useParams<{ id: string }>();
    const { user, isAdmin: appIsAdmin, orders } = useApp();
    const { isAdmin: authIsAdmin } = useAuth();
    const isAdmin = appIsAdmin || authIsAdmin;
    const order = orders.find((o) => String(o.id) === id);

    if (!user || !order || (order.customer !== user && !isAdmin)) {
        return (
            <main className="mx-auto max-w-md px-6 py-20 text-center text-gray-900">
                <div className="text-5xl">🧾</div>
                <h1 className="mt-3 text-2xl font-bold">Receipt not found</h1>
                <p className="mt-1 text-gray-700">
                    Log in with the account that placed this order.
                </p>
                <Link href="/orders" className="mt-6 inline-block rounded-md bg-orange-600 px-6 py-2.5 font-medium text-white hover:bg-orange-500">
                    Back to orders
                </Link>
            </main>
        );
    }

    return (
        <main className="mx-auto max-w-xl px-6 py-10 text-gray-900">
            <div className="receipt rounded-xl border bg-white p-6 shadow-sm">
                <div className="text-center">
                    <Logo className="mx-auto h-20 w-auto rounded-lg" />
                    <p className="text-sm text-gray-600">Order receipt</p>
                </div>

                <div className="mt-5 grid grid-cols-2 gap-2 border-y py-4 text-sm">
                    <p>
                        <span className="text-gray-600">Receipt no.</span>
                        <br />
                        <strong>{orderRef(order.id)}</strong>
                    </p>
                    <p>
                        <span className="text-gray-600">Date</span>
                        <br />
                        <strong>{order.date}</strong>
                    </p>
                    <p>
                        <span className="text-gray-600">Customer</span>
                        <br />
                        <strong>{order.customer}</strong>
                    </p>
                    <p>
                        <span className="text-gray-600">Status</span>
                        <br />
                        <span className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${STATUS_STYLES[order.status]}`}>
                            {order.status}
                        </span>
                    </p>
                    <p>
                        <span className="text-gray-600">Payment</span>
                        <br />
                        <span className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${PAYMENT_STYLES[order.paymentStatus]}`}>
                            {order.paymentStatus}
                        </span>
                    </p>
                    {order.paymentRef && (
                        <p className="col-span-2 break-all">
                            <span className="text-gray-600">Paystack reference</span>
                            <br />
                            <strong>{order.paymentRef}</strong>
                        </p>
                    )}
                </div>

                <div className="no-print border-b pb-4">
                    <OrderProgress status={order.status} />
                </div>

                {order.delivery.eventDate && (
                    <div className="border-b py-4 text-sm">
                        <p>📅 {order.delivery.eventDate}</p>
                        <p>🚩 {order.delivery.address}</p>
                        <p>📞 {order.delivery.phone}</p>
                        {order.delivery.notes && <p>📝 {order.delivery.notes}</p>}
                    </div>
                )}

                <div className="py-4 text-sm">
                    {order.lines.map((l) => (
                        <div key={l.item.id} className="flex justify-between gap-3 py-1">
                            <span>
                                {l.item.emoji} {l.item.name}
                                <span className="text-gray-600">
                                    {" "}
                                    x {l.qty} @ ₦{l.item.price}
                                </span>
                            </span>
                            <span>₦{(l.item.price * l.qty).toFixed(2)}</span>
                        </div>
                    ))}
                </div>
                <div className="flex justify-between border-t pt-4 text-lg font-bold">
                    <span>Total</span>
                    <span>₦{order.total.toFixed(2)}</span>
                </div>

                <p className="mt-6 text-center text-sm text-gray-600">
                    Thank you for choosing Isha&apos;s Delights.
                </p>
            </div>

            <div className="no-print mt-6 flex flex-wrap justify-center gap-3">
                <button onClick={() => window.print()} className="rounded-md bg-orange-600 px-5 py-2.5 font-medium text-white hover:bg-orange-500">
                    🖨️ Print receipt
                </button>
                <Link href={isAdmin ? "/admin" : "/orders"} className="rounded-md border border-orange-600 px-5 py-2.5 font-medium text-orange-600 hover:bg-orange-50">
                    Back
                </Link>
            </div>
        </main>
    );
}
