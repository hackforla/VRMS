import { ROLES, ROLE_HIERARCHY } from "./roles.ts";
import type { Role } from "./roles.ts";

// accessLevel is a string rather than Role: the User model's enum still allows
// legacy values such as "superadmin" that are not in ROLES.
export interface UserWithAccessLevel {
  accessLevel?: string | null;
}

type MaybeUser = UserWithAccessLevel | null | undefined;

// Requires user to have the role exactly matching the provided role
const hasRole = (user: MaybeUser, role: Role): boolean => {
  if (!user || !user.accessLevel) return false;
  return user.accessLevel === role;
};

// Checks user for any of the listed roles
const hasAnyRole = (user: MaybeUser, ...roles: Role[]): boolean => {
  if (!user || !user.accessLevel) return false;
  return roles.includes(user.accessLevel as Role);
};

// Checks if user has at least the minimum role based on hierarchy
// See shared/roles.ts for hierarchy definition
const hasMinimumRole = (user: MaybeUser, minimumRole: Role): boolean => {
  if (!user || !user.accessLevel) return false;
  // An accessLevel outside ROLE_HIERARCHY yields undefined, and the comparison is false.
  return ROLE_HIERARCHY[user.accessLevel as Role] >= ROLE_HIERARCHY[minimumRole];
};

const isSuperAdmin = (user: MaybeUser): boolean => {
  return hasRole(user, ROLES.SUPER_ADMIN);
};

const isAdmin = (user: MaybeUser): boolean => {
  return hasRole(user, ROLES.ADMIN);
};

const isProjectManager = (user: MaybeUser): boolean => {
  return hasRole(user, ROLES.PROJECT_MANAGER);
};

export {
  isSuperAdmin,
  isAdmin,
  isProjectManager,
  hasRole,
  hasAnyRole,
  hasMinimumRole,
};
