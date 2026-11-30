import {
  Injectable,
  OnModuleDestroy,
  InternalServerErrorException,
} from '@nestjs/common';

import { DataSource } from 'typeorm';
import { ConfigService } from '@nestjs/config';

import { Equipment } from '../equipment/entities/equipment.entity';
import { Item } from '../inventory/entities/item.entity';
import { Category } from '../inventory/entities/category.entity';

@Injectable()
export class TenantDatabaseService implements OnModuleDestroy {
  // Store initialized tenant connections for reuse.
  private readonly tenantDataSources = new Map<string, DataSource>();

  constructor(private readonly configService: ConfigService) {}

  /**
   * Creates and initializes a tenant schema using TypeORM entities.
   * This is used during organisation registration.
   */
  async initializeTenantSchema(schemaName: string): Promise<void> {
  this.validateSchemaName(schemaName);

  const tenantDataSource = this.createTenantDataSource(schemaName);

  try {
    await tenantDataSource.initialize();

    // Create the PostgreSQL schema first.
    await tenantDataSource.query(
      `CREATE SCHEMA IF NOT EXISTS "${schemaName}"`,
    );

    // Create the tenant tables from the entities.
    await tenantDataSource.synchronize();

    // Cache the initialized connection.
    this.tenantDataSources.set(schemaName, tenantDataSource);
  } catch (error) {
    if (tenantDataSource.isInitialized) {
      await tenantDataSource.destroy();
    }

    throw new InternalServerErrorException(
      'Failed to initialize organisation database',
    );
  }
}

  /**
   * Returns an existing tenant DataSource.
   * If the DataSource has not been initialized, initialize it.
   */
  async getTenantDataSource(schemaName: string): Promise<DataSource> {
    this.validateSchemaName(schemaName);

    const existingDataSource = this.tenantDataSources.get(schemaName);

    if (existingDataSource?.isInitialized) {
      return existingDataSource;
    }

    const tenantDataSource = this.createTenantDataSource(schemaName);

    try {
      await tenantDataSource.initialize();

      // Cache the DataSource so subsequent requests reuse it.
      this.tenantDataSources.set(schemaName, tenantDataSource);

      return tenantDataSource;
    } catch (error) {
      if (tenantDataSource.isInitialized) {
        await tenantDataSource.destroy();
      }

      throw new InternalServerErrorException(
        'Could not establish tenant database connection',
      );
    }
  }

  /**
   * Creates a DataSource configured for a specific tenant schema.
   */
  private createTenantDataSource(schemaName: string): DataSource {
    return new DataSource({
      type: 'postgres',
      host: this.configService.get<string>('DB_HOST'),
      port: Number(this.configService.get('DB_PORT')),
      username: this.configService.get<string>('DB_USERNAME'),
      password: this.configService.get<string>('DB_PASSWORD'),
      database: this.configService.get<string>('DB_DATABASE'),

      // TypeORM will map the tenant entities to this schema.
      schema: schemaName,

      entities: [Category, Item, Equipment],

      // Use synchronization for local development only.
      synchronize: false,

      // Keep connection pools relatively small per tenant.
      extra: {
        max: 5,
      },
    });
  }

  /**
   * Schema names must follow our generated naming convention.
   */
  private validateSchemaName(schemaName: string): void {
    if (!/^schema-[a-z0-9]{3}$/.test(schemaName)) {
      throw new Error('Invalid tenant schema name');
    }
  }

  /**
   * Close all cached DataSources when the NestJS application stops.
   */
  async onModuleDestroy(): Promise<void> {
    for (const dataSource of this.tenantDataSources.values()) {
      if (dataSource.isInitialized) {
        await dataSource.destroy();
      }
    }

    this.tenantDataSources.clear();
  }
}