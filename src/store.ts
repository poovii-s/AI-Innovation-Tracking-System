import { TOWERS } from './components/towers';
import type {
  AppState,
  Assignment,
  AuditLog,
  ChannelConfig,
  Escalation,
  FollowUpNotification,
  Innovation,
  Priority,
  ProgressUpdate,
  ReminderRule,
  User,
} from './types';

export const DEFAULT_REMINDER_CONFIG: ReminderRule[] = [
  { id: 'REM-01', day: 1, name: 'Assignment Confirmation', channel: 'WhatsApp', target: 'employee', enabled: true },
  { id: 'REM-02', day: 3, name: 'Progress Reminder', channel: 'WhatsApp', target: 'employee', enabled: true },
  { id: 'REM-03', day: 5, name: 'Follow-up Reminder', channel: 'Email', target: 'employee', enabled: true },
  { id: 'REM-04', day: 8, name: 'Progress Update Request', channel: 'WhatsApp', target: 'employee', enabled: true },
  { id: 'REM-05', day: 10, name: 'Formal Reminder', channel: 'Email', target: 'employee', enabled: true },
  { id: 'REM-06', day: 12, name: 'Personal Follow-up', channel: 'Phone Call', target: 'employee', enabled: true },
  { id: 'REM-07', day: 14, name: 'Final Reminder', channel: 'WhatsApp', target: 'employee', enabled: true },
  { id: 'REM-08', day: 14, name: 'Final Reminder', channel: 'Email', target: 'employee', enabled: true },
  { id: 'REM-09', day: 15, name: 'Deadline Notification', channel: 'Manager Alert', target: 'manager', enabled: true },
  { id: 'REM-10', day: 16, name: 'Overdue Escalation', channel: 'Manager Alert', target: 'employee', enabled: true },
  { id: 'REM-11', day: 16, name: 'Overdue Escalation', channel: 'Manager Alert', target: 'manager', enabled: true },
];

export const DEFAULT_CHANNEL_CONFIG: ChannelConfig = {
  WhatsApp: true,
  Email: true,
  'Phone Call': true,
  'Manager Alert': true,
};

const KEY = 'alia_app_state_v1';
const SESSION_KEY = 'alia_session_v1';

const daysAgo = (n: number): string => {
  const d = new Date();
  d.setDate(d.getDate() - n);
  return d.toISOString().slice(0, 10);
};

const daysFromNow = (n: number): string => {
  const d = new Date();
  d.setDate(d.getDate() + n);
  return d.toISOString().slice(0, 10);
};

function seedUsers(): User[] {
  const raw: Array<[string, string, User['role'], string]> = [
    ['Sara Al-Rashid', 'admin@alia.com', 'Super Admin', 'AI & Automation'],
    ['Omar Haddad', 'manager@alia.com', 'Innovation Manager', 'Application Development'],
    ['Layla Nasser', 'lead@alia.com', 'Tower Lead', 'Application Development'],
    ['Yousef Karim', 'employee@alia.com', 'Employee', 'Application Development'],
    ['Mona Fathi', 'project@alia.com', 'Project Manager', 'DevOps'],
    ['Khalid Mansour', 'management@alia.com', 'Management', 'Cyber Security'],
    ['Rana Zaid', 'rana.zaid@alia.com', 'Employee', 'Data Engineering'],
    ['Tariq Saleh', 'lead2@alia.com', 'Tower Lead', 'Cyber Security'],
    ['Noura Aziz', 'noura.aziz@alia.com', 'Employee', 'Quality Assurance'],
    ['Faisal Othman', 'faisal.othman@alia.com', 'Employee', 'DevOps'],
  ];
  return raw.map(([name, email, role, tower], i) => ({
    id: `U-${String(i + 1).padStart(3, '0')}`,
    name,
    email,
    role,
    tower,
    active: true,
    createdAt: daysAgo(120 - i * 5),
  }));
}

