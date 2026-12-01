import {
  IsEmail,
  IsNotEmpty,
  IsOptional,
  IsString,
  IsUrl,
  ValidateNested,
} from 'class-validator';

import { Type } from 'class-transformer';

import {
  ApiProperty,
  ApiPropertyOptional,
} from '@nestjs/swagger';

export class RegisterAdminDto {
  @ApiProperty({ example: 'John', description: 'Admin first name' })
  @IsString()
  @IsNotEmpty()
  firstName: string;

  @ApiProperty({ example: 'Doe', description: 'Admin last name' })
  @IsString()
  @IsNotEmpty()
  lastName: string;

  @ApiProperty({ example: 'john@example.com' })
  @IsEmail()
  email: string;

  @ApiProperty({ example: '+255712345678' })
  @IsString()
  @IsNotEmpty()
  mobile: string;

  @ApiProperty({ example: 'Admin@12345' })
  @IsString()
  @IsNotEmpty()
  password: string;
}

export class RegisterOrganisationDetailsDto {
  @ApiProperty({ example: 'Agricultural Cooperative Society' })
  @IsString()
  @IsNotEmpty()
  name: string;

  @ApiProperty({ example: '123456789' })
  @IsString()
  @IsNotEmpty()
  tin: string;

  @ApiProperty({ example: 'REG/2026/001' })
  @IsString()
  @IsNotEmpty()
  regNo: string;

  @ApiPropertyOptional({ example: '2026-01-15' })
  @IsOptional()
  @IsString()
  regDate?: string;

  @ApiPropertyOptional({ example: '+255222345678' })
  @IsOptional()
  @IsString()
  telephone1?: string;

  @ApiPropertyOptional({ example: 'P.O. Box 1234' })
  @IsOptional()
  @IsString()
  poBox?: string;

  @ApiPropertyOptional({ example: 'info@organisation.co.tz' })
  @IsOptional()
  @IsEmail()
  email?: string;

  @ApiPropertyOptional({ example: 'https://www.organisation.co.tz' })
  @IsOptional()
  @IsUrl()
  website?: string;

  @ApiPropertyOptional({ example: 'Together We Grow' })
  @IsOptional()
  @IsString()
  slogan?: string;

  @ApiPropertyOptional({ example: 'MSP-001' })
  @IsOptional()
  @IsString()
  mspCode?: string;

  @ApiPropertyOptional({ example: 'Dar es Salaam' })
  @IsOptional()
  @IsString()
  region?: string;

  @ApiPropertyOptional({ example: 'Ilala' })
  @IsOptional()
  @IsString()
  district?: string;

  @ApiPropertyOptional({ example: 'Samora Avenue' })
  @IsOptional()
  @IsString()
  street?: string;

  @ApiPropertyOptional({ example: 'https://example.com/logo.png' })
  @IsOptional()
  @IsString()
  logo?: string;

  @ApiPropertyOptional({ example: 'Dar es Salaam, Tanzania' })
  @IsOptional()
  @IsString()
  address?: string;
}

export class RegisterOrganisationDto {
  @ApiProperty({
    type: RegisterAdminDto,
    example: {
      firstName: 'Laureen',
      lastName: 'Steven',
      email: 'laureen@gmail.com',
      mobile: '+255748031817',
      password: '123456',
    },
  })
  @ValidateNested()
  @Type(() => RegisterAdminDto)
  admin: RegisterAdminDto;

  @ApiProperty({
    type: RegisterOrganisationDetailsDto,
    example: {
      name: 'Agricultural Cooperative Society',
      tin: '123456789',
      regNo: 'REG/2026/001',
      regDate: '2026-01-15',
      telephone1: '+255222345678',
      poBox: 'P.O. Box 1234',
      email: 'info@organisation.co.tz',
      website: 'https://www.organisation.co.tz',
      slogan: 'Together We Grow',
      mspCode: 'MSP-001',
      region: 'Dar es Salaam',
      district: 'Ilala',
      street: 'Samora Avenue',
      logo: 'https://example.com/logo.png',
      address: 'Dar es Salaam, Tanzania',
    },
  })
  @ValidateNested()
  @Type(() => RegisterOrganisationDetailsDto)
  organisation: RegisterOrganisationDetailsDto;
}