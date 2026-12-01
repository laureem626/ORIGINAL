import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';

import { Repository, Brackets } from 'typeorm';
import { isUUID } from 'class-validator';

import { Store } from '../entities/stores/store.entity';
import { StoreLedger } from '../entities/stores/store-ledger.entity';
import { StoreItemVariant } from '../entities/stores/store-item-variant';

import { ItemVariant } from '../entities/item-variant.entity';
import { User } from '../../users/entities/users.entity';

import { SearchParams } from '../../common/utils/search-params.util';
import { CreateStoreDto } from '../dto/stores/ create-store.dto';
import { UpdateStoreDto } from '../dto/stores/ update-store.dto';

@Injectable()
export class StoresService {

  // =========================================================
  // CREATE STORE
  // =========================================================

  async create(
    createStoreDto: CreateStoreDto,
    storeRepository: Repository<Store>,
    userId?: number,
  ): Promise<{ message: string }> {

    return storeRepository.manager.transaction(async (manager) => {

      const storeRepo = manager.getRepository(Store);

      const storeItemVariantRepository =
        manager.getRepository(StoreItemVariant);

      const itemVariantRepository =
        manager.getRepository(ItemVariant);

      const userRepository =
        manager.getRepository(User);

      const {
        name,
        region,
        district,
        council,
        ward,
        street,
      } = createStoreDto;

      // 1. Check duplicate store name
      const existingStore = await storeRepo.findOne({
        where: { name },
      });

      if (existingStore) {
        throw new ConflictException(
          `Store with name "${name}" already exists.`,
        );
      }

      // 2. Find user creating the store
      let user: User | null = null;

      if (userId !== undefined) {
        user = await userRepository.findOne({
          where: { id: userId },
        });

        if (!user) {
          throw new NotFoundException(
            `User with ID ${userId} not found.`,
          );
        }
      }

      // 3. Create store
      const store = storeRepo.create({
        name,
        region,
        district,
        council,
        ward,
        street,
        createdBy: user ?? undefined,
      });

      const savedStore = await storeRepo.save(store);

      // 4. Get all item variants
      const itemVariants = await itemVariantRepository.find({
        relations: {
          item: true,
        },
      });

      // 5. Automatically assign variants to the new store
      if (itemVariants.length > 0) {

        const storeItemVariants = itemVariants.map(
          (itemVariant) =>
            storeItemVariantRepository.create({
              store: savedStore,
              item: itemVariant.item,
              itemVariant,
              balance: '0',
              createdBy: user ?? undefined,
            }),
        );

        await storeItemVariantRepository.save(
          storeItemVariants,
        );
      }

      return {
        message: 'Store created successfully',
      };
    });
  }


  // =========================================================
  // FIND ALL STORES
  // =========================================================

  async findAll(
    searchParams: SearchParams,
    storeRepository: Repository<Store>,
  ) {

    const {
      searchTerm,
      page = 1,
      pageSize = 10,
    } = searchParams;

    const query = storeRepository
      .createQueryBuilder('store')
      .orderBy('store.createdAt', 'DESC');

    // Search
    if (searchTerm) {
      query.where(
        new Brackets((qb) => {
          qb.where('store.name ILIKE :searchTerm', {
            searchTerm: `%${searchTerm}%`,
          })
            .orWhere('store.region ILIKE :searchTerm', {
              searchTerm: `%${searchTerm}%`,
            })
            .orWhere('store.district ILIKE :searchTerm', {
              searchTerm: `%${searchTerm}%`,
            })
            .orWhere('store.council ILIKE :searchTerm', {
              searchTerm: `%${searchTerm}%`,
            })
            .orWhere('store.ward ILIKE :searchTerm', {
              searchTerm: `%${searchTerm}%`,
            })
            .orWhere('store.street ILIKE :searchTerm', {
              searchTerm: `%${searchTerm}%`,
            });
        }),
      );
    }

    // Pagination
    const safePage = Math.max(1, Number(page) || 1);
    const safePageSize = Math.max(1, Number(pageSize) || 10);

    query.skip((safePage - 1) * safePageSize);
    query.take(safePageSize);

    const [stores, total] =
      await query.getManyAndCount();

    return {
      data: stores,
      total,
      page: safePage,
      pageSize: safePageSize,
      totalPages: Math.ceil(total / safePageSize),
    };
  }


