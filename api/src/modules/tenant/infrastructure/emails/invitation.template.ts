// src/modules/tenant/infrastructure/emails/invitation.template.ts
export function renderInvitationEmail(params: {
    tenantName: string;
    role: string;
    acceptUrl: string;
}): string {
    return `
  <!doctype html>
  <html><body style="font-family:system-ui,sans-serif;background:#f6f7f9;padding:24px">
    <div style="max-width:520px;margin:0 auto;background:#fff;border-radius:12px;padding:32px;box-shadow:0 2px 8px rgba(0,0,0,.05)">
      <h1 style="font-size:20px;margin:0 0 12px">You've been invited</h1>
      <p style="color:#444;line-height:1.6">
        You've been invited to join <strong>${params.tenantName}</strong> on koshino Inventory
        with the role of <strong>${params.role}</strong>.
      </p>
      <p style="text-align:center;margin:28px 0">
        <a href="${params.acceptUrl}"
           style="background:#111;color:#fff;text-decoration:none;padding:12px 22px;border-radius:8px;display:inline-block">
          Accept invitation
        </a>
      </p>
      <p style="color:#888;font-size:13px">This invitation expires in 7 days.</p>
    </div>
  </body></html>`;
}