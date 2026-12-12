import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import type {
  AppState,
  Assignment,
  AuditLog,
  Channel,
  Escalation,
  FollowUpNotification,
  Innovation,
  ProgressUpdate,
  User,
} from '@/types';
import {
  DEFAULT_CHANNEL_CONFIG,
  DEFAULT_REMINDER_CONFIG,
  loadSession,
  loadState,
  resetState,
  saveSession,
  saveState,
} from '@/store';
import { ApiError, apiRequest, checkBackendHealth, getToken, setToken } from '@/api';
import type { LoginResponse, StateEnvelope } from '@/api';

export const DAY_14_FINAL = 'Final Reminder';

interface AliaContextValue {
  state: AppState;
  currentUser: User | null;
  backendMode: 'api' | 'demo';
  authLoading: boolean;
  login: (email: string, password: string) => Promise<{ ok: boolean; user?: User; error?: string }>;
  logout: () => Promise<void>;
  addInnovation: (data: Omit<Innovation, 'id' | 'status'>) => Promise<Innovation>;
  resubmitInnovation: (
    id: string,
    data: Pick<
      Innovation,
      'title' | 'description' | 'problemStatement' | 'proposedSolution' | 'expectedBenefits' | 'tower' | 'priority'
    >,
    actor: User
  ) => Promise<{ ok: boolean; error?: string }>;
  reviewInnovation: (
    id: string,
    action: 'approve' | 'reject' | 'modify',
    note: string,
    reviewer: User
  ) => Promise<{ ok: boolean; error?: string }>;
  addAssignment: (data: Omit<Assignment, 'id' | 'progress' | 'status'>) => Promise<Assignment>;
  reassignAssignment: (
    assignmentId: string,
    newAssigneeId: string,
    newTargetDate: string,
    notes: string,
    actor: User
  ) => Promise<{ ok: boolean; error?: string }>;
  addProgress: (data: Omit<ProgressUpdate, 'id' | 'date'>) => Promise<{ ok: boolean; error?: string }>;
  reviewCompletion: (
    innovationId: string,
    action: 'approve' | 'rework',
    note: string,
    reviewer: User
  ) => Promise<{ ok: boolean; error?: string }>;
  requestExtension: (
    assignmentId: string,
    requestedTargetDate: string,
    reason: string,
    requester: User
  ) => Promise<{ ok: boolean; error?: string }>;
  reviewExtension: (
    assignmentId: string,
    action: 'approve' | 'reject',
    reviewer: User
  ) => Promise<{ ok: boolean; error?: string }>;
  addUser: (data: Omit<User, 'id' | 'createdAt'>) => Promise<{ ok: boolean; error?: string }>;
  updateUser: (id: string, data: Partial<Omit<User, 'id'>>) => Promise<{ ok: boolean; error?: string }>;
  addTower: (name: string) => Promise<{ ok: boolean; error?: string }>;
  removeTower: (name: string) => Promise<{ ok: boolean; error?: string }>;
  toggleReminderRule: (id: string) => Promise<void>;
  updateReminderDay: (id: string, day: number) => Promise<void>;
  resetReminderRules: () => Promise<void>;
  toggleChannel: (channel: Channel) => Promise<void>;
  runReminderSimulation: () => Promise<{ generated: number; escalations: number }>;
  resetDemoData: () => Promise<void>;
}

const AliaContext = createContext<AliaContextValue | null>(null);

const DEMO_PASSWORD = 'Password123';
const todayStr = () => new Date().toISOString().slice(0, 10);
const parseUtcMs = (ymd: string): number => new Date(`${ymd}T00:00:00Z`).getTime();

const nextId = (prefix: string, existing: string[]): string => {
  const pattern = new RegExp(`^${prefix}-(\\d+)$`);
  const nums = existing
    .map((id) => {
      const match = id.match(pattern);
      return match ? parseInt(match[1], 10) : Number.NaN;
    })
    .filter((n) => !Number.isNaN(n) && n >= 0);
  const max = nums.length ? Math.max(...nums) : 0;
  return `${prefix}-${String(max + 1).padStart(3, '0')}`;
};

const makeAuditEntry = (
  prevLogs: AuditLog[],
  actor: Pick<User, 'id' | 'name' | 'role'>,
  action: string,
  entityType: AuditLog['entityType'],
  entityId: string,
  details: string
): AuditLog => ({
  id: nextId('AUD', prevLogs.map((l) => l.id)),
  timestamp: new Date().toISOString().slice(0, 19),
  actorId: actor.id,
  actorName: actor.name,
  actorRole: actor.role,
  action,
  entityType,
  entityId,
  details,
});

