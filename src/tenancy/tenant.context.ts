import { DataSource } from 'typeorm';

/**
 * Represents the tenant database connection attached to a request.
 */
export interface TenantContext {
  organisationId: number;
  schemaName: string;
  dataSource: DataSource;
}