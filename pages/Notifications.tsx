import { useMemo, useState } from 'react';
import { useAlia } from '@/context/AppContext';
import { PageHeader, StatusBadge, ChannelBadge, EmptyState, StatCard } from '@/components/ui';
import { DEFAULT_REMINDER_CONFIG } from '@/store';

export default function Notifications() {
  const { state, runReminderSimulation, currentUser } = useAlia();
  const [search, setSearch] = useState('');
  const [channel, setChannel] = useState('');
  const [status, setStatus] = useState('');
  const [toast, setToast] = useState('');

  const isEmployee = currentUser?.role === 'Employee';
  const canSimulate = ['Super Admin', 'Innovation Manager', 'Project Manager', 'Tower Lead'].includes(currentUser?.role ?? '');

  const visibleNotifications = useMemo(
    () =>
      isEmployee
        ? state.notifications.filter((n) => n.recipientId === currentUser?.id)
        : state.notifications,
    [state.notifications, isEmployee, currentUser?.id]
  );

  const visibleEscalations = useMemo(
    () =>
      isEmployee
        ? state.escalations.filter((e) => e.employeeName === currentUser?.name)
        : state.escalations,
    [state.escalations, isEmployee, currentUser?.name]
  );

  const scheduleRows = useMemo(() => {
    const rules = state.reminderConfig?.length ? state.reminderConfig : DEFAULT_REMINDER_CONFIG;
    return [...rules].sort((a, b) => a.day - b.day);
  }, [state.reminderConfig]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return visibleNotifications
      .filter(
        (n) =>
          (!q || n.innovationTitle.toLowerCase().includes(q) || n.recipientName.toLowerCase().includes(q) || n.typeName.toLowerCase().includes(q)) &&
          (!channel || n.channel === channel) &&
          (!status || n.status === status)
      )
      .sort((a, b) => b.date.localeCompare(a.date) || b.scheduleDay - a.scheduleDay);
  }, [visibleNotifications, search, channel, status]);

  const counts = useMemo(() => {
    const c = { Sent: 0, Pending: 0, Escalated: 0 };
    visibleNotifications.forEach((n) => { c[n.status] = (c[n.status] ?? 0) + 1; });
    return c;
  }, [visibleNotifications]);

  const simulate = async () => {
    const result = await runReminderSimulation();
    setToast(
      result.generated === 0 && result.escalations === 0
        ? 'Simulated check complete: every eligible reminder is already recorded (or paused/completed). No duplicates were created.'
        : `Simulated run complete: ${result.generated} simulated notification record(s) generated, ${result.escalations} simulated overdue escalation(s) raised. No real messages were sent.`
    );
    setTimeout(() => setToast(''), 6000);
  };

  return (
    <div>
      <PageHeader
        title={isEmployee ? 'My Notification History' : 'Automated Follow-up Management'}
        subtitle={
          isEmployee
            ? 'Your personal notification history and follow-up reminders.'
            : 'Simulated reminder schedule from assignment confirmation to overdue escalation.'
        }
        actions={
          canSimulate ? (
            <button className="btn btn-primary" onClick={simulate}>
              <i className="bi bi-play-circle me-1" />Run Reminder Simulation
            </button>
          ) : undefined
        }
      />

      <div className="alert alert-warning small d-flex align-items-start gap-2">
        <i className="bi bi-shield-exclamation mt-1" />
        <div>
          <strong>Demo simulator only.</strong> No real WhatsApp messages, emails, or phone calls are
          sent. This page records what the system <em>would</em> send at each step of the follow-up
          schedule and tracks delivery status in demo data.
        </div>
      </div>

      {toast && <div className="alert alert-success alert-dismissible small">{toast}<button className="btn-close" onClick={() => setToast('')} aria-label="Dismiss" /></div>}

      <div className="row g-3 mb-4">
        <div className="col-6 col-lg-3"><StatCard icon="bi-check2-all" label="Sent" value={counts.Sent} color="#15803d" bg="#e6f6eb" /></div>
        <div className="col-6 col-lg-3"><StatCard icon="bi-clock-history" label="Pending" value={counts.Pending} color="#b45309" bg="#fef3e2" /></div>
        <div className="col-6 col-lg-3"><StatCard icon="bi-exclamation-octagon" label="Escalated" value={counts.Escalated} color="#dc3545" bg="#fdeaea" /></div>
        <div className="col-6 col-lg-3"><StatCard icon="bi-bell" label="Total Records" value={visibleNotifications.length} color="#1a6fe0" bg="#e7f0fd" /></div>
      </div>

      <div className="row g-3 mb-4">
        <div className="col-lg-5">
          <div className="alia-card h-100">
            <div className="card-header">Follow-up Schedule (per assignment)</div>
            <div className="table-responsive">
              <table className="table table-sm mb-0">
                <thead><tr><th>Day</th><th>Type</th><th>Channel</th><th>State</th></tr></thead>
                <tbody>
                  {scheduleRows.map((s) => (
                    <tr key={s.id} className={!s.enabled ? 'opacity-50' : ''}>
                      <td className="small fw-semibold text-dark text-nowrap">Day {s.day}</td>
                      <td className="small">{s.name} ({s.target})</td>
                      <td className="small text-nowrap"><ChannelBadge channel={s.channel} /></td>
                      <td className="small text-nowrap">
                        <span className={`badge badge-status ${s.enabled ? 'bg-success-subtle text-success-emphasis' : 'bg-secondary-subtle text-secondary-emphasis'}`}>
                          {s.enabled ? 'Active' : 'Paused'}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        <div className="col-lg-7">
          <div className="alia-card h-100">
            <div className="card-header text-danger"><i className="bi bi-exclamation-triangle me-1" />Overdue Escalations</div>
            <div className="table-responsive">
              <table className="table table-hover mb-0">
                <thead><tr><th>Innovation</th><th>Employee</th><th>Manager</th><th>Days Overdue</th><th>Raised</th></tr></thead>
                <tbody>
                  {visibleEscalations.map((e) => (
                    <tr key={e.id}>
                      <td className="small fw-medium text-dark text-truncate" style={{ maxWidth: 220 }}>{e.innovationTitle}</td>
                      <td className="small text-nowrap">{e.employeeName}</td>
                      <td className="small text-nowrap">{e.managerName}</td>
                      <td className="text-nowrap"><span className="badge badge-status bg-danger-subtle text-danger-emphasis">{e.daysOverdue} days</span></td>
                      <td className="small text-nowrap">{e.date}</td>
                    </tr>
                  ))}
                  {visibleEscalations.length === 0 && <tr><td colSpan={5}><EmptyState icon="bi-shield-check" message="No overdue escalations" /></td></tr>}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>

      <div className="alia-card mb-3">
        <div className="card-body py-3">
          <div className="row g-2 align-items-center">
            <div className="col-12 col-md-5">
              <div className="position-relative">
                <i className="bi bi-search position-absolute top-50 start-0 translate-middle-y ms-3 text-secondary" />
                <input className="form-control ps-5" placeholder="Search by innovation, recipient, or type…" value={search} onChange={(e) => setSearch(e.target.value)} />
              </div>
            </div>
            <div className="col-6 col-md-3">
              <select className="form-select" value={channel} onChange={(e) => setChannel(e.target.value)} aria-label="Filter by channel">
                <option value="">All Channels</option>
                {['WhatsApp', 'Email', 'Phone Call', 'Manager Alert'].map((c) => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
            <div className="col-6 col-md-3">
              <select className="form-select" value={status} onChange={(e) => setStatus(e.target.value)} aria-label="Filter by status">
                <option value="">All Statuses</option>
                <option value="Sent">Sent</option>
                <option value="Pending">Pending</option>
                <option value="Escalated">Escalated</option>
              </select>
            </div>
            <div className="col-12 col-md-1"><span className="alia-count-pill">{filtered.length}</span></div>
          </div>
        </div>
      </div>

      <div className="alia-card">
        <div className="card-header">Notification History</div>
        <div className="table-responsive">
          <table className="table table-hover mb-0">
            <thead><tr><th>Date</th><th>Innovation</th><th>Recipient</th><th>Channel</th><th>Type</th><th>Day</th><th>Status</th></tr></thead>
            <tbody>
              {filtered.map((n) => (
                <tr key={n.id}>
                  <td className="small text-nowrap">{n.date}</td>
                  <td className="small text-dark text-truncate" style={{ maxWidth: 230 }}>{n.innovationTitle}</td>
                  <td className="small text-nowrap">{n.recipientName}<div className="text-secondary" style={{ fontSize: '0.72rem' }}>{n.recipientRole}</div></td>
                  <td className="small text-nowrap"><ChannelBadge channel={n.channel} /></td>
                  <td className="small">{n.typeName}</td>
                  <td className="small text-nowrap">{n.scheduleDay === 0 ? '—' : `Day ${n.scheduleDay}`}</td>
                  <td className="text-nowrap"><StatusBadge status={n.status} /></td>
                </tr>
              ))}
              {filtered.length === 0 && <tr><td colSpan={7}><EmptyState icon="bi-bell" message="No notifications match your filters" /></td></tr>}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
