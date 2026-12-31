import { contactDelivery } from "@/lib/contactDelivery";
import { NextResponse } from "next/server";
import nodemailer from "nodemailer";
import { Resend } from "resend";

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

  // Honeypot check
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

  const { resendApiKey, smtpHost, smtpPort, smtpUser, smtpPass, emailFrom, recipients, hasResend, hasSmtp } = contactDelivery();
  if (!hasResend && !hasSmtp) {
    return NextResponse.json(
      { message: "Contact email is not configured yet. Please reach us through Instagram for now." },
      { status: 503 },
    );
  }

  const subject = `[DosCamis] Nuevo mensaje de contacto · ${topic}`;
  const text = [
    `Nombre: ${firstName} ${lastName}`,
    `Email: ${email}`,
    `Pedido: ${orderNumber || "Sin indicar"}`,
    `Asunto: ${topic}`,
    "",
    "Mensaje:",
    message,
  ].join("\n");

  try {
    if (hasResend) {
      const resend = new Resend(resendApiKey as string);
      const { error } = await resend.emails.send({
        from: emailFrom as string,
        to: recipients,
        replyTo: email,
        subject,
        text,
      });

      if (error) throw new Error("Contact delivery failed");
      return NextResponse.json({ message: "Message sent." });
    }

    const transporter = nodemailer.createTransport({
      host: smtpHost,
      port: smtpPort,
      secure: smtpPort === 465,
      auth: { user: smtpUser, pass: smtpPass },
    });

    await transporter.sendMail({
      from: emailFrom as string,
      to: recipients,
      replyTo: email,
      subject,
      text,
    });

    return NextResponse.json({ message: "Message sent." });
  } catch (error) {
    console.error("Contact form email failed", error);
    return NextResponse.json({ message: "We couldn't send your message. Please try again later." }, { status: 500 });
  }
}
