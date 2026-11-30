import {
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';

import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcryptjs';
import { ConfigService } from '@nestjs/config';

import { User } from '../../users/entities/users.entity';
import { LoginDto } from '../dto/login.dto';

@Injectable()
export class AuthService {
  constructor(
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,

    private readonly jwtService: JwtService,

    private readonly configService: ConfigService,
  ) {}

  // =========================================
  // LOGIN
  // =========================================
  async login(dto: LoginDto) {
    const user = await this.userRepository
      .createQueryBuilder('user')
      .addSelect('user.password')
      .leftJoinAndSelect('user.organisation', 'organisation')
      .where('user.email = :email', { email: dto.email })
      .getOne();

    if (!user) {
      throw new UnauthorizedException('Invalid email or password');
    }

    if (!user.isActive) {
      throw new UnauthorizedException('Account is inactive');
    }

    const passwordMatches = await bcrypt.compare(
      dto.password,
      user.password,
    );

    if (!passwordMatches) {
      throw new UnauthorizedException('Invalid email or password');
    }

    // Build the payload based on the user's type
    const payload = this.buildPayload(user);

    // Generate access and refresh tokens
    const tokens = await this.generateTokens(payload);

    // Store a HASH of the refresh token
    const hashedRefreshToken = await bcrypt.hash(
      tokens.refreshToken,
      10,
    );

    user.refreshToken = hashedRefreshToken;

    await this.userRepository.save(user);

    return {
      message: 'Login successful',
      ...tokens,
      user: this.getSafeUserResponse(user),
    };
  }

  // =========================================
  // REFRESH TOKEN
  // =========================================
  async refreshTokens(refreshToken: string) {
    if (!refreshToken) {
      throw new UnauthorizedException('Refresh token is required');
    }

    let payload: any;

    // Verify refresh token
    try {
      payload = await this.jwtService.verifyAsync(refreshToken, {
        secret: this.configService.get<string>('JWT_REFRESH_SECRET'),
      });
    } catch {
      throw new UnauthorizedException('Invalid or expired refresh token');
    }

    // Ensure this is a refresh token
    if (payload.tokenType !== 'refresh') {
      throw new UnauthorizedException('Invalid refresh token');
    }

    // Retrieve the user and stored refresh token
    const user = await this.userRepository
      .createQueryBuilder('user')
      .addSelect('user.refreshToken')
      .leftJoinAndSelect('user.organisation', 'organisation')
      .where('user.id = :id', { id: payload.sub })
      .getOne();

    if (!user || !user.refreshToken) {
      throw new UnauthorizedException('Session is no longer valid');
    }

    if (!user.isActive) {
      throw new UnauthorizedException('Account is inactive');
    }

    // Verify that the refresh token matches the stored hash
    const refreshTokenMatches = await bcrypt.compare(
      refreshToken,
      user.refreshToken,
    );

    if (!refreshTokenMatches) {
      throw new UnauthorizedException('Refresh token has been revoked');
    }

    // Rebuild the payload from the current database user
    const newPayload = this.buildPayload(user);

    // Generate a new pair of tokens
    const tokens = await this.generateTokens(newPayload);

    // Rotate the refresh token
    user.refreshToken = await bcrypt.hash(
      tokens.refreshToken,
      10,
    );

    await this.userRepository.save(user);

    return {
      message: 'Tokens refreshed successfully',
      ...tokens,
    };
  }

  // =========================================
  // LOGOUT
  // =========================================
  async logout(userId: number) {
    const user = await this.userRepository.findOne({
      where: { id: userId },
    });

    if (!user) {
      throw new UnauthorizedException('User not found');
    }

    // Revoke refresh token
    user.refreshToken = null;

    await this.userRepository.save(user);

    return {
      message: 'Logout successful',
    };
  }

  // =========================================
  // BUILD JWT PAYLOAD
  // =========================================
  private buildPayload(user: User) {
    if (user.isSuperAdmin) {
      return {
        sub: user.id,
        uuid: user.uuid,
        email: user.email,
        role: user.role,
        organisationId: null,
        schemaName: null,
        isSuperAdmin: true,
      };
    }

    if (!user.organisation || !user.organisation.schemaName) {
      throw new UnauthorizedException(
        'User is not assigned to a valid organisation',
      );
    }

    return {
      sub: user.id,
      uuid: user.uuid,
      email: user.email,
      role: user.role,
      organisationId: user.organisationId,
      schemaName: user.organisation.schemaName,
      isSuperAdmin: false,
    };
  }

  // =========================================
  // GENERATE ACCESS + REFRESH TOKENS
  // =========================================
  private async generateTokens(payload: any) {
    const accessToken = await this.jwtService.signAsync(
      {
        ...payload,
        tokenType: 'access',
      },
      {
        secret: this.configService.get<string>('JWT_ACCESS_SECRET'),
        expiresIn: '15m',
      },
    );

    const refreshToken = await this.jwtService.signAsync(
      {
        ...payload,
        tokenType: 'refresh',
      },
      {
        secret: this.configService.get<string>('JWT_REFRESH_SECRET'),
        expiresIn: '7d',
      },
    );

    return {
      accessToken,
      refreshToken,
    };
  }

  // =========================================
  // SAFE USER RESPONSE
  // =========================================
  private getSafeUserResponse(user: User) {
    if (user.isSuperAdmin) {
      return {
        id: user.id,
        uuid: user.uuid,
        firstName: user.firstName,
        lastName: user.lastName,
        email: user.email,
        role: user.role,
        isSuperAdmin: true,
        organisationId: null,
        schemaName: null,
      };
    }

    return {
      id: user.id,
      uuid: user.uuid,
      firstName: user.firstName,
      lastName: user.lastName,
      email: user.email,
      role: user.role,
      isSuperAdmin: false,
      organisationId: user.organisationId,
      schemaName: user.organisation?.schemaName ?? null,
    };
  }
}