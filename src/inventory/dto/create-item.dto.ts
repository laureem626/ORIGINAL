import {
  IsString,
  IsNotEmpty,
  IsOptional,
  IsDecimal,
  IsInt,
  Min,
} from 'class-validator';

export class CreateItemDto {
  @IsString()
  @IsNotEmpty()
  name: string;

  @IsOptional()
  @IsString()
  description?: string;

  // Monetary values should be strings.
  @IsDecimal()
  price: string;

  @IsInt()
  @Min(0)
  quantity: number;

  @IsInt()
  categoryId: number;
}