import {
  Banner,
  Button,
  EmailInput,
  Fieldset,
  FieldsetDescription,
  FieldsetLegend,
  FormDescription,
  FormMessage,
  Input,
  Label,
  Row,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  Separator,
  Skeleton,
  Spinner,
  Stack,
  Switch,
  Typography,
} from "@eluan/core";
import { useRef, useState, type FormEvent } from "react";
import { toast } from "sonner";
import { FormColumn, PageHeader, RegionError, RegionLoading, Section } from "../app/shared";
import { fetchSettings, saveNotification, saveWorkspace } from "../data/api";
import type {
  CurrencyCode,
  NotificationKey,
  NotificationSettings,
  Settings,
  WorkspaceSettings,
} from "../data/types";
import { useResource } from "../data/useResource";

export function SettingsScreen() {
  const settings = useResource("settings", fetchSettings);

  return (
    <>
      <PageHeader title="Settings" description="Workspace details and notification preferences." />

      {/* One request feeds both sections, so a failure shows once, in their place. */}
      {settings.status === "error" ? (
        <RegionError
          message="We couldn't load your settings. Check your connection and try again."
          onRetry={settings.retry}
        />
      ) : (
        <SettingsSections data={settings.status === "ready" ? settings.data : null} />
      )}
    </>
  );
}

/** `data` is null while the settings load: the sections keep their place and show skeletons. */
function SettingsSections({ data }: { data: Settings | null }) {
  return (
    <>
      <Section id="settings-workspace-heading" title="Workspace">
        <FormColumn>
          {data ? (
            <WorkspaceForm initial={data.workspace} />
          ) : (
            <RegionLoading label="Loading workspace settings">
              <FieldSkeleton />
              <FieldSkeleton />
              <FieldSkeleton />
            </RegionLoading>
          )}
        </FormColumn>
      </Section>

      <Separator />

      <Section id="settings-notifications-heading" title="Notifications">
        <FormColumn>
          {data ? (
            <NotificationList initial={data.notifications} />
          ) : (
            <RegionLoading label="Loading notification settings">
              <Skeleton width="90%" />
              <Skeleton width="75%" />
              <Skeleton width="90%" />
              <Skeleton width="60%" />
            </RegionLoading>
          )}
        </FormColumn>
      </Section>
    </>
  );
}

function FieldSkeleton() {
  return (
    <Stack gap="sm">
      <Skeleton width="30%" />
      <Skeleton height="var(--size-lg)" />
    </Stack>
  );
}

/* Workspace: saved with a button. */

const currencies: { value: CurrencyCode; label: string }[] = [
  { value: "AUD", label: "Australian dollar (AUD)" },
  { value: "GBP", label: "British pound (GBP)" },
  { value: "CAD", label: "Canadian dollar (CAD)" },
  { value: "EUR", label: "Euro (EUR)" },
  { value: "JPY", label: "Japanese yen (JPY)" },
  { value: "USD", label: "US dollar (USD)" },
];

type WorkspaceErrors = { name?: string; billingEmail?: string };

