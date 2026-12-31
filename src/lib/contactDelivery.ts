// Server only. Pass only the availability flag to client components.
export function contactDelivery() {
  const resendApiKey = process.env.RESEND_API_KEY;
  const adminEmails = process.env.DOSCAMIS_CONTACT_TO;
  const smtpHost = process.env.EMAIL_SERVER_HOST;
  const smtpPort = Number(process.env.EMAIL_SERVER_PORT || 465);
  const smtpUser = process.env.EMAIL_SERVER_USER;
  const smtpPass = process.env.EMAIL_SERVER_PASSWORD;
  const emailFrom = process.env.DOSCAMIS_CONTACT_FROM;

  const recipients = (adminEmails ?? "").split(",").map((e) => e.trim()).filter(Boolean);
  const hasResend = Boolean(resendApiKey && emailFrom) && recipients.length > 0;
  const hasSmtp = Boolean(smtpHost && smtpUser && smtpPass && emailFrom) && recipients.length > 0;

  return { resendApiKey, smtpHost, smtpPort, smtpUser, smtpPass, emailFrom, recipients, hasResend, hasSmtp, available: hasResend || hasSmtp };
}