export function AliaProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<AppState>(() => loadState());
  const [currentUserId, setCurrentUserId] = useState<string | null>(() => loadSession());
  const [apiUser, setApiUser] = useState<User | null>(null);
  const [backendMode, setBackendMode] = useState<'api' | 'demo'>('demo');
  const [authLoading, setAuthLoading] = useState<boolean>(true);
  const stateRef = useRef<AppState>(state);
  stateRef.current = state;

  useEffect(() => {
    if (backendMode === 'demo') {
      saveState(state);
    }
  }, [state, backendMode]);

  useEffect(() => {
    let active = true;
    (async () => {
      const healthy = await checkBackendHealth();
      if (!active) return;
      if (!healthy) {
        setBackendMode('demo');
        setAuthLoading(false);
        return;
      }

      setBackendMode('api');
      const token = getToken();
      if (!token) {
        setApiUser(null);
        setAuthLoading(false);
        return;
      }

      try {
        const [meRes, appState] = await Promise.all([
          apiRequest<{ user: User }>('/auth/me'),
          apiRequest<AppState>('/state'),
        ]);
        if (!active) return;
        setApiUser(meRes.user);
        stateRef.current = appState;
        setState(appState);
      } catch {
        if (!active) return;
        setToken(null);
        setApiUser(null);
      } finally {
        if (active) setAuthLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  const commitState = useCallback((updater: (prev: AppState) => AppState): AppState => {
    const next = updater(stateRef.current);
    stateRef.current = next;
    setState(next);
    return next;
  }, []);

  const applyServerState = useCallback((next: AppState) => {
    stateRef.current = next;
    setState(next);
  }, []);

  const currentUser = useMemo(() => {
    if (backendMode === 'api') return apiUser;
    return state.users.find((u) => u.id === currentUserId && u.active) ?? null;
  }, [backendMode, apiUser, state.users, currentUserId]);

  const login = useCallback(
    async (email: string, password: string): Promise<{ ok: boolean; user?: User; error?: string }> => {
      const healthy = backendMode === 'api' || (await checkBackendHealth());
      if (healthy) {
        setBackendMode('api');
        try {
          const res = await apiRequest<LoginResponse>('/auth/login', {
            method: 'POST',
            body: JSON.stringify({ email, password }),
          });
          setToken(res.access_token);
          setApiUser(res.user);
          const appState = await apiRequest<AppState>('/state');
          applyServerState(appState);
          return { ok: true, user: res.user };
        } catch (err) {
          if (err instanceof ApiError) {
            return { ok: false, error: err.message };
          }
          return { ok: false, error: 'Unable to reach backend authentication service.' };
        }
      }

      const user = stateRef.current.users.find(
        (u) => u.email.toLowerCase() === email.trim().toLowerCase()
      );
      if (!user) return { ok: false, error: 'No account found with this email address.' };
      if (password !== DEMO_PASSWORD) {
        return { ok: false, error: 'Incorrect password. Use the demo password shown below.' };
      }
      if (!user.active) {
        return { ok: false, error: 'This account has been deactivated. Contact the Super Admin.' };
      }
      setCurrentUserId(user.id);
      saveSession(user.id);
      commitState((prev) => ({
        ...prev,
        auditLogs: [
          makeAuditEntry(prev.auditLogs ?? [], user, 'USER_LOGIN', 'Auth', user.id, `${user.name} signed in as ${user.role}.`),
          ...(prev.auditLogs ?? []),
        ].slice(0, 200),
      }));
      return { ok: true, user };
    },
    [backendMode, applyServerState, commitState]
  );

  const logout = useCallback(async () => {
    if (backendMode === 'api') {
      try {
        if (getToken()) await apiRequest('/auth/logout', { method: 'POST' });
      } catch {
        // Ignore logout network error
      }
      setToken(null);
      setApiUser(null);
      return;
    }
    setCurrentUserId(null);
    saveSession(null);
  }, [backendMode]);

  const addInnovation = useCallback(
    async (data: Omit<Innovation, 'id' | 'status'>): Promise<Innovation> => {
      if (backendMode === 'api') {
        const res = await apiRequest<{ innovation: Innovation; state: AppState }>('/innovations', {
          method: 'POST',
          body: JSON.stringify({
            title: data.title,
            description: data.description,
            problemStatement: data.problemStatement,
            proposedSolution: data.proposedSolution,
            expectedBenefits: data.expectedBenefits,
            tower: data.tower,
            priority: data.priority ?? 'Medium',
            submissionDate: data.submissionDate,
          }),
        });
        applyServerState(res.state);
        return res.innovation;
      }

      const required: Array<[string, string]> = [
        ['Title', data.title],
        ['Description', data.description],
        ['Problem statement', data.problemStatement],
        ['Proposed solution', data.proposedSolution],
        ['Expected benefits', data.expectedBenefits],
        ['Technology tower', data.tower],
        ['Submitter ID', data.submittedById],
        ['Submitter name', data.submittedByName],
        ['Submission date', data.submissionDate],
      ];
      for (const [label, val] of required) {
        if (!val || !val.trim()) throw new Error(`${label} is required.`);
      }

      const id = nextId('INN', stateRef.current.innovations.map((i) => i.id));
      const created: Innovation = {
        ...data,
        priority: data.priority ?? 'Medium',
        title: data.title.trim(),
        description: data.description.trim(),
        problemStatement: data.problemStatement.trim(),
        proposedSolution: data.proposedSolution.trim(),
        expectedBenefits: data.expectedBenefits.trim(),
        id,
        status: 'Pending Approval',
      };

      commitState((prev) => {
        const submitter = prev.users.find((u) => u.id === created.submittedById);
        const actor = submitter ?? { id: created.submittedById, name: created.submittedByName, role: 'Employee' as const };
        return {
          ...prev,
          innovations: [created, ...prev.innovations],
          notifications: [
            {
              id: nextId('NTF', prev.notifications.map((n) => n.id)),
              scheduleDay: 0,
              typeName: 'Submission Acknowledgement (Simulated)',
              channel: 'Email',
              innovationId: id,
              innovationTitle: created.title,
              recipientId: created.submittedById,
              recipientName: created.submittedByName,
              recipientRole: 'Employee',
              date: todayStr(),
              status: 'Sent',
              simulated: true,
            },
            ...prev.notifications,
          ],
          auditLogs: [
            makeAuditEntry(prev.auditLogs ?? [], actor, 'INNOVATION_SUBMITTED', 'Innovation', id, `Submitted "${created.title}" (${created.tower}, Priority: ${created.priority}).`),
            ...(prev.auditLogs ?? []),
          ].slice(0, 200),
        };
      });
      return created;
    },
    [backendMode, applyServerState, commitState]
  );

  const resubmitInnovation = useCallback(
    async (
      id: string,
      data: Pick<
        Innovation,
        'title' | 'description' | 'problemStatement' | 'proposedSolution' | 'expectedBenefits' | 'tower' | 'priority'
      >,
      actor: User
    ): Promise<{ ok: boolean; error?: string }> => {
      if (backendMode === 'api') {
        try {
          const res = await apiRequest<StateEnvelope>(`/innovations/${encodeURIComponent(id)}/resubmit`, {
            method: 'PUT',
            body: JSON.stringify({
              title: data.title,
              description: data.description,
              problemStatement: data.problemStatement,
              proposedSolution: data.proposedSolution,
              expectedBenefits: data.expectedBenefits,
              tower: data.tower,
              priority: data.priority ?? 'Medium',
            }),
          });
          applyServerState(res.state);
          return { ok: true };
        } catch (err) {
          return { ok: false, error: err instanceof Error ? err.message : 'Failed to resubmit innovation.' };
        }
      }

      const existing = stateRef.current.innovations.find((i) => i.id === id);
      if (!existing) return { ok: false, error: 'Innovation not found.' };
      if (existing.status !== 'Modifications Requested') {
        return { ok: false, error: 'Only innovations with requested modifications can be resubmitted.' };
      }
      if (existing.submittedById !== actor.id && actor.role !== 'Super Admin') {
        return { ok: false, error: 'Only the original submitter or Super Admin can resubmit this innovation.' };
      }

      commitState((prev) => ({
        ...prev,
        innovations: prev.innovations.map((i) =>
          i.id === id
            ? {
                ...i,
                title: data.title.trim(),
                description: data.description.trim(),
                problemStatement: data.problemStatement.trim(),
                proposedSolution: data.proposedSolution.trim(),
                expectedBenefits: data.expectedBenefits.trim(),
                tower: data.tower,
                priority: data.priority ?? i.priority ?? 'Medium',
                status: 'Pending Approval',
                resubmittedDate: todayStr(),
              }
            : i
        ),
        notifications: [
          {
            id: nextId('NTF', prev.notifications.map((n) => n.id)),
            scheduleDay: 0,
            typeName: 'Modified Innovation Resubmitted (Simulated)',
            channel: 'Email',
            innovationId: id,
            innovationTitle: data.title.trim(),
            recipientId: existing.submittedById,
            recipientName: existing.submittedByName,
            recipientRole: 'Employee',
            date: todayStr(),
            status: 'Sent',
            simulated: true,
          },
          ...prev.notifications,
        ],
        auditLogs: [
          makeAuditEntry(prev.auditLogs ?? [], actor, 'INNOVATION_RESUBMITTED', 'Innovation', id, `Resubmitted "${data.title.trim()}" for approval.`),
          ...(prev.auditLogs ?? []),
        ].slice(0, 200),
      }));
      return { ok: true };
    },
    [backendMode, applyServerState, commitState]
  );

  const reviewInnovation = useCallback(
    async (
      id: string,
      action: 'approve' | 'reject' | 'modify',
      note: string,
      reviewer: User
    ): Promise<{ ok: boolean; error?: string }> => {
      if (backendMode === 'api') {
        try {
          const res = await apiRequest<StateEnvelope>(`/approvals/${encodeURIComponent(id)}`, {
            method: 'POST',
            body: JSON.stringify({ action, note }),
          });
          applyServerState(res.state);
          return { ok: true };
        } catch (err) {
          return { ok: false, error: err instanceof Error ? err.message : 'Unable to save review decision.' };
        }
      }

      if (!['Tower Lead', 'Super Admin'].includes(reviewer.role)) {
        return { ok: false, error: 'Only Tower Leads or Super Admins can review initial submissions.' };
      }
      const target = stateRef.current.innovations.find((i) => i.id === id);
      if (!target) return { ok: false, error: 'Innovation not found.' };
      if (!['Pending Approval', 'Submitted'].includes(target.status)) {
        return { ok: false, error: 'This innovation is not awaiting initial approval.' };
      }
      if (action !== 'approve' && note.trim().length < 10) {
        return { ok: false, error: 'Please provide a clear review note (at least 10 characters).' };
      }

      commitState((prev) => {
        const status: Innovation['status'] =
          action === 'approve' ? 'Approved' : action === 'reject' ? 'Rejected' : 'Modifications Requested';
        return {
          ...prev,
          innovations: prev.innovations.map((i) =>
            i.id === id
              ? {
                  ...i,
                  status,
                  approvalNote: note.trim(),
                  reviewedById: reviewer.id,
                  reviewedByName: reviewer.name,
                  reviewedDate: todayStr(),
                }
              : i
          ),
          notifications: [
            {
              id: nextId('NTF', prev.notifications.map((n) => n.id)),
              scheduleDay: 0,
              typeName:
                action === 'approve'
                  ? 'Approval Confirmation (Simulated)'
                  : action === 'reject'
                    ? 'Rejection Notice (Simulated)'
                    : 'Modification Request (Simulated)',
              channel: 'Email',
              innovationId: id,
              innovationTitle: target.title,
              recipientId: target.submittedById,
              recipientName: target.submittedByName,
              recipientRole: 'Employee',
              date: todayStr(),
              status: 'Sent',
              simulated: true,
            },
            ...prev.notifications,
          ],
          auditLogs: [
            makeAuditEntry(prev.auditLogs ?? [], reviewer, `INNOVATION_${action.toUpperCase()}`, 'Innovation', id, `${status} "${target.title}".`),
            ...(prev.auditLogs ?? []),
          ].slice(0, 200),
        };
      });
      return { ok: true };
    },
    [backendMode, applyServerState, commitState]
  );

  const addAssignment = useCallback(
    async (data: Omit<Assignment, 'id' | 'progress' | 'status'>): Promise<Assignment> => {
      if (backendMode === 'api') {
        const res = await apiRequest<{ assignment: Assignment; state: AppState }>('/assignments', {
          method: 'POST',
          body: JSON.stringify({
            innovationId: data.innovationId,
            assignedToId: data.assignedToId,
            targetDate: data.targetDate,
            notes: data.notes,
            assignedDate: data.assignedDate,
          }),
        });
        applyServerState(res.state);
        return res.assignment;
      }

      const current = stateRef.current;
      const innovation = current.innovations.find((i) => i.id === data.innovationId);
      if (!innovation) throw new Error('Selected innovation does not exist.');
      if (innovation.status !== 'Approved') throw new Error('Only Approved innovations can be assigned.');
      const duplicate = current.assignments.some((a) => a.innovationId === data.innovationId && a.status !== 'Completed');
      if (duplicate) throw new Error('This innovation already has an active assignment.');

      const assignee = current.users.find((u) => u.id === data.assignedToId && u.active);
      if (!assignee) throw new Error('Assigned employee must be an active user.');
      const assigner = current.users.find((u) => u.id === data.assignedById && u.active);
      if (!assigner || !['Super Admin', 'Tower Lead', 'Innovation Manager'].includes(assigner.role)) {
        throw new Error('Assigning manager is not authorized.');
      }
      if (!data.targetDate || data.targetDate < todayStr()) {
        throw new Error('Target completion date must be today or in the future.');
      }

      const id = nextId('ASG', current.assignments.map((a) => a.id));
      const created: Assignment = {
        ...data,
        assignedToName: assignee.name,
        assignedByName: assigner.name,
        id,
        progress: 0,
        status: 'In Progress',
        originalTargetDate: data.targetDate,
        deadlineExtended: false,
        extensionStatus: 'None',
        assignmentVersion: 1,
      };

      commitState((prev) => ({
        ...prev,
        assignments: [created, ...prev.assignments],
        innovations: prev.innovations.map((i) =>
          i.id === created.innovationId ? { ...i, status: 'In Progress' as const } : i
        ),
        auditLogs: [
          makeAuditEntry(prev.auditLogs ?? [], assigner, 'ASSIGNMENT_CREATED', 'Assignment', id, `Assigned ${created.innovationId} to ${assignee.name} (target ${created.targetDate}).`),
          ...(prev.auditLogs ?? []),
        ].slice(0, 200),
      }));
      return created;
    },
    [backendMode, applyServerState, commitState]
  );

  const reassignAssignment = useCallback(
    async (
      assignmentId: string,
      newAssigneeId: string,
      newTargetDate: string,
      notes: string,
      actor: User
    ): Promise<{ ok: boolean; error?: string }> => {
      if (backendMode === 'api') {
        try {
          const res = await apiRequest<StateEnvelope>(`/assignments/${encodeURIComponent(assignmentId)}/reassign`, {
            method: 'PUT',
            body: JSON.stringify({ assignedToId: newAssigneeId, targetDate: newTargetDate, notes }),
          });
          applyServerState(res.state);
          return { ok: true };
        } catch (err) {
          return { ok: false, error: err instanceof Error ? err.message : 'Failed to reassign.' };
        }
      }

      if (!['Super Admin', 'Tower Lead', 'Innovation Manager'].includes(actor.role)) {
        return { ok: false, error: 'Not authorized to reassign tasks.' };
      }
      const existing = stateRef.current.assignments.find((a) => a.id === assignmentId);
      if (!existing) return { ok: false, error: 'Assignment not found.' };
      if (existing.status === 'Completed') return { ok: false, error: 'Completed assignments cannot be reassigned.' };
      const assignee = stateRef.current.users.find((u) => u.id === newAssigneeId && u.active);
      if (!assignee) return { ok: false, error: 'Selected assignee must be an active user.' };
      if (!newTargetDate || newTargetDate < todayStr()) return { ok: false, error: 'Target date must be today or in the future.' };

      const nextVersion = (existing.assignmentVersion ?? 1) + 1;
      const inn = stateRef.current.innovations.find((i) => i.id === existing.innovationId);

      commitState((prev) => {
        const keptNotifications = prev.notifications.filter(
          (n) => !(n.innovationId === existing.innovationId && n.status === 'Pending')
        );
        return {
          ...prev,
          assignments: prev.assignments.map((a) =>
            a.id === assignmentId
              ? {
                  ...a,
                  assignedToId: assignee.id,
                  assignedToName: assignee.name,
                  assignedById: actor.id,
                  assignedByName: actor.name,
                  assignedDate: todayStr(),
                  targetDate: newTargetDate,
                  originalTargetDate: newTargetDate,
                  deadlineExtended: false,
                  extensionStatus: 'None',
                  requestedTargetDate: undefined,
                  extensionReason: undefined,
                  notes: notes.trim() || a.notes,
                  status: 'In Progress',
                  assignmentVersion: nextVersion,
                }
              : a
          ),
          innovations: prev.innovations.map((i) =>
            i.id === existing.innovationId ? { ...i, status: 'In Progress' } : i
          ),
          notifications: [
            {
              id: nextId('NTF', keptNotifications.map((n) => n.id)),
              scheduleDay: 1,
              typeName: 'Assignment Confirmation (Reassigned · Simulated)',
              channel: 'WhatsApp',
              innovationId: existing.innovationId,
              innovationTitle: inn?.title ?? '',
              assignmentId,
              assignmentVersion: nextVersion,
              recipientId: assignee.id,
              recipientName: assignee.name,
              recipientRole: assignee.role,
              date: todayStr(),
              status: 'Sent',
              simulated: true,
            },
            ...keptNotifications,
          ],
          auditLogs: [
            makeAuditEntry(prev.auditLogs ?? [], actor, 'ASSIGNMENT_REASSIGNED', 'Assignment', assignmentId, `Reassigned ${assignmentId} to ${assignee.name}.`),
            ...(prev.auditLogs ?? []),
          ].slice(0, 200),
        };
      });
      return { ok: true };
    },
    [backendMode, applyServerState, commitState]
  );

  const addProgress = useCallback(
    async (data: Omit<ProgressUpdate, 'id' | 'date'>): Promise<{ ok: boolean; error?: string }> => {
      if (backendMode === 'api') {
        try {
          const res = await apiRequest<StateEnvelope>('/progress', {
            method: 'POST',
            body: JSON.stringify({
              assignmentId: data.assignmentId,
              innovationId: data.innovationId,
              progress: data.progress,
              status: data.status,
              comment: data.comment,
            }),
          });
          applyServerState(res.state);
          return { ok: true };
        } catch (err) {
          return { ok: false, error: err instanceof Error ? err.message : 'Unable to save progress update.' };
        }
      }

      const assignment = stateRef.current.assignments.find((a) => a.id === data.assignmentId);
      if (!assignment) return { ok: false, error: 'Assignment not found.' };
      if (assignment.status === 'Completed') return { ok: false, error: 'This assignment is already completed.' };
      if (assignment.status === 'Pending Final Review') return { ok: false, error: 'This assignment is already awaiting final review.' };
      if (data.comment.trim().length < 10) return { ok: false, error: 'Please add a progress comment (at least 10 characters).' };
      const submittedForFinalReview = data.status === 'Pending Final Review' || data.status === 'Completed';
      if (submittedForFinalReview && data.progress < 100) {
        return { ok: false, error: 'Submitting completion for final review requires 100% progress.' };
      }

      commitState((prev) => {
        const id = nextId('PRG', prev.progressUpdates.map((p) => p.id));
        const normalizedStatus: ProgressUpdate['status'] = submittedForFinalReview
          ? 'Pending Final Review'
          : assignment.status === 'Overdue'
            ? 'Overdue'
            : 'In Progress';
        const update: ProgressUpdate = {
          ...data,
          id,
          date: todayStr(),
          status: normalizedStatus,
          comment: data.comment.trim(),
        };
        const innovation = prev.innovations.find((i) => i.id === update.innovationId);
        const nextAssignmentStatus: Assignment['status'] = submittedForFinalReview
          ? 'Pending Final Review'
          : assignment.status === 'Overdue'
            ? 'Overdue'
            : 'In Progress';
        const nextInnovationStatus: Innovation['status'] = submittedForFinalReview
          ? 'Pending Final Review'
          : assignment.status === 'Overdue'
            ? 'Overdue'
            : 'In Progress';

        return {
          ...prev,
          progressUpdates: [update, ...prev.progressUpdates],
          assignments: prev.assignments.map((a) =>
            a.id === update.assignmentId ? { ...a, progress: update.progress, status: nextAssignmentStatus } : a
          ),
          innovations: prev.innovations.map((i) =>
            i.id === update.innovationId
              ? {
                  ...i,
                  status: nextInnovationStatus,
                  completionSubmittedDate: submittedForFinalReview ? todayStr() : i.completionSubmittedDate,
                }
              : i
          ),
          notifications: submittedForFinalReview
            ? [
                {
                  id: nextId('NTF', prev.notifications.map((n) => n.id)),
                  scheduleDay: 0,
                  typeName: 'Completion Submitted for Final Review (Simulated)',
                  channel: 'Email',
                  innovationId: update.innovationId,
                  innovationTitle: innovation?.title ?? '',
                  assignmentId: assignment.id,
                  assignmentVersion: assignment.assignmentVersion ?? 1,
                  recipientId: assignment.assignedById,
                  recipientName: assignment.assignedByName,
                  recipientRole: 'Innovation Manager',
                  date: todayStr(),
                  status: 'Sent',
                  simulated: true,
                },
                ...prev.notifications,
              ]
            : prev.notifications,
          auditLogs: [
            makeAuditEntry(
              prev.auditLogs ?? [],
              { id: data.updatedById, name: data.updatedByName, role: 'Employee' },
              submittedForFinalReview ? 'COMPLETION_SUBMITTED' : 'PROGRESS_UPDATED',
              'Progress',
              assignment.id,
              `Updated ${assignment.innovationId} to ${update.progress}% (${normalizedStatus}).`
            ),
            ...(prev.auditLogs ?? []),
          ].slice(0, 200),
        };
      });
      return { ok: true };
    },
    [backendMode, applyServerState, commitState]
  );

  const reviewCompletion = useCallback(
    async (
      innovationId: string,
      action: 'approve' | 'rework',
      note: string,
      reviewer: User
    ): Promise<{ ok: boolean; error?: string }> => {
      if (backendMode === 'api') {
        try {
          const res = await apiRequest<StateEnvelope>(`/approvals/${encodeURIComponent(innovationId)}/completion`, {
            method: 'POST',
            body: JSON.stringify({ action, note }),
          });
          applyServerState(res.state);
          return { ok: true };
        } catch (err) {
          return { ok: false, error: err instanceof Error ? err.message : 'Unable to complete final review.' };
        }
      }

      if (!['Tower Lead', 'Innovation Manager', 'Super Admin'].includes(reviewer.role)) {
        return { ok: false, error: 'Only authorized reviewers can approve completion or request rework.' };
      }
      const innovation = stateRef.current.innovations.find((i) => i.id === innovationId);
      const assignment = stateRef.current.assignments.find(
        (a) => a.innovationId === innovationId && a.status === 'Pending Final Review'
      );
      if (!innovation || !assignment || innovation.status !== 'Pending Final Review') {
        return { ok: false, error: 'No completion submission pending final review for this innovation.' };
      }
      if (action === 'rework' && note.trim().length < 10) {
        return { ok: false, error: 'Please explain the rework needed (at least 10 characters).' };
      }

      commitState((prev) => {
        const today = todayStr();
        if (action === 'approve') {
          const remainingNotifications = prev.notifications.filter(
            (n) => !(n.innovationId === innovationId && n.status === 'Pending')
          );
          return {
            ...prev,
            innovations: prev.innovations.map((i) =>
              i.id === innovationId
                ? {
                    ...i,
                    status: 'Completed',
                    approvalNote: note.trim() || i.approvalNote,
                    completionApprovedByName: reviewer.name,
                    completionApprovedDate: today,
                  }
                : i
            ),
            assignments: prev.assignments.map((a) =>
              a.id === assignment.id ? { ...a, status: 'Completed', progress: 100 } : a
            ),
            notifications: [
              {
                id: nextId('NTF', remainingNotifications.map((n) => n.id)),
                scheduleDay: 0,
                typeName: 'Final Completion Approved (Simulated)',
                channel: 'Email',
                innovationId,
                innovationTitle: innovation.title,
                assignmentId: assignment.id,
                assignmentVersion: assignment.assignmentVersion ?? 1,
                recipientId: assignment.assignedToId,
                recipientName: assignment.assignedToName,
                recipientRole: 'Employee',
                date: today,
                status: 'Sent',
                simulated: true,
              },
              ...remainingNotifications,
            ],
            auditLogs: [
              makeAuditEntry(prev.auditLogs ?? [], reviewer, 'COMPLETION_APPROVED', 'Innovation', innovationId, `Approved final completion of "${innovation.title}".`),
              ...(prev.auditLogs ?? []),
            ].slice(0, 200),
          };
        }

        const isLate = assignment.targetDate < today;
        const nextStatus: Assignment['status'] = isLate ? 'Overdue' : 'In Progress';
        const prgId = nextId('PRG', prev.progressUpdates.map((p) => p.id));
        const reworkUpdate: ProgressUpdate = {
          id: prgId,
          assignmentId: assignment.id,
          innovationId,
          updatedById: reviewer.id,
          updatedByName: reviewer.name,
          date: today,
          progress: 90,
          status: nextStatus,
          comment: `Rework requested by ${reviewer.name}: ${note.trim()}`,
        };

        return {
          ...prev,
          innovations: prev.innovations.map((i) =>
            i.id === innovationId
              ? {
                  ...i,
                  status: nextStatus,
                  approvalNote: note.trim(),
                  reviewedById: reviewer.id,
                  reviewedByName: reviewer.name,
                  reviewedDate: today,
                }
              : i
          ),
          assignments: prev.assignments.map((a) =>
            a.id === assignment.id ? { ...a, status: nextStatus, progress: 90 } : a
          ),
          progressUpdates: [reworkUpdate, ...prev.progressUpdates],
          notifications: [
            {
              id: nextId('NTF', prev.notifications.map((n) => n.id)),
              scheduleDay: 0,
              typeName: 'Completion Rework Requested (Simulated)',
              channel: 'Email',
              innovationId,
              innovationTitle: innovation.title,
              assignmentId: assignment.id,
              assignmentVersion: assignment.assignmentVersion ?? 1,
              recipientId: assignment.assignedToId,
              recipientName: assignment.assignedToName,
              recipientRole: 'Employee',
              date: today,
              status: 'Sent',
              simulated: true,
            },
            ...prev.notifications,
          ],
          auditLogs: [
            makeAuditEntry(prev.auditLogs ?? [], reviewer, 'COMPLETION_REWORK', 'Innovation', innovationId, `Requested rework for "${innovation.title}".`),
            ...(prev.auditLogs ?? []),
          ].slice(0, 200),
        };
      });
      return { ok: true };
    },
    [backendMode, applyServerState, commitState]
  );

  const requestExtension = useCallback(
    async (
      assignmentId: string,
      requestedTargetDate: string,
      reason: string,
      requester: User
    ): Promise<{ ok: boolean; error?: string }> => {
      if (backendMode === 'api') {
        try {
          const res = await apiRequest<StateEnvelope>(`/assignments/${encodeURIComponent(assignmentId)}/extension`, {
            method: 'POST',
            body: JSON.stringify({ requestedTargetDate, reason }),
          });
          applyServerState(res.state);
          return { ok: true };
        } catch (err) {
          return { ok: false, error: err instanceof Error ? err.message : 'Unable to request extension.' };
        }
      }

      const assignment = stateRef.current.assignments.find((a) => a.id === assignmentId);
      if (!assignment) return { ok: false, error: 'Assignment not found.' };
      if (assignment.assignedToId !== requester.id && requester.role !== 'Super Admin') {
        return { ok: false, error: 'Only the assigned employee can request an extension.' };
      }
      if (assignment.status === 'Completed' || assignment.status === 'Pending Final Review') {
        return { ok: false, error: 'Cannot request extension for completed or pending-review work.' };
      }
      if (assignment.extensionStatus === 'Pending') {
        return { ok: false, error: 'An extension request is already pending.' };
      }
      if (!requestedTargetDate || requestedTargetDate <= assignment.targetDate || requestedTargetDate < todayStr()) {
        return { ok: false, error: 'New target date must be later than both today and the current target date.' };
      }
      if (reason.trim().length < 10) {
        return { ok: false, error: 'Please provide a reason (at least 10 characters).' };
      }

      commitState((prev) => ({
        ...prev,
        assignments: prev.assignments.map((a) =>
          a.id === assignmentId
            ? { ...a, extensionStatus: 'Pending', requestedTargetDate, extensionReason: reason.trim() }
            : a
        ),
      }));
      return { ok: true };
    },
    [backendMode, applyServerState, commitState]
  );

  const reviewExtension = useCallback(
    async (
      assignmentId: string,
      action: 'approve' | 'reject',
      reviewer: User
    ): Promise<{ ok: boolean; error?: string }> => {
      if (backendMode === 'api') {
        try {
          const res = await apiRequest<StateEnvelope>(`/assignments/${encodeURIComponent(assignmentId)}/extension/review`, {
            method: 'POST',
            body: JSON.stringify({ action }),
          });
          applyServerState(res.state);
          return { ok: true };
        } catch (err) {
          return { ok: false, error: err instanceof Error ? err.message : 'Unable to review extension.' };
        }
      }

      if (!['Super Admin', 'Tower Lead', 'Innovation Manager'].includes(reviewer.role)) {
        return { ok: false, error: 'Not authorized to review extension requests.' };
      }
      const assignment = stateRef.current.assignments.find((a) => a.id === assignmentId);
      if (!assignment || assignment.extensionStatus !== 'Pending' || !assignment.requestedTargetDate) {
        return { ok: false, error: 'No pending extension request found.' };
      }

      commitState((prev) => {
        if (action === 'reject') {
          return {
            ...prev,
            assignments: prev.assignments.map((a) =>
              a.id === assignmentId ? { ...a, extensionStatus: 'Rejected' } : a
            ),
          };
        }

        const newTarget = assignment.requestedTargetDate!;
        const notLate = newTarget >= todayStr();
        const keptNotifications = prev.notifications.filter(
          (n) => !(n.innovationId === assignment.innovationId && n.status === 'Pending')
        );
        return {
          ...prev,
          assignments: prev.assignments.map((a) =>
            a.id === assignmentId
              ? {
                  ...a,
                  originalTargetDate: a.originalTargetDate ?? a.targetDate,
                  targetDate: newTarget,
                  deadlineExtended: true,
                  extensionStatus: 'Approved',
                  status: notLate && a.status === 'Overdue' ? 'In Progress' : a.status,
                }
              : a
          ),
          innovations: prev.innovations.map((i) =>
            i.id === assignment.innovationId && notLate && i.status === 'Overdue'
              ? { ...i, status: 'In Progress' }
              : i
          ),
          notifications: keptNotifications,
        };
      });
      return { ok: true };
    },
    [backendMode, applyServerState, commitState]
  );

  const addUser = useCallback(
    async (data: Omit<User, 'id' | 'createdAt'>): Promise<{ ok: boolean; error?: string }> => {
      if (backendMode === 'api') {
        try {
          const res = await apiRequest<StateEnvelope>('/users', {
            method: 'POST',
            body: JSON.stringify(data),
          });
          applyServerState(res.state);
          return { ok: true };
        } catch (err) {
          return { ok: false, error: err instanceof Error ? err.message : 'Unable to create user.' };
        }
      }

      if (currentUser?.role !== 'Super Admin') return { ok: false, error: 'Only Super Admin can create users.' };
      const duplicate = stateRef.current.users.some(
        (u) => u.email.toLowerCase() === data.email.trim().toLowerCase()
      );
      if (duplicate) return { ok: false, error: 'A user with this email already exists.' };

      commitState((prev) => {
        const id = nextId('U', prev.users.map((u) => u.id));
        const cleanUser: User = {
          id,
          name: data.name.trim(),
          email: data.email.trim(),
          role: data.role,
          tower: data.tower,
          active: data.active,
          createdAt: todayStr(),
        };
        return {
          ...prev,
          users: [...prev.users, cleanUser],
          auditLogs: currentUser
            ? [
                makeAuditEntry(prev.auditLogs ?? [], currentUser, 'USER_CREATED', 'User', id, `Created user ${cleanUser.name} (${cleanUser.role}).`),
                ...(prev.auditLogs ?? []),
              ].slice(0, 200)
            : prev.auditLogs ?? [],
        };
      });
      return { ok: true };
    },
    [backendMode, applyServerState, commitState, currentUser]
  );

  const updateUser = useCallback(
    async (id: string, data: Partial<Omit<User, 'id'>>): Promise<{ ok: boolean; error?: string }> => {
      if (backendMode === 'api') {
        try {
          const res = await apiRequest<StateEnvelope>(`/users/${encodeURIComponent(id)}`, {
            method: 'PUT',
            body: JSON.stringify(data),
          });
          applyServerState(res.state);
          return { ok: true };
        } catch (err) {
          return { ok: false, error: err instanceof Error ? err.message : 'Unable to update user.' };
        }
      }

      if (currentUser?.role !== 'Super Admin') return { ok: false, error: 'Only Super Admin can update users.' };
      if (id === currentUser.id && data.active === false) {
        return { ok: false, error: 'You cannot deactivate your own active Super Admin account.' };
      }
      commitState((prev) => {
        const targetUser = prev.users.find((u) => u.id === id);
        return {
          ...prev,
          users: prev.users.map((u) => (u.id === id ? { ...u, ...data } : u)),
          auditLogs: [
            makeAuditEntry(
              prev.auditLogs ?? [],
              currentUser,
              data.active === false ? 'USER_DEACTIVATED' : data.active === true ? 'USER_ACTIVATED' : 'USER_UPDATED',
              'User',
              id,
              `Updated user ${targetUser?.name ?? id}.`
            ),
            ...(prev.auditLogs ?? []),
          ].slice(0, 200),
        };
      });
      return { ok: true };
    },
    [backendMode, applyServerState, commitState, currentUser]
  );

  const addTower = useCallback(
    async (name: string): Promise<{ ok: boolean; error?: string }> => {
      if (backendMode === 'api') {
        try {
          const res = await apiRequest<StateEnvelope>('/towers', {
            method: 'POST',
            body: JSON.stringify({ name }),
          });
          applyServerState(res.state);
          return { ok: true };
        } catch (err) {
          return { ok: false, error: err instanceof Error ? err.message : 'Could not add tower.' };
        }
      }

      if (currentUser?.role !== 'Super Admin') return { ok: false, error: 'Only Super Admin can manage towers.' };
      const trimmed = name.trim();
      if (trimmed.length < 2) return { ok: false, error: 'Tower name must be at least 2 characters.' };
      if ((stateRef.current.towers ?? []).some((t) => t.toLowerCase() === trimmed.toLowerCase())) {
        return { ok: false, error: 'A tower with this name already exists.' };
      }
      commitState((prev) => ({
        ...prev,
        towers: [...(prev.towers ?? []), trimmed],
        auditLogs: [
          makeAuditEntry(prev.auditLogs ?? [], currentUser, 'TOWER_ADDED', 'Settings', trimmed, `Added technology tower "${trimmed}".`),
          ...(prev.auditLogs ?? []),
        ].slice(0, 200),
      }));
      return { ok: true };
    },
    [backendMode, applyServerState, commitState, currentUser]
  );

  const removeTower = useCallback(
    async (name: string): Promise<{ ok: boolean; error?: string }> => {
      if (backendMode === 'api') {
        try {
          const res = await apiRequest<StateEnvelope>(`/towers/${encodeURIComponent(name)}`, {
            method: 'DELETE',
          });
          applyServerState(res.state);
          return { ok: true };
        } catch (err) {
          return { ok: false, error: err instanceof Error ? err.message : 'Could not remove tower.' };
        }
      }

      if (currentUser?.role !== 'Super Admin') return { ok: false, error: 'Only Super Admin can manage towers.' };
      const inUse =
        stateRef.current.innovations.some((i) => i.tower === name) ||
        stateRef.current.users.some((u) => u.tower === name);
      if (inUse) {
        return { ok: false, error: 'Cannot remove a tower that is assigned to existing users or innovations.' };
      }
      commitState((prev) => ({
        ...prev,
        towers: (prev.towers ?? []).filter((t) => t !== name),
        auditLogs: [
          makeAuditEntry(prev.auditLogs ?? [], currentUser, 'TOWER_REMOVED', 'Settings', name, `Removed technology tower "${name}".`),
          ...(prev.auditLogs ?? []),
        ].slice(0, 200),
      }));
      return { ok: true };
    },
    [backendMode, applyServerState, commitState, currentUser]
  );

  const toggleReminderRule = useCallback(
    async (id: string) => {
      if (backendMode === 'api') {
        const rule = (stateRef.current.reminderConfig ?? []).find((r) => r.id === id);
        if (!rule) return;
        const res = await apiRequest<StateEnvelope>(`/reminder-rules/${encodeURIComponent(id)}`, {
          method: 'PATCH',
          body: JSON.stringify({ enabled: !rule.enabled }),
        });
        applyServerState(res.state);
        return;
      }

      if (currentUser?.role !== 'Super Admin') return;
      commitState((prev) => ({
        ...prev,
        reminderConfig: (prev.reminderConfig ?? DEFAULT_REMINDER_CONFIG).map((r) =>
          r.id === id ? { ...r, enabled: !r.enabled } : r
        ),
        auditLogs: [
          makeAuditEntry(prev.auditLogs ?? [], currentUser, 'REMINDER_RULE_TOGGLED', 'Settings', id, `Toggled reminder rule ${id}.`),
          ...(prev.auditLogs ?? []),
        ].slice(0, 200),
      }));
    },
    [backendMode, applyServerState, commitState, currentUser]
  );

  const updateReminderDay = useCallback(
    async (id: string, day: number) => {
      if (Number.isNaN(day) || day < 1 || day > 90) return;
      if (backendMode === 'api') {
        const res = await apiRequest<StateEnvelope>(`/reminder-rules/${encodeURIComponent(id)}`, {
          method: 'PATCH',
          body: JSON.stringify({ day }),
        });
        applyServerState(res.state);
        return;
      }

      if (currentUser?.role !== 'Super Admin') return;
      commitState((prev) => ({
        ...prev,
        reminderConfig: (prev.reminderConfig ?? DEFAULT_REMINDER_CONFIG).map((r) =>
          r.id === id ? { ...r, day } : r
        ),
        auditLogs: [
          makeAuditEntry(prev.auditLogs ?? [], currentUser, 'REMINDER_RULE_UPDATED', 'Settings', id, `Updated reminder rule ${id} to Day ${day}.`),
          ...(prev.auditLogs ?? []),
        ].slice(0, 200),
      }));
    },
    [backendMode, applyServerState, commitState, currentUser]
  );

  const resetReminderRules = useCallback(async () => {
    if (backendMode === 'api') {
      const res = await apiRequest<StateEnvelope>('/reminder-rules/reset', { method: 'POST' });
      applyServerState(res.state);
      return;
    }

    if (currentUser?.role !== 'Super Admin') return;
    commitState((prev) => ({
      ...prev,
      reminderConfig: DEFAULT_REMINDER_CONFIG.map((r) => ({ ...r })),
      channelConfig: { ...DEFAULT_CHANNEL_CONFIG },
      auditLogs: [
        makeAuditEntry(prev.auditLogs ?? [], currentUser, 'REMINDER_RULES_RESET', 'Settings', 'DEFAULT', 'Reset reminder schedule & channels to Day 1–16 defaults.'),
        ...(prev.auditLogs ?? []),
      ].slice(0, 200),
    }));
  }, [backendMode, applyServerState, commitState, currentUser]);

  const toggleChannel = useCallback(
    async (channel: Channel) => {
      if (backendMode === 'api') {
        const res = await apiRequest<StateEnvelope>(`/channels/${encodeURIComponent(channel)}`, { method: 'PATCH' });
        applyServerState(res.state);
        return;
      }

      if (currentUser?.role !== 'Super Admin') return;
      commitState((prev) => {
        const cfg = prev.channelConfig ?? DEFAULT_CHANNEL_CONFIG;
        const nextVal = !cfg[channel];
        return {
          ...prev,
          channelConfig: { ...cfg, [channel]: nextVal },
          auditLogs: [
            makeAuditEntry(prev.auditLogs ?? [], currentUser, 'CHANNEL_TOGGLED', 'Settings', channel, `${nextVal ? 'Enabled' : 'Disabled'} ${channel} channel.`),
            ...(prev.auditLogs ?? []),
          ].slice(0, 200),
        };
      });
    },
    [backendMode, applyServerState, commitState, currentUser]
  );

  const runReminderSimulation = useCallback(async (): Promise<{ generated: number; escalations: number }> => {
    if (backendMode === 'api') {
      const res = await apiRequest<{ generated: number; escalations: number; state: AppState }>(
        '/notifications/run-scheduler',
        { method: 'POST' }
      );
      applyServerState(res.state);
      return { generated: res.generated, escalations: res.escalations };
    }

    const prev = stateRef.current;
    const newNotifications: FollowUpNotification[] = [];
    const newEscalations: Escalation[] = [];
    const overdueInnovationIds = new Set<string>();
    const overdueAssignmentIds = new Set<string>();
    const today = todayStr();
    const todayMs = parseUtcMs(today);

    prev.assignments.forEach((a) => {
      const innovation = prev.innovations.find((i) => i.id === a.innovationId);
      if (
        !innovation ||
        innovation.status === 'Completed' ||
        innovation.status === 'Rejected' ||
        innovation.status === 'Pending Final Review' ||
        a.status === 'Completed' ||
        a.status === 'Pending Final Review'
      ) {
        return;
      }
      if (a.deadlineExtended || a.extensionStatus === 'Pending') return;

      const version = a.assignmentVersion ?? 1;
      const assignedMs = parseUtcMs(a.assignedDate);
      const targetMs = parseUtcMs(a.targetDate);
      const daysElapsed = Math.floor((todayMs - assignedMs) / 86400000);
      const daysOverdue = Math.floor((todayMs - targetMs) / 86400000);

      const updatesForAssignment = prev.progressUpdates
        .filter((p) => p.assignmentId === a.id)
        .map((p) => p.date)
        .sort();
      const latestProgressDate = updatesForAssignment.length ? updatesForAssignment[updatesForAssignment.length - 1] : null;

      const activeSchedule = (prev.reminderConfig ?? DEFAULT_REMINDER_CONFIG).filter(
        (r) => r.enabled && (prev.channelConfig ?? DEFAULT_CHANNEL_CONFIG)[r.channel]
      );

      activeSchedule.forEach((step) => {
        const due =
          step.day === 1
            ? daysElapsed >= 0
            : step.day === 15
              ? daysOverdue >= 0
              : step.day === 16
                ? daysOverdue > 0
                : step.day <= daysElapsed;
        if (!due) return;

        const sendDateStr =
          step.day === 1 && daysElapsed === 0
            ? today
            : step.day >= 15 && daysElapsed < step.day
              ? today
              : new Date(assignedMs + step.day * 86400000).toISOString().slice(0, 10);

        if (step.day > 1 && step.day <= 14) {
          if (a.progress >= 100) return;
          if (latestProgressDate && latestProgressDate >= sendDateStr) return;
        }

        const isManager = step.target === 'manager';
        const recipientId = isManager ? a.assignedById : a.assignedToId;
        const recipientName = isManager ? a.assignedByName : a.assignedToName;
        const recipientRole = isManager ? 'Innovation Manager' : 'Employee';

        const alreadyGenerated =
          prev.notifications.some(
            (n) =>
              n.innovationId === a.innovationId &&
              (n.assignmentId ? n.assignmentId === a.id : true) &&
              (n.assignmentVersion ?? 1) === version &&
              n.scheduleDay === step.day &&
              n.channel === step.channel &&
              n.recipientId === recipientId
          ) ||
          newNotifications.some(
            (n) =>
              n.innovationId === a.innovationId &&
              n.assignmentId === a.id &&
              n.assignmentVersion === version &&
              n.scheduleDay === step.day &&
              n.channel === step.channel &&
              n.recipientId === recipientId
          );

        if (alreadyGenerated) return;

        newNotifications.push({
          id: '',
          scheduleDay: step.day,
          typeName: `${step.name} (Simulated)`,
          channel: step.channel,
          innovationId: a.innovationId,
          innovationTitle: innovation.title,
          assignmentId: a.id,
          assignmentVersion: version,
          recipientId,
          recipientName,
          recipientRole,
          date: sendDateStr,
          status: sendDateStr > today ? 'Pending' : daysOverdue > 0 && step.day >= 15 ? 'Escalated' : 'Sent',
          simulated: true,
        });
      });

      if (daysOverdue > 0) {
        overdueInnovationIds.add(a.innovationId);
        overdueAssignmentIds.add(a.id);

        const escalationExists =
          prev.escalations.some(
            (e) =>
              e.innovationId === a.innovationId &&
              (!e.assignmentId || e.assignmentId === a.id) &&
              (e.assignmentVersion ?? 1) === version
          ) ||
          newEscalations.some(
            (e) => e.innovationId === a.innovationId && e.assignmentId === a.id && e.assignmentVersion === version
          );

        if (!escalationExists) {
          newEscalations.push({
            id: '',
            innovationId: a.innovationId,
            innovationTitle: innovation.title,
            assignmentId: a.id,
            assignmentVersion: version,
            employeeName: a.assignedToName,
            managerName: a.assignedByName,
            daysOverdue,
            date: today,
            reason: `Target completion date passed ${daysOverdue} day(s) ago with ${a.progress}% progress. Simulated overdue escalation triggered by the follow-up schedule.`,
          });
        }
      }
    });

    if (newNotifications.length || newEscalations.length || overdueInnovationIds.size) {
      commitState((current) => {
        const notifIds = current.notifications.map((n) => n.id);
        const escIds = current.escalations.map((e) => e.id);
        return {
          ...current,
          assignments: current.assignments.map((a) =>
            overdueAssignmentIds.has(a.id) && a.status === 'In Progress' ? { ...a, status: 'Overdue' } : a
          ),
          innovations: current.innovations.map((i) =>
            overdueInnovationIds.has(i.id) && i.status === 'In Progress' ? { ...i, status: 'Overdue' } : i
          ),
          notifications: [
            ...newNotifications.map((n, i) => ({
              ...n,
              id: nextId('NTF', [...notifIds, ...newNotifications.slice(0, i).map((x) => x.id)]),
            })),
            ...current.notifications,
          ],
          escalations: [
            ...newEscalations.map((e, i) => ({
              ...e,
              id: nextId('ESC', [...escIds, ...newEscalations.slice(0, i).map((x) => x.id)]),
            })),
            ...current.escalations,
          ],
          auditLogs: currentUser
            ? [
                makeAuditEntry(
                  current.auditLogs ?? [],
                  currentUser,
                  'REMINDER_SIMULATION',
                  'Notification',
                  'SCHEDULER',
                  `Generated ${newNotifications.length} reminder(s) and ${newEscalations.length} escalation(s).`
                ),
                ...(current.auditLogs ?? []),
              ].slice(0, 200)
            : current.auditLogs ?? [],
        };
      });
    }

    return { generated: newNotifications.length, escalations: newEscalations.length };
  }, [backendMode, applyServerState, commitState, currentUser]);

  const resetDemoData = useCallback(async () => {
    if (backendMode === 'api') {
      const next = await apiRequest<AppState>('/demo/reset', { method: 'POST' });
      applyServerState(next);
      return;
    }
    const fresh = resetState();
    stateRef.current = fresh;
    setState(fresh);
  }, [backendMode, applyServerState]);

  return (
    <AliaContext.Provider
      value={{
        state,
        currentUser,
        backendMode,
        authLoading,
        login,
        logout,
        addInnovation,
        resubmitInnovation,
        reviewInnovation,
        addAssignment,
        reassignAssignment,
        addProgress,
        reviewCompletion,
        requestExtension,
        reviewExtension,
        addUser,
        updateUser,
        addTower,
        removeTower,
        toggleReminderRule,
        updateReminderDay,
        resetReminderRules,
        toggleChannel,
        runReminderSimulation,
        resetDemoData,
      }}
    >
      {children}
    </AliaContext.Provider>
  );
}

export function useAlia(): AliaContextValue {
  const ctx = useContext(AliaContext);
  if (!ctx) throw new Error('useAlia must be used within AliaProvider');
  return ctx;
}
