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

  const resendApiKey = process.env.RESEND_API_KEY;
  const adminEmails = process.env.ADMIN_EMAILS;
  const smtpHost = process.env.EMAIL_SERVER_HOST;
  const smtpPort = Number(process.env.EMAIL_SERVER_PORT || 465);
  const smtpUser = process.env.EMAIL_SERVER_USER;
  const smtpPass = process.env.EMAIL_SERVER_PASSWORD;
  const emailFrom = process.env.EMAIL_FROM;

  const recipients = (adminEmails ?? "").split(",").map((e) => e.trim()).filter(Boolean);
  const hasResend = Boolean(resendApiKey) && recipients.length > 0;
  const hasSmtp = Boolean(smtpHost && smtpUser && smtpPass && emailFrom) && recipients.length > 0;

  if (!hasResend && !hasSmtp) {
    return NextResponse.json(
      { message: "Contact email is not configured yet. Please reach us through Instagram for now." },
      { status: 503 },
    );
  }

  const subject = `[2TSKits] Nuovo messaggio: ${topic}`;
  const text = [
    `Nome: ${firstName} ${lastName}`,
    `Email: ${email}`,
    `Numero ordine: ${orderNumber || "Non fornito"}`,
    `Argomento: ${topic}`,
    "",
    "Messaggio:",
    message,
  ].join("\n");

  const html = `
        <!DOCTYPE html>
        <html>
          <head>
            <meta charset="utf-8">
            <meta name="viewport" content="width=device-width, initial-scale=1.0">
          </head>
          <body style="margin: 0; padding: 0; background-color: #f4f4f5; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;">
            <table width="100%" cellpadding="0" cellspacing="0" style="background-color: #f4f4f5; padding: 40px 20px;">
              <tr>
                <td align="center">
                  <table width="100%" cellpadding="0" cellspacing="0" style="max-width: 600px; background-color: #ffffff; border-radius: 8px; overflow: hidden; box-shadow: 0 1px 3px rgba(0,0,0,0.1);">
                    <!-- Header -->
                    <tr>
                      <td style="background-color: #1D2939; padding: 24px 32px;">
                        <h1 style="margin: 0; color: #ffffff; font-size: 20px; font-weight: 700; letter-spacing: 0.05em;">2TSKITS</h1>
                      </td>
                    </tr>

                    <!-- Content -->
                    <tr>
                      <td style="padding: 32px;">
                        <h2 style="margin: 0 0 24px 0; color: #1D2939; font-size: 18px; font-weight: 600;">Nuovo messaggio dal modulo contatti</h2>

                        <table width="100%" cellpadding="0" cellspacing="0" style="margin-bottom: 24px;">
                          <tr>
                            <td style="padding: 12px 0; border-bottom: 1px solid #e5e7eb;">
                              <span style="color: #6b7280; font-size: 12px; text-transform: uppercase; letter-spacing: 0.05em;">Nome</span>
                              <p style="margin: 4px 0 0 0; color: #1D2939; font-size: 15px; font-weight: 500;">${firstName} ${lastName}</p>
                            </td>
                          </tr>
                          <tr>
                            <td style="padding: 12px 0; border-bottom: 1px solid #e5e7eb;">
                              <span style="color: #6b7280; font-size: 12px; text-transform: uppercase; letter-spacing: 0.05em;">Email</span>
                              <p style="margin: 4px 0 0 0; color: #1D2939; font-size: 15px; font-weight: 500;">
                                <a href="mailto:${email}" style="color: #e11d48; text-decoration: none;">${email}</a>
                              </p>
                            </td>
                          </tr>
                          ${orderNumber ? `
                          <tr>
                            <td style="padding: 12px 0; border-bottom: 1px solid #e5e7eb;">
                              <span style="color: #6b7280; font-size: 12px; text-transform: uppercase; letter-spacing: 0.05em;">Numero Ordine</span>
                              <p style="margin: 4px 0 0 0; color: #1D2939; font-size: 15px; font-weight: 500;">${orderNumber}</p>
                            </td>
                          </tr>
                          ` : ""}
                          <tr>
                            <td style="padding: 12px 0; border-bottom: 1px solid #e5e7eb;">
                              <span style="color: #6b7280; font-size: 12px; text-transform: uppercase; letter-spacing: 0.05em;">Argomento</span>
                              <p style="margin: 4px 0 0 0; color: #1D2939; font-size: 15px; font-weight: 500;">${topic}</p>
                            </td>
                          </tr>
                        </table>

                        <div style="background-color: #f9fafb; border-radius: 6px; padding: 20px;">
                          <span style="color: #6b7280; font-size: 12px; text-transform: uppercase; letter-spacing: 0.05em;">Messaggio</span>
                          <p style="margin: 8px 0 0 0; color: #374151; font-size: 15px; line-height: 1.6; white-space: pre-wrap;">${message.replace(/</g, "&lt;").replace(/>/g, "&gt;")}</p>
                        </div>

                        <div style="margin-top: 24px;">
                          <a href="mailto:${email}" style="display: inline-block; background-color: #1D2939; color: #ffffff; padding: 12px 24px; font-size: 14px; font-weight: 600; text-decoration: none; border-radius: 6px;">Rispondi al cliente</a>
                        </div>
                      </td>
                    </tr>

                    <!-- Footer -->
                    <tr>
                      <td style="background-color: #f9fafb; padding: 20px 32px; text-align: center;">
                        <p style="margin: 0; color: #9ca3af; font-size: 12px;">Questo messaggio è stato inviato dal modulo contatti su 2tskits.com</p>
                      </td>
                    </tr>
                  </table>
                </td>
              </tr>
            </table>
          </body>
        </html>
      `;

  try {
    if (hasResend) {
      const resend = new Resend(resendApiKey as string);
      await resend.emails.send({
        from: emailFrom && !emailFrom.includes("your_") ? emailFrom : "2TSKits <noreply@2tskits.com>",
        to: recipients,
        replyTo: email,
        subject,
        html,
        text,
      });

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
      html,
      text,
    });

    return NextResponse.json({ message: "Message sent." });
  } catch (error) {
    console.error("Contact form email failed", error);
    return NextResponse.json({ message: "We couldn't send your message. Please try again later." }, { status: 500 });
  }
}
