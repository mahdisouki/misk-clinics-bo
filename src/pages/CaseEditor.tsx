import { FormEvent, useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { api, slugify } from "../api";
import type { CaseStudy } from "../types";
import { Button, Checkbox, ErrorBanner, Field, FormGrid, ImageField, Input, PageHeader, Textarea } from "../ui";

type FormState = Omit<CaseStudy, "id">;

const empty: FormState = {
  slug: "",
  name: "",
  image: "",
  grafts: "",
  date: "",
  body: "",
  published: true,
};

export function CaseEditorPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [form, setForm] = useState<FormState>(empty);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!id) {
      setForm(empty);
      return;
    }
    api<CaseStudy[]>("/admin/cases")
      .then((items) => {
        const item = items.find((row) => row.id === id);
        if (!item) {
          throw new Error("Case study not found");
        }
        const { id: _id, ...rest } = item;
        setForm(rest);
      })
      .catch((err: unknown) => {
        setError(err instanceof Error ? err.message : "Failed to load case study");
      });
  }, [id]);

  function set<K extends keyof FormState>(key: K, value: FormState[K]) {
    setForm((prev) => ({ ...prev, [key]: value }));
  }

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setBusy(true);
    const payload = { ...form, slug: form.slug || slugify(form.name) };
    try {
      if (id) {
        await api(`/admin/cases/${id}`, { method: "PUT", body: JSON.stringify(payload) });
      } else {
        await api("/admin/cases", { method: "POST", body: JSON.stringify(payload) });
      }
      navigate("/cases");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save case study");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div>
      <PageHeader title={id ? "Edit case study" : "New case study"} />
      <ErrorBanner message={error} />
      <FormGrid onSubmit={onSubmit}>
        <Field label="Patient name">
          <Input
            value={form.name}
            required
            onChange={(e) => {
              set("name", e.target.value);
              if (!id && !form.slug) set("slug", slugify(e.target.value));
            }}
          />
        </Field>
        <Field label="Slug">
          <Input value={form.slug} required onChange={(e) => set("slug", e.target.value)} />
        </Field>
        <Field label="Grafts">
          <Input value={form.grafts} required onChange={(e) => set("grafts", e.target.value)} />
        </Field>
        <Field label="Date">
          <Input value={form.date} required onChange={(e) => set("date", e.target.value)} />
        </Field>
        <div className="md:col-span-2">
          <ImageField label="Image" value={form.image} onChange={(url) => set("image", url)} />
        </div>
        <div className="md:col-span-2">
          <Field label="Body">
            <Textarea value={form.body} onChange={(e) => set("body", e.target.value)} />
          </Field>
        </div>
        <Checkbox label="Published on the website" checked={form.published} onChange={(v) => set("published", v)} />
        <div className="md:col-span-2 flex gap-2">
          <Button type="submit" disabled={busy}>
            {busy ? "Saving…" : "Save case"}
          </Button>
          <Button type="button" tone="ghost" onClick={() => navigate("/cases")}>
            Cancel
          </Button>
        </div>
      </FormGrid>
    </div>
  );
}
