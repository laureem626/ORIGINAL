import {
  Injectable,
  ConflictException,
  InternalServerErrorException,
  NotFoundException,
} from '@nestjs/common';

import { DataSource } from 'typeorm';
import * as bcrypt from 'bcryptjs';
import { TenantDatabaseService } from '../../tenancy/tenant-database.service';
import { RegisterOrganisationDto } from '../dto/register-organisation.dto';
import { User, UserRole } from '../../users/entities/users.entity';
import { Organisation } from '../entities/organisation.entity';


@Injectable()
export class OrganisationService {
  constructor(
    private readonly dataSource: DataSource,
    private readonly tenantDatabaseService: TenantDatabaseService,
  ) {}

  /**
   * Registers a new organisation and initializes its schema.
   */
  async register(dto: RegisterOrganisationDto) {
    const { admin, organisation } = dto;

    // Check whether the email or mobile already exists.
    const existingUser = await this.dataSource
      .getRepository(User)
      .findOne({
        where: [
          { email: admin.email },
          { mobile: admin.mobile },
        ],
      });

    if (existingUser) {
      throw new ConflictException(
        'Admin email or mobile already exists',
      );
    }

    // Check whether the organisation already exists.
    const existingOrganisation = await this.dataSource
      .getRepository(Organisation)
      .findOne({
        where: [
          { tin: organisation.tin },
          { regNo: organisation.regNo },
        ],
      });

    if (existingOrganisation) {
      throw new ConflictException(
        'Organisation with this TIN or registration number already exists',
      );
    }

    const hashedPassword = await bcrypt.hash(admin.password, 10);

    const queryRunner = this.dataSource.createQueryRunner();

    await queryRunner.connect();
    await queryRunner.startTransaction();

    let schemaName: string;

    try {
      const organisationRepository =
        queryRunner.manager.getRepository(Organisation);

      const userRepository =
        queryRunner.manager.getRepository(User);

      // Generate a unique schema name.
      schemaName = await this.generateUniqueSchemaName(
        organisationRepository,
      );

      // Create organisation.
      const newOrganisation = organisationRepository.create({
        ...organisation,
        schemaName,
      });

      const savedOrganisation =
        await organisationRepository.save(newOrganisation);

      // Create organisation admin.
      const newAdmin = userRepository.create({
        firstName: admin.firstName,
        lastName: admin.lastName,
        email: admin.email,
        mobile: admin.mobile,
        password: hashedPassword,
        role: UserRole.ADMIN,
        organisationId: savedOrganisation.id,
      });

      await userRepository.save(newAdmin);

      // Commit public records before initializing the tenant schema.
      await queryRunner.commitTransaction();

      // Initialize tenant schema using TypeORM entities.
      await this.tenantDatabaseService.initializeTenantSchema(
        schemaName,
      );

      return {
        message: 'Organisation registered successfully',
        organisation: {
          id: savedOrganisation.id,
          uuid: savedOrganisation.uuid,
          name: savedOrganisation.name,
          schemaName: savedOrganisation.schemaName,
        },
        admin: {
          id: newAdmin.id,
          uuid: newAdmin.uuid,
          firstName: newAdmin.firstName,
          lastName: newAdmin.lastName,
          email: newAdmin.email,
          role: newAdmin.role,
        },
      };
    } catch (error) {
      if (queryRunner.isTransactionActive) {
        await queryRunner.rollbackTransaction();
      }

      throw error;
    } finally {
      await queryRunner.release();
    }
  }

  /**
   * Generates a schema name with three random characters.
   * Checks the public organisations table for collisions.
   */
  private async generateUniqueSchemaName(
    repository: any,
  ): Promise<string> {
    const characters = 'abcdefghijklmnopqrstuvwxyz0123456789';

    for (let attempt = 0; attempt < 100; attempt++) {
      let suffix = '';

      for (let i = 0; i < 3; i++) {
        suffix += characters.charAt(
          Math.floor(Math.random() * characters.length),
        );
      }

      const schemaName = `schema-${suffix}`;

      const existing = await repository.findOne({
        where: { schemaName },
      });

      if (!existing) {
        return schemaName;
      }
    }

    throw new InternalServerErrorException(
      'Unable to generate a unique organisation schema',
    );
  }

  async findAll(organisations: Organisation[]) {
  return {
    message: 'Organisations retrieved successfully',
    total: organisations.length,
    data: organisations,
  };
}

async findByUuid(uuid: string) {
  const organisation = await this.dataSource
    .getRepository(Organisation)
    .findOne({
      where: { uuid },
    });

  if (!organisation) {
    throw new NotFoundException(
      `Organisation with UUID ${uuid} not found`,
    );
  }

  return {
    message: 'Organisation retrieved successfully',
    data: organisation,
  };
}
}