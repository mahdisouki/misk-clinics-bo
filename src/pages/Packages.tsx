import { FormEvent, useEffect, useState } from "react";
import { api, slugify } from "../api";
import type { Package } from "../types";
import { Button, Checkbox, ErrorBanner, Field, Input, LinesField, PageHeader } from "../ui";

const empty = {
  slug: "",
  name: "",
  price: "",
  accent: "navy",
  features: [] as string[],
  sortOrder: 0,
  published: true,
};

export function PackagesPage() {
  const [items, setItems] = useState<Package[]>([]);
  const [form, setForm] = useState(empty);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function load() {
    setItems(await api<Package[]>("/admin/packages"));
  }

  useEffect(() => {
    load().catch((err: unknown) => {
      setError(err instanceof Error ? err.message : "Failed to load packages");
    });
  }, []);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    const payload = { ...form, slug: form.slug || slugify(form.name) };
    try {
      if (editingId) {
        await api(`/admin/packages/${editingId}`, { method: "PUT", body: JSON.stringify(payload) });
      } else {
        await api("/admin/packages", { method: "POST", body: JSON.stringify(payload) });
      }
      setForm(empty);
      setEditingId(null);
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save package");
    }
  }

  async function remove(id: string) {
    if (!window.confirm("Delete this package?")) return;
    setError(null);
    try {
      await api(`/admin/packages/${id}`, { method: "DELETE" });
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to delete package");
    }
  }

  return (
    <div>
      <PageHeader title="Packages" />
      <ErrorBanner message={error} />
      <form onSubmit={onSubmit} className="mb-6 grid gap-3 rounded-2xl bg-white p-5 shadow-sm md:grid-cols-2">
        <Field label="Name">
          <Input
            value={form.name}
            required
            onChange={(e) => {
              const name = e.target.value;
              setForm({
                ...form,
                name,
                slug: editingId ? form.slug : slugify(name),
              });
            }}
          />
        </Field>
        <Field label="Slug">
          <Input value={form.slug} required onChange={(e) => setForm({ ...form, slug: e.target.value })} />
        </Field>
        <Field label="Price">
          <Input value={form.price} required onChange={(e) => setForm({ ...form, price: e.target.value })} />
        </Field>
        <Field label="Accent">
          <Input value={form.accent} required onChange={(e) => setForm({ ...form, accent: e.target.value })} />
        </Field>
        <div className="md:col-span-2">
          <LinesField label="Features" value={form.features} onChange={(features) => setForm({ ...form, features })} />
        </div>
        <Field label="Sort order">
          <Input
            type="number"
            value={form.sortOrder}
            onChange={(e) => setForm({ ...form, sortOrder: Number(e.target.value) })}
          />
        </Field>
        <div className="flex items-end gap-4">
          <Checkbox
            label="Published"
            checked={form.published}
            onChange={(published) => setForm({ ...form, published })}
          />
          <Button type="submit">{editingId ? "Update package" : "Add package"}</Button>
        </div>
      </form>
      <div className="grid gap-4 md:grid-cols-3">
        {items.map((item) => (
          <article key={item.id} className="rounded-2xl bg-white p-5 shadow-sm">
            <p className="text-xs tracking-[0.2em] text-muted">{item.name}</p>
            <p className="mt-1 text-2xl font-bold">{item.price}</p>
            <ul className="mt-3 list-disc space-y-1 pl-4 text-sm text-muted">
              {item.features.map((feature) => (
                <li key={feature}>{feature}</li>
              ))}
            </ul>
            <div className="mt-4 flex gap-2">
              <Button
                tone="ghost"
                onClick={() => {
                  setEditingId(item.id);
                  setForm({
                    slug: item.slug,
                    name: item.name,
                    price: item.price,
                    accent: item.accent,
                    features: item.features,
                    sortOrder: item.sortOrder,
                    published: item.published,
                  });
                }}
              >
                Edit
              </Button>
              <Button tone="danger" onClick={() => remove(item.id)}>
                Delete
              </Button>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