function seedInnovations(): Innovation[] {
  const raw: Array<{
    t: string;
    d: string;
    p: string;
    s: string;
    b: string;
    tower: string;
    by: string;
    status: Innovation['status'];
    days: number;
    note?: string;
  }> = [
    {
      t: 'AI-Powered Code Review Assistant',
      d: 'An LLM-based assistant that reviews pull requests automatically and suggests improvements before human review.',
      p: 'Manual code reviews take 2-3 days per PR, creating bottlenecks in release cycles and inconsistent review quality.',
      s: 'Integrate an AI assistant into the Git workflow that pre-screens PRs, flags issues, and drafts review comments.',
      b: 'Reduce review turnaround by 60%, improve code quality consistency, free senior engineers for complex work.',
      tower: 'Application Development',
      by: 'Yousef Karim',
      status: 'In Progress',
      days: 45,
    },
    {
      t: 'Automated Regression Test Generator',
      d: 'Tool that analyzes application changes and auto-generates regression test cases with expected outcomes.',
      p: 'Regression suites are updated manually and often miss edge cases introduced by new features.',
      s: 'Machine learning model trained on historical defects that generates and prioritizes regression tests.',
      b: 'Catch 40% more edge-case defects, reduce test authoring effort by half.',
      tower: 'Quality Assurance',
      by: 'Noura Aziz',
      status: 'Completed',
      days: 90,
    },
    {
      t: 'Zero-Downtime Blue-Green Deployment Pipeline',
      d: 'Standardized blue-green deployment template for all production services with automated rollback.',
      p: 'Deployment windows require maintenance downtime and rollbacks are slow and error-prone.',
      s: 'Container-based blue-green switching with health-check driven automated rollback scripts.',
      b: 'Eliminate deployment downtime, cut rollback time from hours to seconds.',
      tower: 'DevOps',
      by: 'Faisal Othman',
      status: 'Overdue',
      days: 70,
    },
    {
      t: 'Data Quality Monitoring Dashboard',
      d: 'Real-time dashboard tracking completeness, freshness, and validity of critical data pipelines.',
      p: 'Downstream teams discover data issues from business users instead of proactive alerts.',
      s: 'Automated data profiling with anomaly detection and alert routing to pipeline owners.',
      b: 'Faster incident detection, higher trust in reporting, reduced manual data checks.',
      tower: 'Data Engineering',
      by: 'Rana Zaid',
      status: 'Pending Approval',
      days: 4,
    },
    {
      t: 'Security Incident Response Chatbot',
      d: 'Conversational bot that guides first responders through incident playbooks and logs actions.',
      p: 'Security analysts follow playbooks manually under time pressure, causing missed steps.',
      s: 'Chatbot integrated with the SIEM that walks analysts through triage steps and records timeline.',
      b: 'Faster, more consistent incident response; complete audit trail.',
      tower: 'Cyber Security',
      by: 'Tariq Saleh',
      status: 'Approved',
      days: 12,
    },
    {
      t: 'Self-Service Access Request Portal',
      d: 'Employees request system access through a guided portal with automated approvals routing.',
      p: 'Access requests arrive by email, get lost, and take two weeks to fulfill on average.',
      s: 'Portal with role-based request templates, manager approval workflow, and auto-provisioning hooks.',
      b: 'Cut access fulfillment time to 2 days; full request audit trail.',
      tower: 'Infrastructure Management',
      by: 'Yousef Karim',
      status: 'Rejected',
      days: 30,
      note: 'Scope overlaps with the existing IAM rollout planned this quarter. Please re-submit after the IAM go-live with a revised integration approach.',
    },
    {
      t: 'Legacy Report Migrator Bot',
      d: 'Automated conversion of legacy Crystal Reports to modern Power BI dashboards.',
      p: '120+ legacy reports run on an unsupported platform; manual migration would take a year.',
      s: 'Parser that converts report definitions to Power BI datasets with validation report.',
      b: 'Migrate all reports in 3 months instead of 12; remove legacy platform risk.',
      tower: 'Application Development',
      by: 'Rana Zaid',
      status: 'In Progress',
      days: 55,
    },
    {
      t: 'Predictive Incidents from Log Patterns',
      d: 'ML service that scans logs for known failure precursors and predicts incidents before impact.',
      p: 'Incidents are reacted to after users are affected; logs already contain early warning signals.',
      s: 'Pattern mining on historical incidents, real-time scoring service with alerting.',
      b: 'Predict 30% of production incidents; reduce MTTR.',
      tower: 'AI & Automation',
      by: 'Noura Aziz',
      status: 'Modifications Requested',
      days: 20,
      note: 'Promising idea. Please clarify the model retraining strategy and add an estimated false-positive rate before resubmitting.',
    },
    {
      t: 'Infrastructure Drift Detection Agent',
      d: 'Agent comparing live infrastructure against declared configuration and raising drift alerts.',
      p: 'Manual changes on servers cause configuration drift leading to unpredictable failures.',
      s: 'Scheduled reconciliation jobs with drift report and remediation suggestions.',
      b: 'Consistent environments, fewer config-related incidents.',
      tower: 'Infrastructure Management',
      by: 'Faisal Othman',
      status: 'Pending Approval',
      days: 2,
    },
    {
      t: 'Automated Release Notes Generator',
      d: 'Generates customer-facing release notes from commit history and ticket metadata.',
      p: 'Release notes are compiled manually and are frequently incomplete or delayed.',
      s: 'Pipeline that aggregates merged PRs, maps them to tickets, and drafts notes for review.',
      b: 'Save 6 hours per release; consistent customer communication.',
      tower: 'Application Development',
      by: 'Yousef Karim',
      status: 'Completed',
      days: 130,
    },
    {
      t: 'API Response Caching Layer',
      d: 'Smart caching middleware that reduces load on core APIs during peak hours.',
      p: 'Core APIs slow down during month-end peaks; repeated identical queries waste resources.',
      s: 'Redis-backed cache with smart invalidation based on entity change events.',
      b: '70% reduction in peak-time DB load; faster page loads.',
      tower: 'Application Development',
      by: 'Rana Zaid',
      status: 'In Progress',
      days: 25,
    },
    {
      t: 'Phishing Simulation Platform',
      d: 'Internal platform to run phishing awareness simulations and track user resilience.',
      p: 'Security awareness training lacks measurable outcomes; phishing click rates remain high.',
      s: 'Campaign builder, simulated phishing emails, and per-department reporting dashboards.',
      b: 'Measurable improvement in phishing resilience; targeted training.',
      tower: 'Cyber Security',
      by: 'Tariq Saleh',
      status: 'Submitted',
      days: 1,
    },
  ];

  const PRIORITIES: Priority[] = [
    'High',
    'High',
    'High',
    'Medium',
    'High',
    'Low',
    'Medium',
    'Medium',
    'Low',
    'Medium',
    'High',
    'Medium',
  ];

  const users = seedUsers();
  const byName = (n: string) => users.find((u) => u.name === n)!;
  return raw.map((r, i) => ({
    id: `INN-${String(i + 1).padStart(3, '0')}`,
    title: r.t,
    description: r.d,
    problemStatement: r.p,
    proposedSolution: r.s,
    expectedBenefits: r.b,
    tower: r.tower,
    priority: PRIORITIES[i] ?? 'Medium',
    submittedById: byName(r.by).id,
    submittedByName: r.by,
    submissionDate: daysAgo(r.days),
    status: r.status,
    approvalNote: r.note,
  }));
}

