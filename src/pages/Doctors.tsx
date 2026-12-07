import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../api";
import type { Doctor } from "../types";
import { Button, ErrorBanner, LinkButton, PageHeader, Table, Td, Th } from "../ui";

export function DoctorsPage() {
  const [items, setItems] = useState<Doctor[]>([]);
  const [error, setError] = useState<string | null>(null);

  async function load() {
    setItems(await api<Doctor[]>("/admin/doctors"));
  }

  useEffect(() => {
    load().catch((err: unknown) => {
      setError(err instanceof Error ? err.message : "Failed to load doctors");
    });
  }, []);

  async function remove(id: string) {
    if (!window.confirm("Delete this doctor?")) return;
    setError(null);
    try {
      await api(`/admin/doctors/${id}`, { method: "DELETE" });
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to delete doctor");
    }
  }

  return (
    <div>
      <PageHeader title="Doctors" action={<LinkButton to="/doctors/new">New doctor</LinkButton>} />
      <ErrorBanner message={error} />
      <Table>
        <thead>
          <tr>
            <Th>Doctor</Th>
            <Th>Role</Th>
            <Th>Order</Th>
            <Th>Status</Th>
            <Th>Actions</Th>
          </tr>
        </thead>
        <tbody>
          {items.map((item) => (
            <tr key={item.id}>
              <Td>
                <div className="flex items-center gap-3">
                  <img src={item.image} alt="" className="h-12 w-12 rounded-lg object-cover" />
                  <div>
                    <Link to={`/doctors/${item.id}`} className="font-semibold hover:text-orange">
                      {item.name}
                    </Link>
                    <p className="text-xs text-muted">/{item.slug}</p>
                  </div>
                </div>
              </Td>
              <Td>{item.role}</Td>
              <Td>{item.sortOrder}</Td>
              <Td>{item.published ? "Live" : "Hidden"}</Td>
              <Td className="space-x-2">
                <Link to={`/doctors/${item.id}`} className="text-sm font-semibold text-orange">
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
