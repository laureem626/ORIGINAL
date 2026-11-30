import {
  Injectable,
  ConflictException,
} from '@nestjs/common';
import { Equipment } from '../entities/equipment.entity';
import { CreateEquipmentDto } from '../dto/create-equipment.dto';
import { TenantContext } from '../../tenancy/tenant.context';


@Injectable()
export class EquipmentService {
  /**
   * Creates equipment inside the current organisation schema.
   */
  async create(
    tenant: TenantContext,
    dto: CreateEquipmentDto,
  ) {
    const repository =
      tenant.dataSource.getRepository(Equipment);

    const existing = await repository.findOneBy({
      serialNumber: dto.serialNumber,
    });

    if (existing) {
      throw new ConflictException(
        'Equipment with this serial number already exists',
      );
    }

    const equipment = repository.create(dto);

    return repository.save(equipment);
  }

  /**
   * Retrieves equipment from the authenticated organisation.
   */
  async findAll(tenant: TenantContext) {
    return tenant.dataSource.getRepository(Equipment).find({
      order: { id: 'DESC' },
    });
  }
}