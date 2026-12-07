import { FormEvent, useEffect, useState } from "react";
import { api } from "../api";
import type { Settings } from "../types";
import { Button, ErrorBanner, Field, FormGrid, Input, PageHeader } from "../ui";

const empty: Omit<Settings, "id"> = {
  name: "",
  email: "",
  phone: "",
  whatsapp: "",
  location: "",
  mapsUrl: "",
  facebook: "",
  twitter: "",
  instagram: "",
  youtube: "",
  linkedin: "",
  tiktok: "",
};

export function SettingsPage() {
  const [form, setForm] = useState(empty);
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    api<Settings>("/admin/settings")
      .then((item) => {
        const { id: _id, ...rest } = item;
        setForm(rest);
      })
      .catch((err: unknown) => {
        setError(err instanceof Error ? err.message : "Failed to load settings");
      });
  }, []);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setSaved(false);
    setBusy(true);
    try {
      await api("/admin/settings", { method: "PUT", body: JSON.stringify(form) });
      setSaved(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save settings");
    } finally {
      setBusy(false);
    }
  }

  function set<K extends keyof typeof empty>(key: K, value: (typeof empty)[K]) {
    setForm((prev) => ({ ...prev, [key]: value }));
  }

  return (
    <div>
      <PageHeader title="Site settings" />
      <ErrorBanner message={error} />
      {saved ? <p className="mb-4 text-sm text-emerald-700">Settings saved.</p> : null}
      <FormGrid onSubmit={onSubmit}>
        <Field label="Clinic name">
          <Input value={form.name} required onChange={(e) => set("name", e.target.value)} />
        </Field>
        <Field label="Email">
          <Input type="email" value={form.email} required onChange={(e) => set("email", e.target.value)} />
        </Field>
        <Field label="Phone">
          <Input value={form.phone} required onChange={(e) => set("phone", e.target.value)} />
        </Field>
        <Field label="WhatsApp">
          <Input value={form.whatsapp} required onChange={(e) => set("whatsapp", e.target.value)} />
        </Field>
        <Field label="Location">
          <Input value={form.location} required onChange={(e) => set("location", e.target.value)} />
        </Field>
        <Field label="Maps URL">
          <Input value={form.mapsUrl} required onChange={(e) => set("mapsUrl", e.target.value)} />
        </Field>
        <Field label="Facebook">
          <Input value={form.facebook} onChange={(e) => set("facebook", e.target.value)} />
        </Field>
        <Field label="Twitter / X">
          <Input value={form.twitter} onChange={(e) => set("twitter", e.target.value)} />
        </Field>
        <Field label="Instagram">
          <Input value={form.instagram} onChange={(e) => set("instagram", e.target.value)} />
        </Field>
        <Field label="YouTube">
          <Input value={form.youtube} onChange={(e) => set("youtube", e.target.value)} />
        </Field>
        <Field label="LinkedIn">
          <Input value={form.linkedin} onChange={(e) => set("linkedin", e.target.value)} />
        </Field>
        <Field label="TikTok">
          <Input value={form.tiktok} onChange={(e) => set("tiktok", e.target.value)} />
        </Field>
        <div className="md:col-span-2">
          <Button type="submit" disabled={busy}>
            {busy ? "Saving…" : "Save settings"}
          </Button>
        </div>
      </FormGrid>
    </div>
  );
}
