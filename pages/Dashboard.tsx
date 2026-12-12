import { useMemo } from 'react';
import { Bar, Doughnut } from 'react-chartjs-2';
import {
  ArcElement,
  BarElement,
  CategoryScale,
  Chart as ChartJS,
  Legend,
  LinearScale,
  Tooltip,
} from 'chart.js';
import { Link, useNavigate } from 'react-router-dom';
import { useAlia } from '@/context/AppContext';
import { PageHeader, StatCard, StatusBadge, EmptyState } from '@/components/ui';
import type { Innovation, InnovationStatus } from '@/types';

ChartJS.register(ArcElement, BarElement, CategoryScale, LinearScale, Tooltip, Legend);

const countByStatus = (innovations: Innovation[]) => {
  const counts: Record<string, number> = {};
  innovations.forEach((i) => {
    counts[i.status] = (counts[i.status] ?? 0) + 1;
  });
  return counts;
};

export default function Dashboard() {
  const { state, currentUser } = useAlia();
  const navigate = useNavigate();

  const stats = useMemo(() => {
    const counts = countByStatus(state.innovations);
    return {
      total: state.innovations.length,
      pending: (counts['Pending Approval'] ?? 0) + (counts['Submitted'] ?? 0),
      approved:
        (counts['Approved'] ?? 0) +
        (counts['In Progress'] ?? 0) +
        (counts['Pending Final Review'] ?? 0) +
        (counts['Completed'] ?? 0) +
        (counts['Overdue'] ?? 0),
      inProgress: (counts['In Progress'] ?? 0) + (counts['Pending Final Review'] ?? 0),
      completed: counts['Completed'] ?? 0,
      overdue: counts['Overdue'] ?? 0,
    };
  }, [state.innovations]);

  const statusChart = useMemo(() => {
    const counts = countByStatus(state.innovations);
    const labels: InnovationStatus[] = [
      'Pending Approval',
      'Modifications Requested',
      'Approved',
      'In Progress',
      'Pending Final Review',
      'Completed',
      'Overdue',
      'Rejected',
    ];
    return {
      data: {
        labels,
        datasets: [
          {
            data: labels.map((l) =>
              l === 'Pending Approval'
                ? (counts['Pending Approval'] ?? 0) + (counts['Submitted'] ?? 0)
                : (counts[l] ?? 0)
            ),
            backgroundColor: [
              '#f5a623',
              '#6c757d',
              '#2e9e5b',
              '#1a6fe0',
              '#0dcaf0',
              '#0f3f80',
              '#dc3545',
              '#8a94a6',
            ],
            borderWidth: 0,
          },
        ],
      },
      total: state.innovations.length,
    };
  }, [state.innovations]);

  const towerChart = useMemo(() => {
    const towers: Record<string, number> = {};
    state.innovations.forEach((i) => {
      towers[i.tower] = (towers[i.tower] ?? 0) + 1;
    });
    const entries = Object.entries(towers).sort((a, b) => b[1] - a[1]);
    return {
      data: {
        labels: entries.map((e) => e[0]),
        datasets: [
          {
            label: 'Innovations',
            data: entries.map((e) => e[1]),
            backgroundColor: '#1a6fe0',
            borderRadius: 6,
            maxBarThickness: 28,
          },
        ],
      },
    };
  }, [state.innovations]);

  const recent = useMemo(
    () => [...state.innovations].sort((a, b) => b.submissionDate.localeCompare(a.submissionDate)).slice(0, 5),
    [state.innovations]
  );

  const upcoming = useMemo(() => {
    const today = new Date().toISOString().slice(0, 10);
    return state.assignments
      .filter((a) => a.status !== 'Completed' && a.targetDate >= today)
      .sort((a, b) => a.targetDate.localeCompare(b.targetDate))
      .slice(0, 5);
  }, [state.assignments]);

  const overdue = useMemo(
    () => state.assignments.filter((a) => a.status === 'Overdue' || (a.status !== 'Completed' && a.targetDate < new Date().toISOString().slice(0, 10))),
    [state.assignments]
  );

  const recentNotifications = useMemo(
    () => [...state.notifications].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 5),
    [state.notifications]
  );

  const titleOf = (id: string) => state.innovations.find((i) => i.id === id)?.title ?? 'Unknown innovation';
  const canApprovals = ['Tower Lead', 'Super Admin', 'Innovation Manager'].includes(currentUser?.role ?? '');
  const canInnovations = ['Super Admin', 'Innovation Manager', 'Tower Lead', 'Project Manager', 'Management'].includes(currentUser?.role ?? '');
  const canNotifications = ['Super Admin', 'Innovation Manager', 'Project Manager', 'Tower Lead', 'Employee'].includes(currentUser?.role ?? '');

  const employeeSummary = useMemo(() => {
    if (!currentUser || currentUser.role !== 'Employee') return null;
    const mySubs = state.innovations.filter((i) => i.submittedById === currentUser.id);
    const myTasks = state.assignments.filter((a) => a.assignedToId === currentUser.id);
    return {
      submitted: mySubs.length,
      activeTasks: myTasks.filter((a) => a.status !== 'Completed').length,
      completedTasks: myTasks.filter((a) => a.status === 'Completed').length,
      unreadAlerts: state.notifications.filter((n) => n.recipientId === currentUser.id).length,
    };
  }, [currentUser, state.innovations, state.assignments, state.notifications]);

  return (
    <div>
      <PageHeader
        title={`Welcome back, ${currentUser?.name.split(' ')[0]}`}
        subtitle="Innovation portfolio overview across all technology towers."
      />

      {employeeSummary && (
        <div className="alia-card mb-4">
          <div className="card-header d-flex justify-content-between align-items-center flex-wrap gap-2">
            <span><i className="bi bi-person-workspace me-2 text-primary" />My Employee Portal Summary</span>
            <div className="d-flex gap-2 flex-wrap">
              <Link to="/submit" className="btn btn-sm btn-primary">Submit Innovation</Link>
              <Link to="/my-tasks" className="btn btn-sm btn-outline-primary">My Tasks ({employeeSummary.activeTasks})</Link>
              <Link to="/notifications" className="btn btn-sm btn-outline-secondary">Notifications ({employeeSummary.unreadAlerts})</Link>
            </div>
          </div>
          <div className="card-body py-3">
            <div className="row g-3 text-center">
              <div className="col-4">
                <div className="fw-bold fs-5 text-dark">{employeeSummary.submitted}</div>
                <div className="small text-secondary">My Submissions</div>
              </div>
              <div className="col-4">
                <div className="fw-bold fs-5 text-primary">{employeeSummary.activeTasks}</div>
                <div className="small text-secondary">Active Tasks</div>
              </div>
              <div className="col-4">
                <div className="fw-bold fs-5 text-success">{employeeSummary.completedTasks}</div>
                <div className="small text-secondary">Completed Tasks</div>
              </div>
            </div>
          </div>
        </div>
      )}

      <div className="row g-3 mb-4">
        <div className="col-6 col-xl-2 col-md-4">
          <StatCard icon="bi-lightbulb" label="Total Innovations" value={stats.total} color="#1a6fe0" bg="#e7f0fd" />
        </div>
        <div className="col-6 col-xl-2 col-md-4">
          <StatCard icon="bi-hourglass-split" label="Pending Approvals" value={stats.pending} color="#b45309" bg="#fef3e2" onClick={canApprovals ? () => navigate('/approvals') : undefined} />
        </div>
        <div className="col-6 col-xl-2 col-md-4">
          <StatCard icon="bi-check2-circle" label="Approved" value={stats.approved} color="#15803d" bg="#e6f6eb" />
        </div>
        <div className="col-6 col-xl-2 col-md-4">
          <StatCard icon="bi-arrow-repeat" label="In Progress" value={stats.inProgress} color="#1a6fe0" bg="#e7f0fd" />
        </div>
        <div className="col-6 col-xl-2 col-md-4">
          <StatCard icon="bi-patch-check" label="Completed" value={stats.completed} color="#0f3f80" bg="#e2ebf8" />
        </div>
        <div className="col-6 col-xl-2 col-md-4">
          <StatCard icon="bi-exclamation-triangle" label="Overdue" value={stats.overdue} color="#dc3545" bg="#fdeaea" onClick={canInnovations ? () => navigate('/innovations') : undefined} />
        </div>
      </div>

      <div className="row g-3 mb-4">
        <div className="col-lg-5">
          <div className="alia-card h-100">
            <div className="card-header d-flex justify-content-between align-items-center">
              Innovation Status
              {canInnovations && <Link to="/innovations" className="small text-decoration-none">View all</Link>}
            </div>
            <div className="card-body d-flex justify-content-center" style={{ height: 300 }}>
              {statusChart.total === 0 ? (
                <EmptyState icon="bi-pie-chart" message="No innovations yet" />
              ) : (
                <div style={{ position: 'relative', width: '100%', maxWidth: 320 }}>
                  <Doughnut
                    data={statusChart.data}
                    options={{
                      maintainAspectRatio: false,
                      cutout: '62%',
                      plugins: { legend: { position: 'bottom', labels: { boxWidth: 12, font: { size: 11 } } } },
                    }}
                  />
                </div>
              )}
            </div>
          </div>
        </div>
        <div className="col-lg-7">
          <div className="alia-card h-100">
            <div className="card-header">Technology Tower Distribution</div>
            <div className="card-body" style={{ height: 300 }}>
              <Bar
                data={towerChart.data}
                options={{
                  maintainAspectRatio: false,
                  plugins: { legend: { display: false } },
                  scales: {
                    y: { beginAtZero: true, ticks: { precision: 0, stepSize: 1 }, grid: { color: '#eef1f6' } },
                    x: { grid: { display: false }, ticks: { font: { size: 10 }, maxRotation: 45, minRotation: 30 } },
                  },
                }}
              />
            </div>
          </div>
        </div>
      </div>

      <div className="row g-3">
        <div className="col-lg-6">
          <div className="alia-card h-100">
            <div className="card-header d-flex justify-content-between align-items-center">
              Recent Submissions
              {canInnovations && <Link to="/innovations" className="small text-decoration-none">View all</Link>}
            </div>
            <div className="table-responsive">
              <table className="table table-hover mb-0">
                <thead>
                  <tr><th>Innovation</th><th>Tower</th><th>Status</th></tr>
                </thead>
                <tbody>
                  {recent.map((i) => (
                    <tr key={i.id}>
                      <td>
                        <div className="fw-medium text-dark text-truncate" style={{ maxWidth: 260 }}>{i.title}</div>
                        <div className="small text-secondary">{i.submittedByName} · {i.submissionDate}</div>
                      </td>
                      <td className="small text-nowrap">{i.tower}</td>
                      <td className="text-nowrap"><StatusBadge status={i.status} /></td>
                    </tr>
                  ))}
                  {recent.length === 0 && (
                    <tr><td colSpan={3}><EmptyState icon="bi-lightbulb" message="No submissions yet" /></td></tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        <div className="col-lg-6">
          <div className="alia-card mb-3">
            <div className="card-header">Upcoming Deadlines</div>
            <ul className="list-group list-group-flush">
              {upcoming.map((a) => (
                <li key={a.id} className="list-group-item d-flex justify-content-between align-items-center px-3 py-2">
                  <div className="text-truncate me-2">
                    <div className="small fw-medium text-dark text-truncate">{titleOf(a.innovationId)}</div>
                    <div className="text-secondary" style={{ fontSize: '0.75rem' }}>{a.assignedToName}</div>
                  </div>
                  <span className="badge text-bg-light border text-dark">{a.targetDate}</span>
                </li>
              ))}
              {upcoming.length === 0 && <li className="list-group-item px-3"><EmptyState icon="bi-calendar-check" message="No upcoming deadlines" /></li>}
            </ul>
          </div>

          <div className="alia-card">
            <div className="card-header text-danger"><i className="bi bi-exclamation-triangle me-1" />Overdue Activities</div>
            <ul className="list-group list-group-flush">
              {overdue.map((a) => (
                <li key={a.id} className="list-group-item d-flex justify-content-between align-items-center px-3 py-2">
                  <div className="text-truncate me-2">
                    <div className="small fw-medium text-dark text-truncate">{titleOf(a.innovationId)}</div>
                    <div className="text-secondary" style={{ fontSize: '0.75rem' }}>Assigned to {a.assignedToName}</div>
                  </div>
                  <StatusBadge status="Overdue" />
                </li>
              ))}
              {overdue.length === 0 && <li className="list-group-item px-3"><EmptyState icon="bi-check2-all" message="Nothing overdue" /></li>}
            </ul>
          </div>
        </div>

        <div className="col-12">
          <div className="alia-card">
            <div className="card-header d-flex justify-content-between align-items-center">
              Recent Notifications
              {canNotifications && <Link to="/notifications" className="small text-decoration-none">View all</Link>}
            </div>
            <div className="table-responsive">
              <table className="table table-hover mb-0">
                <thead>
                  <tr><th>Date</th><th>Innovation</th><th>Recipient</th><th>Channel</th><th>Type</th><th>Status</th></tr>
                </thead>
                <tbody>
                  {recentNotifications.map((n) => (
                    <tr key={n.id}>
                      <td className="small text-nowrap">{n.date}</td>
                      <td className="small text-dark text-truncate" style={{ maxWidth: 240 }}>{n.innovationTitle}</td>
                      <td className="small text-nowrap">{n.recipientName}</td>
                      <td className="small text-nowrap">{n.channel}</td>
                      <td className="small">{n.typeName}</td>
                      <td className="text-nowrap"><StatusBadge status={n.status} /></td>
                    </tr>
                  ))}
                  {recentNotifications.length === 0 && (
                    <tr><td colSpan={6}><EmptyState icon="bi-bell" message="No notifications yet" /></td></tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
