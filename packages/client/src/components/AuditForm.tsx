import { useState, type FormEvent } from 'react';

type SundayTicketStatus = 'yes' | 'no' | 'unsure';

type LeadPayload = {
  businessName: string;
  contactName: string;
  phone: string;
  email: string;
  streetAddress: string;
  city: string;
  state: 'GA' | 'SC';
  zip: string;
  tvCount: string;
  hasSundayTicket: SundayTicketStatus;
  preferredTime: string;
  notes: string;
};

type Errors = Partial<Record<keyof LeadPayload, string>>;

const INITIAL: LeadPayload = {
  businessName: '',
  contactName: '',
  phone: '',
  email: '',
  streetAddress: '',
  city: '',
  state: 'GA',
  zip: '',
  tvCount: '',
  hasSundayTicket: 'yes',
  preferredTime: '',
  notes: '',
};

function validate(data: LeadPayload): Errors {
  const errors: Errors = {};
  if (!data.businessName.trim()) errors.businessName = 'Business name is required.';
  if (!data.contactName.trim()) errors.contactName = 'Your name is required.';

  const digits = data.phone.replace(/\D/g, '');
  if (!digits) errors.phone = 'Phone is required.';
  else if (digits.length < 10) errors.phone = 'Enter a valid phone number.';

  if (!data.email.trim()) errors.email = 'Email is required.';
  else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email))
    errors.email = 'Enter a valid email address.';

  if (!data.streetAddress.trim()) errors.streetAddress = 'Street address is required.';
  if (!data.city.trim()) errors.city = 'City is required.';

  if (data.tvCount && !/^\d+$/.test(data.tvCount))
    errors.tvCount = 'Use a whole number.';

  return errors;
}