function seedAssignments(): Assignment[] {
  const users = seedUsers();
  const byName = (n: string) => users.find((u) => u.name === n)!;
  const rows: Array<{
    inn: string;
    to: string;
    by: string;
    target: number;
    progress: number;
    status: Assignment['status'];
    notes: string;
    days: number;
  }> = [
    { inn: 'INN-001', to: 'Yousef Karim', by: 'Layla Nasser', target: 21, progress: 65, status: 'In Progress', notes: 'Start with the PR pre-screen prototype. Coordinate with the platform team for Git integration.', days: 30 },
    { inn: 'INN-002', to: 'Noura Aziz', by: 'Layla Nasser', target: -5, progress: 100, status: 'Completed', notes: 'Pilot on the billing module first, then expand coverage.', days: 75 },
    { inn: 'INN-003', to: 'Faisal Othman', by: 'Omar Haddad', target: -10, progress: 45, status: 'Overdue', notes: 'Use the standard container platform. Rollback drills are mandatory before go-live.', days: 60 },
    { inn: 'INN-007', to: 'Rana Zaid', by: 'Layla Nasser', target: 40, progress: 35, status: 'In Progress', notes: 'Begin with the top 10 most-used reports.', days: 40 },
    { inn: 'INN-011', to: 'Rana Zaid', by: 'Omar Haddad', target: 15, progress: 20, status: 'In Progress', notes: 'Coordinate invalidation design with the API platform team.', days: 20 },
  ];
  return rows.map((r, i) => {
    return {
      id: `ASG-${String(i + 1).padStart(3, '0')}`,
      innovationId: r.inn,
      assignedToId: byName(r.to).id,
      assignedToName: r.to,
      assignedById: byName(r.by).id,
      assignedByName: r.by,
      targetDate: daysFromNow(r.target),
      notes: r.notes,
      assignedDate: daysAgo(r.days),
      progress: r.progress,
      status: r.status,
    };
  });
}

