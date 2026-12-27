import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { Button } from "../../components/ui/Button";
import { Input } from "../../components/ui/Input";
import { authClient } from "../../lib/authClient";

export function AdminForgotPassword() {
  const [email, setEmail] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState("");

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submitting) return;
    setError("");

    const trimmed = email.trim();
    if (!trimmed || !trimmed.includes("@")) {
      setError("Enter a valid email address.");
      return;
    }

    setSubmitting(true);
    try {
      const redirectTo = `${window.location.origin}/admin/reset-password`;
      await authClient.requestPasswordReset({
        email: trimmed,
        redirectTo,
      });
      // Always show a generic confirmation to prevent account enumeration.
      setSent(true);
    } catch {
      setError("Unable to process your request right now. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="container admin-login-wrap">
      <section className="admin-card stack">
        <div>
          <p className="eyebrow muted">Red.Line Admin</p>
          <h1>Reset password</h1>
        </div>
        {sent ? (
          <>
            <p className="muted small" role="status">
              If an authorized admin account matches that email, a single-use
              password reset link has been sent (valid for 30 minutes).
            </p>
            <p className="muted small">
              Note: Email delivery requires <code>RESEND_API_KEY</code> and{" "}
              <code>ORDER_FROM_EMAIL</code> in Cloudflare Worker secrets.
            </p>
            <Link className="text-link" to="/admin/login">
              ← Back to sign in
            </Link>
          </>
        ) : (
          <form className="stack" onSubmit={onSubmit} noValidate>
            <p className="muted small">
              Enter your admin email address and we will send a single-use
              password reset link.
            </p>
            <Input
              id="forgot-email"
              label="Admin email"
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
            {error && (
              <p role="alert" className="error-text">
                {error}
              </p>
            )}
            <Button type="submit" className="full-width" disabled={submitting}>
              {submitting ? "Sending link…" : "Send reset link"}
            </Button>
            <Link className="text-link" to="/admin/login">
              ← Back to sign in
            </Link>
          </form>
        )}
      </section>
    </div>
  );
}
