"use client";

import { Suspense, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
    useApp,
    orderRef,
    PAYMENT_STYLES,
} from "@/components/Providers";
import PageBackground from "@/components/PageBackground";

type VerifyResult = {
    reference: string;
    amount: number;
    channel: string;
    orderId: number | null;
};

function PaymentContent() {
    const searchParams = useSearchParams();
    const router = useRouter();
    const { user, orders, markOrderPaid, markOrderPaymentFailed } = useApp();

    const orderIdParam = searchParams.get("orderId");
    const reference =
        searchParams.get("reference") ?? searchParams.get("trxref");

    const parsedOrderId = orderIdParam ? Number(orderIdParam) : null;
    const order =
        orders.find(
            (o) =>
                o.customer === user &&
                (parsedOrderId ? o.id === parsedOrderId : o.paymentStatus !== "Paid" && o.status !== "Cancelled")
        ) ?? null;

    const [busy, setBusy] = useState(false);
    const [initError, setInitError] = useState("");
    const [verifyResult, setVerifyResult] = useState<VerifyResult | null>(null);
    const [verifyError, setVerifyError] = useState("");
    const verifiedRef = useRef<string | null>(null);

    const markPaidRef = useRef(markOrderPaid);
    const markFailedRef = useRef(markOrderPaymentFailed);
    useEffect(() => {
        markPaidRef.current = markOrderPaid;
        markFailedRef.current = markOrderPaymentFailed;
    });

    const expectedAmount = order?.total;
    const fallbackOrderId = order?.id ?? parsedOrderId;

    useEffect(() => {
        if (!reference || verifiedRef.current === reference) return;
        verifiedRef.current = reference;
        let cancelled = false;

        const verify = async () => {
            try {
                const res = await fetch("/api/paystack/verify", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({
                        reference,
                        expectedAmount,
                    }),
                });
                const data = await res.json();
                if (cancelled) return;

                if (!res.ok || !data.verified) {
                    if (fallbackOrderId) {
                        markFailedRef.current(fallbackOrderId);
                    }
                    setVerifyError(
                        data.error || "Payment verification failed."
                    );
                    return;
                }

                const resolvedOrderId = data.orderId ?? fallbackOrderId;
                if (resolvedOrderId) {
                    markPaidRef.current(resolvedOrderId, data.reference);
                }
                setVerifyResult({
                    reference: data.reference,
                    amount: data.amount,
                    channel: data.channel,
                    orderId: resolvedOrderId,
                });
            } catch {
                if (!cancelled) {
                    setVerifyError("Network error while verifying payment.");
                }
            }
        };

        verify();
        return () => {
            cancelled = true;
        };
    }, [reference, expectedAmount, fallbackOrderId]);

    if (!user) {
        return (
            <main className="relative isolate mx-auto max-w-md overflow-hidden px-6 py-20 text-center text-gray-900">
                <PageBackground />
                <div className="text-5xl">🔒</div>
                <h1 className="mt-3 text-2xl font-bold">Log in to pay</h1>
                <p className="mt-1 text-gray-700">
                    You need an account to complete payment.
                </p>
                <Link
                    href="/login"
                    className="mt-6 inline-block rounded-md bg-orange-600 px-6 py-2.5 font-medium text-white hover:bg-orange-500"
                >
                    Log in
                </Link>
            </main>
        );
    }

    if (reference) {
        const isVerifying = verifyResult === null && !verifyError;
        return (
            <main className="relative isolate mx-auto max-w-lg overflow-hidden px-6 py-12 text-gray-900">
                <PageBackground />
                <div className="rounded-2xl border bg-white p-8 text-center shadow-sm">
                    {isVerifying ? (
                        <>
                            <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-orange-200 border-t-orange-600" />
                            <h1 className="mt-4 text-xl font-bold">
                                Verifying Paystack payment...
                            </h1>
                            <p className="mt-1 text-sm text-gray-600">
                                Reference: {reference}
                            </p>
                        </>
                    ) : verifyError ? (
                        <>
                            <div className="text-5xl">❌</div>
                            <h1 className="mt-3 text-2xl font-bold">
                                Payment not completed
                            </h1>
                            <p className="mt-2 rounded-md bg-red-50 p-3 text-sm text-red-600">
                                {verifyError}
                            </p>
                            <div className="mt-6 flex flex-wrap justify-center gap-3">
                                {fallbackOrderId && (
                                    <button
                                        onClick={() => {
                                            setVerifyError("");
                                            verifiedRef.current = null;
                                            router.replace(`/payment?orderId=${fallbackOrderId}`);
                                        }}
                                        className="rounded-md bg-orange-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-orange-500"
                                    >
                                        Try again
                                    </button>
                                )}
                                <Link
                                    href="/orders"
                                    className="rounded-md border border-orange-600 px-5 py-2.5 text-sm font-medium text-orange-600 hover:bg-orange-50"
                                >
                                    Back to orders
                                </Link>
                            </div>
                        </>
                    ) : (
                        <>
                            <div className="text-5xl">✅</div>
                            <h1 className="mt-3 text-2xl font-bold">
                                Payment successful!
                            </h1>
                            <p className="mt-1 text-sm text-gray-600">
                                Thank you for ordering with Isha&apos;s Delights.
                            </p>
                            <div className="mt-5 space-y-1.5 rounded-lg bg-orange-50 p-4 text-left text-sm">
                                <p>
                                    <strong>Amount paid:</strong> ₦
                                    {verifyResult?.amount.toLocaleString()}
                                </p>
                                <p>
                                    <strong>Channel:</strong> {verifyResult?.channel}
                                </p>
                                <p className="break-all">
                                    <strong>Reference:</strong> {verifyResult?.reference}
                                </p>
                            </div>
                            <div className="mt-6 flex flex-wrap justify-center gap-3">
                                {verifyResult?.orderId && (
                                    <Link
                                        href={`/receipt/${verifyResult.orderId}`}
                                        className="rounded-md bg-orange-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-orange-500"
                                    >
                                        🧾 View receipt
                                    </Link>
                                )}
                                <Link
                                    href="/orders"
                                    className="rounded-md border border-orange-600 px-5 py-2.5 text-sm font-medium text-orange-600 hover:bg-orange-50"
                                >
                                    View orders
                                </Link>
                            </div>
                        </>
                    )}
                </div>
            </main>
        );
    }

    if (!order) {
        return (
            <main className="relative isolate mx-auto max-w-md overflow-hidden px-6 py-20 text-center text-gray-900">
                <PageBackground />
                <div className="text-5xl">💳</div>
                <h1 className="mt-3 text-2xl font-bold">No order awaiting payment</h1>
                <p className="mt-1 text-gray-700">
                    Add items to your cart and proceed from your order page.
                </p>
                <div className="mt-6 flex justify-center gap-3">
                    <Link
                        href="/orders"
                        className="rounded-md bg-orange-600 px-5 py-2.5 font-medium text-white hover:bg-orange-500"
                    >
                        Go to orders
                    </Link>
                    <Link
                        href="/stock"
                        className="rounded-md border border-orange-600 px-5 py-2.5 font-medium text-orange-600 hover:bg-orange-50"
                    >
                        Browse stock
                    </Link>
                </div>
            </main>
        );
    }

    const handlePaystack = async () => {
        setInitError("");
        setBusy(true);
        try {
            const res = await fetch("/api/paystack/initialize", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    orderId: order.id,
                    email: user,
                    amount: order.total,
                }),
            });
            const data = await res.json();
            if (!res.ok || !data.authorization_url) {
                setInitError(
                    data.error || "Could not start Paystack payment."
                );
                setBusy(false);
                return;
            }
            window.location.assign(data.authorization_url);
        } catch {
            setInitError("Network error while connecting to Paystack.");
            setBusy(false);
        }
    };

    return (
        <main className="relative isolate mx-auto max-w-2xl overflow-hidden px-6 py-10 text-gray-900">
            <PageBackground />
            <h1 className="text-3xl font-bold">Complete Payment</h1>
            <p className="mt-1 text-gray-700">
                Secure checkout powered by Paystack (NGN).
            </p>

            <div className="mt-6 rounded-xl border bg-white p-6 shadow-sm">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b pb-4">
                    <div>
                        <p className="text-sm text-gray-600">Order Reference</p>
                        <p className="text-lg font-bold">{orderRef(order.id)}</p>
                    </div>
                    <span
                        className={`rounded-full px-3 py-1 text-xs font-medium ${
                            PAYMENT_STYLES[order.paymentStatus]
                        }`}
                    >
                        {order.paymentStatus}
                    </span>
                </div>

                <div className="my-4 space-y-2 border-b pb-4 text-sm">
                    {order.lines.map((l) => (
                        <div
                            key={l.item.id}
                            className="flex items-center justify-between gap-2"
                        >
                            <span>
                                {l.item.emoji} {l.item.name} × {l.qty}
                            </span>
                            <span className="font-medium">
                                ₦{(l.item.price * l.qty).toLocaleString()}
                            </span>
                        </div>
                    ))}
                </div>

                {order.delivery.eventDate && (
                    <div className="mb-4 rounded-lg bg-orange-50 p-3 text-sm">
                        <p>📅 Event / Delivery: {order.delivery.eventDate}</p>
                        <p>🚩 Address: {order.delivery.address}</p>
                        <p>📞 Phone: {order.delivery.phone}</p>
                        {order.delivery.notes && <p>📝 {order.delivery.notes}</p>}
                    </div>
                )}

                <div className="flex items-center justify-between border-t pt-4">
                    <span className="text-lg font-semibold">Total due</span>
                    <span className="text-2xl font-bold text-orange-600">
                        ₦{order.total.toLocaleString()}
                    </span>
                </div>

                <div className="mt-4 flex flex-wrap gap-2 text-xs text-gray-600">
                    <span className="rounded-full border px-3 py-1">💳 Card</span>
                    <span className="rounded-full border px-3 py-1">
                        🏦 Bank Transfer
                    </span>
                    <span className="rounded-full border px-3 py-1">📱 USSD</span>
                    <span className="rounded-full border px-3 py-1">📲 OPay</span>
                </div>

                {initError && (
                    <p className="mt-4 rounded-md bg-red-50 p-3 text-sm text-red-600">
                        {initError}
                    </p>
                )}

                {order.paymentStatus === "Paid" ? (
                    <div className="mt-6 flex flex-wrap gap-3">
                        <Link
                            href={`/receipt/${order.id}`}
                            className="rounded-md bg-orange-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-orange-500"
                        >
                            🧾 View receipt
                        </Link>
                        <Link
                            href="/orders"
                            className="rounded-md border border-orange-600 px-5 py-2.5 text-sm font-medium text-orange-600 hover:bg-orange-50"
                        >
                            Back to orders
                        </Link>
                    </div>
                ) : order.status === "Cancelled" ? (
                    <p className="mt-4 rounded-md bg-red-50 p-3 text-sm text-red-600">
                        This order has been cancelled and cannot be paid.
                    </p>
                ) : (
                    <div className="mt-6 flex flex-wrap items-center gap-3">
                        <button
                            onClick={handlePaystack}
                            disabled={busy}
                            className="flex-1 rounded-md bg-orange-600 px-6 py-3 font-medium text-white hover:bg-orange-500 disabled:cursor-not-allowed disabled:opacity-60"
                        >
                            {busy
                                ? "Redirecting to Paystack..."
                                : `Pay ₦${order.total.toLocaleString()} with Paystack`}
                        </button>
                        <Link
                            href="/orders"
                            className="rounded-md border px-4 py-3 text-sm font-medium hover:bg-orange-50"
                        >
                            Pay later
                        </Link>
                    </div>
                )}
            </div>
        </main>
    );
}

export default function PaymentPage() {
    return (
        <Suspense
            fallback={
                <div className="flex min-h-[60vh] items-center justify-center">
                    <div className="h-10 w-10 animate-spin rounded-full border-4 border-orange-200 border-t-orange-600" />
                </div>
            }
        >
            <PaymentContent />
        </Suspense>
    );
}