function seedProgress(assignments: Assignment[]): ProgressUpdate[] {
  const rows: Array<[string, number, ProgressUpdate['status'], string, number]> = [
    ['ASG-001', 30, 'In Progress', 'Completed the analysis of review workflows and selected the LLM provider. Draft architecture reviewed with the team.', 20],
    ['ASG-001', 50, 'In Progress', 'Pre-screening prototype works on sample PRs. Working on integration with the CI pipeline.', 10],
    ['ASG-001', 65, 'In Progress', 'CI integration is live in the dev environment. Now tuning prompt quality for review comments.', 3],
    ['ASG-002', 60, 'In Progress', 'Generated first batch of regression tests for billing. Validation against known defects in progress.', 30],
    ['ASG-002', 85, 'In Progress', 'Test generation validated on billing module. Expanding to payments and preparing documentation.', 14],
    ['ASG-002', 100, 'Completed', 'Pilot complete. 212 regression cases generated with 94% precision. Handover documentation submitted for review.', 7],
    ['ASG-003', 25, 'In Progress', 'Blue-green template created for a sample service. Health-check configuration still needs work.', 40],
    ['ASG-003', 45, 'In Progress', 'Rollback scripts drafted. Blocked on permissions for the production load balancer.', 12],
    ['ASG-004', 20, 'In Progress', 'Reported the top 10 legacy reports and mapped their data sources.', 25],
    ['ASG-005', 20, 'In Progress', 'Cache key design agreed. Starting with the customer API endpoints.', 8],
  ];
  const byId = (id: string) => assignments.find((a) => a.id === id)!;
  return rows.map((r, i) => {
    const a = byId(r[0]);
    return {
      id: `PRG-${String(i + 1).padStart(3, '0')}`,
      assignmentId: a.id,
      innovationId: a.innovationId,
      updatedById: a.assignedToId,
      updatedByName: a.assignedToName,
      date: daysAgo(r[4]),
      progress: r[1],
      status: r[2],
      comment: r[3],
    };
  });
}

