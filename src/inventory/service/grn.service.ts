import {
  Injectable,
  BadRequestException,
  NotFoundException,
  ConflictException,
  InternalServerErrorException,
} from '@nestjs/common';

import { DataSource, EntityManager } from 'typeorm';
import { isUUID } from 'class-validator';

import { Grn, GrnStatus } from '../entities/grn/grn.entity';
import { GrnItem } from '../entities/grn/grn-item.entity';
import { Batch } from '../entities/batch.entity';
import { ItemVariant } from '../entities/item-variant.entity';

import { Store } from '../entities/stores/store.entity';
import {
  NatureStore,
  ReferenceType,
  StoreLedger,
} from '../entities/stores/store-ledger.entity';

import { StoreItemVariant } from '../entities/stores/store-item-variant';
import { User } from '../../users/entities/users.entity';

import { CreateGrnDto } from '../dto/create-grn.dto';

@Injectable()
export class GrnService {

  // =========================================================
  // CHECK TENANT DATASOURCE
  // =========================================================

  private validateTenantDataSource(
    tenantDataSource: DataSource,
  ): void {
    if (!tenantDataSource || !tenantDataSource.isInitialized) {
      throw new InternalServerErrorException(
        'Tenant database connection is not initialized',
      );
    }
  }


  // =========================================================
  // GENERATE GRN NUMBER
  // =========================================================

  private async generateGrnNumber(
    manager: EntityManager,
  ): Promise<string> {

    // Prevent two simultaneous requests from generating
    // the same GRN number within this tenant schema.
    await manager.query(
      'SELECT pg_advisory_xact_lock($1)',
      [123456791],
    );

    const lastGrn = await manager
      .getRepository(Grn)
      .createQueryBuilder('grn')
      .orderBy('grn.id', 'DESC')
      .getOne();

    let nextNumber = 1;

    if (lastGrn?.number) {
      const match = lastGrn.number.match(/\d+/);

      if (match) {
        nextNumber = parseInt(match[0], 10) + 1;
      }
    }

    return `GRN-${String(nextNumber).padStart(3, '0')}`;
  }


  // =========================================================
  // CREATE GRN
  // =========================================================

