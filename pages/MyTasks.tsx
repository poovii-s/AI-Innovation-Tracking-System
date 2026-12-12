import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAlia } from '@/context/AppContext';
import { PageHeader, StatusBadge, EmptyState, DemoNote } from '@/components/ui';
import type { Assignment } from '@/types';

export default function MyTasks() {
  const { state, currentUser, addProgress, requestExtension } = useAlia();
  const [selected, setSelected] = useState<Assignment | null>(null);
  const [progress, setProgress] = useState(0);
  const [status, setStatus] = useState<'In Progress' | 'Pending Final Review'>('In Progress');
  const [comment, setComment] = useState('');
  const [error, setError] = useState('');
  const [toast, setToast] = useState('');

  const [extTarget, setExtTarget] = useState<Assignment | null>(null);
  const [extDate, setExtDate] = useState('');
  const [extReason, setExtReason] = useState('');
  const [extError, setExtError] = useState('');

  const myAssignments = useMemo(
    () =>
      state.assignments
        .filter((a) => a.assignedToId === currentUser?.id)
        .sort((a, b) => a.targetDate.localeCompare(b.targetDate)),
    [state.assignments, currentUser]
  );

  const myModificationRequests = useMemo(
    () =>
      currentUser
        ? state.innovations.filter(
            (i) => i.submittedById === currentUser.id && i.status === 'Modifications Requested'
          )
        : [],
    [state.innovations, currentUser]
  );

  const titleOf = (id: string) => state.innovations.find((i) => i.id === id)?.title ?? 'Unknown';
  const today = new Date().toISOString().slice(0, 10);

  const openUpdate = (a: Assignment) => {
    setSelected(a);
    setProgress(a.progress);
    setStatus(a.progress >= 100 ? 'Pending Final Review' : 'In Progress');
    setComment('');
    setError('');
  };

  const submitUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selected || !currentUser) return;
    if (comment.trim().length < 10) {
      setError('Please add a short progress comment (at least 10 characters).');
      return;
    }
    if (status === 'Pending Final Review' && progress < 100) {
      setError('Submitting completion for final review requires 100% progress.');
      return;
    }
    const res = await addProgress({
      assignmentId: selected.id,
      innovationId: selected.innovationId,
      updatedById: currentUser.id,
      updatedByName: currentUser.name,
      progress,
      status,
      comment: comment.trim(),
    });
    if (!res.ok) {
      setError(res.error ?? 'Unable to save progress update.');
      return;
    }
    setToast(
      status === 'Pending Final Review'
        ? `Completion submitted for final review on "${titleOf(selected.innovationId)}". Status remains Pending Final Review until approved.`
        : `Progress updated to ${progress}% for "${titleOf(selected.innovationId)}".`
    );
    setSelected(null);
    setTimeout(() => setToast(''), 5000);
  };

  const openExtension = (a: Assignment) => {
    setExtTarget(a);
    setExtDate('');
    setExtReason('');
    setExtError('');
  };

  const submitExtension = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!extTarget || !currentUser) return;
    const res = await requestExtension(extTarget.id, extDate, extReason, currentUser);
    if (!res.ok) {
      setExtError(res.error ?? 'Unable to request extension.');
      return;
    }
    setToast(`Deadline extension request submitted for "${titleOf(extTarget.innovationId)}".`);
    setExtTarget(null);
    setTimeout(() => setToast(''), 5000);
  };

  return (
    <div>
      <PageHeader title="My Tasks" subtitle="Innovations assigned to you. Keep progress current or submit completion for final review." />

      <DemoNote>
        Update your progress percentage and add comments. Reaching 100% and submitting for final
        review sends your work to an authorized reviewer — status becomes <strong>Completed</strong>{' '}
        only after final approval, which stops all scheduled follow-up reminders.
      </DemoNote>

      {myModificationRequests.length > 0 && (
        <div className="alert alert-warning small d-flex justify-content-between align-items-center gap-2">
          <div>
            <i className="bi bi-pencil-square me-1" />
            You have <strong>{myModificationRequests.length}</strong> innovation(s) with modifications requested.
          </div>
          <Link to="/submit" className="btn btn-sm btn-warning">
            Edit &amp; Resubmit
          </Link>
        </div>
      )}

      {toast && (
        <div className="alert alert-success alert-dismissible small">
          {toast}
          <button className="btn-close" onClick={() => setToast('')} aria-label="Dismiss" />
        </div>
      )}

      <div className="row g-3">
        {myAssignments.map((a) => {
          const late = a.status !== 'Completed' && a.status !== 'Pending Final Review' && a.targetDate < today;
          const history = state.progressUpdates
            .filter((p) => p.assignmentId === a.id)
            .sort((x, y) => y.date.localeCompare(x.date));
          const locked = a.status === 'Completed' || a.status === 'Pending Final Review';
          return (
            <div className="col-lg-6" key={a.id}>
              <div className="alia-card h-100">
                <div className="card-body">
                  <div className="d-flex justify-content-between align-items-start gap-2 mb-2">
                    <div className="min-w-0">
                      <div className="fw-bold text-dark">{titleOf(a.innovationId)}</div>
                      <div className="small text-secondary">Target: {a.targetDate} · Assigned by {a.assignedByName}</div>
                    </div>
                    <div className="flex-shrink-0"><StatusBadge status={late ? 'Overdue' : a.status} /></div>
                  </div>
                  {a.notes && <p className="small text-secondary mb-2"><i className="bi bi-sticky me-1" />{a.notes}</p>}
                  {a.extensionStatus === 'Pending' && (
                    <div className="alert alert-warning py-1 px-2 small mb-2">
                      Extension requested to {a.requestedTargetDate} (Pending review)
                    </div>
                  )}
                  {a.deadlineExtended && (
                    <div className="alert alert-info py-1 px-2 small mb-2">
                      Target extended from {a.originalTargetDate} to {a.targetDate}
                    </div>
                  )}
                  <div className="d-flex justify-content-between small mb-1">
                    <span className="fw-medium text-dark">Progress</span><span className="fw-semibold text-dark">{a.progress}%</span>
                  </div>
                  <div className="progress mb-3">
                    <div
                      className="progress-bar"
                      style={{
                        width: `${a.progress}%`,
                        background: a.status === 'Completed' ? '#2e9e5b' : late ? '#dc3545' : 'var(--alia-blue)',
                      }}
                    />
                  </div>

                  {history.length > 0 && (
                    <div className="timeline mb-3">
                      {history.slice(0, 3).map((u) => (
                        <div key={u.id} className="timeline-item">
                          <div className="small fw-medium text-dark">{u.progress}% · {u.status}</div>
                          <div className="small text-secondary">{u.date}</div>
                          <div className="small">{u.comment}</div>
                        </div>
                      ))}
                    </div>
                  )}

                  <div className="d-flex gap-2 flex-wrap">
                    <button className="btn btn-sm btn-primary" onClick={() => openUpdate(a)} disabled={locked}>
                      <i className="bi bi-arrow-up-circle me-1" />
                      {a.status === 'Completed'
                        ? 'Completed'
                        : a.status === 'Pending Final Review'
                          ? 'Awaiting Final Review'
                          : 'Update Progress'}
                    </button>
                    {!locked && (
                      <button
                        className="btn btn-sm btn-outline-secondary"
                        onClick={() => openExtension(a)}
                        disabled={a.extensionStatus === 'Pending'}
                      >
                        <i className="bi bi-calendar-plus me-1" />
                        {a.extensionStatus === 'Pending' ? 'Extension Pending' : 'Request Extension'}
                      </button>
                    )}
                  </div>
                </div>
              </div>
            </div>
          );
        })}
        {myAssignments.length === 0 && (
          <div className="col-12">
            <div className="alia-card"><EmptyState icon="bi-inbox" message="No innovations assigned to you yet" hint="When a manager assigns an approved innovation to you, it will appear here." /></div>
          </div>
        )}
      </div>

      {selected && (
        <div className="modal d-block" tabIndex={-1} onClick={(e) => { if (e.target === e.currentTarget) setSelected(null); }}>
          <div className="modal-dialog modal-dialog-centered">
            <div className="modal-content">
              <form onSubmit={submitUpdate} noValidate>
                <div className="modal-header">
                  <h6 className="modal-title fw-bold">Update Progress</h6>
                  <button type="button" className="btn-close" onClick={() => setSelected(null)} aria-label="Close" />
                </div>
                <div className="modal-body">
                  <p className="small text-secondary">{titleOf(selected.innovationId)} · Target {selected.targetDate}</p>
                  <div className="mb-3">
                    <label className="form-label" htmlFor="p-range">Progress: {progress}%</label>
                    <input id="p-range" type="range" className="form-range" min={0} max={100} step={5} value={progress} onChange={(e) => { setProgress(Number(e.target.value)); setError(''); }} />
                    <div className="progress"><div className="progress-bar" style={{ width: `${progress}%`, background: 'var(--alia-blue)' }} /></div>
                  </div>
                  <div className="mb-3">
                    <label className="form-label" htmlFor="p-status">Current Status</label>
                    <select id="p-status" className="form-select" value={status} onChange={(e) => { setStatus(e.target.value as 'In Progress' | 'Pending Final Review'); setError(''); }}>
                      <option value="In Progress">In Progress</option>
                      <option value="Pending Final Review">Completed – Submit for Final Review</option>
                    </select>
                  </div>
                  <div className="mb-1">
                    <label className="form-label" htmlFor="p-comment">Progress Comment *</label>
                    <textarea id="p-comment" rows={3} className={`form-control${error ? ' is-invalid' : ''}`} placeholder="What has been done since the last update?" value={comment} onChange={(e) => { setComment(e.target.value); setError(''); }} />
                    {error && <div className="invalid-feedback">{error}</div>}
                  </div>
                </div>
                <div className="modal-footer">
                  <button type="button" className="btn btn-outline-secondary" onClick={() => setSelected(null)}>Cancel</button>
                  <button type="submit" className="btn btn-primary">Save Update</button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {extTarget && (
        <div className="modal d-block" tabIndex={-1} onClick={(e) => { if (e.target === e.currentTarget) setExtTarget(null); }}>
          <div className="modal-dialog modal-dialog-centered">
            <div className="modal-content">
              <form onSubmit={submitExtension} noValidate>
                <div className="modal-header">
                  <h6 className="modal-title fw-bold">Request Deadline Extension</h6>
                  <button type="button" className="btn-close" onClick={() => setExtTarget(null)} aria-label="Close" />
                </div>
                <div className="modal-body">
                  <p className="small text-secondary">{titleOf(extTarget.innovationId)} · Current Target: {extTarget.targetDate}</p>
                  {extError && <div className="alert alert-danger small">{extError}</div>}
                  <div className="mb-3">
                    <label className="form-label" htmlFor="ext-date">Requested Target Date *</label>
                    <input id="ext-date" type="date" className="form-control" value={extDate} onChange={(e) => { setExtDate(e.target.value); setExtError(''); }} />
                  </div>
                  <div className="mb-0">
                    <label className="form-label" htmlFor="ext-reason">Reason *</label>
                    <textarea id="ext-reason" rows={3} className="form-control" placeholder="Explain why an extension is needed…" value={extReason} onChange={(e) => { setExtReason(e.target.value); setExtError(''); }} />
                  </div>
                </div>
                <div className="modal-footer">
                  <button type="button" className="btn btn-outline-secondary" onClick={() => setExtTarget(null)}>Cancel</button>
                  <button type="submit" className="btn btn-primary">Submit Request</button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
