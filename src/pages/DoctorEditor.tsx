import { FormEvent, useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { api, slugify } from "../api";
import type { Doctor, Experience } from "../types";
import {
  Button,
  Checkbox,
  ErrorBanner,
  Field,
  FormGrid,
  ImageField,
  Input,
  LinesField,
  PageHeader,
  Textarea,
} from "../ui";

type FormState = Omit<Doctor, "id">;

const empty: FormState = {
  slug: "",
  name: "",
  role: "Hair Transplant Surgeon",
  image: "",
  bio: "",
  languages: ["English"],
  education: [],
  certifications: [],
  experience: [{ years: "", title: "", org: "Misk Hair Clinics" }],
  expertise: [],
  interests: [],
  memberships: [],
  sortOrder: 0,
  published: true,
};

export function DoctorEditorPage() {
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
    api<Doctor>(`/admin/doctors/${id}`)
      .then((doctor) => {
        const { id: _id, ...rest } = doctor;
        setForm(rest);
      })
      .catch((err: unknown) => {
        setError(err instanceof Error ? err.message : "Failed to load doctor");
      });
  }, [id]);

  function set<K extends keyof FormState>(key: K, value: FormState[K]) {
    setForm((prev) => ({ ...prev, [key]: value }));
  }

  function setExp(index: number, patch: Partial<Experience>) {
    set(
      "experience",
      form.experience.map((row, i) => (i === index ? { ...row, ...patch } : row)),
    );
  }

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setBusy(true);
    const payload = { ...form, slug: form.slug || slugify(form.name) };
    try {
      if (id) {
        await api(`/admin/doctors/${id}`, { method: "PUT", body: JSON.stringify(payload) });
      } else {
        await api("/admin/doctors", { method: "POST", body: JSON.stringify(payload) });
      }
      navigate("/doctors");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save doctor");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div>
      <PageHeader title={id ? "Edit doctor" : "New doctor"} />
      <ErrorBanner message={error} />
      <FormGrid onSubmit={onSubmit}>
        <Field label="Name">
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
        <Field label="Role">
          <Input value={form.role} required onChange={(e) => set("role", e.target.value)} />
        </Field>
        <Field label="Sort order">
          <Input
            type="number"
            value={form.sortOrder}
            onChange={(e) => set("sortOrder", Number(e.target.value))}
          />
        </Field>
        <div className="md:col-span-2">
          <ImageField label="Photo" value={form.image} onChange={(url) => set("image", url)} />
        </div>
        <div className="md:col-span-2">
          <Field label="Bio">
            <Textarea value={form.bio} required onChange={(e) => set("bio", e.target.value)} />
          </Field>
        </div>
        <LinesField label="Languages" value={form.languages} onChange={(v) => set("languages", v)} />
        <LinesField label="Education" value={form.education} onChange={(v) => set("education", v)} />
        <LinesField label="Certifications" value={form.certifications} onChange={(v) => set("certifications", v)} />
        <LinesField label="Expertise" value={form.expertise} onChange={(v) => set("expertise", v)} />
        <LinesField label="Interests" value={form.interests} onChange={(v) => set("interests", v)} />
        <LinesField label="Memberships" value={form.memberships} onChange={(v) => set("memberships", v)} />
        <div className="md:col-span-2 space-y-3">
          <p className="text-xs font-semibold tracking-wide text-muted uppercase">Experience</p>
          {form.experience.map((row, index) => (
            <div key={index} className="grid gap-2 md:grid-cols-3">
              <Input
                placeholder="Years"
                value={row.years}
                onChange={(e) => setExp(index, { years: e.target.value })}
              />
              <Input
                placeholder="Title"
                value={row.title}
                onChange={(e) => setExp(index, { title: e.target.value })}
              />
              <Input
                placeholder="Organisation"
                value={row.org}
                onChange={(e) => setExp(index, { org: e.target.value })}
              />
            </div>
          ))}
          <Button
            type="button"
            tone="ghost"
            onClick={() => set("experience", [...form.experience, { years: "", title: "", org: "" }])}
          >
            Add role
          </Button>
        </div>
        <Checkbox label="Published on the website" checked={form.published} onChange={(v) => set("published", v)} />
        <div className="md:col-span-2 flex gap-2">
          <Button type="submit" disabled={busy}>
            {busy ? "Saving…" : "Save doctor"}
          </Button>
          <Button type="button" tone="ghost" onClick={() => navigate("/doctors")}>
            Cancel
          </Button>
        </div>
      </FormGrid>
    </div>
  );
}
