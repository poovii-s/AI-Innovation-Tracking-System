import { useMemo, useState } from 'react';
import { useAlia } from '@/context/AppContext';
import { PageHeader, StatusBadge, EmptyState } from '@/components/ui';
import { TOWERS } from '@/components/towers';
import type { Innovation } from '@/types';

export function InnovationDetail({ innovation }: { innovation: Innovation }) {
  const { state } = useAlia();
  const assignment = state.assignments.find((a) => a.innovationId === innovation.id);
  const updates = state.progressUpdates
    .filter((p) => p.innovationId === innovation.id)
    .sort((a, b) => b.date.localeCompare(a.date));

  return (
    <div>
      <div className="mb-3 d-flex justify-content-between align-items-start gap-2">
        <div className="min-w-0">
          <h5 className="fw-bold text-dark mb-1">{innovation.title}</h5>
          <div className="small text-secondary">
            {innovation.id} · Submitted by {innovation.submittedByName} on {innovation.submissionDate} · {innovation.tower} · Priority: <strong className="text-dark">{innovation.priority ?? 'Medium'}</strong>
          </div>
        </div>
        <div className="flex-shrink-0"><StatusBadge status={innovation.status} /></div>
      </div>

      <div className="row g-3">
        <div className="col-md-6">
          <div className="alia-card h-100"><div className="card-header py-2">Description</div><div className="card-body py-3 small">{innovation.description}</div></div>
        </div>
        <div className="col-md-6">
          <div className="alia-card h-100"><div className="card-header py-2">Problem Statement</div><div className="card-body py-3 small">{innovation.problemStatement}</div></div>
        </div>
        <div className="col-md-6">
          <div className="alia-card h-100"><div className="card-header py-2">Proposed Solution</div><div className="card-body py-3 small">{innovation.proposedSolution}</div></div>
        </div>
        <div className="col-md-6">
          <div className="alia-card h-100"><div className="card-header py-2">Expected Benefits</div><div className="card-body py-3 small">{innovation.expectedBenefits}</div></div>
        </div>
      </div>

      {innovation.approvalNote && (
        <div className={`alert ${innovation.status === 'Rejected' ? 'alert-danger' : 'alert-warning'} small mt-3 mb-0`}>
          <strong>{innovation.status === 'Rejected' ? 'Rejection reason' : 'Review note'}:</strong> {innovation.approvalNote}
          {innovation.reviewedByName && <span className="text-secondary"> — {innovation.reviewedByName}{innovation.reviewedDate ? `, ${innovation.reviewedDate}` : ''}</span>}
        </div>
      )}

      {assignment && (
        <div className="alia-card mt-3">
          <div className="card-header py-2">Assignment &amp; Progress</div>
          <div className="card-body py-3">
            <div className="row g-3 mb-3">
              <div className="col-sm-3"><div className="text-secondary" style={{ fontSize: '0.72rem' }}>Assigned To</div><div className="small fw-medium text-dark">{assignment.assignedToName}</div></div>
              <div className="col-sm-3"><div className="text-secondary" style={{ fontSize: '0.72rem' }}>Assigned By</div><div className="small fw-medium text-dark">{assignment.assignedByName}</div></div>
              <div className="col-sm-3"><div className="text-secondary" style={{ fontSize: '0.72rem' }}>Target Date</div><div className="small fw-medium text-dark">{assignment.targetDate}</div></div>
              <div className="col-sm-3"><div className="text-secondary" style={{ fontSize: '0.72rem' }}>Status</div><div><StatusBadge status={assignment.status} /></div></div>
            </div>
            <div className="d-flex justify-content-between small mb-1">
              <span className="fw-medium text-dark">Progress</span><span className="fw-semibold text-dark">{assignment.progress}%</span>
            </div>
            <div className="progress"><div className="progress-bar" style={{ width: `${assignment.progress}%`, background: 'var(--alia-blue)' }} /></div>
            {assignment.notes && <div className="small text-secondary mt-2"><i className="bi bi-sticky me-1" />{assignment.notes}</div>}
            {updates.length > 0 && (
              <div className="timeline mt-3">
                {updates.map((u) => (
                  <div key={u.id} className="timeline-item">
                    <div className="small fw-medium text-dark">{u.progress}% · {u.status}</div>
                    <div className="small text-secondary">{u.date} · {u.updatedByName}</div>
                    <div className="small">{u.comment}</div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export default function InnovationsList() {
  const { state } = useAlia();
  const towers = state.towers?.length ? state.towers : [...TOWERS];
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');
  const [tower, setTower] = useState('');
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const selected = useMemo(
    () => (selectedId ? state.innovations.find((i) => i.id === selectedId) ?? null : null),
    [state.innovations, selectedId]
  );

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return state.innovations
      .filter((i) =>
        (!q || i.title.toLowerCase().includes(q) || i.submittedByName.toLowerCase().includes(q) || i.id.toLowerCase().includes(q)) &&
        (!status || i.status === status) &&
        (!tower || i.tower === tower)
      )
      .sort((a, b) => b.submissionDate.localeCompare(a.submissionDate));
  }, [state.innovations, search, status, tower]);

  const assignmentFor = (id: string) => state.assignments.find((a) => a.innovationId === id);

  return (
    <div>
      <PageHeader title="All Innovations" subtitle="Search, filter, and review every innovation submitted across the organization." />

      <div className="alia-card mb-3">
        <div className="card-body py-3">
          <div className="row g-2 align-items-center">
            <div className="col-12 col-md-5">
              <div className="position-relative">
                <i className="bi bi-search position-absolute top-50 start-0 translate-middle-y ms-3 text-secondary" />
                <input
                  className="form-control ps-5"
                  placeholder="Search by title, submitter, or ID…"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
              </div>
            </div>
            <div className="col-6 col-md-3">
              <select className="form-select" value={status} onChange={(e) => setStatus(e.target.value)} aria-label="Filter by status">
                <option value="">All Statuses</option>
                {[...new Set(state.innovations.map((i) => i.status))].sort().map((s) => <option key={s} value={s}>{s}</option>)}
              </select>
            </div>
            <div className="col-6 col-md-3">
              <select className="form-select" value={tower} onChange={(e) => setTower(e.target.value)} aria-label="Filter by tower">
                <option value="">All Towers</option>
                {towers.map((t) => <option key={t} value={t}>{t}</option>)}
              </select>
            </div>
            <div className="col-12 col-md-1">
              <span className="alia-count-pill">{filtered.length}</span>
            </div>
          </div>
        </div>
      </div>

      <div className="alia-card">
        <div className="table-responsive">
          <table className="table table-hover mb-0">
            <thead>
              <tr>
                <th>Innovation</th><th>Tower</th><th>Priority</th><th>Submitter</th><th>Submitted</th><th>Assigned To</th><th>Target Date</th><th>Progress</th><th>Status</th><th />
              </tr>
            </thead>
            <tbody>
              {filtered.map((i) => {
                const a = assignmentFor(i.id);
                return (
                  <tr key={i.id}>
                    <td>
                      <div className="fw-medium text-dark text-truncate" style={{ maxWidth: 230 }}>{i.title}</div>
                      <div className="small text-secondary text-nowrap">{i.id}</div>
                    </td>
                    <td className="small text-nowrap">{i.tower}</td>
                    <td className="small text-nowrap">{i.priority ?? 'Medium'}</td>
                    <td className="small text-nowrap">{i.submittedByName}</td>
                    <td className="small text-nowrap">{i.submissionDate}</td>
                    <td className="small text-nowrap">{a?.assignedToName ?? '—'}</td>
                    <td className="small text-nowrap">{a?.targetDate ?? '—'}</td>
                    <td style={{ minWidth: 110 }}>
                      {a ? (
                        <>
                          <div className="progress"><div className="progress-bar" style={{ width: `${a.progress}%`, background: 'var(--alia-blue)' }} /></div>
                          <div className="small text-secondary mt-1">{a.progress}%</div>
                        </>
                      ) : '—'}
                    </td>
                    <td className="text-nowrap"><StatusBadge status={i.status} /></td>
                    <td className="text-end text-nowrap">
                      <button className="btn btn-sm btn-outline-primary" onClick={() => setSelectedId(i.id)}>Details</button>
                    </td>
                  </tr>
                );
              })}
              {filtered.length === 0 && (
                <tr><td colSpan={10}><EmptyState icon="bi-search" message="No innovations match your filters" hint="Try adjusting the search text or filters." /></td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {selected && (
        <div className="modal d-block" tabIndex={-1} onClick={(e) => { if (e.target === e.currentTarget) setSelectedId(null); }}>
          <div className="modal-dialog modal-xl modal-dialog-scrollable modal-dialog-centered">
            <div className="modal-content">
              <div className="modal-header">
                <h6 className="modal-title fw-bold">Innovation Details</h6>
                <button className="btn-close" onClick={() => setSelectedId(null)} aria-label="Close" />
              </div>
              <div className="modal-body"><InnovationDetail innovation={selected} /></div>
              <div className="modal-footer">
                <button className="btn btn-outline-secondary" onClick={() => setSelectedId(null)}>Close</button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
