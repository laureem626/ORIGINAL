import { UserRole } from "../../users/entities/users.entity";

/**
 * Represents the authenticated user extracted from the JWT.
 */
export interface AuthenticatedUser {
  sub: number;
  uuid: string;
  email: string;
  role: UserRole;
  organisationId: number | null;
  schemaName: string | null;
  isSuperAdmin: boolean;
}