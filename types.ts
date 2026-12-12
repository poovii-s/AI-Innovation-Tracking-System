export type Role =
  | 'Super Admin'
  | 'Innovation Manager'
  | 'Tower Lead'
  | 'Employee'
  | 'Project Manager'
  | 'Management';

export const ROLES: Role[] = [
  'Super Admin',
  'Innovation Manager',
  'Tower Lead',
  'Employee',
  'Project Manager',
  'Management',
];

export type Priority = 'Low' | 'Medium' | 'High';

export type InnovationStatus =
  | 'Submitted'
  | 'Pending Approval'
  | 'Approved'
  | 'Rejected'
  | 'Modifications Requested'
  | 'In Progress'
  | 'Pending Final Review'
  | 'Completed'
  | 'Overdue';

export type AssignmentStatus = 'In Progress' | 'Pending Final Review' | 'Completed' | 'Overdue';

export type ExtensionStatus = 'None' | 'Pending' | 'Approved' | 'Rejected';

export interface User {
  id: string;
  name: string;
  email: string;
  role: Role;
  tower: string;
  active: boolean;
  createdAt: string;
}

export interface Innovation {
  id: string;
  title: string;
  description: string;
  problemStatement: string;
  proposedSolution: string;
  expectedBenefits: string;
  tower: string;
  priority?: Priority;
  submittedById: string;
  submittedByName: string;
  submissionDate: string;
  status: InnovationStatus;
  approvalNote?: string;
  reviewedById?: string;
  reviewedByName?: string;
  reviewedDate?: string;
  resubmittedDate?: string;
  completionSubmittedDate?: string;
  completionApprovedByName?: string;
  completionApprovedDate?: string;
}

export interface Assignment {
  id: string;
  innovationId: string;
  assignedToId: string;
  assignedToName: string;
  assignedById: string;
  assignedByName: string;
  targetDate: string;
  originalTargetDate?: string;
  deadlineExtended?: boolean;
  extensionStatus?: ExtensionStatus;
  requestedTargetDate?: string;
  extensionReason?: string;
  assignmentVersion?: number;
  notes: string;
  assignedDate: string;
  progress: number;
  status: AssignmentStatus;
}

export interface ProgressUpdate {
  id: string;
  assignmentId: string;
  innovationId: string;
  updatedById: string;
  updatedByName: string;
  date: string;
  progress: number;
  status: AssignmentStatus;
  comment: string;
}

export type Channel = 'WhatsApp' | 'Email' | 'Phone Call' | 'Manager Alert';
export type NotificationStatus = 'Sent' | 'Pending' | 'Escalated';

export interface FollowUpNotification {
  id: string;
  scheduleDay: number;
  typeName: string;
  channel: Channel;
  innovationId: string;
  innovationTitle: string;
  assignmentId?: string;
  assignmentVersion?: number;
  recipientId: string;
  recipientName: string;
  recipientRole: string;
  date: string;
  status: NotificationStatus;
  simulated?: boolean;
}

export interface Escalation {
  id: string;
  innovationId: string;
  innovationTitle: string;
  assignmentId?: string;
  assignmentVersion?: number;
  employeeName: string;
  managerName: string;
  daysOverdue: number;
  date: string;
  reason: string;
}

export interface ReminderRule {
  id: string;
  day: number;
  name: string;
  channel: Channel;
  target: 'employee' | 'manager';
  enabled: boolean;
}

export type ChannelConfig = Record<Channel, boolean>;

export interface AuditLog {
  id: string;
  timestamp: string;
  actorId: string;
  actorName: string;
  actorRole: Role;
  action: string;
  entityType: 'Auth' | 'Innovation' | 'Assignment' | 'Progress' | 'Notification' | 'User' | 'Settings';
  entityId: string;
  details: string;
}

export interface AppState {
  users: User[];
  innovations: Innovation[];
  assignments: Assignment[];
  progressUpdates: ProgressUpdate[];
  notifications: FollowUpNotification[];
  escalations: Escalation[];
  towers: string[];
  reminderConfig: ReminderRule[];
  channelConfig: ChannelConfig;
  auditLogs: AuditLog[];
}
