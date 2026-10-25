// src/modules/auth/infrastructure/emails/verify-email.template.ts
export function renderVerifyEmail(params: {
    fullName?: string | null;
    verifyUrl: string;
}): string {
    const name = params.fullName ?? 'there';
    return `
  <!doctype html>
  <html><body style="font-family:system-ui,sans-serif;background:#f6f7f9;padding:24px">
    <div style="max-width:520px;margin:0 auto;background:#fff;border-radius:12px;padding:32px;box-shadow:0 2px 8px rgba(0,0,0,.05)">
      <h1 style="font-size:20px;margin:0 0 12px">Verify your email</h1>
      <p style="color:#444;line-height:1.6">Hi ${name},</p>
      <p style="color:#444;line-height:1.6">Thanks for signing up for warehouse Inventory. Please confirm your email to activate your account.</p>
      <p style="text-align:center;margin:28px 0">
        <a href="${params.verifyUrl}"
           style="background:#111;color:#fff;text-decoration:none;padding:12px 22px;border-radius:8px;display:inline-block">
          Verify email
        </a>
      </p>
      <p style="color:#888;font-size:13px">This link expires in 24 hours. If you didn't sign up, ignore this email.</p>
    </div>
  </body></html>`;
}