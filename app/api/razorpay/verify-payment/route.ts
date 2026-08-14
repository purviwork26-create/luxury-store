import { NextResponse } from "next/server";
import crypto from "crypto";
import { createClient } from "@supabase/supabase-js";
import { Resend } from "resend";

export async function POST(request: Request) {
  try {
    const supabaseUrl =
      process.env.NEXT_PUBLIC_SUPABASE_URL;

    const supabaseSecretKey =
      process.env.SUPABASE_SECRET_KEY;

    const razorpaySecret =
      process.env.RAZORPAY_KEY_SECRET;

    const resendApiKey =
      process.env.RESEND_API_KEY;

    const fromEmail =
      process.env.ORDER_EMAIL_FROM;

    if (
      !supabaseUrl ||
      !supabaseSecretKey ||
      !razorpaySecret ||
      !resendApiKey ||
      !fromEmail
    ) {
      console.error(
        "ENVIRONMENT VARIABLES MISSING"
      );

      return NextResponse.json(
        {
          success: false,
          error:
            "Server configuration is missing.",
        },
        { status: 500 }
      );
    }

    const supabaseAdmin = createClient(
      supabaseUrl,
      supabaseSecretKey
    );

    const resend = new Resend(
      resendApiKey
    );

    const body = await request.json();

    const {
      orderId,
      razorpay_order_id,
      razorpay_payment_id,
      razorpay_signature,
    } = body;

    console.log(
      "VERIFY PAYMENT REQUEST:",
      {
        orderId,
        razorpay_order_id,
        razorpay_payment_id,
      }
    );

    if (
      !orderId ||
      !razorpay_order_id ||
      !razorpay_payment_id ||
      !razorpay_signature
    ) {
      return NextResponse.json(
        {
          success: false,
          error:
            "Missing payment information.",
        },
        { status: 400 }
      );
    }

    // -----------------------------
    // RAZORPAY SIGNATURE VERIFICATION
    // -----------------------------

    const generatedSignature =
      crypto
        .createHmac(
          "sha256",
          razorpaySecret
        )
        .update(
          `${razorpay_order_id}|${razorpay_payment_id}`
        )
        .digest("hex");

    if (
      generatedSignature !==
      razorpay_signature
    ) {
      console.error(
        "RAZORPAY SIGNATURE INVALID"
      );

      return NextResponse.json(
        {
          success: false,
          error:
            "Payment verification failed.",
        },
        { status: 400 }
      );
    }

    // -----------------------------
    // GET ORDER
    // -----------------------------

    const {
      data: order,
      error: orderError,
    } = await supabaseAdmin
      .from("orders")
      .select(
        "id, user_id, full_name, total"
      )
      .eq("id", orderId)
      .single();

    if (orderError || !order) {
      console.error(
        "ORDER NOT FOUND:",
        orderError
      );

      return NextResponse.json(
        {
          success: false,
          error: "Order not found.",
        },
        { status: 404 }
      );
    }

    // -----------------------------
// VERIFY PAYMENT WITH RAZORPAY
// -----------------------------

const razorpayAuth = Buffer.from(
  `${process.env.RAZORPAY_KEY_ID}:${razorpaySecret}`
).toString("base64");

const paymentCheckResponse = await fetch(
  `https://api.razorpay.com/v1/payments/${razorpay_payment_id}`,
  {
    method: "GET",
    headers: {
      Authorization: `Basic ${razorpayAuth}`,
    },
    cache: "no-store",
  }
);

const paymentData = await paymentCheckResponse.json();

if (
  !paymentCheckResponse.ok ||
  paymentData.status !== "captured"
) {
  console.error(
    "RAZORPAY PAYMENT NOT CAPTURED:",
    paymentData
  );

  return NextResponse.json(
    {
      success: false,
      error: "Payment was not successfully captured.",
    },
    { status: 400 }
  );
}

    // -----------------------------
    // UPDATE PAYMENT STATUS
    // -----------------------------

    const {
      error: updateError,
    } = await supabaseAdmin
      .from("orders")
      .update({
        status: "paid",
        payment_status: "paid",
      })
      .eq("id", orderId);

    if (updateError) {
      console.error(
        "ORDER STATUS UPDATE ERROR:",
        updateError
      );

      return NextResponse.json(
        {
          success: false,
          error: updateError.message,
        },
        { status: 500 }
      );
    }

    console.log(
      "PAYMENT VERIFIED AND ORDER UPDATED"
    );

    // -----------------------------
    // GET CUSTOMER EMAIL
    // -----------------------------

    const {
      data: authUserData,
      error: authUserError,
    } =
      await supabaseAdmin.auth.admin.getUserById(
        order.user_id
      );

    if (authUserError) {
      console.error(
        "CUSTOMER EMAIL ERROR:",
        authUserError
      );
    }

    const customerEmail =
      authUserData?.user?.email;

    // -----------------------------
    // SEND ORDER CONFIRMATION EMAIL
    // -----------------------------

    if (customerEmail) {
      const {
        data: emailData,
        error: emailError,
      } = await resend.emails.send({
        from: `LUXERY <${fromEmail}>`,
        to: [customerEmail],
        subject:
          "Your LUXERY Order Has Been Confirmed 🎉",
        html: `
          <div style="
            font-family: Arial, sans-serif;
            max-width: 600px;
            margin: 0 auto;
            padding: 30px;
            background: #ffffff;
            color: #111111;
          ">

            <h1 style="margin-bottom: 10px;">
              Thank you for your order,
              ${order.full_name}! 🎉
            </h1>

            <p style="font-size: 16px; line-height: 1.6;">
              Your payment was successfully completed
              and your LUXERY order has been confirmed.
            </p>

            <div style="
              margin: 25px 0;
              padding: 20px;
              border: 1px solid #dddddd;
              border-radius: 12px;
            ">

              <p>
                <strong>Order ID:</strong>
                ${order.id}
              </p>

              <p>
                <strong>Total:</strong>
                ₹${Number(
                  order.total
                ).toLocaleString("en-IN")}
              </p>

              <p>
                <strong>Payment:</strong>
                Paid
              </p>

            </div>

            <p style="
              font-size: 15px;
              line-height: 1.6;
            ">
              You can track your order from the
              <strong>My Orders</strong> section
              of your LUXERY account.
            </p>

            <p style="margin-top: 30px;">
              Thank you for shopping with LUXERY.
            </p>

          </div>
        `,
      });

      if (emailError) {
        console.error(
          "ORDER EMAIL ERROR:",
          emailError
        );

        // IMPORTANT:
        // Payment is already successful.
        // Email failure should NOT make
        // the payment fail.

      } else {
        console.log(
          "ORDER CONFIRMATION EMAIL SENT:",
          emailData?.id
        );
      }
    } else {
      console.error(
        "CUSTOMER EMAIL NOT FOUND"
      );
    }

    return NextResponse.json({
      success: true,
      message:
        "Payment verified successfully.",
    });

  } catch (error) {
    console.error(
      "RAZORPAY VERIFY ERROR:",
      error
    );

    return NextResponse.json(
      {
        success: false,
        error:
          error instanceof Error
            ? error.message
            : "Payment verification failed.",
      },
      { status: 500 }
    );
  }
}    