function seedNotifications(assignments: Assignment[], innovations: Innovation[]): FollowUpNotification[] {
  const schedule: Array<{
    day: number;
    name: string;
    channel: FollowUpNotification['channel'];
    target: 'employee' | 'manager';
  }> = [
    { day: 1, name: 'Assignment Confirmation', channel: 'WhatsApp', target: 'employee' },
    { day: 3, name: 'Progress Reminder', channel: 'WhatsApp', target: 'employee' },
    { day: 5, name: 'Follow-up Reminder', channel: 'Email', target: 'employee' },
    { day: 8, name: 'Progress Update Request', channel: 'WhatsApp', target: 'employee' },
    { day: 10, name: 'Formal Reminder', channel: 'Email', target: 'employee' },
    { day: 12, name: 'Personal Follow-up', channel: 'Phone Call', target: 'employee' },
    { day: 14, name: 'Final Reminder', channel: 'WhatsApp', target: 'employee' },
    { day: 14, name: 'Final Reminder', channel: 'Email', target: 'employee' },
    { day: 15, name: 'Deadline Notification', channel: 'Manager Alert', target: 'manager' },
    { day: 16, name: 'Overdue Escalation', channel: 'Manager Alert', target: 'employee' },
    { day: 16, name: 'Overdue Escalation', channel: 'Manager Alert', target: 'manager' },
  ];
  const rows: FollowUpNotification[] = [];
  const todayStr = new Date().toISOString().slice(0, 10);
  const targets = assignments.filter((a) => {
    const inn = innovations.find((i) => i.id === a.innovationId);
    return inn && inn.status !== 'Completed' && inn.status !== 'Rejected';
  });
  let n = 0;
  targets.forEach((a) => {
    const inn = innovations.find((i) => i.id === a.innovationId);
    if (!inn) return;
    const assignedTime = new Date(`${a.assignedDate}T00:00:00Z`).getTime();
    const isOverdue = a.status === 'Overdue' || inn.status === 'Overdue';
    schedule.forEach((s) => {
      if (s.day >= 15 && !isOverdue) return;
      n++;
      const sendDate = new Date(assignedTime + s.day * 86400000);
      const sendStr = sendDate.toISOString().slice(0, 10);
      const future = sendStr > todayStr;
      const isEmployee = s.target === 'employee';
      rows.push({
        id: `NTF-${String(n).padStart(3, '0')}`,
        scheduleDay: s.day,
        typeName: `${s.name} (Simulated)`,
        channel: s.channel,
        innovationId: inn.id,
        innovationTitle: inn.title,
        assignmentId: a.id,
        assignmentVersion: a.assignmentVersion ?? 1,
        recipientId: isEmployee ? a.assignedToId : a.assignedById,
        recipientName: isEmployee ? a.assignedToName : a.assignedByName,
        recipientRole: isEmployee ? 'Employee' : 'Innovation Manager',
        date: sendStr,
        status: future ? 'Pending' : isOverdue && s.day >= 15 ? 'Escalated' : 'Sent',
        simulated: true,
      });
    });
  });
  return rows;
}

function seedEscalations(): Escalation[] {
  return [
    {
      id: 'ESC-001',
      innovationId: 'INN-003',
      innovationTitle: 'Zero-Downtime Blue-Green Deployment Pipeline',
      employeeName: 'Faisal Othman',
      managerName: 'Omar Haddad',
      daysOverdue: 10,
      date: daysAgo(1),
      reason: 'Target completion date passed 10 days ago. Blocked on production load balancer permissions for 12 days with no progress updates.',
    },
    {
      id: 'ESC-002',
      innovationId: 'INN-001',
      innovationTitle: 'AI-Powered Code Review Assistant',
      employeeName: 'Yousef Karim',
      managerName: 'Omar Haddad',
      daysOverdue: 2,
      date: daysAgo(1),
      reason: 'Target completion date approaching within 21 days while progress has been below 10% for 2 weeks.',
    },
  ];
}

function seedAuditLogs(): AuditLog[] {
  return [
    {
      id: 'AUD-001',
      timestamp: `${daysAgo(45)}T09:15:00`,
      actorId: 'U-004',
      actorName: 'Yousef Karim',
      actorRole: 'Employee',
      action: 'INNOVATION_SUBMITTED',
      entityType: 'Innovation',
      entityId: 'INN-001',
      details: 'Submitted "AI-Powered Code Review Assistant" under Application Development.',
    },
    {
      id: 'AUD-002',
      timestamp: `${daysAgo(30)}T11:30:00`,
      actorId: 'U-003',
      actorName: 'Layla Nasser',
      actorRole: 'Tower Lead',
      action: 'ASSIGNMENT_CREATED',
      entityType: 'Assignment',
      entityId: 'ASG-001',
      details: 'Assigned INN-001 to Yousef Karim with 21-day target.',
    },
    {
      id: 'AUD-003',
      timestamp: `${daysAgo(1)}T08:00:00`,
      actorId: 'U-002',
      actorName: 'Omar Haddad',
      actorRole: 'Innovation Manager',
      action: 'OVERDUE_ESCALATION',
      entityType: 'Notification',
      entityId: 'ESC-001',
      details: 'Escalated overdue innovation INN-003 (Zero-Downtime Blue-Green Deployment Pipeline).',
    },
  ];
}