function WorkspaceForm({ initial }: { initial: WorkspaceSettings }) {
  const [values, setValues] = useState(initial);
  // The stored address passed this check when it was saved; EmailInput reports again on every edit.
  const [emailLooksValid, setEmailLooksValid] = useState(true);
  const [errors, setErrors] = useState<WorkspaceErrors>({});
  const [saving, setSaving] = useState(false);
  const [saveFailed, setSaveFailed] = useState(false);
  const nameRef = useRef<HTMLInputElement>(null);
  const emailRef = useRef<HTMLInputElement>(null);

  function nameError(name: string) {
    return name.trim() ? undefined : "Enter a workspace name";
  }

  function emailError(email: string, looksValid: boolean) {
    if (!email.trim()) return "Enter a billing email";
    return looksValid ? undefined : "Enter an email like accounts@company.com";
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (saving) return;

    const found: WorkspaceErrors = {
      name: nameError(values.name),
      billingEmail: emailError(values.billingEmail, emailLooksValid),
    };
    setErrors(found);
    if (found.name || found.billingEmail) {
      // Take the user to the first field that needs fixing.
      (found.name ? nameRef : emailRef).current?.focus();
      return;
    }

    setSaving(true);
    setSaveFailed(false);
    try {
      await saveWorkspace({ ...values, name: values.name.trim(), billingEmail: values.billingEmail.trim() });
      toast("Settings saved");
    } catch {
      setSaveFailed(true);
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} noValidate>
      <Stack gap="lg">
        {saveFailed && (
          <Banner variant="destructive" position="inline" role="alert">
            We couldn't save your changes. Check your connection and try again.
          </Banner>
        )}

        <Fieldset
          role="group"
          aria-labelledby="workspace-details-legend"
          aria-describedby="workspace-details-description"
        >
          <FieldsetLegend id="workspace-details-legend">Billing details</FieldsetLegend>
          <FieldsetDescription id="workspace-details-description">
            Shown on every invoice and receipt you send.
          </FieldsetDescription>

          <Stack gap="sm">
            <Label htmlFor="workspace-name" required>
              Workspace name
            </Label>
            <Input
              ref={nameRef}
              id="workspace-name"
              name="name"
              required
              autoComplete="organization"
              value={values.name}
              onChange={(event) => {
                const name = event.target.value;
                setValues((current) => ({ ...current, name }));
                // Keep an error until the value is fixed; never raise one mid-typing.
                if (errors.name && !nameError(name)) setErrors((current) => ({ ...current, name: undefined }));
              }}
              onBlur={() => setErrors((current) => ({ ...current, name: nameError(values.name) }))}
              aria-invalid={errors.name ? true : undefined}
              aria-describedby={errors.name ? "workspace-name-error" : undefined}
            />
            {errors.name && <FormMessage id="workspace-name-error">{errors.name}</FormMessage>}
          </Stack>

          <Stack gap="sm">
            <Label htmlFor="workspace-billing-email" required>
              Billing email
            </Label>
            <EmailInput
              ref={emailRef}
              id="workspace-billing-email"
              name="billingEmail"
              required
              autoComplete="email"
              showValidation
              value={values.billingEmail}
              onChange={(event) => {
                const billingEmail = event.target.value;
                setValues((current) => ({ ...current, billingEmail }));
              }}
              onValidationChange={(looksValid) => {
                setEmailLooksValid(looksValid);
                if (looksValid) setErrors((current) => ({ ...current, billingEmail: undefined }));
              }}
              onBlur={() =>
                setErrors((current) => ({
                  ...current,
                  billingEmail: emailError(values.billingEmail, emailLooksValid),
                }))
              }
              aria-invalid={errors.billingEmail ? true : undefined}
              aria-describedby={
                errors.billingEmail
                  ? "workspace-billing-email-hint workspace-billing-email-error"
                  : "workspace-billing-email-hint"
              }
            />
            <FormDescription id="workspace-billing-email-hint">
              Receipts and payment notices go to this address.
            </FormDescription>
            {errors.billingEmail && (
              <FormMessage id="workspace-billing-email-error">{errors.billingEmail}</FormMessage>
            )}
          </Stack>

          <Stack gap="sm">
            <Label htmlFor="workspace-currency" required>
              Default currency
            </Label>
            <Select
              name="currency"
              required
              value={values.currency}
              onValueChange={(currency) =>
                setValues((current) => ({ ...current, currency: currency as CurrencyCode }))
              }
            >
              <SelectTrigger id="workspace-currency" aria-describedby="workspace-currency-hint">
                <SelectValue placeholder="Select a currency" />
              </SelectTrigger>
              <SelectContent>
                {currencies.map((currency) => (
                  <SelectItem key={currency.value} value={currency.value}>
                    {currency.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <FormDescription id="workspace-currency-hint">
              Used for new invoices. Invoices already sent keep their currency.
            </FormDescription>
          </Stack>
        </Fieldset>

        <Row justify="end">
          <Button type="submit" aria-busy={saving} aria-disabled={saving}>
            {saving && <Spinner size="sm" aria-hidden="true" />}
            {saving ? "Saving…" : "Save changes"}
          </Button>
        </Row>
      </Stack>
    </form>
  );
}

/* Notifications: each switch saves as it is flipped. */

const notifications: { key: NotificationKey; label: string; description: string }[] = [
  {
    key: "paymentFailed",
    label: "Failed payments",
    description: "A customer's card is declined or a payment bounces.",
  },
  { key: "invoicePaid", label: "Paid invoices", description: "A customer pays an invoice." },
  { key: "newCustomer", label: "New customers", description: "An account is added to the workspace." },
  { key: "weeklySummary", label: "Weekly summary", description: "Revenue and new business, every Monday." },
];

function NotificationList({ initial }: { initial: NotificationSettings }) {
  const [values, setValues] = useState(initial);
  const [saving, setSaving] = useState<Partial<Record<NotificationKey, boolean>>>({});

  async function handleChange(key: NotificationKey, enabled: boolean) {
    if (saving[key]) return;
    setValues((current) => ({ ...current, [key]: enabled }));
    setSaving((current) => ({ ...current, [key]: true }));
    try {
      await saveNotification(key, enabled);
    } catch {
      setValues((current) => ({ ...current, [key]: !enabled }));
      toast.error("Change not saved", { description: "The setting is back to how it was. Try again." });
    } finally {
      setSaving((current) => ({ ...current, [key]: false }));
    }
  }

  return (
    <Fieldset
      role="group"
      aria-labelledby="notifications-email-legend"
      aria-describedby="notifications-email-description"
    >
      <FieldsetLegend id="notifications-email-legend">Email</FieldsetLegend>
      <FieldsetDescription id="notifications-email-description">
        Sent to the billing email. Changes save as you make them.
      </FieldsetDescription>

      {notifications.map(({ key, label, description }) => {
        const id = `notification-${key}`;
        return (
          <Row key={key} justify="between" gap="lg">
            <Stack gap="xxs">
              <Label htmlFor={id}>{label}</Label>
              <Typography id={`${id}-description`} variant="caption" tone="muted">
                {description}
              </Typography>
            </Stack>
            <Switch
              id={id}
              checked={values[key]}
              onCheckedChange={(enabled) => handleChange(key, enabled)}
              aria-busy={saving[key] || undefined}
              aria-disabled={saving[key] || undefined}
              aria-describedby={`${id}-description`}
            />
          </Row>
        );
      })}
    </Fieldset>
  );
}
