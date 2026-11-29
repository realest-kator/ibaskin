import { NextRequest, NextResponse } from "next/server";
import { getSupabaseAdmin, isSupabaseConfigured } from "@/lib/supabase";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const requesterName = String(body.requester_name || "").trim();
    const requesterEmail = String(body.requester_email || "")
      .trim()
      .toLowerCase();
    const message = String(body.message || "").trim();
    const preferredTime = String(body.preferred_time || "").trim();

    if (!requesterName || !requesterEmail || !message) {
      return NextResponse.json(
        { error: "Name, email, and message are required." },
        { status: 400 }
      );
    }

    if (!isSupabaseConfigured()) {
      return NextResponse.json({ success: true }, { status: 201 });
    }

    const supabase = getSupabaseAdmin();
    const { data, error } = await supabase
      .from("ibaskin_counseling_requests")
      .insert({
        requester_name: requesterName,
        requester_email: requesterEmail,
        message,
        preferred_time: preferredTime || null,
        status: "pending",
      })
      .select()
      .single();

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }
    return NextResponse.json({ success: true, request: data }, { status: 201 });
  } catch (error) {
    console.error("Counseling POST error:", error);
    return NextResponse.json(
      { error: "Failed to submit request." },
      { status: 500 }
    );
  }
}
