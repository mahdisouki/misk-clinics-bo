import { FormEvent, useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { api, slugify } from "../api";
import type { Post } from "../types";
import { Button, Checkbox, ErrorBanner, Field, FormGrid, ImageField, Input, PageHeader, Textarea } from "../ui";

type FormState = {
  slug: string;
  title: string;
  excerpt: string;
  body: string;
  image: string;
  author: string;
  readTime: string;
  published: boolean;
  publishedAt: string;
};

const empty: FormState = {
  slug: "",
  title: "",
  excerpt: "",
  body: "",
  image: "",
  author: "Misk Hair Clinics",
  readTime: "4 min read",
  published: true,
  publishedAt: new Date().toISOString().slice(0, 10),
};

export function PostEditorPage() {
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
    api<Post>(`/admin/posts/${id}`)
      .then((post) => {
        setForm({
          slug: post.slug,
          title: post.title,
          excerpt: post.excerpt,
          body: post.body,
          image: post.image,
          author: post.author,
          readTime: post.readTime,
          published: post.published,
          publishedAt: post.publishedAt.slice(0, 10),
        });
      })
      .catch((err: unknown) => {
        setError(err instanceof Error ? err.message : "Failed to load post");
      });
  }, [id]);

  function set<K extends keyof FormState>(key: K, value: FormState[K]) {
    setForm((prev) => ({ ...prev, [key]: value }));
  }

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setBusy(true);
    const payload = { ...form, slug: form.slug || slugify(form.title) };
    try {
      if (id) {
        await api(`/admin/posts/${id}`, { method: "PUT", body: JSON.stringify(payload) });
      } else {
        await api("/admin/posts", { method: "POST", body: JSON.stringify(payload) });
      }
      navigate("/posts");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save post");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div>
      <PageHeader title={id ? "Edit post" : "New post"} />
      <ErrorBanner message={error} />
      <FormGrid onSubmit={onSubmit}>
        <Field label="Title">
          <Input
            value={form.title}
            required
            onChange={(e) => {
              set("title", e.target.value);
              if (!id && !form.slug) set("slug", slugify(e.target.value));
            }}
          />
        </Field>
        <Field label="Slug">
          <Input value={form.slug} required onChange={(e) => set("slug", e.target.value)} />
        </Field>
        <Field label="Author">
          <Input value={form.author} required onChange={(e) => set("author", e.target.value)} />
        </Field>
        <Field label="Read time">
          <Input value={form.readTime} required onChange={(e) => set("readTime", e.target.value)} />
        </Field>
        <div className="md:col-span-2">
          <ImageField label="Cover image" value={form.image} onChange={(url) => set("image", url)} />
        </div>
        <div className="md:col-span-2">
          <Field label="Excerpt">
            <Textarea value={form.excerpt} required onChange={(e) => set("excerpt", e.target.value)} />
          </Field>
        </div>
        <div className="md:col-span-2">
          <Field label="Body">
            <Textarea
              className="min-h-56"
              value={form.body}
              required
              onChange={(e) => set("body", e.target.value)}
            />
          </Field>
        </div>
        <Field label="Publish date">
          <Input type="date" value={form.publishedAt} onChange={(e) => set("publishedAt", e.target.value)} />
        </Field>
        <div className="flex items-end">
          <Checkbox label="Published on the website" checked={form.published} onChange={(v) => set("published", v)} />
        </div>
        <div className="md:col-span-2 flex gap-2">
          <Button type="submit" disabled={busy}>
            {busy ? "Saving…" : "Save post"}
          </Button>
          <Button type="button" tone="ghost" onClick={() => navigate("/posts")}>
            Cancel
          </Button>
        </div>
      </FormGrid>
    </div>
  );
}
