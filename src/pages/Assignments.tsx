import { useMemo, useState } from 'react';
import { useAlia } from '@/context/AppContext';
import { PageHeader, StatusBadge, EmptyState, DemoNote } from '@/components/ui';
import type { Assignment } from '@/types';

export default function Assignments() {
  const { state, currentUser, addAssignment, reassignAssignment, reviewExtension, reviewCompletion } = useAlia();
  const [showForm, setShowForm] = useState(false);
  const [innovationId, setInnovationId] = useState('');
  const [assignedToId, setAssignedToId] = useState('');
  const [targetDate, setTargetDate] = useState('');
  const [notes, setNotes] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [toast, setToast] = useState('');

  const [reassignTarget, setReassignTarget] = useState<Assignment | null>(null);
  const [reassignUserId, setReassignUserId] = useState('');
  const [reassignDate, setReassignDate] = useState('');
  const [reassignNotes, setReassignNotes] = useState('');
  const [reassignError, setReassignError] = useState('');

  const canAssign = ['Super Admin', 'Tower Lead', 'Innovation Manager'].includes(currentUser?.role ?? '');
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');

  const approvedPool = useMemo(
    () =>
      state.innovations.filter(
        (i) =>
          i.status === 'Approved' &&
          !state.assignments.some((a) => a.innovationId === i.id && a.status !== 'Completed')
      ),
    [state.innovations, state.assignments]
  );

  const employees = useMemo(
    () => state.users.filter((u) => u.active && u.role === 'Employee'),
    [state.users]
  );

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return state.assignments
      .filter((a) => {
        const inn = state.innovations.find((i) => i.id === a.innovationId);
        return (
          (!q || inn?.title.toLowerCase().includes(q) || a.assignedToName.toLowerCase().includes(q) || a.id.toLowerCase().includes(q)) &&
          (!statusFilter || a.status === statusFilter)
        );
      })
      .sort((a, b) => b.assignedDate.localeCompare(a.assignedDate));
  }, [state.assignments, state.innovations, search, statusFilter]);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const errs: Record<string, string> = {};
    if (!innovationId) errs.innovation = 'Select an approved innovation.';
    if (!assignedToId) errs.assignedTo = 'Select an employee to assign.';
    if (!targetDate) errs.targetDate = 'Target completion date is required.';
    else if (targetDate < new Date().toISOString().slice(0, 10)) errs.targetDate = 'Target date must be today or in the future.';
    setErrors(errs);
    if (Object.keys(errs).length || !currentUser) return;
    const user = state.users.find((u) => u.id === assignedToId);
    if (!user) {
      setErrors({ assignedTo: 'Selected employee not found.' });
      return;
    }

    try {
      const created = await addAssignment({
        innovationId,
        assignedToId: user.id,
        assignedToName: user.name,
        assignedById: currentUser.id,
        assignedByName: currentUser.name,
        targetDate,
        notes: notes.trim(),
        assignedDate: new Date().toISOString().slice(0, 10),
      });
      const inn = state.innovations.find((i) => i.id === innovationId);
      setToast(`${created.id}: "${inn?.title}" assigned to ${created.assignedToName} with target date ${created.targetDate}.`);
      setShowForm(false);
      setInnovationId('');
      setAssignedToId('');
      setTargetDate('');
      setNotes('');
      setTimeout(() => setToast(''), 5000);
    } catch (err) {
      setErrors({ submit: err instanceof Error ? err.message : 'Unable to create assignment.' });
    }
  };

  const openReassign = (a: Assignment) => {
    setReassignTarget(a);
    setReassignUserId(a.assignedToId);
    setReassignDate(a.targetDate >= today ? a.targetDate : today);
    setReassignNotes(a.notes);
    setReassignError('');
  };

  const submitReassign = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!reassignTarget || !currentUser) return;
    const res = await reassignAssignment(
      reassignTarget.id,
      reassignUserId,
      reassignDate,
      reassignNotes,
      currentUser
    );
    if (!res.ok) {
      setReassignError(res.error ?? 'Failed to reassign.');
      return;
    }
    setToast(`Assignment ${reassignTarget.id} updated. Follow-up schedule reset for the new assignment.`);
    setReassignTarget(null);
    setTimeout(() => setToast(''), 5000);
  };

  const handleExtension = async (a: Assignment, action: 'approve' | 'reject') => {
    if (!currentUser) return;
    const res = await reviewExtension(a.id, action, currentUser);
    if (res.ok) {
      setToast(
        action === 'approve'
          ? `Deadline extension approved for ${a.id} (new target: ${a.requestedTargetDate}).`
          : `Deadline extension rejected for ${a.id}.`
      );
      setTimeout(() => setToast(''), 5000);
    }
  };

  const quickApproveCompletion = async (a: Assignment) => {
    if (!currentUser) return;
    const res = await reviewCompletion(a.innovationId, 'approve', 'Approved from assignment management.', currentUser);
    if (res.ok) {
      setToast(`"${titleOf(a.innovationId)}" marked Completed and reminders stopped.`);
      setTimeout(() => setToast(''), 5000);
    }
  };

  const titleOf = (id: string) => state.innovations.find((i) => i.id === id)?.title ?? 'Unknown';
  const today = new Date().toISOString().slice(0, 10);

  return (
    <div>
      <PageHeader
        title="Assignment Management"
        subtitle="Assign approved innovations to employees with target completion dates."
        actions={
          canAssign ? (
            <button className="btn btn-primary" onClick={() => { setShowForm(true); setErrors({}); }}>
              <i className="bi bi-plus-lg me-1" />New Assignment
            </button>
          ) : undefined
        }
      />

      {!canAssign && (
        <div className="alert alert-warning small">
          <i className="bi bi-lock me-1" />Your role ({currentUser?.role}) can monitor assignments but not create or modify them.
        </div>
      )}
      <DemoNote>
        Only innovations with status <strong>Approved</strong> and no active assignment can be assigned.
        Days 1–16 of the simulated follow-up schedule are evaluated on the Notifications page.
      </DemoNote>

      {toast && (
        <div className="alert alert-success alert-dismissible small">
          {toast}
          <button className="btn-close" onClick={() => setToast('')} aria-label="Dismiss" />
        </div>
      )}

      {showForm && (
        <div className="modal d-block" tabIndex={-1} onClick={(e) => { if (e.target === e.currentTarget) setShowForm(false); }}>
          <div className="modal-dialog modal-dialog-centered">
            <div className="modal-content">
              <form onSubmit={submit} noValidate>
                <div className="modal-header">
                  <h6 className="modal-title fw-bold">New Assignment</h6>
                  <button type="button" className="btn-close" onClick={() => setShowForm(false)} aria-label="Close" />
                </div>
                <div className="modal-body">
                  {errors.submit && <div className="alert alert-danger small">{errors.submit}</div>}
                  <div className="mb-3">
                    <label className="form-label" htmlFor="a-inn">Approved Innovation *</label>
                    <select id="a-inn" className={`form-select${errors.innovation ? ' is-invalid' : ''}`} value={innovationId} onChange={(e) => { setInnovationId(e.target.value); setErrors((er) => ({ ...er, innovation: '', submit: '' })); }}>
                      <option value="">Select an approved innovation…</option>
                      {approvedPool.map((i) => <option key={i.id} value={i.id}>{i.id} · {i.title} ({i.tower})</option>)}
                    </select>
                    {errors.innovation && <div className="invalid-feedback">{errors.innovation}</div>}
                    {approvedPool.length === 0 && <div className="form-text text-warning">No approved innovations are waiting. Approve submissions first.</div>}
                  </div>
                  <div className="mb-3">
                    <label className="form-label" htmlFor="a-emp">Assign To *</label>
                    <select id="a-emp" className={`form-select${errors.assignedTo ? ' is-invalid' : ''}`} value={assignedToId} onChange={(e) => { setAssignedToId(e.target.value); setErrors((er) => ({ ...er, assignedTo: '', submit: '' })); }}>
                      <option value="">Select an employee…</option>
                      {employees.map((u) => <option key={u.id} value={u.id}>{u.name} ({u.tower})</option>)}
                    </select>
                    {errors.assignedTo && <div className="invalid-feedback">{errors.assignedTo}</div>}
                  </div>
                  <div className="mb-3">
                    <label className="form-label" htmlFor="a-date">Target Completion Date *</label>
                    <input id="a-date" type="date" className={`form-control${errors.targetDate ? ' is-invalid' : ''}`} value={targetDate} onChange={(e) => { setTargetDate(e.target.value); setErrors((er) => ({ ...er, targetDate: '', submit: '' })); }} />
                    {errors.targetDate && <div className="invalid-feedback">{errors.targetDate}</div>}
                  </div>
                  <div className="mb-1">
                    <label className="form-label" htmlFor="a-notes">Assignment Notes</label>
                    <textarea id="a-notes" rows={3} className="form-control" placeholder="Context, constraints, or guidance for the assignee…" value={notes} onChange={(e) => setNotes(e.target.value)} />
                  </div>
                </div>
                <div className="modal-footer">
                  <button type="button" className="btn btn-outline-secondary" onClick={() => setShowForm(false)}>Cancel</button>
                  <button type="submit" className="btn btn-primary" disabled={approvedPool.length === 0}>Create Assignment</button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {reassignTarget && (
        <div className="modal d-block" tabIndex={-1} onClick={(e) => { if (e.target === e.currentTarget) setReassignTarget(null); }}>
          <div className="modal-dialog modal-dialog-centered">
            <div className="modal-content">
              <form onSubmit={submitReassign} noValidate>
                <div className="modal-header">
                  <h6 className="modal-title fw-bold">Reassign Task ({reassignTarget.id})</h6>
                  <button type="button" className="btn-close" onClick={() => setReassignTarget(null)} aria-label="Close" />
                </div>
                <div className="modal-body">
                  {reassignError && <div className="alert alert-danger small">{reassignError}</div>}
                  <p className="small text-secondary mb-3"><strong className="text-dark">{titleOf(reassignTarget.innovationId)}</strong></p>
                  <div className="mb-3">
                    <label className="form-label" htmlFor="r-emp">Assign To *</label>
                    <select id="r-emp" className="form-select" value={reassignUserId} onChange={(e) => setReassignUserId(e.target.value)}>
                      {employees.map((u) => <option key={u.id} value={u.id}>{u.name} ({u.tower})</option>)}
                    </select>
                  </div>
                  <div className="mb-3">
                    <label className="form-label" htmlFor="r-date">New Target Date *</label>
                    <input id="r-date" type="date" className="form-control" value={reassignDate} onChange={(e) => setReassignDate(e.target.value)} />
                  </div>
                  <div className="mb-0">
                    <label className="form-label" htmlFor="r-notes">Notes</label>
                    <textarea id="r-notes" rows={2} className="form-control" value={reassignNotes} onChange={(e) => setReassignNotes(e.target.value)} />
                  </div>
                </div>
                <div className="modal-footer">
                  <button type="button" className="btn btn-outline-secondary" onClick={() => setReassignTarget(null)}>Cancel</button>
                  <button type="submit" className="btn btn-primary">Save Reassignment</button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      <div className="alia-card mb-3">
        <div className="card-body py-3">
          <div className="row g-2 align-items-center">
            <div className="col-12 col-md-6">
              <div className="position-relative">
                <i className="bi bi-search position-absolute top-50 start-0 translate-middle-y ms-3 text-secondary" />
                <input className="form-control ps-5" placeholder="Search by innovation, ID, or assignee…" value={search} onChange={(e) => setSearch(e.target.value)} />
              </div>
            </div>
            <div className="col-8 col-md-4">
              <select className="form-select" value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} aria-label="Filter by status">
                <option value="">All Statuses</option>
                <option value="In Progress">In Progress</option>
                <option value="Pending Final Review">Pending Final Review</option>
                <option value="Completed">Completed</option>
                <option value="Overdue">Overdue</option>
              </select>
            </div>
            <div className="col-4 col-md-2">
              <span className="alia-count-pill">{filtered.length} tasks</span>
            </div>
          </div>
        </div>
      </div>

      <div className="alia-card">
        <div className="table-responsive">
          <table className="table table-hover mb-0">
            <thead>
              <tr>
                <th>Innovation</th>
                <th>Assigned To</th>
                <th>By</th>
                <th>Assigned</th>
                <th>Target</th>
                <th>Progress</th>
                <th>Status</th>
                {canAssign && <th />}
              </tr>
            </thead>
            <tbody>
              {filtered.map((a) => {
                const late = a.status !== 'Completed' && a.status !== 'Pending Final Review' && a.targetDate < today;
                return (
                  <tr key={a.id}>
                    <td>
                      <div className="fw-medium text-dark text-truncate" style={{ maxWidth: 240 }}>{titleOf(a.innovationId)}</div>
                      <div className="small text-secondary">{a.id} · {a.innovationId}</div>
                      {a.extensionStatus === 'Pending' && (
                        <div className="small text-warning mt-1">
                          <i className="bi bi-clock-history me-1" />
                          Extension requested to {a.requestedTargetDate}
                        </div>
                      )}
                      {a.deadlineExtended && (
                        <div className="small text-info mt-1">
                          <i className="bi bi-calendar-plus me-1" />
                          Extended (was {a.originalTargetDate})
                        </div>
                      )}
                    </td>
                    <td className="small text-nowrap">{a.assignedToName}</td>
                    <td className="small text-nowrap">{a.assignedByName}</td>
                    <td className="small text-nowrap">{a.assignedDate}</td>
                    <td className={`small text-nowrap${late ? ' text-danger fw-semibold' : ''}`}>{a.targetDate}{late && ' (overdue)'}</td>
                    <td style={{ minWidth: 110 }}>
                      <div className="progress"><div className="progress-bar" style={{ width: `${a.progress}%`, background: a.status === 'Completed' ? '#2e9e5b' : 'var(--alia-blue)' }} /></div>
                      <div className="small text-secondary mt-1">{a.progress}%</div>
                    </td>
                    <td className="text-nowrap"><StatusBadge status={late && a.status !== 'Completed' ? 'Overdue' : a.status} /></td>
                    {canAssign && (
                      <td className="text-end text-nowrap">
                        {a.status === 'Pending Final Review' && (
                          <button className="btn btn-sm btn-success me-1" onClick={() => quickApproveCompletion(a)}>
                            Approve
                          </button>
                        )}
                        {a.extensionStatus === 'Pending' && (
                          <>
                            <button className="btn btn-sm btn-outline-success me-1" onClick={() => handleExtension(a, 'approve')} title={a.extensionReason}>
                              Approve Ext.
                            </button>
                            <button className="btn btn-sm btn-outline-danger me-1" onClick={() => handleExtension(a, 'reject')}>
                              Reject Ext.
                            </button>
                          </>
                        )}
                        {a.status !== 'Completed' && a.status !== 'Pending Final Review' && (
                          <button className="btn btn-sm btn-outline-secondary" onClick={() => openReassign(a)}>
                            Reassign
                          </button>
                        )}
                      </td>
                    )}
                  </tr>
                );
              })}
              {filtered.length === 0 && <tr><td colSpan={canAssign ? 8 : 7}><EmptyState icon="bi-person-check" message="No assignments yet" hint="Approved innovations can be assigned using the New Assignment button." /></td></tr>}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
