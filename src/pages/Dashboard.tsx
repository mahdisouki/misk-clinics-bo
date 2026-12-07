import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api, formatDate } from "../api";
import type { ConsultationRequest, Stats } from "../types";
import { Card, ErrorBanner, PageHeader } from "../ui";

export function DashboardPage() {
  const [stats, setStats] = useState<Stats | null>(null);
  const [requests, setRequests] = useState<ConsultationRequest[]>([]);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    Promise.all([api<Stats>("/admin/stats"), api<ConsultationRequest[]>("/admin/requests")])
      .then(([nextStats, nextRequests]) => {
        setStats(nextStats);
        setRequests(nextRequests.slice(0, 8));
      })
      .catch((err: unknown) => {
        setError(err instanceof Error ? err.message : "Failed to load dashboard");
      });
  }, []);

  return (
    <div>
      <PageHeader title="Dashboard" />
      <ErrorBanner message={error} />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <Stat label="New requests" value={stats?.newRequests} to="/requests" />
        <Stat label="All requests" value={stats?.requests} to="/requests" />
        <Stat label="Blog posts" value={stats?.posts} to="/posts" />
        <Stat label="Doctors" value={stats?.doctors} to="/doctors" />
        <Stat label="FAQs" value={stats?.faqs} to="/faqs" />
        <Stat label="Reviews" value={stats?.reviews} to="/reviews" />
      </div>
      <h2 className="mt-8 mb-3 text-lg font-semibold">Latest requests</h2>
      <Card>
        {requests.length === 0 ? (
          <p className="text-sm text-muted">No requests yet.</p>
        ) : (
          <ul className="divide-y divide-line">
            {requests.map((item) => (
              <li key={item.id} className="flex flex-wrap items-center justify-between gap-2 py-3 text-sm">
                <div>
                  <p className="font-semibold">{item.name}</p>
                  <p className="text-muted">
                    {item.email} · {item.countryCode} {item.phone}
                  </p>
                </div>
                <div className="text-right">
                  <span className="rounded-full bg-soft px-2 py-1 text-xs capitalize">{item.status}</span>
                  <p className="mt-1 text-xs text-muted">{formatDate(item.createdAt)}</p>
                </div>
              </li>
            ))}
          </ul>
        )}
        <Link to="/requests" className="mt-3 inline-block text-sm font-semibold text-orange">
          View all requests
        </Link>
      </Card>
    </div>
  );
}

function Stat({ label, value, to }: { label: string; value?: number; to: string }) {
  return (
    <Link to={to}>
      <Card>
        <p className="text-xs tracking-wide text-muted uppercase">{label}</p>
        <p className="mt-2 text-3xl font-bold text-navy">{value ?? "—"}</p>
      </Card>
    </Link>
  );
}
