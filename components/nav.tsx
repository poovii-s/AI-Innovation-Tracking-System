import type { Role } from '@/types';

export interface NavItem {
  path: string;
  label: string;
  icon: string;
  roles: Role[];
}

export const NAV_ITEMS = (user: Role | { role: Role }): NavItem[] => {
  const role = typeof user === 'string' ? user : user.role;
  const items: Array<{ path: string; label: string; icon: string; roles: Role[] }> = [
    { path: '/dashboard', label: 'Dashboard', icon: 'bi-grid-1x2', roles: ['Super Admin', 'Innovation Manager', 'Tower Lead', 'Employee', 'Project Manager', 'Management'] },
    { path: '/submit', label: 'Submit Innovation', icon: 'bi-lightbulb', roles: ['Employee', 'Tower Lead', 'Super Admin'] },
    { path: '/innovations', label: 'All Innovations', icon: 'bi-lightbulb-fill', roles: ['Super Admin', 'Innovation Manager', 'Tower Lead', 'Project Manager', 'Management'] },
    { path: '/approvals', label: 'Pending Approvals', icon: 'bi-clipboard-check', roles: ['Tower Lead', 'Super Admin', 'Innovation Manager'] },
    { path: '/assignments', label: 'Assignments', icon: 'bi-person-check-fill', roles: ['Super Admin', 'Innovation Manager', 'Tower Lead', 'Project Manager'] },
    { path: '/my-tasks', label: 'My Tasks', icon: 'bi-list-check', roles: ['Employee', 'Super Admin'] },
    { path: '/notifications', label: 'Notifications', icon: 'bi-bell', roles: ['Super Admin', 'Innovation Manager', 'Project Manager', 'Tower Lead', 'Employee'] },
    { path: '/reports', label: 'Reports', icon: 'bi-bar-chart', roles: ['Super Admin', 'Innovation Manager', 'Management'] },
    { path: '/users', label: 'User Management', icon: 'bi-people', roles: ['Super Admin'] },
    { path: '/audit-logs', label: 'Audit Logs', icon: 'bi-journal-text', roles: ['Super Admin', 'Innovation Manager'] },
    { path: '/settings', label: 'Settings', icon: 'bi-gear', roles: ['Super Admin', 'Innovation Manager', 'Tower Lead', 'Employee', 'Project Manager', 'Management'] },
  ];
  return items.filter((i) => i.roles.includes(role));
};
