import {
  IsNotEmpty,
  IsString,
  MaxLength,
} from 'class-validator';

import { ApiProperty } from '@nestjs/swagger';

export class CreateStoreDto {
  @ApiProperty({
    example: 'Main Store',
    description: 'Name of the store',
  })
  @IsNotEmpty()
  @IsString()
  @MaxLength(125)
  name: string;

  @ApiProperty({
    example: 'Dodoma',
    description: 'Region where the store is located',
  })
  @IsNotEmpty()
  @IsString()
  @MaxLength(25)
  region: string;

  @ApiProperty({
    example: 'Chamwino',
    description: 'District where the store is located',
  })
  @IsNotEmpty()
  @IsString()
  @MaxLength(25)
  district: string;

  @ApiProperty({
    example: 'Chamwino District Council',
    description: 'Council where the store is located',
  })
  @IsNotEmpty()
  @IsString()
  @MaxLength(80)
  council: string;

  @ApiProperty({
    example: 'Buigiri',
    description: 'Ward where the store is located',
  })
  @IsNotEmpty()
  @IsString()
  @MaxLength(50)
  ward: string;

  @ApiProperty({
    example: 'Mlimwa',
    description: 'Street where the store is located',
  })
  @IsNotEmpty()
  @IsString()
  @MaxLength(50)
  street: string;
}