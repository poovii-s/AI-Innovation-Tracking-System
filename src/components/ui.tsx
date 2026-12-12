import type { ReactNode } from 'react';

export interface StatusBadgeProps {
  status: string;
}

const STATUS_STYLES: Record<string, string> = {
  Submitted: 'bg-info-subtle text-info-emphasis',
  'Pending Approval': 'bg-warning-subtle text-warning-emphasis',
  Approved: 'bg-success-subtle text-success-emphasis',
  Rejected: 'bg-danger-subtle text-danger-emphasis',
  'Modifications Requested': 'bg-secondary-subtle text-secondary-emphasis',
  'In Progress': 'bg-primary-subtle text-primary-emphasis',
  'Pending Final Review': 'bg-info-subtle text-info-emphasis',
  Completed: 'bg-success-subtle text-success-emphasis',
  Overdue: 'bg-danger-subtle text-danger-emphasis',
  Sent: 'bg-success-subtle text-success-emphasis',
  Pending: 'bg-warning-subtle text-warning-emphasis',
  Escalated: 'bg-danger-subtle text-danger-emphasis',
};

export function StatusBadge({ status }: StatusBadgeProps) {
  const style = STATUS_STYLES[status] ?? 'bg-light text-dark';
  return <span className={`badge badge-status ${style}`}>{status}</span>;
}

export function ChannelBadge({ channel }: { channel: string }) {
  const map: Record<string, { icon: string; cls: string }> = {
    WhatsApp: { icon: 'bi-whatsapp', cls: 'text-success' },
    Email: { icon: 'bi-envelope', cls: 'text-primary' },
    'Phone Call': { icon: 'bi-telephone', cls: 'text-warning' },
    'Manager Alert': { icon: 'bi-megaphone', cls: 'text-danger' },
  };
  const info = map[channel] ?? { icon: 'bi-bell', cls: 'text-secondary' };
  return (
    <span className="d-inline-flex align-items-center gap-1">
      <i className={`bi ${info.icon} ${info.cls}`} />
      {channel}
    </span>
  );
}

export interface StatCardProps {
  icon: string;
  label: string;
  value: number | string;
  color: string;
  bg: string;
  onClick?: () => void;
}

export function StatCard({ icon, label, value, color, bg, onClick }: StatCardProps) {
  return (
    <div className="stat-card" role={onClick ? 'button' : undefined} onClick={onClick} style={{ cursor: onClick ? 'pointer' : 'default' }}>
      <div className="icon" style={{ background: bg, color }}>
        <i className={`bi ${icon}`} />
      </div>
      <div>
        <div className="value">{value}</div>
        <div className="label">{label}</div>
      </div>
    </div>
  );
}

export function PageHeader({ title, subtitle, actions }: { title: string; subtitle?: string; actions?: ReactNode }) {
  return (
    <div className="d-flex flex-wrap align-items-start justify-content-between gap-3 mb-4">
      <div>
        <h1 className="alia-page-title">{title}</h1>
        {subtitle && <p className="alia-page-sub mb-0">{subtitle}</p>}
      </div>
      {actions && <div className="d-flex gap-2 flex-wrap">{actions}</div>}
    </div>
  );
}

export function EmptyState({ icon, message, hint }: { icon: string; message: string; hint?: string }) {
  return (
    <div className="text-center py-5">
      <i className={`bi ${icon} fs-1 text-secondary opacity-50`} />
      <p className="mt-3 mb-1 fw-semibold text-dark">{message}</p>
      {hint && <p className="text-secondary small">{hint}</p>}
    </div>
  );
}

export function DemoNote({ children }: { children: ReactNode }) {
  return (
    <div className="alert alert-info d-flex align-items-start gap-2 py-2 small" role="alert">
      <i className="bi bi-info-circle mt-1" />
      <div>{children}</div>
    </div>
  );
}
