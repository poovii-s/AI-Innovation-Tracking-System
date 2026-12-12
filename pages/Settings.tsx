import { useAlia } from '@/context/AppContext';
import { PageHeader, DemoNote, ChannelBadge } from '@/components/ui';
import { useNavigate } from 'react-router-dom';
import { useState } from 'react';
import { DEFAULT_CHANNEL_CONFIG, DEFAULT_REMINDER_CONFIG } from '@/store';
import type { Channel } from '@/types';

const CHANNELS: Channel[] = ['WhatsApp', 'Email', 'Phone Call', 'Manager Alert'];

export default function Settings() {
  const {
    state,
    currentUser,
    backendMode,
    logout,
    resetDemoData,
    addTower,
    removeTower,
    toggleReminderRule,
    updateReminderDay,
    resetReminderRules,
    toggleChannel,
  } = useAlia();
  const navigate = useNavigate();
  const [confirmReset, setConfirmReset] = useState(false);
  const [done, setDone] = useState(false);

  const [newTower, setNewTower] = useState('');
  const [towerMsg, setTowerMsg] = useState<{ type: 'success' | 'danger'; text: string } | null>(null);

  if (!currentUser) return null;

  const isSuperAdmin = currentUser.role === 'Super Admin';
  const towers = state.towers ?? [];
  const reminderRules = [...(state.reminderConfig?.length ? state.reminderConfig : DEFAULT_REMINDER_CONFIG)].sort(
    (a, b) => a.day - b.day
  );
  const channelConfig = state.channelConfig ?? DEFAULT_CHANNEL_CONFIG;

  const doReset = async () => {
    await resetDemoData();
    setConfirmReset(false);
    setDone(true);
    setTimeout(() => setDone(false), 5000);
  };

  const handleAddTower = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await addTower(newTower);
    if (!res.ok) {
      setTowerMsg({ type: 'danger', text: res.error ?? 'Could not add tower.' });
      return;
    }
    setTowerMsg({ type: 'success', text: `Technology tower "${newTower.trim()}" added.` });
    setNewTower('');
    setTimeout(() => setTowerMsg(null), 4000);
  };

  const handleRemoveTower = async (name: string) => {
    const res = await removeTower(name);
    if (!res.ok) {
      setTowerMsg({ type: 'danger', text: res.error ?? 'Could not remove tower.' });
      return;
    }
    setTowerMsg({ type: 'success', text: `Technology tower "${name}" removed.` });
    setTimeout(() => setTowerMsg(null), 4000);
  };

  return (
    <div>
      <PageHeader
        title="Settings"
        subtitle={
          isSuperAdmin
            ? 'System settings, tower management, reminder intervals, and notification channel configuration.'
            : 'Demo environment preferences and account information.'
        }
      />

      <div className="row g-3">
        <div className="col-lg-6">
          <div className="alia-card h-100">
            <div className="card-header">Account</div>
            <div className="card-body">
              <dl className="row mb-0">
                <dt className="col-4 small text-secondary fw-normal">Name</dt><dd className="col-8 small text-dark">{currentUser.name}</dd>
                <dt className="col-4 small text-secondary fw-normal">Email</dt><dd className="col-8 small text-dark">{currentUser.email}</dd>
                <dt className="col-4 small text-secondary fw-normal">Role</dt><dd className="col-8 small text-dark">{currentUser.role}</dd>
                <dt className="col-4 small text-secondary fw-normal">Tower</dt><dd className="col-8 small text-dark">{currentUser.tower}</dd>
              </dl>
              <hr />
              <button className="btn btn-outline-danger" onClick={async () => { await logout(); navigate('/login'); }}>
                <i className="bi bi-box-arrow-right me-1" />Sign Out
              </button>
            </div>
          </div>
        </div>

        <div className="col-lg-6">
          <div className="alia-card h-100">
            <div className="card-header">Demo Data</div>
            <div className="card-body">
              <p className="small text-secondary">
                All application data (innovations, assignments, progress, notifications, users, and configuration) is
                stored in this browser and persists across page refreshes.
              </p>
              {done && <div className="alert alert-success small py-2">Demo data has been reset to the original sample records.</div>}
              {!confirmReset ? (
                <button className="btn btn-outline-warning" onClick={() => setConfirmReset(true)}>
                  <i className="bi bi-arrow-counterclockwise me-1" />Reset Demo Data
                </button>
              ) : (
                <div className="alert alert-warning small">
                  This restores the original sample data and discards everything created in this demo. Continue?
                  <div className="d-flex gap-2 mt-2">
                    <button className="btn btn-sm btn-danger" onClick={doReset}>Yes, Reset</button>
                    <button className="btn btn-sm btn-outline-secondary" onClick={() => setConfirmReset(false)}>Cancel</button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {isSuperAdmin && (
          <>
            <div className="col-lg-5">
              <div className="alia-card h-100">
                <div className="card-header d-flex justify-content-between align-items-center">
                  <span><i className="bi bi-diagram-3 me-2 text-primary" />Tower Management</span>
                  <span className="badge text-bg-light border">{towers.length}</span>
                </div>
                <div className="card-body">
                  {towerMsg && (
                    <div className={`alert alert-${towerMsg.type} py-2 small`}>{towerMsg.text}</div>
                  )}
                  <form className="d-flex gap-2 mb-3" onSubmit={handleAddTower}>
                    <input
                      className="form-control form-control-sm"
                      placeholder="New technology tower name…"
                      value={newTower}
                      onChange={(e) => setNewTower(e.target.value)}
                    />
                    <button type="submit" className="btn btn-sm btn-primary text-nowrap">
                      <i className="bi bi-plus-lg me-1" />Add Tower
                    </button>
                  </form>
                  <ul className="list-group list-group-flush">
                    {towers.map((t) => (
                      <li key={t} className="list-group-item px-0 py-2 d-flex justify-content-between align-items-center">
                        <span className="small fw-medium text-dark">{t}</span>
                        <button
                          type="button"
                          className="btn btn-sm btn-outline-danger py-0 px-2"
                          onClick={() => handleRemoveTower(t)}
                          title={`Remove ${t}`}
                        >
                          <i className="bi bi-trash" />
                        </button>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>

            <div className="col-lg-7">
              <div className="alia-card h-100">
                <div className="card-header d-flex justify-content-between align-items-center">
                  <span><i className="bi bi-broadcast me-2 text-primary" />Notification Channel Configuration</span>
                  <button type="button" className="btn btn-sm btn-outline-secondary" onClick={resetReminderRules}>
                    Reset Defaults
                  </button>
                </div>
                <div className="card-body">
                  <div className="row g-2 mb-4">
                    {CHANNELS.map((ch) => (
                      <div className="col-6 col-sm-3" key={ch}>
                        <div className="border rounded p-2 d-flex flex-column justify-content-between h-100">
                          <div className="small fw-medium text-dark mb-2">
                            <ChannelBadge channel={ch} />
                          </div>
                          <div className="form-check form-switch mb-0">
                            <input
                              className="form-check-input"
                              type="checkbox"
                              id={`ch-${ch}`}
                              checked={channelConfig[ch]}
                              onChange={() => toggleChannel(ch)}
                            />
                            <label className="form-check-label small" htmlFor={`ch-${ch}`}>
                              {channelConfig[ch] ? 'Enabled' : 'Disabled'}
                            </label>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>

                  <h6 className="fw-bold small text-uppercase text-secondary mb-2">Reminder &amp; Escalation Intervals</h6>
                  <div className="table-responsive">
                    <table className="table table-sm mb-0">
                      <thead>
                        <tr><th>Day</th><th>Notification</th><th>Channel</th><th>Target</th><th>Active</th></tr>
                      </thead>
                      <tbody>
                        {reminderRules.map((rule) => (
                          <tr key={rule.id}>
                            <td style={{ width: 84 }}>
                              <input
                                type="number"
                                min={1}
                                max={90}
                                className="form-control form-control-sm"
                                value={rule.day}
                                onChange={(e) => updateReminderDay(rule.id, Number(e.target.value))}
                                aria-label={`Day for ${rule.name}`}
                              />
                            </td>
                            <td className="small fw-medium text-dark">{rule.name}</td>
                            <td className="small text-nowrap"><ChannelBadge channel={rule.channel} /></td>
                            <td className="small text-capitalize text-nowrap">{rule.target}</td>
                            <td>
                              <div className="form-check form-switch mb-0">
                                <input
                                  className="form-check-input"
                                  type="checkbox"
                                  checked={rule.enabled}
                                  onChange={() => toggleReminderRule(rule.id)}
                                  aria-label={`Toggle ${rule.name}`}
                                />
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            </div>
          </>
        )}

        <div className="col-12">
          <div className="alia-card">
            <div className="card-header">Environment &amp; Architecture</div>
            <div className="card-body small text-secondary">
              <DemoNote>
                {backendMode === 'api'
                  ? 'Connected to Python FastAPI backend (/api/v1) with JWT authentication, PBKDF2 password hashing, SQLAlchemy ORM database persistence, RBAC enforcement, and APScheduler background reminder checks. External WhatsApp/Phone providers remain simulated unless API credentials are configured in backend/.env.'
                  : 'Running in offline Demo Mode (localStorage fallback) because the FastAPI backend is not running. Start the backend server to enable live JWT auth, SQL database persistence, and background scheduling.'}
              </DemoNote>
              <ul className="mb-0">
                <li>Demo password for seeded accounts: <strong>Password123</strong></li>
                <li>Backend API: <code>http://127.0.0.1:8000/api/v1</code> (Swagger docs at <code>/docs</code>)</li>
                <li>Follow-up schedule: Configurable Day 1 to Day 16 reminders and overdue escalations</li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
