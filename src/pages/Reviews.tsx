import { FormEvent, useEffect, useState } from "react";
import { api } from "../api";
import type { Review } from "../types";
import { Button, Checkbox, ErrorBanner, Field, Input, PageHeader, Table, Td, Textarea, Th } from "../ui";

const empty = {
  name: "",
  source: "Google",
  text: "",
  rating: 5,
  published: true,
};

export function ReviewsPage() {
  const [items, setItems] = useState<Review[]>([]);
  const [form, setForm] = useState(empty);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function load() {
    setItems(await api<Review[]>("/admin/reviews"));
  }

  useEffect(() => {
    load().catch((err: unknown) => {
      setError(err instanceof Error ? err.message : "Failed to load reviews");
    });
  }, []);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    try {
      if (editingId) {
        await api(`/admin/reviews/${editingId}`, { method: "PUT", body: JSON.stringify(form) });
      } else {
        await api("/admin/reviews", { method: "POST", body: JSON.stringify(form) });
      }
      setForm(empty);
      setEditingId(null);
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save review");
    }
  }

  async function remove(id: string) {
    if (!window.confirm("Delete this review?")) return;
    setError(null);
    try {
      await api(`/admin/reviews/${id}`, { method: "DELETE" });
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to delete review");
    }
  }

  return (
    <div>
      <PageHeader title="Reviews" />
      <ErrorBanner message={error} />
      <form onSubmit={onSubmit} className="mb-6 grid gap-3 rounded-2xl bg-white p-5 shadow-sm md:grid-cols-2">
        <Field label="Name">
          <Input value={form.name} required onChange={(e) => setForm({ ...form, name: e.target.value })} />
        </Field>
        <Field label="Source">
          <Input value={form.source} required onChange={(e) => setForm({ ...form, source: e.target.value })} />
        </Field>
        <div className="md:col-span-2">
          <Field label="Review">
            <Textarea value={form.text} required onChange={(e) => setForm({ ...form, text: e.target.value })} />
          </Field>
        </div>
        <Field label="Rating">
          <Input
            type="number"
            min={1}
            max={5}
            value={form.rating}
            onChange={(e) => setForm({ ...form, rating: Number(e.target.value) })}
          />
        </Field>
        <div className="flex items-end gap-4">
          <Checkbox
            label="Published"
            checked={form.published}
            onChange={(published) => setForm({ ...form, published })}
          />
          <Button type="submit">{editingId ? "Update review" : "Add review"}</Button>
        </div>
      </form>
      <Table>
        <thead>
          <tr>
            <Th>Name</Th>
            <Th>Source</Th>
            <Th>Text</Th>
            <Th>Rating</Th>
            <Th>Actions</Th>
          </tr>
        </thead>
        <tbody>
          {items.map((item) => (
            <tr key={item.id}>
              <Td>{item.name}</Td>
              <Td>{item.source}</Td>
              <Td className="max-w-lg">{item.text}</Td>
              <Td>{item.rating}</Td>
              <Td className="space-x-2">
                <Button
                  tone="ghost"
                  onClick={() => {
                    setEditingId(item.id);
                    setForm({
                      name: item.name,
                      source: item.source,
                      text: item.text,
                      rating: item.rating,
                      published: item.published,
                    });
                  }}
                >
                  Edit
                </Button>
                <Button tone="danger" onClick={() => remove(item.id)}>
                  Delete
                </Button>
              </Td>
            </tr>
          ))}
        </tbody>
      </Table>
    </div>
  );
}
