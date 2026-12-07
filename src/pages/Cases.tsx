import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../api";
import type { CaseStudy } from "../types";
import { Button, ErrorBanner, LinkButton, PageHeader, Table, Td, Th } from "../ui";

export function CasesPage() {
  const [items, setItems] = useState<CaseStudy[]>([]);
  const [error, setError] = useState<string | null>(null);

  async function load() {
    setItems(await api<CaseStudy[]>("/admin/cases"));
  }

  useEffect(() => {
    load().catch((err: unknown) => {
      setError(err instanceof Error ? err.message : "Failed to load case studies");
    });
  }, []);

  async function remove(id: string) {
    if (!window.confirm("Delete this case study?")) return;
    setError(null);
    try {
      await api(`/admin/cases/${id}`, { method: "DELETE" });
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to delete case study");
    }
  }

  return (
    <div>
      <PageHeader title="Case studies" action={<LinkButton to="/cases/new">New case</LinkButton>} />
      <ErrorBanner message={error} />
      <Table>
        <thead>
          <tr>
            <Th>Patient</Th>
            <Th>Grafts</Th>
            <Th>Date</Th>
            <Th>Status</Th>
            <Th>Actions</Th>
          </tr>
        </thead>
        <tbody>
          {items.map((item) => (
            <tr key={item.id}>
              <Td>
                <Link to={`/cases/${item.id}`} className="font-semibold hover:text-orange">
                  {item.name}
                </Link>
                <p className="text-xs text-muted">/{item.slug}</p>
              </Td>
              <Td>{item.grafts}</Td>
              <Td>{item.date}</Td>
              <Td>{item.published ? "Live" : "Hidden"}</Td>
              <Td className="space-x-2">
                <Link to={`/cases/${item.id}`} className="text-sm font-semibold text-orange">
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
