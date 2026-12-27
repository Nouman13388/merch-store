import { useState, useEffect } from "react";
import { Link } from "@tanstack/react-router";
import { Input } from "../../components/ui/Input";
import { Select } from "../../components/ui/Select";
import { Button } from "../../components/ui/Button";
import { whatsappDisplay, whatsappUrl } from "../../data/site";
import { contactSchema } from "./schema";
import { formErrors, focusFirstError } from "../../lib/formErrors";
import { ContactFAQ } from "./ContactFAQ";

const empty = { name: "", email: "", subject: "", message: "" };

export function Contact() {
  const [values, setValues] = useState({ ...empty });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [done, setDone] = useState(false);
  const [waHref, setWaHref] = useState("");
  const [ready, setReady] = useState(false);

  useEffect(() => {
    setReady(true);
  }, []);

  const change = (key: keyof typeof empty, value: string) => {
    setValues((v) => ({ ...v, [key]: value }));
    setErrors((e) => ({ ...e, [key]: "" }));
  };

  function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const result = contactSchema.safeParse(values);
    if (!result.success) {
      const next = formErrors(result.error);
      setErrors(next);
      focusFirstError(next, "contact");
      return;
    }
    const emailLine = result.data.email ? `\nEmail: ${result.data.email}` : "";
    const text = `Salam Red.Line! (${result.data.subject})\nName: ${result.data.name}${emailLine}\n\n${result.data.message}`;
    setWaHref(whatsappUrl(text));
    setValues({ ...empty });
    setErrors({});
    setDone(true);
    requestAnimationFrame(() =>
      document.getElementById("contact-success")?.focus(),
    );
  }

  return (
    <div className="container contact-page">
      <div className="page-title">
        <p className="eyebrow muted">Customer support</p>
        <h1>Contact Red.Line.</h1>
        <p className="muted">
          Questions about sizing, measurements, or an existing order? Reach us
          directly on WhatsApp ({whatsappDisplay}) or compose a message below.
        </p>
      </div>
      <div className="contact-grid">
        {done ? (
          <section
            className="contact-success"
            id="contact-success"
            tabIndex={-1}
            aria-live="polite"
          >
            <span className="confirmation-check" aria-hidden="true">
              ✓
            </span>
            <h2>Message ready to send.</h2>
            <p className="muted">
              Open WhatsApp below to send your pre-filled message directly to
              our team for the fastest reply.
            </p>
            <div className="contact-success-actions">
              <a
                className="button"
                href={waHref}
                target="_blank"
                rel="noopener noreferrer"
              >
                Send on WhatsApp →
              </a>
              <Button
                secondary
                onClick={() => {
                  setDone(false);
                  requestAnimationFrame(() =>
                    document.getElementById("contact-name")?.focus(),
                  );
                }}
              >
                Write another message
              </Button>
            </div>
            <Link className="text-link" to="/shop">
              Back to jackets ↗
            </Link>
          </section>
        ) : (
          <form
            className="contact-form stack"
            noValidate
            onSubmit={submit}
          >
            <p className="eyebrow muted">Quick inquiry</p>
            <Input
              id="contact-name"
              label="Name"
              required
              autoComplete="name"
              maxLength={100}
              value={values.name}
              error={errors.name}
              onChange={(e) => change("name", e.target.value)}
            />
            <Input
              id="contact-email"
              label="Email address (optional)"
              type="email"
              autoComplete="email"
              placeholder="Optional — reply happens on WhatsApp"
              maxLength={254}
              value={values.email}
              error={errors.email}
              onChange={(e) => change("email", e.target.value)}
            />
            <div>
              <Select
                id="contact-subject"
                label="Subject"
                required
                value={values.subject}
                aria-invalid={!!errors.subject}
                aria-describedby={
                  errors.subject ? "contact-subject-error" : undefined
                }
                onChange={(e) => change("subject", e.target.value)}
              >
                <option value="">Choose a subject</option>
                {contactSchema.shape.subject.options.map((subject) => (
                  <option key={subject}>{subject}</option>
                ))}
              </Select>
              {errors.subject && (
                <p className="error-text" id="contact-subject-error">
                  {errors.subject}
                </p>
              )}
            </div>
            <div className="field">
              <label htmlFor="contact-message">Your message</label>
              <textarea
                id="contact-message"
                required
                rows={6}
                maxLength={2000}
                value={values.message}
                onChange={(e) => change("message", e.target.value)}
                aria-invalid={!!errors.message}
                aria-describedby={
                  errors.message ? "contact-message-error" : undefined
                }
              />
              {errors.message && (
                <span id="contact-message-error" className="error-text">
                  {errors.message}
                </span>
              )}
            </div>
            <Button type="submit" disabled={!ready}>
              Continue to WhatsApp →
            </Button>
          </form>
        )}
        <ContactFAQ />
      </div>
    </div>
  );
}
