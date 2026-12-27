import { useState } from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import { Button } from "../../components/ui/Button";
import { Input } from "../../components/ui/Input";
import { authClient } from "../../lib/authClient";

export function AdminResetPassword({ token }: { token: string }) {
  const navigate = useNavigate();
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState("");

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submitting) return;
    setError("");

    if (!token) {
      setError("Missing or invalid reset token. Request a new reset link.");
      return;
    }
    if (newPassword.length < 10) {
      setError("Password must be at least 10 characters.");
      return;
    }
    if (newPassword !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    setSubmitting(true);
    try {
      const result = await authClient.resetPassword({
        newPassword,
        token,
      });
      if (result.error) {
        setError(
          "This reset link is invalid or has expired. Please request a new one.",
        );
        setSubmitting(false);
        return;
      }
      setDone(true);
      setNewPassword("");
      setConfirmPassword("");
      setTimeout(() => {
        void navigate({ to: "/admin/login", replace: true });
      }, 1500);
    } catch {
      setError("Unable to reset password right now. Please try again.");
      setSubmitting(false);
    }
  }

  return (
    <div className="container admin-login-wrap">
      <section className="admin-card stack">
        <div>
          <p className="eyebrow muted">Red.Line Admin</p>
          <h1>Choose a new password</h1>
        </div>
        {done ? (
          <>
            <p className="success-text small" role="status">
              Password updated. All previous sessions have been signed out.
              Redirecting to sign in…
            </p>
            <Link className="button full-width" to="/admin/login">
              Go to sign in
            </Link>
          </>
        ) : !token ? (
          <>
            <p className="error-text" role="alert">
              Reset link is missing or expired. Request a fresh link below.
            </p>
            <Link className="button full-width" to="/admin/forgot-password">
              Request new reset link
            </Link>
          </>
        ) : (
          <form className="stack" onSubmit={onSubmit} noValidate>
            <p className="muted small">
              Use at least 10 characters. Resetting your password revokes all
              existing admin sessions.
            </p>
            <Input
              id="reset-new-password"
              label="New password"
              type="password"
              required
              autoComplete="new-password"
              minLength={10}
              maxLength={128}
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
            />
            <Input
              id="reset-confirm-password"
              label="Confirm new password"
              type="password"
              required
              autoComplete="new-password"
              minLength={10}
              maxLength={128}
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
            />
            {error && (
              <p role="alert" className="error-text">
                {error}
              </p>
            )}
            <Button type="submit" className="full-width" disabled={submitting}>
              {submitting ? "Updating password…" : "Update password"}
            </Button>
          </form>
        )}
      </section>
    </div>
  );
}
