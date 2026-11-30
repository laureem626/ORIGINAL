import { PartialType } from '@nestjs/swagger';
import { CreateStoreItemVariantDto } from './create-store-item-variant.dto';

export class UpdateStoreItemVariantDto extends PartialType(
  CreateStoreItemVariantDto,
) {}