export function getInitialState(): AppState {
  const innovations = seedInnovations();
  const assignments = seedAssignments().map((a) => ({
    ...a,
    originalTargetDate: a.targetDate,
    deadlineExtended: false,
    extensionStatus: 'None' as const,
    assignmentVersion: 1,
  }));
  return {
    users: seedUsers(),
    innovations,
    assignments,
    progressUpdates: seedProgress(assignments),
    notifications: seedNotifications(assignments, innovations),
    escalations: seedEscalations(),
    towers: [...TOWERS],
    reminderConfig: DEFAULT_REMINDER_CONFIG.map((r) => ({ ...r })),
    channelConfig: { ...DEFAULT_CHANNEL_CONFIG },
    auditLogs: seedAuditLogs(),
  };
}

function isValidUser(u: unknown): u is User {
  if (!u || typeof u !== 'object') return false;
  const obj = u as Record<string, unknown>;
  return (
    typeof obj.id === 'string' &&
    typeof obj.name === 'string' &&
    typeof obj.email === 'string' &&
    typeof obj.role === 'string' &&
    typeof obj.active === 'boolean'
  );
}

function isValidAppState(data: unknown): data is AppState {
  if (!data || typeof data !== 'object' || Array.isArray(data)) return false;
  const obj = data as Record<string, unknown>;
  return (
    Array.isArray(obj.users) &&
    obj.users.length > 0 &&
    obj.users.every(isValidUser) &&
    Array.isArray(obj.innovations) &&
    Array.isArray(obj.assignments) &&
    Array.isArray(obj.progressUpdates) &&
    Array.isArray(obj.notifications) &&
    Array.isArray(obj.escalations)
  );
}

function sanitizeState(state: AppState): AppState {
  return {
    ...state,
    // Never persist passwords in localStorage even if an external edit injected one
    users: state.users.map(({ id, name, email, role, tower, active, createdAt }) => ({
      id,
      name,
      email,
      role,
      tower,
      active,
      createdAt,
    })),
    towers: Array.isArray(state.towers) && state.towers.length > 0 ? state.towers : [...TOWERS],
    reminderConfig:
      Array.isArray(state.reminderConfig) && state.reminderConfig.length > 0
        ? state.reminderConfig
        : DEFAULT_REMINDER_CONFIG.map((r) => ({ ...r })),
    channelConfig:
      state.channelConfig && typeof state.channelConfig === 'object'
        ? { ...DEFAULT_CHANNEL_CONFIG, ...state.channelConfig }
        : { ...DEFAULT_CHANNEL_CONFIG },
    auditLogs: Array.isArray(state.auditLogs) ? state.auditLogs : [],
  };
}

export function loadState(): AppState {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) {
      const parsed: unknown = JSON.parse(raw);
      if (isValidAppState(parsed)) {
        return sanitizeState(parsed);
      }
    }
  } catch {
    // Corrupted or unreadable localStorage JSON falls back to initial demo seed
  }
  const fresh = getInitialState();
  saveState(fresh);
  return fresh;
}

export function saveState(state: AppState): void {
  try {
    localStorage.setItem(KEY, JSON.stringify(sanitizeState(state)));
  } catch {
    // Ignore storage quota / privacy mode errors cleanly
  }
}

export function resetState(): AppState {
  const fresh = getInitialState();
  saveState(fresh);
  return fresh;
}

export function loadSession(): string | null {
  try {
    return localStorage.getItem(SESSION_KEY);
  } catch {
    return null;
  }
}

export function saveSession(userId: string | null): void {
  try {
    if (userId) localStorage.setItem(SESSION_KEY, userId);
    else localStorage.removeItem(SESSION_KEY);
  } catch {
    // Ignore storage errors cleanly
  }
}
