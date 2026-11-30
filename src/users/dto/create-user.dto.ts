import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsBoolean,
  IsEmail,
  IsEnum,
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  MinLength,
} from 'class-validator';
import { UserRole } from '../entities/users.entity';

export class CreateUserDto {
  @ApiPropertyOptional({
    enum: UserRole,
    default: UserRole.FIELD_ASSISTANT,
    description: 'Role assigned to the user',
    example: UserRole.FIELD_ASSISTANT,
  })
  @IsOptional()
  @IsEnum(UserRole)
  role?: UserRole;

  @ApiProperty({
    description: 'User first name',
    example: 'Amina',
  })
  @IsString()
  @IsNotEmpty()
  firstName: string;

  @ApiProperty({
    description: 'User last name',
    example: 'Hassan',
  })
  @IsString()
  @IsNotEmpty()
  lastName: string;

  @ApiProperty({
    description: 'Unique user email address',
    example: 'amina.hassan@example.com',
  })
  @IsEmail()
  email: string;

  @ApiProperty({
    description: 'Unique user mobile number',
    example: '+255712345678',
  })
  @IsString()
  @IsNotEmpty()
  @MinLength(12)
  mobile: string;

  @ApiProperty({
    description: 'Account password (minimum 8 characters)',
    minLength: 8,
    example: 'StrongPass123!',
  })
  @IsString()
  @MinLength(8)
  password: string;

 

  @ApiPropertyOptional({
    description: 'Whether the user account is active',
    default: true,
    example: true,
  })
  @IsOptional()
  @IsBoolean()
  isActive?: boolean;
}