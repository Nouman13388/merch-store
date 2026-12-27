import { useState } from "react";
import { Link, useNavigate, useRouter } from "@tanstack/react-router";
import { Button } from "../../components/ui/Button";
import { Input } from "../../components/ui/Input";
import { authClient } from "../../lib/authClient";
import { clearAdminSessionCache } from "./adminSessionCache";

export function AdminLogin() {
  const navigate = useNavigate();
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submitting) return;
    setError("");

    if (!email.trim() || !password) {
      setError("Enter both email and password.");
      return;
    }

    setSubmitting(true);
    try {
      const result = await authClient.signIn.email({
        email: email.trim(),
        password,
      });
      if (result.error) {
        setError("Invalid email or password.");
        setSubmitting(false);
        return;
      }
      clearAdminSessionCache();
      await router.invalidate();
      await navigate({ to: "/admin", replace: true });
    } catch {
      setError("Unable to sign in right now. Please try again.");
      setSubmitting(false);
    }
  }

  return (
    <div className="container admin-login-wrap">
      <section className="admin-card">
        <p className="eyebrow muted">Red.Line Admin</p>
        <h1>Sign in</h1>
        <p className="muted small">
          Authorized administrators only. Sessions are verified server-side.
        </p>
        <form className="stack" onSubmit={onSubmit} noValidate>
          <Input
            id="admin-email"
            label="Email"
            type="email"
            required
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
          <Input
            id="admin-password"
            label="Password"
            type="password"
            required
            autoComplete="current-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
          {error && (
            <p role="alert" className="error-text">
              {error}
            </p>
          )}
          <Button type="submit" className="full-width" disabled={submitting}>
            {submitting ? "Signing in…" : "Sign in to admin"}
          </Button>
          <Link className="text-link" to="/admin/forgot-password">
            Forgot password?
          </Link>
        </form>
      </section>
    </div>
  );
}
