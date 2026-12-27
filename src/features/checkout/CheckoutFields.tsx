import { Input } from "../../components/ui/Input";
import type { CheckoutValues } from "./schema";

export function CheckoutFields({
  values,
  errors,
  onChange,
  onPhoneBlur,
}: {
  values: CheckoutValues;
  errors: Record<string, string>;
  onChange: (key: keyof CheckoutValues, value: string) => void;
  onPhoneBlur?: () => void;
}) {
  return (
    <>
      <section className="checkout-section">
        <p className="eyebrow muted">01 / Contact details</p>
        <h2>How we confirm your order</h2>
        <div className="form-grid">
          <div className="span-two">
            <Input
              id="checkout-fullName"
              label="Full name"
              required
              autoComplete="name"
              maxLength={100}
              value={values.fullName}
              error={errors.fullName}
              onChange={(event) => onChange("fullName", event.target.value)}
            />
          </div>
          <Input
            id="checkout-phone"
            label="Phone / WhatsApp number"
            type="tel"
            inputMode="tel"
            required
            autoComplete="tel"
            placeholder="0300 1234567"
            maxLength={25}
            value={values.phone}
            error={errors.phone}
            onBlur={onPhoneBlur}
            onChange={(event) => onChange("phone", event.target.value)}
          />
          <Input
            id="checkout-email"
            label="Email address (optional)"
            type="email"
            autoComplete="email"
            placeholder="you@example.com"
            maxLength={254}
            value={values.email}
            error={errors.email}
            onChange={(event) => onChange("email", event.target.value)}
          />
        </div>
        <p className="small muted">
          We will call or WhatsApp this number to confirm your size and address
          before dispatch.
        </p>
      </section>
      <section className="checkout-section">
        <p className="eyebrow muted">02 / Delivery across Pakistan</p>
        <h2>Shipping address</h2>
        <div className="form-grid">
          <div className="span-two">
            <Input
              id="checkout-city"
              label="City"
              required
              autoComplete="address-level2"
              placeholder="Lahore, Karachi, Islamabad…"
              maxLength={80}
              value={values.city}
              error={errors.city}
              onChange={(event) => onChange("city", event.target.value)}
            />
          </div>
          <div className="span-two">
            <Input
              id="checkout-address"
              label="Complete delivery address"
              required
              autoComplete="street-address"
              placeholder="House / flat, street, sector or area"
              maxLength={250}
              value={values.address}
              error={errors.address}
              onChange={(event) => onChange("address", event.target.value)}
            />
          </div>
        </div>
        {/* Honeypot anti-spam field hidden from humans */}
        <div className="hp-field" aria-hidden="true">
          <label htmlFor="checkout-website">Website</label>
          <input
            id="checkout-website"
            tabIndex={-1}
            autoComplete="off"
            value={values.website}
            onChange={(event) => onChange("website", event.target.value)}
          />
        </div>
      </section>
    </>
  );
}
