import { useEffect, useState } from "react";
import { api, formatDate } from "../api";
import type { ConsultationRequest, RequestStatus } from "../types";
import { Button, ErrorBanner, Input, PageHeader, Select, Table, Td, Th } from "../ui";

const statuses: Array<RequestStatus | "all"> = ["all", "new", "contacted", "closed"];

export function RequestsPage() {
  const [items, setItems] = useState<ConsultationRequest[]>([]);
  const [status, setStatus] = useState<RequestStatus | "all">("all");
  const [q, setQ] = useState("");
  const [error, setError] = useState<string | null>(null);

  async function load(nextStatus = status, nextQ = q) {
    const params = new URLSearchParams();
    if (nextStatus !== "all") params.set("status", nextStatus);
    if (nextQ.trim()) params.set("q", nextQ.trim());
    const qs = params.toString();
    const data = await api<ConsultationRequest[]>(`/admin/requests${qs ? `?${qs}` : ""}`);
    setItems(data);
  }

  useEffect(() => {
    load().catch((err: unknown) => {
      setError(err instanceof Error ? err.message : "Failed to load requests");
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function updateStatus(id: string, next: RequestStatus) {
    setError(null);
    try {
      await api(`/admin/requests/${id}`, {
        method: "PATCH",
        body: JSON.stringify({ status: next }),
      });
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to update request");
    }
  }

  async function remove(id: string) {
    if (!window.confirm("Delete this request?")) return;
    setError(null);
    try {
      await api(`/admin/requests/${id}`, { method: "DELETE" });
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to delete request");
    }
  }

  return (
    <div>
      <PageHeader title="Consultation requests" />
      <ErrorBanner message={error} />
      <div className="mb-4 flex flex-wrap gap-2">
        {statuses.map((item) => (
          <button
            key={item}
            type="button"
            onClick={() => {
              setStatus(item);
              load(item, q).catch((err: unknown) => {
                setError(err instanceof Error ? err.message : "Failed to load requests");
              });
            }}
            className={`rounded-full px-4 py-1.5 text-sm capitalize ${
              status === item ? "bg-navy text-white" : "bg-white text-navy"
            }`}
          >
            {item}
          </button>
        ))}
        <form
          className="ml-auto flex gap-2"
          onSubmit={(e) => {
            e.preventDefault();
            load(status, q).catch((err: unknown) => {
              setError(err instanceof Error ? err.message : "Failed to load requests");
            });
          }}
        >
          <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search name, email, phone" />
          <Button type="submit" tone="ghost">
            Search
          </Button>
        </form>
      </div>
      <Table>
        <thead>
          <tr>
            <Th>Received</Th>
            <Th>Patient</Th>
            <Th>Contact</Th>
            <Th>Message</Th>
            <Th>Status</Th>
            <Th>Actions</Th>
          </tr>
        </thead>
        <tbody>
          {items.map((item) => (
            <tr key={item.id}>
              <Td>{formatDate(item.createdAt)}</Td>
              <Td>
                <p className="font-semibold">{item.name}</p>
                <p className="text-xs text-muted">{item.source}</p>
              </Td>
              <Td>
                <p>{item.email}</p>
                <p>
                  {item.countryCode} {item.phone}
                </p>
              </Td>
              <Td className="max-w-xs">{item.message || "—"}</Td>
              <Td>
                <Select
                  className="min-w-[130px]"
                  value={item.status}
                  onChange={(e) => updateStatus(item.id, e.target.value as RequestStatus)}
                >
                  <option value="new">new</option>
                  <option value="contacted">contacted</option>
                  <option value="closed">closed</option>
                </Select>
              </Td>
              <Td>
                <Button tone="danger" onClick={() => remove(item.id)}>
                  Delete
                </Button>
              </Td>
            </tr>
          ))}
        </tbody>
      </Table>
      {items.length === 0 ? <p className="mt-4 text-sm text-muted">No requests match this filter.</p> : null}
    </div>
  );
}