  // =========================================================
  // FIND ALL STORE ITEMS
  // =========================================================

  async findAllItems(
    searchParams: SearchParams,
    storeItemVariantsRepository: Repository<StoreItemVariant>,
  ) {

    const {
      searchTerm,
      page = 1,
      pageSize = 10,
    } = searchParams;

    const query = storeItemVariantsRepository
      .createQueryBuilder('storeItemVariant')
      .leftJoinAndSelect('storeItemVariant.store', 'store')
      .leftJoinAndSelect('storeItemVariant.item', 'item')
      .leftJoinAndSelect(
        'storeItemVariant.itemVariant',
        'itemVariant',
      )
      .leftJoinAndSelect('storeItemVariant.batch', 'batch')
      .orderBy('storeItemVariant.createdAt', 'DESC');

    // Search
    if (searchTerm) {
      query.where(
        new Brackets((qb) => {
          qb.where('store.name ILIKE :searchTerm', {
            searchTerm: `%${searchTerm}%`,
          })
            .orWhere('item.name ILIKE :searchTerm', {
              searchTerm: `%${searchTerm}%`,
            })
            .orWhere('itemVariant.name ILIKE :searchTerm', {
              searchTerm: `%${searchTerm}%`,
            })
            .orWhere('itemVariant.number ILIKE :searchTerm', {
              searchTerm: `%${searchTerm}%`,
            })
            .orWhere('batch.batchNumber ILIKE :searchTerm', {
              searchTerm: `%${searchTerm}%`,
            })
            .orWhere(
              'CAST(storeItemVariant.balance AS TEXT) ILIKE :searchTerm',
              {
                searchTerm: `%${searchTerm}%`,
              },
            );
        }),
      );
    }

    // Pagination
    const safePage = Math.max(1, Number(page) || 1);
    const safePageSize = Math.max(1, Number(pageSize) || 10);

    query.skip((safePage - 1) * safePageSize);
    query.take(safePageSize);

    const [storeItems, total] =
      await query.getManyAndCount();

    return {
      data: storeItems,
      total,
      page: safePage,
      pageSize: safePageSize,
      totalPages: Math.ceil(total / safePageSize),
    };
  }


  // =========================================================
  // FIND ALL STORE LEDGERS
  // =========================================================

  async findAllLedgers(
    searchParams: SearchParams,
    storeLedgerRepository: Repository<StoreLedger>,
  ) {

    const {
      searchTerm,
      page = 1,
      pageSize = 10,
    } = searchParams;

    const query = storeLedgerRepository
      .createQueryBuilder('storeLedger')
      .leftJoinAndSelect('storeLedger.store', 'store')
      .leftJoinAndSelect('storeLedger.item', 'item')
      .orderBy('storeLedger.createdAt', 'DESC');

    // Search
    if (searchTerm) {
      query.where(
        new Brackets((qb) => {
          qb.where('store.name ILIKE :searchTerm', {
            searchTerm: `%${searchTerm}%`,
          })
            .orWhere('item.name ILIKE :searchTerm', {
              searchTerm: `%${searchTerm}%`,
            })
            .orWhere('storeLedger.reference ILIKE :searchTerm', {
              searchTerm: `%${searchTerm}%`,
            })
            .orWhere(
              'CAST(storeLedger.referenceType AS TEXT) ILIKE :searchTerm',
              {
                searchTerm: `%${searchTerm}%`,
              },
            )
            .orWhere(
              'CAST(storeLedger.nature AS TEXT) ILIKE :searchTerm',
              {
                searchTerm: `%${searchTerm}%`,
              },
            )
            .orWhere(
              'CAST(storeLedger.quantity AS TEXT) ILIKE :searchTerm',
              {
                searchTerm: `%${searchTerm}%`,
              },
            );
        }),
      );
    }

    // Pagination
    const safePage = Math.max(1, Number(page) || 1);
    const safePageSize = Math.max(1, Number(pageSize) || 10);

    query.skip((safePage - 1) * safePageSize);
    query.take(safePageSize);

    const [storeLedgers, total] =
      await query.getManyAndCount();

    return {
      data: storeLedgers,
      total,
      page: safePage,
      pageSize: safePageSize,
      totalPages: Math.ceil(total / safePageSize),
    };
  }


