import { FormEvent, useEffect, useState } from "react";
import { api } from "../api";
import type { Result } from "../types";
import { Button, Checkbox, ErrorBanner, Field, ImageField, Input, PageHeader } from "../ui";

const empty = {
  image: "",
  grafts: "",
  operationType: "Hair Transplant",
  published: true,
  sortOrder: 0,
};

export function ResultsPage() {
  const [items, setItems] = useState<Result[]>([]);
  const [form, setForm] = useState(empty);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function load() {
    setItems(await api<Result[]>("/admin/results"));
  }

  useEffect(() => {
    load().catch((err: unknown) => {
      setError(err instanceof Error ? err.message : "Failed to load results");
    });
  }, []);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    try {
      if (editingId) {
        await api(`/admin/results/${editingId}`, { method: "PUT", body: JSON.stringify(form) });
      } else {
        await api("/admin/results", { method: "POST", body: JSON.stringify(form) });
      }
      setForm(empty);
      setEditingId(null);
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save result");
    }
  }

  async function remove(id: string) {
    if (!window.confirm("Delete this result?")) return;
    setError(null);
    try {
      await api(`/admin/results/${id}`, { method: "DELETE" });
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to delete result");
    }
  }

  return (
    <div>
      <PageHeader title="Before / after results" />
      <ErrorBanner message={error} />
      <form onSubmit={onSubmit} className="mb-6 grid gap-3 rounded-2xl bg-white p-5 shadow-sm md:grid-cols-2">
        <div className="md:col-span-2">
          <ImageField label="Image" value={form.image} onChange={(image) => setForm({ ...form, image })} />
        </div>
        <Field label="Grafts">
          <Input value={form.grafts} required onChange={(e) => setForm({ ...form, grafts: e.target.value })} />
        </Field>
        <Field label="Operation type">
          <Input
            value={form.operationType}
            required
            onChange={(e) => setForm({ ...form, operationType: e.target.value })}
          />
        </Field>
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
          <Button type="submit">{editingId ? "Update result" : "Add result"}</Button>
        </div>
      </form>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {items.map((item) => (
          <article key={item.id} className="overflow-hidden rounded-2xl bg-white shadow-sm">
            <img src={item.image} alt="" className="h-40 w-full object-cover" />
            <div className="space-y-2 p-3 text-sm">
              <p className="font-semibold">
                {item.grafts} grafts · {item.operationType}
              </p>
              <p className="text-xs text-muted">{item.published ? "Live" : "Hidden"}</p>
              <div className="flex gap-2">
                <Button
                  tone="ghost"
                  onClick={() => {
                    setEditingId(item.id);
                    setForm({
                      image: item.image,
                      grafts: item.grafts,
                      operationType: item.operationType,
                      published: item.published,
                      sortOrder: item.sortOrder,
                    });
                  }}
                >
                  Edit
                </Button>
                <Button tone="danger" onClick={() => remove(item.id)}>
                  Delete
                </Button>
              </div>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
