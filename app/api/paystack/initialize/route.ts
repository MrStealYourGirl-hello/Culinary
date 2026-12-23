import { NextRequest, NextResponse } from "next/server";

type InitBody = {
    orderId?: number;
    email?: string;
    amount?: number;
};

export async function POST(request: NextRequest) {
    const secret = process.env.PAYSTACK_SECRET_KEY;
    if (!secret) {
        return NextResponse.json(
            {
                error: "PAYSTACK_SECRET_KEY is not configured in .env.local.",
            },
            { status: 503 }
        );
    }

    let body: InitBody;
    try {
        body = (await request.json()) as InitBody;
    } catch {
        return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
    }

    const orderId = Number(body.orderId);
    const email = typeof body.email === "string" ? body.email.trim() : "";
    const amountNaira = Number(body.amount);

    if (!Number.isFinite(orderId) || orderId <= 0) {
        return NextResponse.json({ error: "Invalid order ID." }, { status: 400 });
    }
    if (!email || !email.includes("@")) {
        return NextResponse.json({ error: "Valid email is required." }, { status: 400 });
    }
    if (!Number.isFinite(amountNaira) || amountNaira < 100) {
        return NextResponse.json(
            { error: "Amount must be at least ₦100." },
            { status: 400 }
        );
    }

    const reference = `CAT-${orderId}-${Date.now()}`;
    const callbackUrl = `${request.nextUrl.origin}/payment?orderId=${orderId}`;

    const res = await fetch("https://api.paystack.co/transaction/initialize", {
        method: "POST",
        headers: {
            Authorization: `Bearer ${secret}`,
            "Content-Type": "application/json",
        },
        body: JSON.stringify({
            email,
            amount: Math.round(amountNaira * 100),
            currency: "NGN",
            reference,
            callback_url: callbackUrl,
            metadata: {
                orderId,
                customerEmail: email,
            },
        }),
    });

    const data = await res.json();
    if (!res.ok || !data?.status || !data?.data?.authorization_url) {
        return NextResponse.json(
            {
                error: data?.message || "Failed to initialize Paystack transaction.",
            },
            { status: res.ok ? 400 : res.status }
        );
    }

    return NextResponse.json({
        authorization_url: data.data.authorization_url as string,
        reference: data.data.reference as string,
    });
}
