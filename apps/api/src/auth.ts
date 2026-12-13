export const rolePermissions = {
  admin: [
    "dashboard:read", "farmers:read", "farmers:write", "intakes:read", "intakes:write",
    "inventory:read", "production:read", "production:write", "quality:read", "quality:write",
    "customers:read", "customers:write", "orders:read", "orders:write", "users:manage",
  ],
  production_manager: [
    "dashboard:read", "inventory:read", "production:read", "production:write",
    "quality:read", "quality:write",
  ],
  finance: [
    "dashboard:read", "farmers:read", "intakes:read", "inventory:read", "production:read",
    "quality:read", "customers:read", "orders:read",
  ],
  operations_manager: [
    "dashboard:read", "farmers:read", "farmers:write", "intakes:read", "intakes:write",
    "inventory:read", "production:read", "quality:read", "customers:read", "customers:write",
    "orders:read", "orders:write",
  ],
} as const;

export type RoleId = keyof typeof rolePermissions;
export type Permission = (typeof rolePermissions)[RoleId][number];

export function permissionsForRoles(roles: readonly string[]): Permission[] {
  const permissions = new Set<Permission>();
  for (const role of roles) {
    if (role in rolePermissions) {
      for (const permission of rolePermissions[role as RoleId]) permissions.add(permission);
    }
  }
  return [...permissions];
}