export default function AuditForm() {
  const [data, setData] = useState<LeadPayload>(INITIAL);
  const [errors, setErrors] = useState<Errors>({});
  const [submitting, setSubmitting] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);
  const [done, setDone] = useState(false);

  function update<K extends keyof LeadPayload>(key: K, value: LeadPayload[K]) {
    setData((prev) => ({ ...prev, [key]: value }));
    if (errors[key]) setErrors((prev) => ({ ...prev, [key]: undefined }));
  }

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setServerError(null);

    const nextErrors = validate(data);
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    setSubmitting(true);
    try {
      const res = await fetch('/api/leads', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });

      if (!res.ok) {
        const body = (await res.json().catch(() => null)) as
          | { error?: string }
          | null;
        throw new Error(body?.error ?? `Request failed (${res.status})`);
      }

      setDone(true);
    } catch (err) {
      setServerError(
        err instanceof Error
          ? err.message
          : 'Something went wrong. Please try again.',
      );
    } finally {
      setSubmitting(false);
    }
  }

  if (done) {
    return (
      <div className="rounded-2xl border border-emerald-500/30 bg-emerald-500/10 p-6 sm:p-8">
        <h2 className="text-2xl font-semibold text-emerald-300">
          You&rsquo;re on the list.
        </h2>
        <p className="mt-2 text-slate-200">
          Thanks, {data.contactName.split(' ')[0] || 'there'}. We&rsquo;ll be in
          touch within one business day to schedule your audit at{' '}
          <strong>{data.businessName}</strong>.
        </p>
        <p className="mt-4 text-sm text-slate-400">
          Questions in the meantime? Reply to the confirmation email or call us
          directly.
        </p>
      </div>
    );
  }

  return (
    <form
      onSubmit={onSubmit}
      noValidate
      className="rounded-2xl border border-slate-800 bg-bigfoot-surface/60 backdrop-blur p-6 sm:p-8 shadow-xl"
    >
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
        <div className="sm:col-span-2">
          <label htmlFor="businessName" className="field-label">
            Business name *
          </label>
          <input
            id="businessName"
            className="field-input"
            value={data.businessName}
            onChange={(e) => update('businessName', e.target.value)}
            autoComplete="organization"
            placeholder="e.g. The Corner Tavern"
          />
          {errors.businessName && (
            <p className="field-error">{errors.businessName}</p>
          )}
        </div>

        <div>
          <label htmlFor="contactName" className="field-label">
            Your name *
          </label>
          <input
            id="contactName"
            className="field-input"
            value={data.contactName}
            onChange={(e) => update('contactName', e.target.value)}
            autoComplete="name"
            placeholder="Owner or manager"
          />
          {errors.contactName && (
            <p className="field-error">{errors.contactName}</p>
          )}
        </div>

        <div>
          <label htmlFor="phone" className="field-label">
            Phone *
          </label>
          <input
            id="phone"
            type="tel"
            inputMode="tel"
            className="field-input"
            value={data.phone}
            onChange={(e) => update('phone', e.target.value)}
            autoComplete="tel"
            placeholder="(555) 555-1234"
          />
          {errors.phone && <p className="field-error">{errors.phone}</p>}
        </div>

        <div className="sm:col-span-2">
          <label htmlFor="email" className="field-label">
            Email *
          </label>
          <input
            id="email"
            type="email"
            inputMode="email"
            className="field-input"
            value={data.email}
            onChange={(e) => update('email', e.target.value)}
            autoComplete="email"
            placeholder="you@yourbar.com"
          />
          {errors.email && <p className="field-error">{errors.email}</p>}
        </div>

        <div className="sm:col-span-2">
          <label htmlFor="streetAddress" className="field-label">
            Venue address *
          </label>
          <input
            id="streetAddress"
            className="field-input"
            value={data.streetAddress}
            onChange={(e) => update('streetAddress', e.target.value)}
            autoComplete="street-address"
            placeholder="123 Main St"
          />
          {errors.streetAddress && (
            <p className="field-error">{errors.streetAddress}</p>
          )}
        </div>

        <div>
          <label htmlFor="city" className="field-label">
            City *
          </label>
          <input
            id="city"
            className="field-input"
            value={data.city}
            onChange={(e) => update('city', e.target.value)}
            autoComplete="address-level2"
            placeholder="Savannah"
          />
          {errors.city && <p className="field-error">{errors.city}</p>}
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label htmlFor="state" className="field-label">
              State *
            </label>
            <select
              id="state"
              className="field-input"
              value={data.state}
              onChange={(e) =>
                update('state', e.target.value as LeadPayload['state'])
              }
            >
              <option value="GA">GA</option>
              <option value="SC">SC</option>
            </select>
          </div>
          <div>
            <label htmlFor="zip" className="field-label">
              ZIP
            </label>
            <input
              id="zip"
              className="field-input"
              value={data.zip}
              onChange={(e) => update('zip', e.target.value)}
              autoComplete="postal-code"
              inputMode="numeric"
              placeholder="31401"
            />
          </div>
        </div>

        <div>
          <label htmlFor="tvCount" className="field-label">
            Number of TVs
          </label>
          <input
            id="tvCount"
            className="field-input"
            value={data.tvCount}
            onChange={(e) => update('tvCount', e.target.value)}
            inputMode="numeric"
            placeholder="Roughly how many?"
          />
          {errors.tvCount && <p className="field-error">{errors.tvCount}</p>}
        </div>

        <div>
          <label htmlFor="hasSundayTicket" className="field-label">
            NFL Sunday Ticket via DirecTV?
          </label>
          <select
            id="hasSundayTicket"
            className="field-input"
            value={data.hasSundayTicket}
            onChange={(e) =>
              update(
                'hasSundayTicket',
                e.target.value as SundayTicketStatus,
              )
            }
          >
            <option value="yes">Yes — currently</option>
            <option value="no">No — had it in the past</option>
            <option value="unsure">Not sure</option>
          </select>
        </div>

        <div className="sm:col-span-2">
          <label htmlFor="preferredTime" className="field-label">
            Best days / times for the audit
          </label>
          <input
            id="preferredTime"
            className="field-input"
            value={data.preferredTime}
            onChange={(e) => update('preferredTime', e.target.value)}
            placeholder="e.g. weekdays before 3pm"
          />
        </div>

        <div className="sm:col-span-2">
          <label htmlFor="notes" className="field-label">
            Anything else we should know?
          </label>
          <textarea
            id="notes"
            className="field-input min-h-[96px] resize-y"
            value={data.notes}
            onChange={(e) => update('notes', e.target.value)}
            placeholder="Known issues, upcoming remodels, multiple locations, etc."
          />
        </div>
      </div>

      {serverError && (
        <div className="mt-5 rounded-lg border border-red-500/40 bg-red-500/10 px-4 py-3 text-sm text-red-200">
          {serverError}
        </div>
      )}

      <div className="mt-7 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <p className="text-xs text-slate-400">
          By submitting, you agree to be contacted about scheduling your $100
          on-site audit.
        </p>
        <button type="submit" className="btn-primary" disabled={submitting}>
          {submitting ? 'Booking…' : 'Book my audit'}
        </button>
      </div>
    </form>
  );
}
