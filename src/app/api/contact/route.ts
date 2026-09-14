import { NextResponse } from "next/server";
import nodemailer from "nodemailer";

type ContactPayload = {
  firstName?: unknown;
  lastName?: unknown;
  email?: unknown;
  orderNumber?: unknown;
  topic?: unknown;
  message?: unknown;
  website?: unknown;
};

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function stringValue(value: unknown, maxLength: number) {
  return typeof value === "string" ? value.trim().slice(0, maxLength) : "";
}

export async function POST(request: Request) {
  let payload: ContactPayload;

  try {
    payload = (await request.json()) as ContactPayload;
  } catch {
    return NextResponse.json({ message: "Please check the form and try again." }, { status: 400 });
  }

  if (stringValue(payload.website, 100)) {
    return NextResponse.json({ message: "Thanks — your message has been received." });
  }

  const firstName = stringValue(payload.firstName, 80);
  const lastName = stringValue(payload.lastName, 80);
  const email = stringValue(payload.email, 254);
  const orderNumber = stringValue(payload.orderNumber, 80);
  const topic = stringValue(payload.topic, 100);
  const message = stringValue(payload.message, 5000);

  if (!firstName || !lastName || !emailPattern.test(email) || !topic || message.length < 10) {
    return NextResponse.json({ message: "Please complete all required fields with valid details." }, { status: 400 });
  }

  const host = process.env.EMAIL_SERVER_HOST;
  const port = Number(process.env.EMAIL_SERVER_PORT || 465);
  const user = process.env.EMAIL_SERVER_USER;
  const password = process.env.EMAIL_SERVER_PASSWORD;
  const from = process.env.EMAIL_FROM;
  const recipients = process.env.ADMIN_EMAILS;

  if (!host || !user || !password || !from || !recipients) {
    return NextResponse.json(
      { message: "Contact email is not configured yet. Please reach us through Instagram for now." },
      { status: 503 },
    );
  }

  try {
    const transporter = nodemailer.createTransport({
      host,
      port,
      secure: port === 465,
      auth: { user, pass: password },
    });

    await transporter.sendMail({
      from,
      to: recipients.split(",").map((recipient) => recipient.trim()).filter(Boolean),
      replyTo: email,
      subject: `[2TSKits contact] ${topic}`,
      text: [
        `Name: ${firstName} ${lastName}`,
        `Email: ${email}`,
        `Order number: ${orderNumber || "Not provided"}`,
        `Topic: ${topic}`,
        "",
        message,
      ].join("\n"),
    });

    return NextResponse.json({ message: "Message sent." });
  } catch (error) {
    console.error("Contact form email failed", error);
    return NextResponse.json({ message: "We couldn’t send your message. Please try again later." }, { status: 500 });
  }
}