  async create(
    createGrnDto: CreateGrnDto,
    tenantDataSource: DataSource,
    userId: number,
  ): Promise<{ message: string; grn: Grn }> {

    this.validateTenantDataSource(tenantDataSource);

    const {
      date,
      deliveryNote,
      poid,
      storeId,
      supplierId,
      attachment,
      transporterName,
      receivedFrom,
      receiverName,
      driver,
      mobile,
      plateNo,
      grnItems,
    } = createGrnDto;

    // A GRN must contain at least one item.
    if (!grnItems || grnItems.length === 0) {
      throw new BadRequestException(
        'GRN must contain at least one item',
      );
    }

    // A store is required because this operation updates stock.
    if (!storeId) {
      throw new BadRequestException(
        'Store is required to create a GRN and update inventory',
      );
    }

    // Prevent duplicate batch entries.
    const batchIds = grnItems.map((item) => item.batchId);

    if (new Set(batchIds).size !== batchIds.length) {
      throw new BadRequestException(
        'Duplicate batches are not allowed in the same GRN',
      );
    }

    // Validate quantities and values before starting the transaction.
    for (const item of grnItems) {
      const quantity = Number(item.quantity);
      const value = Number(item.value);

      if (!Number.isFinite(quantity) || quantity <= 0) {
        throw new BadRequestException(
          `Invalid quantity for batch ${item.batchId}`,
        );
      }

      if (!Number.isFinite(value) || value <= 0) {
        throw new BadRequestException(
          `Invalid value for batch ${item.batchId}`,
        );
      }
    }

    // All database operations use the tenant transaction.
    const savedGrnId = await tenantDataSource.transaction(
      async (manager) => {

        const grnRepo = manager.getRepository(Grn);
        const grnItemRepo = manager.getRepository(GrnItem);
        const batchRepo = manager.getRepository(Batch);
        const itemVariantRepo = manager.getRepository(ItemVariant);
        const storeRepo = manager.getRepository(Store);
        const storeLedgerRepo = manager.getRepository(StoreLedger);
        const storeItemVariantRepo =
          manager.getRepository(StoreItemVariant);
        const userRepo = manager.getRepository(User);

        // 1. Find the logged-in user in this tenant schema.
        const user = await userRepo.findOne({
          where: { id: userId },
        });

        if (!user) {
          throw new NotFoundException(
            `User with ID ${userId} not found`,
          );
        }

        // 2. Check duplicate delivery note.
        const existingDeliveryNote = await grnRepo.findOne({
          where: { deliveryNote },
        });

        if (existingDeliveryNote) {
          throw new ConflictException(
            `Delivery note ${deliveryNote} already exists`,
          );
        }

        // 3. Check duplicate purchase order.
        const existingPo = await grnRepo.findOne({
          where: { poid },
        });

        if (existingPo) {
          throw new ConflictException(
            `Purchase order ${poid} already has a GRN`,
          );
        }

        // 4. Validate store.
        const store = await storeRepo.findOne({
          where: {
            id: storeId,
            isActive: true,
          },
        });

        if (!store) {
          throw new NotFoundException(
            `Store with ID ${storeId} not found or inactive`,
          );
        }

        // 5. Validate item variants and batches.
        for (const item of grnItems) {

          const itemVariant = await itemVariantRepo.findOne({
            where: {
              id: item.itemVariantId,
            },
          });

          if (!itemVariant) {
            throw new NotFoundException(
              `Item variant with ID ${item.itemVariantId} not found`,
            );
          }

          const batch = await batchRepo.findOne({
            where: {
              id: item.batchId,
              itemVariantId: item.itemVariantId,
            },
          });

          if (!batch) {
            throw new NotFoundException(
              `Batch ${item.batchId} does not exist or does not belong to item variant ${item.itemVariantId}`,
            );
          }
        }

        // 6. Generate GRN number.
        const number = await this.generateGrnNumber(manager);

        // 7. Create GRN.
        const grn = grnRepo.create({
          number,
          date,
          deliveryNote,
          poid,
          storeId,
          store,
          supplierId,
          attachment,
          transporterName,
          receivedFrom,
          receiverName,
          driver,
          mobile,
          plateNo,
          status: GrnStatus.OPEN,
          isUsed: false,
          createdBy: user,
          updatedBy: user,
        });

        const savedGrn = await grnRepo.save(grn);

        // 8. Create GRN items.
        const newGrnItems = grnItems.map((item) =>
          grnItemRepo.create({
            grnId: savedGrn.id,
            grn: savedGrn,
            batchId: item.batchId,
            batch: { id: item.batchId } as Batch,
            itemVariantId: item.itemVariantId,
            itemVariant: {
              id: item.itemVariantId,
            } as ItemVariant,
            quantity: item.quantity,
            value: item.value,
            comment: item.comment || null,
          }),
        );

        await grnItemRepo.save(newGrnItems);

        // 9. Update store stock and create ledger entries.
        for (const item of grnItems) {

          const itemVariant = await itemVariantRepo.findOne({
            where: {
              id: item.itemVariantId,
            },
          });

          if (!itemVariant) {
            throw new NotFoundException(
              `Item variant ${item.itemVariantId} not found`,
            );
          }

          // Find existing stock record for this store,
          // item variant and batch.
          const storeItemVariant =
            await storeItemVariantRepo.findOne({
              where: {
                storeId,
                itemVariantId: item.itemVariantId,
                batchId: item.batchId,
              },
              lock: {
                mode: 'pessimistic_write',
              },
            });

          if (storeItemVariant) {

            // Increase existing stock balance.
            await storeItemVariantRepo.increment(
              { id: storeItemVariant.id },
              'balance',
              Number(item.quantity),
            );

            // Update the user who last modified the stock.
            await storeItemVariantRepo.update(
              { id: storeItemVariant.id },
              { updatedBy: user },
            );

          } else {

            // Create a new stock record.
            const newStoreItemVariant =
              storeItemVariantRepo.create({
                storeId,
                itemId: itemVariant.itemId,
                itemVariantId: item.itemVariantId,
                batchId: item.batchId,
                balance: String(item.quantity),
                createdBy: user,
                updatedBy: user,
              });

            await storeItemVariantRepo.save(
              newStoreItemVariant,
            );
          }

          // 10. Create store ledger entry.
          const ledgerEntry = storeLedgerRepo.create({
            date: new Date(date),
            quantity: String(item.quantity),

            item: {
              id: itemVariant.itemId,
            } as any,

            store: {
              id: storeId,
            } as any,

            nature: NatureStore.IN,
            reference: savedGrn.number,
            referenceType: ReferenceType.RECEIVE,

            createdBy: user,
            updatedBy: user,
          });

          await storeLedgerRepo.save(ledgerEntry);
        }

        return savedGrn.id;
      },
    );

    // 11. Retrieve the complete GRN from the tenant schema.
    const grnRepository =
      tenantDataSource.getRepository(Grn);

    const result = await grnRepository.findOne({
      where: {
        id: savedGrnId,
      },
      relations: {
        store: true,
        grnItems: {
          batch: true,
          itemVariant: true,
        },
        createdBy: true,
        updatedBy: true,
      },
    });

    if (!result) {
      throw new NotFoundException(
        `Created GRN with ID ${savedGrnId} could not be found`,
      );
    }

    return {
      message: 'GRN created successfully',
      grn: result,
    };
  }


