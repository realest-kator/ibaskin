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
        subject: `Your ${brand.name} Access Code: ${code}`,
        html: `
          <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; max-width: 520px; margin: 0 auto; padding: 32px 24px; color: #1f1e1d; line-height: 1.5;">
            <div style="margin-bottom: 32px;">
              <p style="font-size: 12px; letter-spacing: 1px; text-transform: uppercase; color: #0d503f; margin: 0; font-weight: 600;">
                iBaskin Media
              </p>
            </div>
            <h1 style="font-size: 20px; margin: 0 0 16px; font-weight: 600;">Your access code is ready</h1>
            <p style="font-size: 15px; color: #666662; margin: 0 0 20px;">
              Use this 6-digit code to access your library. Enter it on the site and you're in.
            </p>
            <div style="margin: 28px 0; padding: 20px; background: #f9f9f9; border: 1px solid #e5e3dc; text-align: center;">
              <div style="font-family: 'Courier New', monospace; font-size: 36px; font-weight: bold; color: #0d503f; letter-spacing: 6px;">
                ${code}
              </div>
            </div>
            <p style="font-size: 13px; color: #757575; margin: 20px 0 0;">
              This code works for 10 minutes. If you didn't request this, just delete the email.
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
