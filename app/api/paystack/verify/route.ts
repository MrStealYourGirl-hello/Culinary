import { NextRequest, NextResponse } from "next/server";

type VerifyBody = {
    reference?: string;
    expectedAmount?: number;
};

export async function POST(request: NextRequest) {
    const secret = process.env.PAYSTACK_SECRET_KEY;
    if (!secret) {
        return NextResponse.json(
            { error: "PAYSTACK_SECRET_KEY is not configured in .env.local." },
            { status: 503 }
        );
    }

    let body: VerifyBody;
    try {
        body = (await request.json()) as VerifyBody;
    } catch {
        return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
    }

    const reference =
        typeof body.reference === "string" ? body.reference.trim() : "";
    if (!reference) {
        return NextResponse.json(
            { error: "Payment reference is required." },
            { status: 400 }
        );
    }

    const res = await fetch(
        `https://api.paystack.co/transaction/verify/${encodeURIComponent(reference)}`,
        {
            headers: {
                Authorization: `Bearer ${secret}`,
            },
            cache: "no-store",
        }
    );

    const payload = await res.json();
    if (!res.ok || !payload?.status || !payload?.data) {
        return NextResponse.json(
            { error: payload?.message || "Could not verify Paystack transaction." },
            { status: res.ok ? 400 : res.status }
        );
    }

    const tx = payload.data;
    if (tx.status !== "success") {
        return NextResponse.json(
            {
                verified: false,
                status: tx.status,
                error: tx.gateway_response || "Payment was not completed.",
            },
            { status: 400 }
        );
    }

    if (
        typeof body.expectedAmount === "number" &&
        Number.isFinite(body.expectedAmount) &&
        tx.amount < Math.round(body.expectedAmount * 100)
    ) {
        return NextResponse.json(
            {
                verified: false,
                error: "Paid amount does not match the order total.",
            },
            { status: 400 }
        );
    }

    return NextResponse.json({
        verified: true,
        reference: tx.reference as string,
        amount: Number(tx.amount) / 100,
        channel: (tx.channel as string) || "card",
        paidAt: (tx.paid_at as string) || null,
        orderId: tx.metadata?.orderId ? Number(tx.metadata.orderId) : null,
    });
}