  // =========================================================
  // FIND ALL GRNs
  // =========================================================

  async findAll(
    tenantDataSource: DataSource,
  ): Promise<Grn[]> {

    this.validateTenantDataSource(tenantDataSource);

    const grnRepository =
      tenantDataSource.getRepository(Grn);

    return grnRepository.find({
      relations: {
        store: true,
        grnItems: {
          batch: true,
          itemVariant: true,
        },
      },
      order: {
        createdAt: 'DESC',
      },
    });
  }


  // =========================================================
  // FIND ONE GRN
  // =========================================================

  async findOne(
    uuid: string,
    tenantDataSource: DataSource,
  ): Promise<Grn> {

    this.validateTenantDataSource(tenantDataSource);

    if (!isUUID(uuid)) {
      throw new BadRequestException(
        'Invalid GRN UUID',
      );
    }

    const grnRepository =
      tenantDataSource.getRepository(Grn);

    const grn = await grnRepository.findOne({
      where: { uuid },
      relations: {
        store: true,
        grnItems: {
          batch: true,
          itemVariant: true,
        },
        createdBy: true,
        updatedBy: true,
      },
    });

    if (!grn) {
      throw new NotFoundException(
        `GRN with UUID ${uuid} not found`,
      );
    }

    return grn;
  }


  // =========================================================
  // UPDATE GRN STATUS
  // =========================================================

  async updateStatus(
    uuid: string,
    status: GrnStatus,
    tenantDataSource: DataSource,
    userId: number,
  ): Promise<Grn> {

    this.validateTenantDataSource(tenantDataSource);

    if (!isUUID(uuid)) {
      throw new BadRequestException(
        'Invalid GRN UUID',
      );
    }

    if (!Object.values(GrnStatus).includes(status)) {
      throw new BadRequestException(
        'Invalid GRN status',
      );
    }

    await tenantDataSource.transaction(async (manager) => {

      const grnRepo = manager.getRepository(Grn);
      const userRepo = manager.getRepository(User);

      const grn = await grnRepo.findOne({
        where: { uuid },
        lock: {
          mode: 'pessimistic_write',
        },
      });

      if (!grn) {
        throw new NotFoundException(
          `GRN with UUID ${uuid} not found`,
        );
      }

      const user = await userRepo.findOne({
        where: { id: userId },
      });

      if (!user) {
        throw new NotFoundException(
          `User with ID ${userId} not found`,
        );
      }

      grn.status = status;
      grn.updatedBy = user;

      await grnRepo.save(grn);
    });

    // Return updated GRN with its relations.
    return this.findOne(uuid, tenantDataSource);
  }
}