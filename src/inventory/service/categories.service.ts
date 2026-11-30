import {
  Injectable,
  ConflictException,
} from '@nestjs/common';
import { TenantContext } from '../../tenancy/tenant.context';
import { Category } from '../entities/category.entity';
import { CreateCategoryDto } from '../dto/create-category.dto';


@Injectable()
export class CategoriesService {
  /**
   * Creates a category inside the authenticated organisation schema.
   */
  async create(
    tenant: TenantContext,
    dto: CreateCategoryDto,
  ) {
    const repository = tenant.dataSource.getRepository(Category);

    const existing = await repository.findOne({
      where: { name: dto.name },
    });

    if (existing) {
      throw new ConflictException('Category already exists');
    }

    const category = repository.create(dto);

    return repository.save(category);
  }

  /**
   * Returns categories belonging to the authenticated organisation.
   */
  async findAll(tenant: TenantContext) {
    return tenant.dataSource.getRepository(Category).find({
      order: { id: 'DESC' },
    });
  }

  async findOne(tenant: TenantContext, id: number) {
    return tenant.dataSource.getRepository(Category).findOneBy({
      id,
    });
  }
}