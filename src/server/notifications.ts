import { money } from "../lib/money";
import { siteName } from "../data/site";
import type { AppEnv } from "./env";
import type { OrderItemSnapshot, OrderStatus } from "../features/checkout/orderModel";

export type OrderNotificationPayload = {
  id: string;
  status: OrderStatus;
  customerName: string;
  phone: string;
  email: string;
  city: string;
  address: string;
  note: string;
  subtotal: number;
  discountCode?: string;
  discountAmount?: number;
  deliveryFee?: number;
  total?: number;
  items: OrderItemSnapshot[];
  createdAt: string;
};

const escHtml = (value: string) =>
  value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");

async function sendResendEmail(
  apiKey: string,
  payload: { from: string; to: string[]; subject: string; html: string },
): Promise<void> {
  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
  });
  if (!response.ok) {
    let reason = "";
    try {
      const err = (await response.json()) as { message?: string };
      reason = err.message || "";
    } catch {
      /* ignore parse failure */
    }
    console.error("Resend email failed", { status: response.status, reason });
  }
}

function renderItemsHtml(items: OrderItemSnapshot[]): string {
  return items
    .map(
      (item) =>
        `<li><strong>${escHtml(item.productName)}</strong> — ${escHtml(item.color)} / Size ${escHtml(item.size)} × ${item.qty} (${escHtml(money(item.lineTotal))})</li>`,
    )
    .join("");
}

/**
 * Single notification seam for new COD orders.
 * Currently email-only via Resend; future WhatsApp notifications plug in here.
 */
export async function notifyOrderCreated(
  env: AppEnv,
  order: OrderNotificationPayload,
): Promise<void> {
  const apiKey = env.RESEND_API_KEY?.trim();
  const from = env.ORDER_FROM_EMAIL?.trim();
  const notifyTo = env.ORDER_NOTIFY_EMAIL?.trim();

  if (!apiKey || !from) {
    console.warn("Order email skipped: RESEND_API_KEY or ORDER_FROM_EMAIL not set", {
      orderId: order.id,
    });
    return;
  }

  const jobs: Promise<void>[] = [];

  const payable = order.total ?? order.subtotal;
  const deliveryFee = order.deliveryFee ?? 0;
  const deliveryText = deliveryFee === 0 ? "Free" : money(deliveryFee);
  const discountLine =
    order.discountAmount && order.discountAmount > 0
      ? `<br/><strong>Discount (${escHtml(order.discountCode || "PROMO")}):</strong> -${escHtml(money(order.discountAmount))}`
      : "";

  if (notifyTo) {
    jobs.push(
      sendResendEmail(apiKey, {
        from,
        to: [notifyTo],
        subject: `New COD Order ${order.id} — ${money(payable)} (${order.city})`,
        html: `
          <h2>New Cash on Delivery Order (Pending Confirmation)</h2>
          <p><strong>Order ID:</strong> ${escHtml(order.id)}<br/>
          <strong>Status:</strong> Pending Confirmation<br/>
          <strong>Customer:</strong> ${escHtml(order.customerName)}<br/>
          <strong>Phone:</strong> ${escHtml(order.phone)}<br/>
          <strong>Email:</strong> ${escHtml(order.email || "Not provided")}<br/>
          <strong>City:</strong> ${escHtml(order.city)}<br/>
          <strong>Address:</strong> ${escHtml(order.address)}<br/>
          ${order.note ? `<strong>Note:</strong> ${escHtml(order.note)}<br/>` : ""}</p>
          <h3>Items</h3>
          <ul>${renderItemsHtml(order.items)}</ul>
          <p><strong>Subtotal:</strong> ${escHtml(money(order.subtotal))}${discountLine}<br/><strong>Delivery:</strong> ${escHtml(deliveryText)}<br/><strong>Final COD Total:</strong> ${escHtml(money(payable))}</p>
          <p>Review and confirm this order in the admin portal before dispatch.</p>
        `,
      }),
    );
  }

  if (order.email) {
    jobs.push(
      sendResendEmail(apiKey, {
        from,
        to: [order.email],
        subject: `${siteName}: Order ${order.id} Received (Pending Confirmation)`,
        html: `
          <h2>Thank you for your order, ${escHtml(order.customerName)}.</h2>
          <p>We have received your Cash on Delivery order <strong>${escHtml(order.id)}</strong>. It is currently <strong>pending confirmation</strong>—our team will contact you on <strong>${escHtml(order.phone)}</strong> to verify your order before dispatch.</p>
          <h3>Order summary</h3>
          <ul>${renderItemsHtml(order.items)}</ul>
          <p><strong>Subtotal:</strong> ${escHtml(money(order.subtotal))}${discountLine}<br/><strong>Delivery:</strong> ${escHtml(deliveryText)}<br/><strong>Final COD Total:</strong> ${escHtml(money(payable))}</p>
          <p>Delivery takes 4 to 5 days across Pakistan after confirmation.</p>
        `,
      }),
    );
  }

  await Promise.allSettled(jobs);
}

/**
 * Sends a single-use password reset email for admin accounts via Resend.
 */
export async function sendPasswordResetEmail(
  env: AppEnv,
  input: { to: string; name: string; resetUrl: string },
): Promise<void> {
  const apiKey = env.RESEND_API_KEY?.trim();
  const from = env.ORDER_FROM_EMAIL?.trim();
  if (!apiKey || !from) {
    console.warn(
      "Password reset email skipped: RESEND_API_KEY or ORDER_FROM_EMAIL not set",
    );
    return;
  }

  await sendResendEmail(apiKey, {
    from,
    to: [input.to],
    subject: `${siteName} Admin: Reset your password`,
    html: `
      <h2>Password reset requested</h2>
      <p>Hi ${escHtml(input.name || "Admin")},</p>
      <p>Click the button below to choose a new password for your ${escHtml(siteName)} admin account. This link expires in 30 minutes and can only be used once.</p>
      <p><a href="${escHtml(input.resetUrl)}" style="display:inline-block;padding:12px 20px;background:#c8102e;color:#ffffff;text-decoration:none;border-radius:999px;font-weight:600;">Reset password</a></p>
      <p>If you did not request this reset, you can safely ignore this email.</p>
    `,
  });
}
