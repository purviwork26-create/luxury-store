import { NextResponse } from "next/server";
import { Resend } from "resend";

const resend = new Resend(
  process.env.RESEND_API_KEY
);

export async function POST(request: Request) {
  try {
    const body = await request.json();

    const {
      customerEmail,
      customerName,
      orderId,
      total,
    } = body;

    if (
      !customerEmail ||
      !customerName ||
      !orderId ||
      total === undefined
    ) {
      return NextResponse.json(
        {
          success: false,
          error: "Missing email information.",
        },
        { status: 400 }
      );
    }

    const fromEmail =
      process.env.ORDER_EMAIL_FROM;

    if (!fromEmail) {
      return NextResponse.json(
        {
          success: false,
          error:
            "ORDER_EMAIL_FROM is missing.",
        },
        { status: 500 }
      );
    }

    const { data, error } =
      await resend.emails.send({
        from: `LUXERY <${fromEmail}>`,
        to: [customerEmail],
        subject:
          "Your LUXERY Order Has Been Confirmed",
        html: `
          <div style="font-family: Arial, sans-serif; max-width: 600px; margin: auto; padding: 30px;">

            <h1 style="margin-bottom: 10px;">
              Thank you for your order, ${customerName}! 🎉
            </h1>

            <p>
              Your payment was successfully completed
              and your LUXERY order has been confirmed.
            </p>

            <hr style="margin: 25px 0;" />

            <p>
              <strong>Order ID:</strong>
              ${orderId}
            </p>

            <p>
              <strong>Total:</strong>
              ₹${Number(total).toLocaleString("en-IN")}
            </p>

            <p>
              <strong>Payment:</strong>
              Paid
            </p>

            <hr style="margin: 25px 0;" />

            <p>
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

    if (error) {
      console.error(
        "RESEND EMAIL ERROR:",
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
      message: "Order email sent successfully.",
      emailId: data?.id,
    });

  } catch (error) {
    console.error(
      "SEND ORDER EMAIL ERROR:",
      error
    );

    return NextResponse.json(
      {
        success: false,
        error:
          error instanceof Error
            ? error.message
            : "Unable to send email.",
      },
      { status: 500 }
    );
  }
}