  // =========================================================
  // FIND ONE STORE BY UUID
  // =========================================================

  async findOne(
    uuid: string,
    storeRepository: Repository<Store>,
  ) {

    if (!isUUID(uuid)) {
      throw new BadRequestException(
        'Invalid UUID format.',
      );
    }

    const store = await storeRepository.findOne({
      where: { uuid },
      relations: {
        storeItems: {
          item: true,
          itemVariant: true,
          batch: true,
        },
        ledgers: {
          item: true,
        },
      },
    });

    if (!store) {
      throw new NotFoundException(
        `Store with UUID ${uuid} not found.`,
      );
    }

    return store;
  }


  // =========================================================
  // UPDATE STORE
  // =========================================================

  async update(
    uuid: string,
    updateStoreDto: UpdateStoreDto,
    storeRepository: Repository<Store>,
    userId?: number,
  ): Promise<{ message: string }> {

    if (!isUUID(uuid)) {
      throw new BadRequestException(
        'Invalid UUID format.',
      );
    }

    return storeRepository.manager.transaction(async (manager) => {

      const storeRepo = manager.getRepository(Store);
      const userRepository = manager.getRepository(User);

      // 1. Find store
      const store = await storeRepo.findOne({
        where: { uuid },
      });

      if (!store) {
        throw new NotFoundException(
          `Store with UUID ${uuid} not found.`,
        );
      }

      // 2. Check duplicate store name
      if (
        updateStoreDto.name &&
        updateStoreDto.name !== store.name
      ) {
        const existingStore = await storeRepo.findOne({
          where: {
            name: updateStoreDto.name,
          },
        });

        if (existingStore) {
          throw new ConflictException(
            `Store with name "${updateStoreDto.name}" already exists.`,
          );
        }
      }

      // 3. Find user updating the store
      let user: User | null = null;

      if (userId !== undefined) {
        user = await userRepository.findOne({
          where: { id: userId },
        });

        if (!user) {
          throw new NotFoundException(
            `User with ID ${userId} not found.`,
          );
        }
      }

      // 4. Update provided fields only
      Object.assign(store, updateStoreDto);

      if (user) {
        store.updatedBy = user;
      }

      await storeRepo.save(store);

      return {
        message: 'Store updated successfully',
      };
    });
  }


  // =========================================================
  // TOGGLE STORE STATUS
  // =========================================================

  async toggleStoreStatus(
    uuid: string,
    storeRepository: Repository<Store>,
  ): Promise<{ message: string }> {

    if (!isUUID(uuid)) {
      throw new BadRequestException(
        'Invalid UUID format.',
      );
    }

    const store = await storeRepository.findOne({
      where: { uuid },
    });

    if (!store) {
      throw new NotFoundException(
        `Store with UUID ${uuid} not found.`,
      );
    }

    store.isActive = !store.isActive;

    await storeRepository.save(store);

    const status = store.isActive
      ? 'activated'
      : 'deactivated';

    return {
      message: `Store ${status} successfully.`,
    };
  }
}