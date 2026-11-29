import { NextRequest, NextResponse } from "next/server";
import crypto from "crypto";
import { Resend } from "resend";
import { getSupabaseAdmin, isSupabaseConfigured } from "@/lib/supabase";
import { brand } from "@/lib/brand";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const email =
      typeof body?.email === "string" ? body.email.trim().toLowerCase() : "";
    const purpose =
      typeof body?.purpose === "string" ? body.purpose : "library";

    if (!email || !email.includes("@")) {
      return NextResponse.json(
        { error: "Please enter a valid email address." },
        { status: 400 }
      );
    }

    const code = String(crypto.randomInt(100000, 999999));
    const expiresAt = new Date(Date.now() + 10 * 60 * 1000).toISOString();

    if (isSupabaseConfigured()) {
      const supabase = getSupabaseAdmin();
      const { error } = await supabase.from("ibaskin_otp_codes").insert({
        email,
        code,
        purpose,
        expires_at: expiresAt,
        used: false,
      });

      if (error) {
        console.error("OTP insert error:", error);
        return NextResponse.json(
          { error: "Could not generate verification code." },
          { status: 500 }
        );
      }
    }

    if (process.env.RESEND_API_KEY) {
      const resend = new Resend(process.env.RESEND_API_KEY);
      const from =
        process.env.RESEND_FROM || `${brand.name} <${brand.email}>`;
      await resend.emails.send({
        from,
        to: email,
        subject: `Your ${brand.name} Library Code: ${code}`,
        html: `
          <div style="font-family: Georgia, serif; max-width: 520px; margin: 0 auto; padding: 32px; color: #1f1e1d;">
            <p style="font-size: 12px; letter-spacing: 2px; text-transform: uppercase; color: #0d503f; margin-bottom: 12px;">
              ${brand.name}
            </p>
            <h1 style="font-size: 24px; margin: 0 0 16px;">Your library access code</h1>
            <p style="font-size: 15px; line-height: 1.6; color: #666662;">
              Enter this 6-digit code to view and restore your purchased books and magazines:
            </p>
            <div style="margin: 24px 0; padding: 18px; background: #f9f9f9; border: 1px solid #e5e3dc; text-align: center; font-family: monospace; font-size: 32px; letter-spacing: 8px; font-weight: bold; color: #0d503f;">
              ${code}
            </div>
            <p style="font-size: 13px; color: #757575;">
              This code expires in 10 minutes. If you did not request it, you can ignore this email.
            </p>
          </div>
        `,
      });
    } else {
      console.log(`[iBaskin OTP] ${email} (${purpose}): ${code}`);
    }

    return NextResponse.json({
      success: true,
      message: "Verification code sent.",
    });
  } catch (error) {
    console.error("send-code error:", error);
    return NextResponse.json(
      { error: "Failed to send verification code." },
      { status: 500 }
    );
  }
}
