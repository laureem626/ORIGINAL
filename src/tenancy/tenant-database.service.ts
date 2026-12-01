import {
  Injectable,
  OnModuleDestroy,
  InternalServerErrorException,
} from '@nestjs/common';

import { DataSource } from 'typeorm';
import { ConfigService } from '@nestjs/config';

import { Organisation } from '../organisation/entities/organisation.entity';
import { Batch } from '../inventory/entities/batch.entity';
import { Grn } from '../inventory/entities/grn/grn.entity';
import { GrnItem } from '../inventory/entities/grn/grn-item.entity';
import { ItemCategory } from '../inventory/entities/item-category.entity';
import { Item } from '../inventory/entities/item.entity';
import { ItemVariant } from '../inventory/entities/item-variant.entity';
import { Store } from '../inventory/entities/stores/store.entity';
import { StoreItemVariant } from '../inventory/entities/stores/store-item-variant';
import { StoreLedger } from '../inventory/entities/stores/store-ledger.entity';
import { Transfer } from '../inventory/entities/transfer/transfer.entity';
import { TransferItem } from '../inventory/entities/transfer/transfer-item.entity';
import { User } from '../users/entities/users.entity';
import { Equipment } from '../Equipments/entities/equipment.entity';

@Injectable()
export class TenantDatabaseService implements OnModuleDestroy {
  // Store initialized tenant connections for reuse.
  private readonly tenantDataSources = new Map<string, DataSource>();

  constructor(
    private readonly configService: ConfigService,

      private readonly publicDataSource: DataSource,
  ) {}

  /**
   * Creates and initializes a tenant schema using TypeORM entities.
   * This is used during organisation registration.
   */
  async initializeTenantSchema(schemaName: string): Promise<void> {
  this.validateSchemaName(schemaName);

  const tenantDataSource = this.createTenantDataSource(schemaName);

  try {
    console.log('====================================');
    console.log('INITIALIZING TENANT SCHEMA');
    console.log('Schema name:', schemaName);
    console.log('Database:', tenantDataSource.options.database);
    console.log('====================================');

    // 1. Initialize database connection
    await tenantDataSource.initialize();

    console.log('Database connection initialized successfully');

    // 2. Create PostgreSQL schema
    await tenantDataSource.query(
      `CREATE SCHEMA IF NOT EXISTS "${schemaName}"`,
    );

    console.log(`Schema ${schemaName} created successfully`);

    // 3. Create tables from registered entities
    await tenantDataSource.synchronize();

    console.log('Tenant tables synchronized successfully');

    // 4. Cache initialized connection
    this.tenantDataSources.set(schemaName, tenantDataSource);

    console.log(`Tenant ${schemaName} initialized successfully`);

  } catch (error) {

    console.error('====================================');
    console.error('TENANT INITIALIZATION FAILED');
    console.error('Schema:', schemaName);
    console.error('Error:', error);
    console.error('Message:', error instanceof Error ? error.message : error);
    console.error(
      'Stack:',
      error instanceof Error ? error.stack : 'No stack available',
    );
    console.error('====================================');

    if (tenantDataSource.isInitialized) {
      await tenantDataSource.destroy();
    }

    throw new InternalServerErrorException({
      message: 'Failed to initialize organisation database',
      details: error instanceof Error ? error.message : String(error),
    });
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

        await tenantDataSource.synchronize();

      // Cache the DataSource so subsequent requests reuse it.
      this.tenantDataSources.set(schemaName, tenantDataSource);

      return tenantDataSource;
    } catch (error) {
  console.error('Tenant connection error:', error);

  if (tenantDataSource.isInitialized) {
    await tenantDataSource.destroy();
  }

  throw new InternalServerErrorException(
    'Could not establish tenant database connection',
  );
}
  }

   async synchronizeAllTenantSchemas() {
    // Get all registered organisations from the public schema.
    const organisations = await this.publicDataSource
      .getRepository(Organisation)
      .find({
        select: {
          id: true,
          schemaName: true,
        },
        order: {
          id: 'ASC',
        },
      });

    const results: {
      schemaName: string;
      status: string;
      message: string;
    }[] = [];

    for (const organisation of organisations) {
      const schemaName = organisation.schemaName;

      try {
        this.validateSchemaName(schemaName);

        // Ensure the schema exists.
        await this.publicDataSource.query(
          `CREATE SCHEMA IF NOT EXISTS "${schemaName}"`,
        );

        // Reuse an existing connection if available.
        let tenantDataSource = this.tenantDataSources.get(schemaName);

        if (!tenantDataSource?.isInitialized) {
          tenantDataSource = this.createTenantDataSource(schemaName);

          await tenantDataSource.initialize();

          this.tenantDataSources.set(schemaName, tenantDataSource);
        }

        // Synchronize the entities with this tenant schema.
        await tenantDataSource.synchronize();

        results.push({
          schemaName,
          status: 'success',
          message: 'Schema synchronized successfully',
        });
      } catch (error) {
        console.error(`Synchronization failed for ${schemaName}:`, error);

        results.push({
          schemaName,
          status: 'failed',
          message: 'Schema synchronization failed',
        });
      }
    }

    const successful = results.filter(
      (result) => result.status === 'success',
    ).length;

    const failed = results.filter(
      (result) => result.status === 'failed',
    ).length;

    return {
      message: 'Tenant schema synchronization completed',
      totalOrganisations: organisations.length,
      successful,
      failed,
      results,
    };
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

      entities: [
        ItemCategory,
        Item,
        ItemVariant,
        Batch,
        Store,
        StoreItemVariant,
        StoreLedger,
        Grn,
        GrnItem,
        Transfer,
        TransferItem,
        Equipment,
        User,
        Organisation
      ],

      // Use synchronization for local development only.
      synchronize: false,

      // Keep connection pools relatively small per tenant.
      extra: {
        max: 5,
          options: `-c search_path=${schemaName},public`,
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