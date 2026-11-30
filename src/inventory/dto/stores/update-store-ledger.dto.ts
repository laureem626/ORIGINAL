import { PartialType } from '@nestjs/swagger';
import { CreateStoreLedgerDto } from './create-store-ledger.dto';

export class UpdateStoreLedgerDto extends PartialType(
  CreateStoreLedgerDto,
) {}