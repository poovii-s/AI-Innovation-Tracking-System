import { useMemo } from 'react';
import { Bar, Doughnut } from 'react-chartjs-2';
import { ArcElement, BarElement, CategoryScale, Chart as ChartJS, Legend, LinearScale, Tooltip } from 'chart.js';
import { useAlia } from '@/context/AppContext';
import { PageHeader, StatCard, EmptyState } from '@/components/ui';

ChartJS.register(ArcElement, BarElement, CategoryScale, LinearScale, Tooltip, Legend);

export default function Reports() {
  const { state } = useAlia();

  const stats = useMemo(() => {
    const byStatus: Record<string, number> = {};
    state.innovations.forEach((i) => { byStatus[i.status] = (byStatus[i.status] ?? 0) + 1; });
    const pending = (byStatus['Pending Approval'] ?? 0) + (byStatus['Submitted'] ?? 0) + (byStatus['Modifications Requested'] ?? 0) + (byStatus['Approved'] ?? 0);
    const completed = byStatus['Completed'] ?? 0;
    const inProgress = (byStatus['In Progress'] ?? 0) + (byStatus['Pending Final Review'] ?? 0);
    const overdue = byStatus['Overdue'] ?? 0;
    const rejected = byStatus['Rejected'] ?? 0;
    return { total: state.innovations.length, pending, completed, inProgress, overdue, rejected };
  }, [state.innovations]);

  const towerData = useMemo(() => {
    const towers: Record<string, { total: number; completed: number }> = {};
    state.innovations.forEach((i) => {
      towers[i.tower] = towers[i.tower] ?? { total: 0, completed: 0 };
      towers[i.tower].total++;
      if (i.status === 'Completed') towers[i.tower].completed++;
    });
    const entries = Object.entries(towers).sort((a, b) => b[1].total - a[1].total);
    return {
      labels: entries.map((e) => e[0]),
      total: entries.map((e) => e[1].total),
      completed: entries.map((e) => e[1].completed),
    };
  }, [state.innovations]);

  const contribution = useMemo(() => {
    const map: Record<string, number> = {};
    state.innovations.forEach((i) => { map[i.submittedByName] = (map[i.submittedByName] ?? 0) + 1; });
    return Object.entries(map).sort((a, b) => b[1] - a[1]);
  }, [state.innovations]);

  const avgProgress = useMemo(() => {
    if (!state.assignments.length) return 0;
    return Math.round(state.assignments.reduce((s, a) => s + a.progress, 0) / state.assignments.length);
  }, [state.assignments]);

  const completionRate = stats.total ? Math.round((stats.completed / stats.total) * 100) : 0;

  const pieData = {
    labels: ['Completed', 'In Progress', 'Pending / Approved', 'Overdue', 'Rejected'],
    datasets: [{
      data: [stats.completed, stats.inProgress, stats.pending, stats.overdue, stats.rejected],
      backgroundColor: ['#0f3f80', '#1a6fe0', '#f5a623', '#dc3545', '#8a94a6'],
      borderWidth: 0,
    }],
  };

  return (
    <div>
      <PageHeader title="Management Reports" subtitle="Innovation performance overview for management review." />

      <div className="row g-3 mb-4">
        <div className="col-6 col-md-4 col-xl-2"><StatCard icon="bi-lightbulb" label="Total Innovations" value={stats.total} color="#1a6fe0" bg="#e7f0fd" /></div>
        <div className="col-6 col-md-4 col-xl-2"><StatCard icon="bi-hourglass-split" label="Pending / Open" value={stats.pending} color="#b45309" bg="#fef3e2" /></div>
        <div className="col-6 col-md-4 col-xl-2"><StatCard icon="bi-patch-check" label="Completed" value={stats.completed} color="#15803d" bg="#e6f6eb" /></div>
        <div className="col-6 col-md-4 col-xl-2"><StatCard icon="bi-arrow-repeat" label="In Progress" value={stats.inProgress} color="#1a6fe0" bg="#e7f0fd" /></div>
        <div className="col-6 col-md-4 col-xl-2"><StatCard icon="bi-exclamation-triangle" label="Overdue" value={stats.overdue} color="#dc3545" bg="#fdeaea" /></div>
        <div className="col-6 col-md-4 col-xl-2"><StatCard icon="bi-percent" label="Completion Rate" value={`${completionRate}%`} color="#0f3f80" bg="#e2ebf8" /></div>
      </div>

      <div className="row g-3 mb-4">
        <div className="col-lg-5">
          <div className="alia-card h-100">
            <div className="card-header">Completed vs Pending</div>
            <div className="card-body d-flex justify-content-center" style={{ height: 300 }}>
              {stats.total === 0 ? <EmptyState icon="bi-pie-chart" message="No data" /> : (
                <div style={{ position: 'relative', width: '100%', maxWidth: 320 }}>
                  <Doughnut data={pieData} options={{ maintainAspectRatio: false, cutout: '62%', plugins: { legend: { position: 'bottom', labels: { boxWidth: 12, font: { size: 11 } } } } }} />
                </div>
              )}
            </div>
          </div>
        </div>
        <div className="col-lg-7">
          <div className="alia-card h-100">
            <div className="card-header">Innovations by Technology Tower</div>
            <div className="card-body" style={{ height: 300 }}>
              <Bar
                data={{
                  labels: towerData.labels,
                  datasets: [
                    { label: 'Total', data: towerData.total, backgroundColor: '#1a6fe0', borderRadius: 6, maxBarThickness: 24 },
                    { label: 'Completed', data: towerData.completed, backgroundColor: '#2e9e5b', borderRadius: 6, maxBarThickness: 24 },
                  ],
                }}
                options={{
                  maintainAspectRatio: false,
                  plugins: { legend: { position: 'bottom', labels: { boxWidth: 12, font: { size: 11 } } } },
                  scales: { y: { beginAtZero: true, ticks: { precision: 0 }, grid: { color: '#eef1f6' } }, x: { grid: { display: false }, ticks: { font: { size: 10 }, maxRotation: 40, minRotation: 25 } } },
                }}
              />
            </div>
          </div>
        </div>
      </div>

      <div className="row g-3">
        <div className="col-lg-7">
          <div className="alia-card">
            <div className="card-header">Employee Contribution</div>
            <div className="table-responsive">
              <table className="table table-hover mb-0">
                <thead><tr><th>Employee</th><th>Innovations Submitted</th><th>Share</th></tr></thead>
                <tbody>
                  {contribution.map(([name, count]) => (
                    <tr key={name}>
                      <td className="small fw-medium text-dark">{name}</td>
                      <td className="small">{count}</td>
                      <td style={{ minWidth: 140 }}>
                        <div className="progress"><div className="progress-bar" style={{ width: `${Math.round((count / stats.total) * 100)}%`, background: 'var(--alia-blue)' }} /></div>
                      </td>
                    </tr>
                  ))}
                  {contribution.length === 0 && <tr><td colSpan={3}><EmptyState icon="bi-people" message="No data" /></td></tr>}
                </tbody>
              </table>
            </div>
          </div>
        </div>
        <div className="col-lg-5">
          <div className="alia-card h-100">
            <div className="card-header">Progress Summary</div>
            <div className="card-body">
              <div className="d-flex justify-content-between align-items-center mb-3">
                <span className="small text-secondary">Average assignment progress</span>
                <span className="fw-bold text-dark fs-5">{avgProgress}%</span>
              </div>
              <div className="progress mb-4"><div className="progress-bar" style={{ width: `${avgProgress}%`, background: 'var(--alia-blue)' }} /></div>
              <table className="table table-sm">
                <tbody>
                  <tr><td className="small text-secondary">Active assignments</td><td className="small fw-semibold text-dark text-end">{state.assignments.filter((a) => a.status !== 'Completed').length}</td></tr>
                  <tr><td className="small text-secondary">Completed assignments</td><td className="small fw-semibold text-dark text-end">{state.assignments.filter((a) => a.status === 'Completed').length}</td></tr>
                  <tr><td className="small text-secondary">Overdue assignments</td><td className="small fw-semibold text-danger text-end">{state.assignments.filter((a) => a.status === 'Overdue').length}</td></tr>
                  <tr><td className="small text-secondary">Progress updates logged</td><td className="small fw-semibold text-dark text-end">{state.progressUpdates.length}</td></tr>
                  <tr><td className="small text-secondary">Reminder records</td><td className="small fw-semibold text-dark text-end">{state.notifications.length}</td></tr>
                  <tr><td className="small text-secondary">Escalations raised</td><td className="small fw-semibold text-danger text-end">{state.escalations.length}</td></tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
