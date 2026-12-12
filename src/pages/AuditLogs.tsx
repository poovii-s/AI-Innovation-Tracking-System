import { useMemo, useState } from 'react';
import { useAlia } from '@/context/AppContext';
import { PageHeader, EmptyState, StatCard } from '@/components/ui';

export default function AuditLogs() {
  const { state } = useAlia();
  const [search, setSearch] = useState('');
  const [entityType, setEntityType] = useState('');

  const logs = useMemo(() => state.auditLogs ?? [], [state.auditLogs]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return logs
      .filter(
        (l) =>
          (!q ||
            l.action.toLowerCase().includes(q) ||
            l.actorName.toLowerCase().includes(q) ||
            l.entityId.toLowerCase().includes(q) ||
            l.details.toLowerCase().includes(q)) &&
          (!entityType || l.entityType === entityType)
      )
      .sort((a, b) => b.timestamp.localeCompare(a.timestamp));
  }, [logs, search, entityType]);

  return (
    <div>
      <PageHeader
        title="Audit Logs"
        subtitle="System activity history across submissions, approvals, assignments, reminders, and administration."
      />

      <div className="row g-3 mb-4">
        <div className="col-6 col-lg-3">
          <StatCard icon="bi-journal-text" label="Total Events" value={logs.length} color="#1a6fe0" bg="#e7f0fd" />
        </div>
        <div className="col-6 col-lg-3">
          <StatCard
            icon="bi-lightbulb"
            label="Innovation Events"
            value={logs.filter((l) => l.entityType === 'Innovation').length}
            color="#15803d"
            bg="#e6f6eb"
          />
        </div>
        <div className="col-6 col-lg-3">
          <StatCard
            icon="bi-person-check"
            label="Assignment & Progress"
            value={logs.filter((l) => l.entityType === 'Assignment' || l.entityType === 'Progress').length}
            color="#b45309"
            bg="#fef3e2"
          />
        </div>
        <div className="col-6 col-lg-3">
          <StatCard
            icon="bi-shield-lock"
            label="Admin & Auth"
            value={logs.filter((l) => l.entityType === 'User' || l.entityType === 'Settings' || l.entityType === 'Auth').length}
            color="#0f3f80"
            bg="#e2ebf8"
          />
        </div>
      </div>

      <div className="alia-card mb-3">
        <div className="card-body py-3">
          <div className="row g-2 align-items-center">
            <div className="col-12 col-md-6">
              <div className="position-relative">
                <i className="bi bi-search position-absolute top-50 start-0 translate-middle-y ms-3 text-secondary" />
                <input
                  className="form-control ps-5"
                  placeholder="Search by actor, action, ID, or details…"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
              </div>
            </div>
            <div className="col-8 col-md-4">
              <select
                className="form-select"
                value={entityType}
                onChange={(e) => setEntityType(e.target.value)}
                aria-label="Filter by entity type"
              >
                <option value="">All Categories</option>
                {['Auth', 'Innovation', 'Assignment', 'Progress', 'Notification', 'User', 'Settings'].map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </div>
            <div className="col-4 col-md-2">
              <span className="alia-count-pill">{filtered.length} logs</span>
            </div>
          </div>
        </div>
      </div>

      <div className="alia-card">
        <div className="table-responsive">
          <table className="table table-hover mb-0">
            <thead>
              <tr>
                <th>ID</th>
                <th>Timestamp</th>
                <th>Actor</th>
                <th>Category</th>
                <th>Action</th>
                <th>Entity</th>
                <th>Details</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((l) => (
                <tr key={l.id}>
                  <td className="small text-secondary text-nowrap">{l.id}</td>
                  <td className="small text-nowrap">{l.timestamp.replace('T', ' ')}</td>
                  <td className="text-nowrap">
                    <div className="small fw-medium text-dark">{l.actorName}</div>
                    <div className="text-secondary" style={{ fontSize: '0.72rem' }}>
                      {l.actorRole}
                    </div>
                  </td>
                  <td className="text-nowrap">
                    <span className="badge badge-status bg-light text-dark border">{l.entityType}</span>
                  </td>
                  <td className="small fw-semibold text-primary text-nowrap">{l.action}</td>
                  <td className="small text-nowrap">
                    <code>{l.entityId}</code>
                  </td>
                  <td className="small" style={{ minWidth: 220 }}>
                    {l.details}
                  </td>
                </tr>
              ))}
              {filtered.length === 0 && (
                <tr>
                  <td colSpan={7}>
                    <EmptyState icon="bi-journal-text" message="No audit logs match your filters" />
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
