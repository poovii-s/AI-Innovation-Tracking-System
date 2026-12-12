import { useMemo, useState } from 'react';
import { useAlia } from '@/context/AppContext';
import { PageHeader, EmptyState, DemoNote } from '@/components/ui';
import { ROLES } from '@/types';
import { TOWERS } from '@/components/towers';
import type { Role, User } from '@/types';

interface FormState {
  name: string;
  email: string;
  role: Role | '';
  tower: string;
}

const ROLE_BADGE: Record<Role, string> = {
  'Super Admin': 'bg-danger-subtle text-danger-emphasis',
  'Innovation Manager': 'bg-primary-subtle text-primary-emphasis',
  'Tower Lead': 'bg-success-subtle text-success-emphasis',
  Employee: 'bg-secondary-subtle text-secondary-emphasis',
  'Project Manager': 'bg-warning-subtle text-warning-emphasis',
  Management: 'bg-info-subtle text-info-emphasis',
};

export default function UserManagement() {
  const { state, currentUser, addUser, updateUser } = useAlia();
  const towers = state.towers?.length ? state.towers : [...TOWERS];
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('');
  const [editing, setEditing] = useState<User | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState<FormState>({ name: '', email: '', role: '', tower: '' });
  const [errors, setErrors] = useState<Partial<Record<keyof FormState, string>>>({});
  const [toast, setToast] = useState('');

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return state.users.filter(
      (u) => (!q || u.name.toLowerCase().includes(q) || u.email.toLowerCase().includes(q)) && (!roleFilter || u.role === roleFilter)
    );
  }, [state.users, search, roleFilter]);

  const openAdd = () => {
    setEditing(null);
    setForm({ name: '', email: '', role: '', tower: '' });
    setErrors({});
    setShowForm(true);
  };

  const openEdit = (u: User) => {
    setEditing(u);
    setForm({ name: u.name, email: u.email, role: u.role, tower: u.tower });
    setErrors({});
    setShowForm(true);
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const errs: Partial<Record<keyof FormState, string>> = {};
    if (form.name.trim().length < 3) errs.name = 'Name must be at least 3 characters.';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) errs.email = 'Enter a valid email address.';
    else if (state.users.some((u) => u.email.toLowerCase() === form.email.trim().toLowerCase() && u.id !== editing?.id)) errs.email = 'A user with this email already exists.';
    if (!form.role) errs.role = 'Select a role.';
    if (!form.tower) errs.tower = 'Select a technology tower.';
    setErrors(errs);
    if (Object.keys(errs).length) return;

    if (editing) {
      const res = await updateUser(editing.id, { name: form.name.trim(), email: form.email.trim(), role: form.role as Role, tower: form.tower });
      if (!res.ok) {
        setErrors({ email: res.error });
        return;
      }
      setToast(`User "${form.name.trim()}" updated.`);
    } else {
      const res = await addUser({ name: form.name.trim(), email: form.email.trim(), role: form.role as Role, tower: form.tower, active: true });
      if (!res.ok) {
        setErrors({ email: res.error });
        return;
      }
      setToast(`User "${form.name.trim()}" created with role ${form.role}.`);
    }
    setShowForm(false);
    setTimeout(() => setToast(''), 5000);
  };

  const toggleActive = async (u: User) => {
    if (u.id === currentUser?.id) return;
    const res = await updateUser(u.id, { active: !u.active });
    if (!res.ok) return;
    setToast(`${u.name} is now ${u.active ? 'deactivated' : 'active'}.`);
    setTimeout(() => setToast(''), 4000);
  };

  return (
    <div>
      <PageHeader
        title="User Management"
        subtitle="Manage demo accounts, roles, and activation status."
        actions={<button className="btn btn-primary" onClick={openAdd}><i className="bi bi-person-plus me-1" />Add User</button>}
      />

      <DemoNote>
        Demo accounts share the password <strong>Password123</strong> and are stored only in this
        browser. Deactivated accounts cannot sign in until reactivated.
      </DemoNote>

      {toast && <div className="alert alert-success alert-dismissible small">{toast}<button className="btn-close" onClick={() => setToast('')} aria-label="Dismiss" /></div>}

      <div className="alia-card mb-3">
        <div className="card-body py-3">
          <div className="row g-2 align-items-center">
            <div className="col-12 col-md-6">
              <div className="position-relative">
                <i className="bi bi-search position-absolute top-50 start-0 translate-middle-y ms-3 text-secondary" />
                <input className="form-control ps-5" placeholder="Search by name or email…" value={search} onChange={(e) => setSearch(e.target.value)} />
              </div>
            </div>
            <div className="col-8 col-md-4">
              <select className="form-select" value={roleFilter} onChange={(e) => setRoleFilter(e.target.value)} aria-label="Filter by role">
                <option value="">All Roles</option>
                {ROLES.map((r) => <option key={r} value={r}>{r}</option>)}
              </select>
            </div>
            <div className="col-4 col-md-2"><span className="alia-count-pill">{filtered.length} users</span></div>
          </div>
        </div>
      </div>

      <div className="alia-card">
        <div className="table-responsive">
          <table className="table table-hover mb-0">
            <thead><tr><th>User</th><th>Role</th><th>Tower</th><th>Status</th><th>Created</th><th /></tr></thead>
            <tbody>
              {filtered.map((u) => (
                <tr key={u.id}>
                  <td>
                    <div className="fw-medium text-dark text-nowrap">{u.name} {u.id === currentUser?.id && <span className="badge badge-status bg-primary-subtle text-primary-emphasis">You</span>}</div>
                    <div className="small text-secondary">{u.email}</div>
                  </td>
                  <td className="text-nowrap"><span className={`badge badge-status ${ROLE_BADGE[u.role]}`}>{u.role}</span></td>
                  <td className="small text-nowrap">{u.tower}</td>
                  <td className="text-nowrap"><span className={`badge badge-status ${u.active ? 'bg-success-subtle text-success-emphasis' : 'bg-secondary-subtle text-secondary-emphasis'}`}>{u.active ? 'Active' : 'Deactivated'}</span></td>
                  <td className="small text-nowrap">{u.createdAt}</td>
                  <td className="text-end text-nowrap">
                    <button className="btn btn-sm btn-outline-primary me-1" onClick={() => openEdit(u)}>Edit</button>
                    {u.id !== currentUser?.id && (
                      <button className={`btn btn-sm ${u.active ? 'btn-outline-danger' : 'btn-outline-success'}`} onClick={() => toggleActive(u)}>
                        {u.active ? 'Deactivate' : 'Activate'}
                      </button>
                    )}
                  </td>
                </tr>
              ))}
              {filtered.length === 0 && <tr><td colSpan={6}><EmptyState icon="bi-people" message="No users match your filters" /></td></tr>}
            </tbody>
          </table>
        </div>
      </div>

      {showForm && (
        <div className="modal d-block" tabIndex={-1} onClick={(e) => { if (e.target === e.currentTarget) setShowForm(false); }}>
          <div className="modal-dialog modal-dialog-centered">
            <div className="modal-content">
              <form onSubmit={submit} noValidate>
                <div className="modal-header">
                  <h6 className="modal-title fw-bold">{editing ? 'Edit User' : 'Add User'}</h6>
                  <button type="button" className="btn-close" onClick={() => setShowForm(false)} aria-label="Close" />
                </div>
                <div className="modal-body">
                  <div className="mb-3">
                    <label className="form-label" htmlFor="u-name">Full Name *</label>
                    <input id="u-name" className={`form-control${errors.name ? ' is-invalid' : ''}`} value={form.name} onChange={(e) => { setForm((f) => ({ ...f, name: e.target.value })); setErrors((er) => ({ ...er, name: undefined })); }} />
                    {errors.name && <div className="invalid-feedback">{errors.name}</div>}
                  </div>
                  <div className="mb-3">
                    <label className="form-label" htmlFor="u-email">Email *</label>
                    <input id="u-email" type="email" className={`form-control${errors.email ? ' is-invalid' : ''}`} value={form.email} onChange={(e) => { setForm((f) => ({ ...f, email: e.target.value })); setErrors((er) => ({ ...er, email: undefined })); }} />
                    {errors.email && <div className="invalid-feedback">{errors.email}</div>}
                  </div>
                  <div className="row">
                    <div className="col-md-6 mb-3">
                      <label className="form-label" htmlFor="u-role">Role *</label>
                      <select id="u-role" className={`form-select${errors.role ? ' is-invalid' : ''}`} value={form.role} onChange={(e) => { setForm((f) => ({ ...f, role: e.target.value as Role })); setErrors((er) => ({ ...er, role: undefined })); }}>
                        <option value="">Select a role…</option>
                        {ROLES.map((r) => <option key={r} value={r}>{r}</option>)}
                      </select>
                      {errors.role && <div className="invalid-feedback">{errors.role}</div>}
                    </div>
                    <div className="col-md-6 mb-3">
                      <label className="form-label" htmlFor="u-tower">Technology Tower *</label>
                      <select id="u-tower" className={`form-select${errors.tower ? ' is-invalid' : ''}`} value={form.tower} onChange={(e) => { setForm((f) => ({ ...f, tower: e.target.value })); setErrors((er) => ({ ...er, tower: undefined })); }}>
                        <option value="">Select a tower…</option>
                        {towers.map((t) => <option key={t} value={t}>{t}</option>)}
                      </select>
                      {errors.tower && <div className="invalid-feedback">{errors.tower}</div>}
                    </div>
                  </div>
                  {!editing && <div className="alert alert-info small py-2 mb-0">New demo accounts use the shared demo password <strong>Password123</strong>.</div>}
                </div>
                <div className="modal-footer">
                  <button type="button" className="btn btn-outline-secondary" onClick={() => setShowForm(false)}>Cancel</button>
                  <button type="submit" className="btn btn-primary">{editing ? 'Save Changes' : 'Create User'}</button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
