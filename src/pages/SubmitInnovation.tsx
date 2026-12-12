import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAlia } from '@/context/AppContext';
import { PageHeader, DemoNote, StatusBadge, EmptyState } from '@/components/ui';
import { TOWERS } from '@/components/towers';
import type { Innovation, Priority } from '@/types';

interface FormState {
  title: string;
  description: string;
  problemStatement: string;
  proposedSolution: string;
  expectedBenefits: string;
  tower: string;
  priority: Priority;
  submissionDate: string;
}

const makeEmptyForm = (): FormState => ({
  title: '',
  description: '',
  problemStatement: '',
  proposedSolution: '',
  expectedBenefits: '',
  tower: '',
  priority: 'Medium',
  submissionDate: new Date().toISOString().slice(0, 10),
});

export default function SubmitInnovation() {
  const { state, currentUser, addInnovation, resubmitInnovation } = useAlia();
  const navigate = useNavigate();
  const towers = state.towers?.length ? state.towers : [...TOWERS];
  const [form, setForm] = useState<FormState>(makeEmptyForm);
  const [errors, setErrors] = useState<Partial<Record<keyof FormState, string>>>({});
  const [submitError, setSubmitError] = useState('');
  const [submittedRecord, setSubmittedRecord] = useState<Innovation | null>(null);

  const [editing, setEditing] = useState<Innovation | null>(null);
  const [editForm, setEditForm] = useState<FormState>(makeEmptyForm);
  const [editErrors, setEditErrors] = useState<Partial<Record<keyof FormState, string>>>({});
  const [editError, setEditError] = useState('');
  const [toast, setToast] = useState('');

  const mySubmissions = useMemo(
    () =>
      currentUser
        ? state.innovations
            .filter((i) => i.submittedById === currentUser.id)
            .sort((a, b) => b.submissionDate.localeCompare(a.submissionDate))
        : [],
    [state.innovations, currentUser]
  );

  if (!currentUser) return null;

  const set = (key: keyof FormState, value: string) => {
    setForm((f) => ({ ...f, [key]: value }));
    setErrors((e) => ({ ...e, [key]: undefined }));
    setSubmitError('');
  };

  const validateFields = (target: FormState): Partial<Record<keyof FormState, string>> => {
    const e: Partial<Record<keyof FormState, string>> = {};
    if (target.title.trim().length < 5) e.title = 'Title must be at least 5 characters.';
    if (target.description.trim().length < 20) e.description = 'Description must be at least 20 characters.';
    if (target.problemStatement.trim().length < 20) e.problemStatement = 'Problem statement must be at least 20 characters.';
    if (target.proposedSolution.trim().length < 20) e.proposedSolution = 'Proposed solution must be at least 20 characters.';
    if (target.expectedBenefits.trim().length < 10) e.expectedBenefits = 'Expected benefits must be at least 10 characters.';
    if (!target.tower) e.tower = 'Please select a technology tower.';
    if (!target.submissionDate) e.submissionDate = 'Submission date is required.';
    return e;
  };

  const handleSubmit = async (ev: React.FormEvent) => {
    ev.preventDefault();
    const e = validateFields(form);
    setErrors(e);
    if (Object.keys(e).length > 0) return;

    try {
      const created = await addInnovation({
        title: form.title.trim(),
        description: form.description.trim(),
        problemStatement: form.problemStatement.trim(),
        proposedSolution: form.proposedSolution.trim(),
        expectedBenefits: form.expectedBenefits.trim(),
        tower: form.tower,
        priority: form.priority,
        submittedById: currentUser.id,
        submittedByName: currentUser.name,
        submissionDate: form.submissionDate,
      });
      setSubmittedRecord(created);
    } catch (err) {
      setSubmitError(err instanceof Error ? err.message : 'Unable to submit innovation.');
    }
  };

  const openResubmit = (inn: Innovation) => {
    setEditing(inn);
    setEditForm({
      title: inn.title,
      description: inn.description,
      problemStatement: inn.problemStatement,
      proposedSolution: inn.proposedSolution,
      expectedBenefits: inn.expectedBenefits,
      tower: inn.tower,
      priority: inn.priority ?? 'Medium',
      submissionDate: inn.submissionDate,
    });
    setEditErrors({});
    setEditError('');
  };

  const handleResubmit = async (ev: React.FormEvent) => {
    ev.preventDefault();
    if (!editing) return;
    const e = validateFields(editForm);
    setEditErrors(e);
    if (Object.keys(e).length > 0) return;

    const res = await resubmitInnovation(
      editing.id,
      {
        title: editForm.title,
        description: editForm.description,
        problemStatement: editForm.problemStatement,
        proposedSolution: editForm.proposedSolution,
        expectedBenefits: editForm.expectedBenefits,
        tower: editForm.tower,
        priority: editForm.priority,
      },
      currentUser
    );
    if (!res.ok) {
      setEditError(res.error ?? 'Failed to resubmit innovation.');
      return;
    }
    setToast(`"${editForm.title.trim()}" (${editing.id}) has been updated and resubmitted for approval.`);
    setEditing(null);
    setTimeout(() => setToast(''), 5000);
  };

  if (submittedRecord) {
    return (
      <div className="row justify-content-center">
        <div className="col-lg-7">
          <div className="alia-card text-center p-5">
            <div className="mb-3">
              <i className="bi bi-check2-circle text-success" style={{ fontSize: '3rem' }} />
            </div>
            <h4 className="fw-bold text-dark">Innovation Submitted</h4>
            <p className="text-secondary">
              Your idea <strong className="text-dark">"{submittedRecord.title}"</strong> (
              <code>{submittedRecord.id}</code>) has been saved with status{' '}
              <strong>{submittedRecord.status}</strong> and is awaiting review by the{' '}
              {submittedRecord.tower} Tower Lead.
            </p>
            <div className="d-flex justify-content-center gap-2">
              <button
                className="btn btn-primary"
                onClick={() => {
                  setForm(makeEmptyForm());
                  setSubmittedRecord(null);
                }}
              >
                Submit Another Idea
              </button>
              {currentUser.role !== 'Employee' ? (
                <button className="btn btn-outline-secondary" onClick={() => navigate('/innovations')}>
                  View All Innovations
                </button>
              ) : (
                <button className="btn btn-outline-secondary" onClick={() => navigate('/my-tasks')}>
                  Go to My Tasks
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div>
      <PageHeader
        title="Submit an Innovation"
        subtitle="Share your improvement idea. It will be reviewed by the Tower Lead of the selected tower."
      />
      <DemoNote>
        Submitted ideas are saved in this browser as demo data and enter the approval workflow with
        status <strong>Pending Approval</strong>.
      </DemoNote>

      {toast && (
        <div className="alert alert-success alert-dismissible small">
          <i className="bi bi-check2-circle me-1" />
          {toast}
          <button className="btn-close" onClick={() => setToast('')} aria-label="Dismiss" />
        </div>
      )}
      {submitError && (
        <div className="alert alert-danger small">
          <i className="bi bi-exclamation-triangle me-1" />
          {submitError}
        </div>
      )}

      <form onSubmit={handleSubmit} noValidate className="row g-3 mb-4">
        <div className="col-lg-8">
          <div className="alia-card">
            <div className="card-header">Innovation Details</div>
            <div className="card-body">
              <div className="mb-3">
                <label className="form-label" htmlFor="title">Innovation Title *</label>
                <input
                  id="title"
                  className={`form-control${errors.title ? ' is-invalid' : ''}`}
                  placeholder="e.g. AI-Powered Code Review Assistant"
                  value={form.title}
                  onChange={(e) => set('title', e.target.value)}
                />
                {errors.title && <div className="invalid-feedback">{errors.title}</div>}
              </div>
              <div className="mb-3">
                <label className="form-label" htmlFor="description">Description *</label>
                <textarea
                  id="description"
                  rows={3}
                  className={`form-control${errors.description ? ' is-invalid' : ''}`}
                  placeholder="Describe the innovation in a few sentences."
                  value={form.description}
                  onChange={(e) => set('description', e.target.value)}
                />
                {errors.description && <div className="invalid-feedback">{errors.description}</div>}
              </div>
              <div className="mb-3">
                <label className="form-label" htmlFor="problem">Problem Statement *</label>
                <textarea
                  id="problem"
                  rows={3}
                  className={`form-control${errors.problemStatement ? ' is-invalid' : ''}`}
                  placeholder="What problem or inefficiency does this solve today?"
                  value={form.problemStatement}
                  onChange={(e) => set('problemStatement', e.target.value)}
                />
                {errors.problemStatement && <div className="invalid-feedback">{errors.problemStatement}</div>}
              </div>
              <div className="mb-3">
                <label className="form-label" htmlFor="solution">Proposed Solution *</label>
                <textarea
                  id="solution"
                  rows={3}
                  className={`form-control${errors.proposedSolution ? ' is-invalid' : ''}`}
                  placeholder="How would you solve it? What is the approach?"
                  value={form.proposedSolution}
                  onChange={(e) => set('proposedSolution', e.target.value)}
                />
                {errors.proposedSolution && <div className="invalid-feedback">{errors.proposedSolution}</div>}
              </div>
              <div className="mb-0">
                <label className="form-label" htmlFor="benefits">Expected Benefits *</label>
                <textarea
                  id="benefits"
                  rows={2}
                  className={`form-control${errors.expectedBenefits ? ' is-invalid' : ''}`}
                  placeholder="Time saved, cost reduced, quality improved, etc."
                  value={form.expectedBenefits}
                  onChange={(e) => set('expectedBenefits', e.target.value)}
                />
                {errors.expectedBenefits && <div className="invalid-feedback">{errors.expectedBenefits}</div>}
              </div>
            </div>
          </div>
        </div>

        <div className="col-lg-4">
          <div className="alia-card mb-3">
            <div className="card-header">Classification</div>
            <div className="card-body">
              <div className="mb-3">
                <label className="form-label" htmlFor="tower">Technology Tower *</label>
                <select
                  id="tower"
                  className={`form-select${errors.tower ? ' is-invalid' : ''}`}
                  value={form.tower}
                  onChange={(e) => set('tower', e.target.value)}
                >
                  <option value="">Select a tower…</option>
                  {towers.map((t) => <option key={t} value={t}>{t}</option>)}
                </select>
                {errors.tower && <div className="invalid-feedback">{errors.tower}</div>}
              </div>
              <div className="mb-3">
                <label className="form-label" htmlFor="priority">Priority *</label>
                <select
                  id="priority"
                  className="form-select"
                  value={form.priority}
                  onChange={(e) => set('priority', e.target.value as Priority)}
                >
                  <option value="High">High</option>
                  <option value="Medium">Medium</option>
                  <option value="Low">Low</option>
                </select>
              </div>
              <div className="mb-3">
                <label className="form-label" htmlFor="sdate">Submission Date *</label>
                <input
                  id="sdate"
                  type="date"
                  className={`form-control${errors.submissionDate ? ' is-invalid' : ''}`}
                  value={form.submissionDate}
                  onChange={(e) => set('submissionDate', e.target.value)}
                />
                {errors.submissionDate && <div className="invalid-feedback">{errors.submissionDate}</div>}
              </div>
              <div>
                <label className="form-label">Submitted By</label>
                <input className="form-control" value={currentUser.name} disabled readOnly />
                <div className="form-text">{currentUser.role} · {currentUser.tower}</div>
              </div>
            </div>
          </div>
          <div className="d-grid gap-2">
            <button type="submit" className="btn btn-primary">
              <i className="bi bi-send me-1" />Submit Innovation
            </button>
            <button type="button" className="btn btn-outline-secondary" onClick={() => { setForm(makeEmptyForm()); setErrors({}); setSubmitError(''); }}>
              Clear Form
            </button>
          </div>
        </div>
      </form>

      <div className="alia-card">
        <div className="card-header d-flex justify-content-between align-items-center">
          My Submitted Innovations
          <span className="badge text-bg-light border">{mySubmissions.length}</span>
        </div>
        <div className="table-responsive">
          <table className="table table-hover mb-0">
            <thead>
              <tr>
                <th>Innovation</th>
                <th>Tower</th>
                <th>Priority</th>
                <th>Submitted</th>
                <th>Status</th>
                <th>Review Note</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {mySubmissions.map((i) => (
                <tr key={i.id}>
                  <td>
                    <div className="fw-medium text-dark">{i.title}</div>
                    <div className="small text-secondary">{i.id}</div>
                  </td>
                  <td className="small text-nowrap">{i.tower}</td>
                  <td className="small text-nowrap">{i.priority ?? 'Medium'}</td>
                  <td className="small text-nowrap">{i.submissionDate}</td>
                  <td className="text-nowrap"><StatusBadge status={i.status} /></td>
                  <td className="small text-secondary" style={{ maxWidth: 260 }}>{i.approvalNote ?? '—'}</td>
                  <td className="text-end text-nowrap">
                    {i.status === 'Modifications Requested' && (
                      <button className="btn btn-sm btn-warning" onClick={() => openResubmit(i)}>
                        <i className="bi bi-pencil-square me-1" />Edit &amp; Resubmit
                      </button>
                    )}
                  </td>
                </tr>
              ))}
              {mySubmissions.length === 0 && (
                <tr>
                  <td colSpan={7}>
                    <EmptyState icon="bi-lightbulb" message="You have not submitted any innovations yet" />
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {editing && (
        <div className="modal d-block" tabIndex={-1} onClick={(e) => { if (e.target === e.currentTarget) setEditing(null); }}>
          <div className="modal-dialog modal-lg modal-dialog-centered modal-dialog-scrollable">
            <div className="modal-content">
              <form onSubmit={handleResubmit} noValidate>
                <div className="modal-header">
                  <h6 className="modal-title fw-bold">Edit &amp; Resubmit Innovation ({editing.id})</h6>
                  <button type="button" className="btn-close" onClick={() => setEditing(null)} aria-label="Close" />
                </div>
                <div className="modal-body">
                  {editing.approvalNote && (
                    <div className="alert alert-warning small">
                      <strong>Modification request note:</strong> {editing.approvalNote}
                    </div>
                  )}
                  {editError && <div className="alert alert-danger small">{editError}</div>}
                  <div className="mb-3">
                    <label className="form-label" htmlFor="edit-title">Innovation Title *</label>
                    <input
                      id="edit-title"
                      className={`form-control${editErrors.title ? ' is-invalid' : ''}`}
                      value={editForm.title}
                      onChange={(e) => { setEditForm((f) => ({ ...f, title: e.target.value })); setEditErrors((er) => ({ ...er, title: undefined })); }}
                    />
                    {editErrors.title && <div className="invalid-feedback">{editErrors.title}</div>}
                  </div>
                  <div className="row">
                    <div className="col-md-8 mb-3">
                      <label className="form-label" htmlFor="edit-tower">Technology Tower *</label>
                      <select
                        id="edit-tower"
                        className={`form-select${editErrors.tower ? ' is-invalid' : ''}`}
                        value={editForm.tower}
                        onChange={(e) => { setEditForm((f) => ({ ...f, tower: e.target.value })); setEditErrors((er) => ({ ...er, tower: undefined })); }}
                      >
                        {towers.map((t) => <option key={t} value={t}>{t}</option>)}
                      </select>
                      {editErrors.tower && <div className="invalid-feedback">{editErrors.tower}</div>}
                    </div>
                    <div className="col-md-4 mb-3">
                      <label className="form-label" htmlFor="edit-priority">Priority *</label>
                      <select
                        id="edit-priority"
                        className="form-select"
                        value={editForm.priority}
                        onChange={(e) => setEditForm((f) => ({ ...f, priority: e.target.value as Priority }))}
                      >
                        <option value="High">High</option>
                        <option value="Medium">Medium</option>
                        <option value="Low">Low</option>
                      </select>
                    </div>
                  </div>
                  <div className="mb-3">
                    <label className="form-label" htmlFor="edit-desc">Description *</label>
                    <textarea
                      id="edit-desc"
                      rows={3}
                      className={`form-control${editErrors.description ? ' is-invalid' : ''}`}
                      value={editForm.description}
                      onChange={(e) => { setEditForm((f) => ({ ...f, description: e.target.value })); setEditErrors((er) => ({ ...er, description: undefined })); }}
                    />
                    {editErrors.description && <div className="invalid-feedback">{editErrors.description}</div>}
                  </div>
                  <div className="mb-3">
                    <label className="form-label" htmlFor="edit-prob">Problem Statement *</label>
                    <textarea
                      id="edit-prob"
                      rows={3}
                      className={`form-control${editErrors.problemStatement ? ' is-invalid' : ''}`}
                      value={editForm.problemStatement}
                      onChange={(e) => { setEditForm((f) => ({ ...f, problemStatement: e.target.value })); setEditErrors((er) => ({ ...er, problemStatement: undefined })); }}
                    />
                    {editErrors.problemStatement && <div className="invalid-feedback">{editErrors.problemStatement}</div>}
                  </div>
                  <div className="mb-3">
                    <label className="form-label" htmlFor="edit-sol">Proposed Solution *</label>
                    <textarea
                      id="edit-sol"
                      rows={3}
                      className={`form-control${editErrors.proposedSolution ? ' is-invalid' : ''}`}
                      value={editForm.proposedSolution}
                      onChange={(e) => { setEditForm((f) => ({ ...f, proposedSolution: e.target.value })); setEditErrors((er) => ({ ...er, proposedSolution: undefined })); }}
                    />
                    {editErrors.proposedSolution && <div className="invalid-feedback">{editErrors.proposedSolution}</div>}
                  </div>
                  <div className="mb-0">
                    <label className="form-label" htmlFor="edit-ben">Expected Benefits *</label>
                    <textarea
                      id="edit-ben"
                      rows={2}
                      className={`form-control${editErrors.expectedBenefits ? ' is-invalid' : ''}`}
                      value={editForm.expectedBenefits}
                      onChange={(e) => { setEditForm((f) => ({ ...f, expectedBenefits: e.target.value })); setEditErrors((er) => ({ ...er, expectedBenefits: undefined })); }}
                    />
                    {editErrors.expectedBenefits && <div className="invalid-feedback">{editErrors.expectedBenefits}</div>}
                  </div>
                </div>
                <div className="modal-footer">
                  <button type="button" className="btn btn-outline-secondary" onClick={() => setEditing(null)}>Cancel</button>
                  <button type="submit" className="btn btn-primary">Resubmit for Approval</button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
