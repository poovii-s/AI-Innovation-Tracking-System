import { useMemo, useState } from 'react';
import { useAlia } from '@/context/AppContext';
import { PageHeader, StatusBadge, EmptyState, DemoNote } from '@/components/ui';
import { TOWERS } from '@/components/towers';
import type { Innovation } from '@/types';

const REVIEWABLE: Innovation['status'][] = ['Pending Approval', 'Submitted'];

const PRIORITY_STYLE: Record<string, string> = {
  High: 'bg-danger-subtle text-danger-emphasis',
  Medium: 'bg-warning-subtle text-warning-emphasis',
  Low: 'bg-secondary-subtle text-secondary-emphasis',
};

export default function Approvals() {
  const { state, currentUser, reviewInnovation, reviewCompletion } = useAlia();
  const [towerFilter, setTowerFilter] = useState('');
  const [search, setSearch] = useState('');
  const [review, setReview] = useState<{
    innovation: Innovation;
    mode: 'initial' | 'completion';
    action: 'approve' | 'reject' | 'modify' | 'rework';
  } | null>(null);
  const [note, setNote] = useState('');
  const [error, setError] = useState('');
  const [toast, setToast] = useState('');

  const canReviewInitial = currentUser?.role === 'Tower Lead' || currentUser?.role === 'Super Admin';
  const canReviewCompletion = ['Tower Lead', 'Innovation Manager', 'Super Admin'].includes(currentUser?.role ?? '');
  const towers = state.towers?.length ? state.towers : [...TOWERS];

  const pending = useMemo(() => {
    const q = search.trim().toLowerCase();
    return state.innovations
      .filter((i) => REVIEWABLE.includes(i.status))
      .filter((i) => !towerFilter || i.tower === towerFilter)
      .filter((i) => !q || i.title.toLowerCase().includes(q) || i.submittedByName.toLowerCase().includes(q))
      .sort((a, b) => a.submissionDate.localeCompare(b.submissionDate));
  }, [state.innovations, towerFilter, search]);

  const pendingCompletion = useMemo(() => {
    const q = search.trim().toLowerCase();
    return state.innovations
      .filter((i) => i.status === 'Pending Final Review')
      .filter((i) => !towerFilter || i.tower === towerFilter)
      .filter((i) => !q || i.title.toLowerCase().includes(q) || i.submittedByName.toLowerCase().includes(q));
  }, [state.innovations, towerFilter, search]);

  const reviewed = useMemo(
    () =>
      state.innovations
        .filter((i) => ['Approved', 'Rejected', 'Modifications Requested', 'Completed'].includes(i.status) && (i.reviewedDate || i.completionApprovedDate))
        .sort((a, b) => (b.completionApprovedDate ?? b.reviewedDate ?? '').localeCompare(a.completionApprovedDate ?? a.reviewedDate ?? ''))
        .slice(0, 8),
    [state.innovations]
  );

  const openInitialReview = (innovation: Innovation, action: 'approve' | 'reject' | 'modify') => {
    setReview({ innovation, mode: 'initial', action });
    setNote(action === 'approve' ? 'Approved for assignment.' : '');
    setError('');
  };

  const openCompletionReview = (innovation: Innovation, action: 'approve' | 'rework') => {
    setReview({ innovation, mode: 'completion', action });
    setNote(action === 'approve' ? 'Final deliverables verified and approved.' : '');
    setError('');
  };

  const confirmReview = async () => {
    if (!review || !currentUser) return;

    if (review.mode === 'initial') {
      const action = review.action as 'approve' | 'reject' | 'modify';
      if (action !== 'approve' && note.trim().length < 10) {
        setError('Please provide a clear note (at least 10 characters) so the submitter knows what to change or why it was rejected.');
        return;
      }
      const res = await reviewInnovation(review.innovation.id, action, note.trim(), currentUser);
      if (!res.ok) {
        setError(res.error ?? 'Unable to save review decision.');
        return;
      }
      setToast(
        action === 'approve'
          ? `"${review.innovation.title}" approved and made available for assignment.`
          : action === 'reject'
            ? `"${review.innovation.title}" rejected. The rejection reason is saved with the innovation.`
            : `Modification request sent for "${review.innovation.title}".`
      );
    } else {
      const action = review.action as 'approve' | 'rework';
      if (action === 'rework' && note.trim().length < 10) {
        setError('Please provide clear rework instructions (at least 10 characters).');
        return;
      }
      const res = await reviewCompletion(review.innovation.id, action, note.trim(), currentUser);
      if (!res.ok) {
        setError(res.error ?? 'Unable to complete final review.');
        return;
      }
      setToast(
        action === 'approve'
          ? `"${review.innovation.title}" approved as Completed. All follow-up reminders have been stopped.`
          : `Rework requested for "${review.innovation.title}". Returned to assignee.`
      );
    }

    setReview(null);
    setTimeout(() => setToast(''), 5000);
  };

  return (
    <div>
      <PageHeader title="Pending Approvals" subtitle="Review submitted innovations and final completion requests." />

      {!canReviewInitial && (
        <div className="alert alert-warning small">
          <i className="bi bi-lock me-1" />
          Your role ({currentUser?.role}) has read-only access to initial submission reviews. Tower Leads and Super Admins review new submissions; Tower Leads, Innovation Managers, and Super Admins can review final completions.
        </div>
      )}
      <DemoNote>
        Approving a submission makes it available for assignment. Final completion requests remain{' '}
        <strong>Pending Final Review</strong> until an authorized reviewer approves completion (which
        marks the innovation <strong>Completed</strong> and stops all reminders) or requests rework.
      </DemoNote>

      {toast && (
        <div className="alert alert-success alert-dismissible small">
          <i className="bi bi-check2-circle me-1" />{toast}
          <button className="btn-close" onClick={() => setToast('')} aria-label="Dismiss" />
        </div>
      )}

      <div className="alia-card mb-3">
        <div className="card-body py-3">
          <div className="row g-2 align-items-center">
            <div className="col-12 col-md-5">
              <div className="position-relative">
                <i className="bi bi-search position-absolute top-50 start-0 translate-middle-y ms-3 text-secondary" />
                <input className="form-control ps-5" placeholder="Search pending innovations…" value={search} onChange={(e) => setSearch(e.target.value)} />
              </div>
            </div>
            <div className="col-8 col-md-4">
              <select className="form-select" value={towerFilter} onChange={(e) => setTowerFilter(e.target.value)} aria-label="Filter by tower">
                <option value="">All Towers</option>
                {towers.map((t) => <option key={t} value={t}>{t}</option>)}
              </select>
            </div>
            <div className="col-4 col-md-3 d-flex align-items-center gap-2">
              {currentUser?.role === 'Tower Lead' && (
                <button
                  type="button"
                  className={`btn btn-sm text-nowrap ${towerFilter === currentUser.tower ? 'btn-primary' : 'btn-outline-secondary'}`}
                  onClick={() => setTowerFilter((prev) => (prev === currentUser.tower ? '' : currentUser.tower))}
                  title={`Filter to ${currentUser.tower}`}
                >
                  My Tower
                </button>
              )}
              <span className="alia-count-pill">
                {pending.length + pendingCompletion.length} pending
              </span>
            </div>
          </div>
        </div>
      </div>

      {pendingCompletion.length > 0 && (
        <div className="mb-4">
          <h6 className="fw-bold text-dark mb-2">
            <i className="bi bi-patch-check me-1 text-info" />Pending Final Completion Reviews ({pendingCompletion.length})
          </h6>
          <div className="row g-3">
            {pendingCompletion.map((i) => {
              const assignment = state.assignments.find((a) => a.innovationId === i.id);
              const latestUpdate = state.progressUpdates
                .filter((p) => p.innovationId === i.id)
                .sort((a, b) => b.date.localeCompare(a.date))[0];
              return (
                <div className="col-lg-6" key={i.id}>
                  <div className="alia-card h-100 border-info-subtle">
                    <div className="card-body d-flex flex-column">
                      <div className="d-flex justify-content-between align-items-start gap-2 mb-2">
                        <div className="min-w-0">
                          <div className="fw-bold text-dark">{i.title}</div>
                          <div className="small text-secondary">
                            {i.id} · {i.tower} · Assigned to {assignment?.assignedToName ?? '—'}
                          </div>
                        </div>
                        <div className="flex-shrink-0"><StatusBadge status={i.status} /></div>
                      </div>
                      {latestUpdate && (
                        <p className="small text-secondary mb-2">
                          <strong className="text-dark">Completion Note ({latestUpdate.date}):</strong> {latestUpdate.comment}
                        </p>
                      )}
                      <div className="d-flex flex-wrap gap-2 mt-auto pt-2">
                        <button
                          className="btn btn-sm btn-success"
                          disabled={!canReviewCompletion}
                          onClick={() => openCompletionReview(i, 'approve')}
                        >
                          <i className="bi bi-check2-circle me-1" />Approve Completion
                        </button>
                        <button
                          className="btn btn-sm btn-outline-warning"
                          disabled={!canReviewCompletion}
                          onClick={() => openCompletionReview(i, 'rework')}
                        >
                          <i className="bi bi-arrow-counterclockwise me-1" />Request Rework
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      <div className="row g-3 mb-4">
        {pending.map((i) => (
          <div className="col-lg-6" key={i.id}>
            <div className="alia-card h-100">
              <div className="card-body d-flex flex-column">
                <div className="d-flex justify-content-between align-items-start gap-2 mb-2">
                  <div className="min-w-0">
                    <div className="fw-bold text-dark">{i.title}</div>
                    <div className="small text-secondary d-flex flex-wrap align-items-center gap-1 mt-1">
                      <span>{i.id} · {i.tower} · {i.submissionDate}</span>
                      {i.priority && (
                        <span className={`badge badge-status ${PRIORITY_STYLE[i.priority] ?? 'bg-light text-dark'}`}>
                          {i.priority}
                        </span>
                      )}
                      {i.resubmittedDate && <span className="text-primary fw-medium">· Resubmitted {i.resubmittedDate}</span>}
                    </div>
                  </div>
                  <div className="flex-shrink-0"><StatusBadge status={i.status} /></div>
                </div>
                <p className="small text-secondary mb-1 line-clamp-2"><strong className="text-dark">Problem:</strong> {i.problemStatement}</p>
                <p className="small text-secondary mb-0 line-clamp-2"><strong className="text-dark">Solution:</strong> {i.proposedSolution}</p>
                <div className="d-flex flex-wrap gap-2 mt-auto pt-3">
                  <button className="btn btn-sm btn-primary" disabled={!canReviewInitial} onClick={() => openInitialReview(i, 'approve')}>
                    <i className="bi bi-check2 me-1" />Approve
                  </button>
                  <button className="btn btn-sm btn-outline-danger" disabled={!canReviewInitial} onClick={() => openInitialReview(i, 'reject')}>
                    <i className="bi bi-x-lg me-1" />Reject
                  </button>
                  <button className="btn btn-sm btn-outline-secondary" disabled={!canReviewInitial} onClick={() => openInitialReview(i, 'modify')}>
                    <i className="bi bi-pencil me-1" />Request Changes
                  </button>
                </div>
              </div>
            </div>
          </div>
        ))}
        {pending.length === 0 && (
          <div className="col-12"><div className="alia-card"><EmptyState icon="bi-clipboard-check" message="No innovations awaiting initial approval" hint="New or resubmitted ideas will appear here." /></div></div>
        )}
      </div>

      <div className="alia-card">
        <div className="card-header">Recent Review Decisions</div>
        <div className="table-responsive">
          <table className="table table-hover mb-0">
            <thead><tr><th>Innovation</th><th>Decision</th><th>Reviewed By</th><th>Date</th><th>Note</th></tr></thead>
            <tbody>
              {reviewed.map((i) => (
                <tr key={i.id}>
                  <td className="small fw-medium text-dark" style={{ minWidth: 180 }}>
                    <div className="text-truncate" style={{ maxWidth: 260 }}>{i.title}</div>
                  </td>
                  <td className="text-nowrap"><StatusBadge status={i.status} /></td>
                  <td className="small text-nowrap">{i.completionApprovedByName ?? i.reviewedByName ?? '—'}</td>
                  <td className="small text-nowrap">{i.completionApprovedDate ?? i.reviewedDate ?? '—'}</td>
                  <td className="small text-truncate" style={{ maxWidth: 280 }}>{i.approvalNote ?? '—'}</td>
                </tr>
              ))}
              {reviewed.length === 0 && <tr><td colSpan={5}><EmptyState icon="bi-inbox" message="No reviews recorded yet" /></td></tr>}
            </tbody>
          </table>
        </div>
      </div>

      {review && (
        <div className="modal d-block" tabIndex={-1} onClick={(e) => { if (e.target === e.currentTarget) setReview(null); }}>
          <div className="modal-dialog modal-dialog-centered">
            <div className="modal-content">
              <div className="modal-header">
                <h6 className="modal-title fw-bold">
                  {review.mode === 'completion'
                    ? review.action === 'approve'
                      ? 'Approve Final Completion'
                      : 'Request Rework'
                    : review.action === 'approve'
                      ? 'Approve Innovation'
                      : review.action === 'reject'
                        ? 'Reject Innovation'
                        : 'Request Modifications'}
                </h6>
                <button className="btn-close" onClick={() => setReview(null)} aria-label="Close" />
              </div>
              <div className="modal-body">
                <p className="small text-secondary">
                  <strong className="text-dark">{review.innovation.title}</strong> — {review.innovation.tower}
                </p>
                <label className="form-label" htmlFor="review-note">
                  Review note {review.action !== 'approve' ? '*' : '(optional)'}
                </label>
                <textarea
                  id="review-note"
                  rows={4}
                  className={`form-control${error ? ' is-invalid' : ''}`}
                  placeholder={
                    review.action === 'approve'
                      ? 'Optional approval comment…'
                      : review.action === 'reject'
                        ? 'Explain why this innovation is rejected…'
                        : review.action === 'rework'
                          ? 'Describe what rework is needed before final approval…'
                          : 'Describe what should be changed before resubmission…'
                  }
                  value={note}
                  onChange={(e) => { setNote(e.target.value); setError(''); }}
                />
                {error && <div className="invalid-feedback d-block">{error}</div>}
              </div>
              <div className="modal-footer">
                <button className="btn btn-outline-secondary" onClick={() => setReview(null)}>Cancel</button>
                <button
                  className={`btn ${review.action === 'approve' ? 'btn-primary' : review.action === 'reject' ? 'btn-danger' : 'btn-warning'}`}
                  onClick={confirmReview}
                >
                  Confirm {review.action === 'approve' ? 'Approval' : review.action === 'reject' ? 'Rejection' : review.action === 'rework' ? 'Rework Request' : 'Request'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
