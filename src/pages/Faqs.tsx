import { FormEvent, useEffect, useState } from "react";
import { api } from "../api";
import type { Faq } from "../types";
import { Button, Checkbox, ErrorBanner, Field, Input, PageHeader, Select, Table, Td, Textarea, Th } from "../ui";

const empty = {
  category: "general" as Faq["category"],
  question: "",
  answer: "",
  sortOrder: 0,
  published: true,
};

export function FaqsPage() {
  const [items, setItems] = useState<Faq[]>([]);
  const [form, setForm] = useState(empty);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function load() {
    setItems(await api<Faq[]>("/admin/faqs"));
  }

  useEffect(() => {
    load().catch((err: unknown) => {
      setError(err instanceof Error ? err.message : "Failed to load FAQs");
    });
  }, []);

  function startEdit(item: Faq) {
    setEditingId(item.id);
    setForm({
      category: item.category,
      question: item.question,
      answer: item.answer,
      sortOrder: item.sortOrder,
      published: item.published,
    });
  }

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    try {
      if (editingId) {
        await api(`/admin/faqs/${editingId}`, { method: "PUT", body: JSON.stringify(form) });
      } else {
        await api("/admin/faqs", { method: "POST", body: JSON.stringify(form) });
      }
      setForm(empty);
      setEditingId(null);
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save FAQ");
    }
  }

  async function remove(id: string) {
    if (!window.confirm("Delete this FAQ?")) return;
    setError(null);
    try {
      await api(`/admin/faqs/${id}`, { method: "DELETE" });
      if (editingId === id) {
        setEditingId(null);
        setForm(empty);
      }
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to delete FAQ");
    }
  }

  return (
    <div>
      <PageHeader title="FAQs" />
      <ErrorBanner message={error} />
      <form onSubmit={onSubmit} className="mb-6 grid gap-3 rounded-2xl bg-white p-5 shadow-sm md:grid-cols-2">
        <Field label="Question">
          <Input value={form.question} required onChange={(e) => setForm({ ...form, question: e.target.value })} />
        </Field>
        <Field label="Category">
          <Select
            value={form.category}
            onChange={(e) => setForm({ ...form, category: e.target.value as Faq["category"] })}
          >
            <option value="home">home</option>
            <option value="general">general</option>
            <option value="pre-operation">pre-operation</option>
            <option value="post-operation">post-operation</option>
          </Select>
        </Field>
        <div className="md:col-span-2">
          <Field label="Answer">
            <Textarea value={form.answer} required onChange={(e) => setForm({ ...form, answer: e.target.value })} />
          </Field>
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
          <Button type="submit">{editingId ? "Update FAQ" : "Add FAQ"}</Button>
          {editingId ? (
            <Button
              type="button"
              tone="ghost"
              onClick={() => {
                setEditingId(null);
                setForm(empty);
              }}
            >
              Cancel
            </Button>
          ) : null}
        </div>
      </form>
      <Table>
        <thead>
          <tr>
            <Th>Question</Th>
            <Th>Category</Th>
            <Th>Order</Th>
            <Th>Status</Th>
            <Th>Actions</Th>
          </tr>
        </thead>
        <tbody>
          {items.map((item) => (
            <tr key={item.id}>
              <Td className="max-w-xl">{item.question}</Td>
              <Td>{item.category}</Td>
              <Td>{item.sortOrder}</Td>
              <Td>{item.published ? "Live" : "Hidden"}</Td>
              <Td className="space-x-2">
                <Button tone="ghost" onClick={() => startEdit(item)}>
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
