export const ROLES = Object.freeze({
  SUPER_ADMIN: "super_admin",
  ADMIN: "admin",
  PROJECT_MANAGER: "project_manager",
  USER: "user",
} as const);

export type Role = (typeof ROLES)[keyof typeof ROLES];

// Define role hierarchy for minimum role checks
// Higher number = more priviledged role
// i.e admin has access to all project manager and user routes, but not super admin routes
export const ROLE_HIERARCHY: Readonly<Record<Role, number>> = Object.freeze({
  [ROLES.USER]: 1,
  [ROLES.PROJECT_MANAGER]: 2,
  [ROLES.ADMIN]: 3,
  [ROLES.SUPER_ADMIN]: 4,
});
