import {
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';

import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcryptjs';

import { User } from '../../users/entities/users.entity';
import { LoginDto } from '../dto/login.dto';

@Injectable()
export class AuthService {
  constructor(
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,

    private readonly jwtService: JwtService,
  ) {}

  async login(dto: LoginDto) {
    const user = await this.userRepository
      .createQueryBuilder('user')
      .addSelect('user.password')
      .leftJoinAndSelect('user.organisation', 'organisation')
      .where('user.email = :email', { email: dto.email })
      .getOne();

    // 1. Check whether user exists
    if (!user) {
      throw new UnauthorizedException('Invalid email or password');
    }

    // 2. Check whether account is active
    if (!user.isActive) {
      throw new UnauthorizedException('Account is inactive');
    }

    // 3. Verify password
    const passwordMatches = await bcrypt.compare(
      dto.password,
      user.password,
    );

    if (!passwordMatches) {
      throw new UnauthorizedException('Invalid email or password');
    }

    // 4. Handle SuperAdmin separately
    if (user.isSuperAdmin) {
      const payload = {
        sub: user.id,
        uuid: user.uuid,
        email: user.email,
        role: user.role,
        organisationId: null,
        schemaName: null,
        isSuperAdmin: true,
      };

      const accessToken = await this.jwtService.signAsync(payload);

      return {
        message: 'SuperAdmin login successful',
        accessToken,
        user: {
          id: user.id,
          uuid: user.uuid,
          firstName: user.firstName,
          lastName: user.lastName,
          email: user.email,
          role: user.role,
          isSuperAdmin: true,
          organisationId: null,
          schemaName: null,
        },
      };
    }

    // 5. Validate organisation for normal users
    if (!user.organisation || !user.organisation.schemaName) {
      throw new UnauthorizedException(
        'User is not assigned to a valid organisation',
      );
    }

    // 6. Build JWT payload for organisation users
    const payload = {
      sub: user.id,
      uuid: user.uuid,
      email: user.email,
      role: user.role,
      organisationId: user.organisationId,
      schemaName: user.organisation.schemaName,
      isSuperAdmin: false,
    };

    const accessToken = await this.jwtService.signAsync(payload);

    // 7. Return response
    return {
      message: 'Login successful',
      accessToken,
      user: {
        id: user.id,
        uuid: user.uuid,
        firstName: user.firstName,
        lastName: user.lastName,
        email: user.email,
        role: user.role,
        isSuperAdmin: false,
        organisationId: user.organisationId,
        schemaName: user.organisation.schemaName,
      },
    };
  }
}