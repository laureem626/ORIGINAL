import {
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import * as bcrypt from 'bcryptjs';
import { Not, Repository } from 'typeorm';
import { User } from '../entities/users.entity';
import { CreateUserDto } from '../dto/create-user.dto';
import { UpdateUserDto } from '../dto/update-user.dto';
import { AuthenticatedUser } from '../../common/interfaces/user.interface';

type SafeUser = Omit<User, 'password'>;

@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(User)
    private readonly usersRepository: Repository<User>,
  ) {}

  private sanitizeUser(user: User): SafeUser {
    const { password: _, ...safeUser } = user;
    return safeUser;
  }

  async create(
    createUserDto: CreateUserDto,
    authenticatedUser: AuthenticatedUser,
  ): Promise<SafeUser> {
    if (authenticatedUser.isSuperAdmin || !authenticatedUser.organisationId) {
      throw new ForbiddenException(
        'An organisation is required to create a user',
      );
    }

    const normalizedEmail = createUserDto.email.trim().toLowerCase();
    const normalizedMobile = createUserDto.mobile.trim();

    const existing = await this.usersRepository.findOne({
      where: [{ email: normalizedEmail }, { mobile: normalizedMobile }],
    });

    if (existing) {

      throw new ConflictException(
        'A user with this email or mobile number already exists',
      );
    }

    const hashedPassword = await bcrypt.hash(createUserDto.password, 10);

    const user = this.usersRepository.create({
      ...createUserDto,
      email: normalizedEmail,
      mobile: normalizedMobile,
      password: hashedPassword,
      organisationId: authenticatedUser.organisationId,
    });

    const saved = await this.usersRepository.save(user);
    return this.sanitizeUser(saved);
  }

  async findAll(authenticatedUser: AuthenticatedUser) {

  // SuperAdmin can retrieve all users
  if (authenticatedUser.isSuperAdmin) {
    const users = await this.usersRepository.find({
      relations: {
        organisation: true,
      },
      order: {
        createdAt: 'DESC',
      },
    });

    return {
      message: 'Users retrieved successfully',
      total: users.length,
      data: users,
    };
  }

  // Normal users must have an organisation ID
  if (authenticatedUser.organisationId === null) {
    throw new UnauthorizedException(
      'User is not assigned to an organisation',
    );
  }

  // Retrieve users belonging to the authenticated user's organisation
  const users = await this.usersRepository.find({
    where: {
      organisationId: authenticatedUser.organisationId,
    },
    relations: {
      organisation: true,
    },
    order: {
      createdAt: 'DESC',
    },
  });

  return {
    message: 'Users retrieved successfully',
    total: users.length,
    data: users,
  };
}


  async findByUuid(uuid: string): Promise<SafeUser> {
    const user = await this.usersRepository.findOne({
      where: { uuid },
      relations: { organisation: true },
    });

    if (!user) {
      throw new NotFoundException(`User with UUID ${uuid} not found`);
    }

    return user;
  }

  async findByEmailWithPassword(email: string): Promise<User | null> {
    return this.usersRepository
      .createQueryBuilder('user')
      .addSelect('user.password')
      .where('user.email = :email', { email: email.trim().toLowerCase() })
      .getOne();
  }

  async update(id: number, updateUserDto: UpdateUserDto): Promise<SafeUser> {
    const existing = await this.usersRepository.findOne({ where: { id } });
    if (!existing) {
      throw new NotFoundException(`User with ID ${id} not found`);
    }

    const normalizedEmail = updateUserDto.email
      ? updateUserDto.email.trim().toLowerCase()
      : existing.email;
      
    const normalizedMobile = updateUserDto.mobile
      ? updateUserDto.mobile.trim()
      : existing.mobile;

    if (updateUserDto.email || updateUserDto.mobile) {
      const duplicate = await this.usersRepository.findOne({
        where: [
          { id: Not(id), email: normalizedEmail },
          { id: Not(id), mobile: normalizedMobile },
        ],
      });

      if (duplicate) {
        throw new ConflictException(
          'Another user already uses this email or mobile number',
        );
      }
    }

    const nextPassword = updateUserDto.password
      ? await bcrypt.hash(updateUserDto.password, 10)
      : undefined;

    const merged = this.usersRepository.merge(existing, {
      ...updateUserDto,
      email: normalizedEmail,
      mobile: normalizedMobile,
      ...(nextPassword ? { password: nextPassword } : {}),
    });

    const saved = await this.usersRepository.save(merged);
    return this.sanitizeUser(saved);
  }

  
}