import {
  Injectable,
  CanActivate,
  ExecutionContext,
  UnauthorizedException,
  ForbiddenException,
} from '@nestjs/common';

import { DataSource } from 'typeorm';

import { TenantDatabaseService } from './tenant-database.service';
import { AuthenticatedUser } from '../common/interfaces/user.interface';
import { Organisation } from '../organisation/entities/organisation.entity';

@Injectable()
export class TenancyGuard implements CanActivate {
  constructor(
    private readonly tenantDatabaseService: TenantDatabaseService,
    private readonly dataSource: DataSource,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest();

    const user = request.user;

    if (!user) {
      throw new UnauthorizedException('Authentication required');
    }

    // =====================================
    // 1. SUPER ADMIN
    // =====================================
    if (user.isSuperAdmin === true) {
      const organisations = await this.dataSource
        .getRepository(Organisation)
        .find({
          order: {
            createdAt: 'DESC',
          },
        });

      request.tenant = {
        organisationId: null,
        schemaName: null,
        dataSource: null,
        isSuperAdmin: true,
        organisations,
      };

      return true;
    }

    // =====================================
    // 2. ORGANISATION USER
    // =====================================
    if (!user.organisationId || !user.schemaName) {
      throw new ForbiddenException(
        'User is not assigned to a valid organisation',
      );
    }

    if (!/^schema-[a-z0-9]{3}$/.test(user.schemaName)) {
      throw new ForbiddenException('Invalid tenant schema');
    }

    // Retrieve only the user's organisation
    const organisation = await this.dataSource
      .getRepository(Organisation)
      .findOne({
        where: {
          id: user.organisationId,
        },
      });

    if (!organisation) {
      throw new ForbiddenException(
        'Your assigned organisation does not exist',
      );
    }

    // Establish or reuse tenant connection
    const dataSource =
      await this.tenantDatabaseService.getTenantDataSource(
        user.schemaName,
      );

    request.tenant = {
      organisationId: user.organisationId,
      schemaName: user.schemaName,
      dataSource,
      isSuperAdmin: false,
      organisations: [organisation],
    };

    return true;
  }
}