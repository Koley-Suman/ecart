import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as { email?: string };
    const email = body.email?.trim() || "";

    if (!email || !email.includes("@")) {
      return NextResponse.json({ error: "Please provide a valid email." }, { status: 400 });
    }

    // In production, connect to Mailchimp / Resend / Klaviyo here.
    return NextResponse.json({
      ok: true,
      email,
      promoCode: "ECART10",
      message: "Subscribed successfully.",
    });
  } catch {
    return NextResponse.json({ error: "Invalid request body" }, { status: 400 });
  }
}
