import { Resend } from "resend";

interface SendVerificationEmailParams {
  to: string;
  name?: string;
  url: string;
}

function escapeHtml(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

function validateVerificationUrl(rawUrl: string): string {
  let parsed: URL;
  try {
    parsed = new URL(rawUrl);
  } catch {
    throw new Error("Invalid verification URL");
  }

  if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
    throw new Error("Verification URL must use http or https");
  }

  return parsed.toString();
}

function getResendConfig() {
  const apiKey = process.env.RESEND_API_KEY;
  const from = process.env.RESEND_FROM_EMAIL;

  if (!apiKey) {
    throw new Error("RESEND_API_KEY is missing in environment variables");
  }

  if (!from) {
    throw new Error("RESEND_FROM_EMAIL is missing in environment variables");
  }

  return {
    resend: new Resend(apiKey),
    from,
  };
}

export async function sendVerificationEmail({
  to,
  name,
  url,
}: SendVerificationEmailParams): Promise<void> {
  const { resend, from } = getResendConfig();
  const validatedUrl = validateVerificationUrl(url);
  const displayName = name?.trim() || "there";
  const safeName = escapeHtml(displayName);
  const safeUrl = escapeHtml(validatedUrl);

  const { error } = await resend.emails.send({
    from,
    to,
    subject: "Verify your CaterPro email address",
    text: `Hi ${displayName},\n\nPlease verify your email address to activate your CaterPro account by visiting the link below:\n\n${validatedUrl}\n\nIf you did not create a CaterPro account, you can safely ignore this email.`,
    html: `
      <div style="font-family: Arial, sans-serif; background-color: #071C16; color: #FFFFFF; padding: 32px;">
        <div style="max-width: 560px; margin: 0 auto; background-color: #0D2920; border: 1px solid rgba(200, 164, 93, 0.25); border-radius: 16px; padding: 32px;">
          <h1 style="margin: 0 0 16px; color: #D9B76E; font-size: 24px;">CaterPro.</h1>
          <p style="margin: 0 0 16px; color: #E5E7EB; font-size: 16px; line-height: 1.5;">
            Hi ${safeName},
          </p>
          <p style="margin: 0 0 24px; color: #D1D5DB; font-size: 15px; line-height: 1.6;">
            Please verify your email address to complete your CaterPro registration and sign in to your account.
          </p>
          <a
            href="${safeUrl}"
            style="display: inline-block; background-color: #D9B76E; color: #10251C; font-weight: 700; text-decoration: none; padding: 12px 24px; border-radius: 10px; font-size: 15px;"
          >
            Verify Email Address
          </a>
          <p style="margin: 24px 0 8px; color: #9CA3AF; font-size: 13px; line-height: 1.5;">
            If the button above does not work, copy and paste this link into your browser:
          </p>
          <p style="margin: 0 0 24px; word-break: break-all; font-size: 12px; color: #D9B76E;">
            ${safeUrl}
          </p>
          <p style="margin: 0; color: #9CA3AF; font-size: 12px; line-height: 1.5;">
            If you did not create a CaterPro account, you can safely ignore this email.
          </p>
        </div>
      </div>
    `,
  });

  if (error) {
    throw new Error(error.message || "Failed to send verification email.");
  }
}
