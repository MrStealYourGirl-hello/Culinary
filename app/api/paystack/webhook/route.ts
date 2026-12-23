import crypto from "crypto";
import { NextRequest, NextResponse } from "next/server";

export async function POST(request: NextRequest) {
    const secret = process.env.PAYSTACK_SECRET_KEY;
    if (!secret) {
        return NextResponse.json(
            { error: "PAYSTACK_SECRET_KEY is not configured." },
            { status: 503 }
        );
    }

    const signature = request.headers.get("x-paystack-signature");
    if (!signature) {
        return NextResponse.json({ error: "Missing signature." }, { status: 401 });
    }

    const rawBody = await request.text();
    const expected = crypto
        .createHmac("sha512", secret)
        .update(rawBody)
        .digest("hex");

    const sigBuf = Buffer.from(signature, "utf8");
    const expBuf = Buffer.from(expected, "utf8");
    if (
        sigBuf.length !== expBuf.length ||
        !crypto.timingSafeEqual(sigBuf, expBuf)
    ) {
        return NextResponse.json({ error: "Invalid signature." }, { status: 401 });
    }

    try {
        const event = JSON.parse(rawBody) as {
            event?: string;
            data?: { reference?: string; status?: string };
        };
        if (event.event === "charge.success") {
            console.info("Paystack charge.success:", event.data?.reference);
        }
    } catch {
        return NextResponse.json({ error: "Invalid payload." }, { status: 400 });
    }

    return NextResponse.json({ received: true });
}
