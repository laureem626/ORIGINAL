import { PartialType } from '@nestjs/swagger';
import { CreateGrnItemDto } from './create-grn-item.dto';

export class UpdateGrnItemDto extends PartialType(CreateGrnItemDto) {}