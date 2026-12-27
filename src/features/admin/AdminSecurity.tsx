import { useState } from "react";
import { Button } from "../../components/ui/Button";
import { Input } from "../../components/ui/Input";
import { authClient } from "../../lib/authClient";

export function AdminSecurity({ adminEmail }: { adminEmail: string }) {
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (saving) return;
    setError("");
    setSuccess("");

    if (!currentPassword) {
      setError("Enter your current password.");
      return;
    }
    if (newPassword.length < 10) {
      setError("New password must be at least 10 characters.");
      return;
    }
    if (newPassword !== confirmPassword) {
      setError("New passwords do not match.");
      return;
    }

    setSaving(true);
    try {
      const res = await authClient.changePassword({
        currentPassword,
        newPassword,
        revokeOtherSessions: true,
      });
      if (res.error) {
        setError("Current password is incorrect.");
        setSaving(false);
        return;
      }
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
      setSuccess("Password updated. All other sessions have been signed out.");
    } catch {
      setError("Could not update password right now.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="adm-content">
      <div className="adm-page-head">
        <div>
          <p className="eyebrow muted">Account</p>
          <h1>Security &amp; Password</h1>
        </div>
      </div>

      <section className="admin-card stack" style={{ maxWidth: 560 }}>
        <div>
          <p className="eyebrow muted">Signed in as</p>
          <p>
            <strong>{adminEmail}</strong>
          </p>
        </div>
        <form className="stack" onSubmit={onSubmit} noValidate>
          <Input
            id="sec-current-pw"
            label="Current password"
            type="password"
            required
            autoComplete="current-password"
            value={currentPassword}
            onChange={(e) => setCurrentPassword(e.target.value)}
          />
          <Input
            id="sec-new-pw"
            label="New password (min 10 characters)"
            type="password"
            required
            autoComplete="new-password"
            minLength={10}
            maxLength={128}
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
          />
          <Input
            id="sec-confirm-pw"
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
          {success && (
            <p role="status" className="success-text small">
              {success}
            </p>
          )}
          <Button type="submit" disabled={saving}>
            {saving ? "Updating…" : "Update password"}
          </Button>
        </form>
      </section>
    </div>
  );
}
