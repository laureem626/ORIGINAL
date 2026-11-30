import {
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { TenantContext } from '../../tenancy/tenant.context';
import { CreateItemDto } from '../dto/create-item.dto';
import { Item } from '../entities/item.entity';
import { Category } from '../entities/category.entity';



@Injectable()
export class ItemsService {
  /**
   * Creates an item inside the authenticated tenant schema.
   */
  async create(
    tenant: TenantContext,
    dto: CreateItemDto,
  ) {
    const itemRepository = tenant.dataSource.getRepository(Item);

    const categoryRepository =
      tenant.dataSource.getRepository(Category);

    const category = await categoryRepository.findOneBy({
      id: dto.categoryId,
    });

    if (!category) {
      throw new NotFoundException('Category not found');
    }

    const item = itemRepository.create({
      name: dto.name,
      description: dto.description,
      price: dto.price,
      quantity: dto.quantity,
      categoryId: category.id,
      category,
    });

    return itemRepository.save(item);
  }

  /**
   * Returns items belonging to the authenticated organisation.
   */
  async findAll(tenant: TenantContext) {
    return tenant.dataSource.getRepository(Item).find({
      relations: { category: true },
      order: { id: 'DESC' },
    });
  }

  /**
   * Returns one item from the current tenant schema.
   */
  async findOne(tenant: TenantContext, id: number) {
    const item = await tenant.dataSource.getRepository(Item).findOne({
      where: { id },
      relations: { category: true },
    });

    if (!item) {
      throw new NotFoundException('Item not found');
    }

    return item;
  }
}