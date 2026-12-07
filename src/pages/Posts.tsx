import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api, formatDate } from "../api";
import type { Post } from "../types";
import { Button, ErrorBanner, LinkButton, PageHeader, Table, Td, Th } from "../ui";

export function PostsPage() {
  const [items, setItems] = useState<Post[]>([]);
  const [error, setError] = useState<string | null>(null);

  async function load() {
    setItems(await api<Post[]>("/admin/posts"));
  }

  useEffect(() => {
    load().catch((err: unknown) => {
      setError(err instanceof Error ? err.message : "Failed to load posts");
    });
  }, []);

  async function remove(id: string) {
    if (!window.confirm("Delete this post?")) return;
    setError(null);
    try {
      await api(`/admin/posts/${id}`, { method: "DELETE" });
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to delete post");
    }
  }

  return (
    <div>
      <PageHeader title="Blog posts" action={<LinkButton to="/posts/new">New post</LinkButton>} />
      <ErrorBanner message={error} />
      <Table>
        <thead>
          <tr>
            <Th>Title</Th>
            <Th>Author</Th>
            <Th>Published</Th>
            <Th>Status</Th>
            <Th>Actions</Th>
          </tr>
        </thead>
        <tbody>
          {items.map((item) => (
            <tr key={item.id}>
              <Td>
                <Link to={`/posts/${item.id}`} className="font-semibold text-navy hover:text-orange">
                  {item.title}
                </Link>
                <p className="text-xs text-muted">/{item.slug}</p>
              </Td>
              <Td>{item.author}</Td>
              <Td>{formatDate(item.publishedAt)}</Td>
              <Td>{item.published ? "Live" : "Draft"}</Td>
              <Td className="space-x-2">
                <Link to={`/posts/${item.id}`} className="text-sm font-semibold text-orange">
                  Edit
                </Link>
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
