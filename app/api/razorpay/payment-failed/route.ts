import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

export async function POST(request: Request) {
  try {
    const supabaseUrl =
      process.env.NEXT_PUBLIC_SUPABASE_URL;

    const supabaseSecretKey =
      process.env.SUPABASE_SECRET_KEY;

    if (!supabaseUrl || !supabaseSecretKey) {
      return NextResponse.json(
        {
          success: false,
          error: "Server configuration is missing.",
        },
        { status: 500 }
      );
    }

    const supabaseAdmin = createClient(
      supabaseUrl,
      supabaseSecretKey
    );

    const body = await request.json();

    const { orderId, paymentStatus } = body;

    if (
  !orderId ||
  !["cancelled", "failed"].includes(paymentStatus)
) {
      return NextResponse.json(
        {
          success: false,
          error: "Invalid payment information.",
        },
        { status: 400 }
      );
    }

    const { error } = await supabaseAdmin
      .from("orders")
      .update({
        payment_status: "cancelled",
      })
      .eq("id", orderId);

    if (error) {
      console.error(
        "PAYMENT CANCEL UPDATE ERROR:",
        error
      );

      return NextResponse.json(
        {
          success: false,
          error: error.message,
        },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      message: "Payment marked as cancelled.",
    });
  } catch (error) {
    console.error(
      "PAYMENT FAILED API ERROR:",
      error
    );

    return NextResponse.json(
      {
        success: false,
        error: "Unable to update payment status.",
      },
      { status: 500 }
    );
  }
}