import {
  Injectable,
  NotFoundException,
  BadRequestException,
  HttpException,
  InternalServerErrorException,
} from '@nestjs/common';

import { DataSource, Repository, EntityManager } from 'typeorm';

import { Batch } from '../entities/batch.entity';
import { ItemVariant } from '../entities/item-variant.entity';

import { CreateBatchDto } from '../dto/batch/create-batch.dto';
import { UpdateBatchDto } from '../dto/batch/update-batch.dto';

@Injectable()
export class BatchService {

  // Get Batch repository from the organization's DataSource
  private getBatchRepository(
    tenantDataSource: DataSource,
  ): Repository<Batch> {

    if (!tenantDataSource || !tenantDataSource.isInitialized) {
      throw new BadRequestException(
        'Organization database connection is not established',
      );
    }

    return tenantDataSource.getRepository(Batch);
  }

  // Get ItemVariant repository from the organization's DataSource
  private getItemVariantRepository(
    tenantDataSource: DataSource,
  ): Repository<ItemVariant> {

    if (!tenantDataSource || !tenantDataSource.isInitialized) {
      throw new BadRequestException(
        'Organization database connection is not established',
      );
    }

    return tenantDataSource.getRepository(ItemVariant);
  }


  // GENERATE BATCH NUMBER
  private async generateBatchNumber(
    manager: EntityManager,
  ): Promise<string> {

    const result = await manager.query(`
      SELECT COALESCE(
        MAX(CAST(SUBSTRING("batchNumber" FROM 7) AS INTEGER)),
        0
      ) AS max_number
      FROM inventories_batches
    `);

    const nextNumber = Number(result[0].max_number) + 1;

    return `BATCH-${String(nextNumber).padStart(3, '0')}`;
  }


  // CREATE BATCH
  async create(
    createBatchDto: CreateBatchDto,
    tenantDataSource: DataSource,
  ) {
    try {

      const batchRepository =
        this.getBatchRepository(tenantDataSource);

      const itemVariantRepository =
        this.getItemVariantRepository(tenantDataSource);

      const {
        itemVariantId,
        referenceNumber,
        mfgDate,
        expiryDate,
      } = createBatchDto;


      // 1. Check whether item variant exists
      const itemVariant = await itemVariantRepository.findOne({
        where: { id: itemVariantId },
      });

      if (!itemVariant) {
        throw new NotFoundException(
          `Item variant with ID ${itemVariantId} not found in this organization`,
        );
      }


      // 2. Validate dates
      if (expiryDate && expiryDate < mfgDate) {
        throw new BadRequestException(
          'Expiry date cannot be earlier than manufacturing date',
        );
      }


      // 3. Create batch inside the organization's transaction
      const savedBatch = await tenantDataSource.transaction(
        async (manager) => {

          // Prevent concurrent batch-number generation
          await manager.query(
            'SELECT pg_advisory_xact_lock($1::bigint)',
            [123456790],
          );


          // Generate batch number
          const batchNumber =
            await this.generateBatchNumber(manager);


          // Create batch
          const batch = manager.create(Batch, {
            itemVariantId,
            batchNumber,
            referenceNumber,
            mfgDate,
            expiryDate: expiryDate ?? null,
          });


          // Save batch
          return await manager.save(Batch, batch);
        },
      );


      return {
        statusCode: 201,
        message: 'Batch created successfully',
        data: savedBatch,
      };

    } catch (error) {

      // Preserve NestJS HTTP exceptions
      if (error instanceof HttpException) {
        throw error;
      }

      throw new InternalServerErrorException({
        statusCode: 500,
        message: 'Something went wrong while creating the batch',
        description:
          error instanceof Error
            ? error.message
            : String(error),
      });
    }
  }


  // GET ALL BATCHES
  async findAll(tenantDataSource: DataSource) {

    const batchRepository =
      this.getBatchRepository(tenantDataSource);

    return batchRepository.find({
      relations: {
        itemVariant: true,
      },
      order: {
        id: 'DESC',
      },
    });
  }


  // GET BATCHES BELONGING TO A PARTICULAR ITEM VARIANT
  async findByItemVariant(
    itemVariantId: number,
    tenantDataSource: DataSource,
  ) {

    const batchRepository =
      this.getBatchRepository(tenantDataSource);

    const itemVariantRepository =
      this.getItemVariantRepository(tenantDataSource);


    // Check whether item variant exists in this organization
    const itemVariant = await itemVariantRepository.findOne({
      where: { id: itemVariantId },
    });

    if (!itemVariant) {
      throw new NotFoundException(
        `Item variant with ID ${itemVariantId} not found in this organization`,
      );
    }


    return batchRepository.find({
      where: { itemVariantId },
      relations: {
        itemVariant: true,
      },
      order: {
        id: 'DESC',
      },
    });
  }


  // GET ONE BATCH BY UUID
  async findOne(
    uuid: string,
    tenantDataSource: DataSource,
  ) {

    const batchRepository =
      this.getBatchRepository(tenantDataSource);

    const batch = await batchRepository.findOne({
      where: { uuid },
      relations: {
        itemVariant: true,
      },
    });

    if (!batch) {
      throw new NotFoundException(
        `Batch with UUID ${uuid} not found in this organization`,
      );
    }

    return batch;
  }


  // UPDATE BATCH
  async update(
    uuid: string,
    updateBatchDto: UpdateBatchDto,
    tenantDataSource: DataSource,
  ) {

    const batchRepository =
      this.getBatchRepository(tenantDataSource);

    const itemVariantRepository =
      this.getItemVariantRepository(tenantDataSource);


    // 1. Find batch in the current organization
    const batch = await batchRepository.findOne({
      where: { uuid },
    });

    if (!batch) {
      throw new NotFoundException(
        `Batch with UUID ${uuid} not found in this organization`,
      );
    }


    // 2. Determine item variant ID
    const itemVariantId =
      updateBatchDto.itemVariantId ?? batch.itemVariantId;


    // 3. Validate item variant if provided
    if (updateBatchDto.itemVariantId !== undefined) {

      const itemVariant = await itemVariantRepository.findOne({
        where: {
          id: updateBatchDto.itemVariantId,
        },
      });

      if (!itemVariant) {
        throw new NotFoundException(
          `Item variant with ID ${updateBatchDto.itemVariantId} not found in this organization`,
        );
      }
    }


    // 4. Determine manufacturing date
    const mfgDate =
      updateBatchDto.mfgDate ?? batch.mfgDate;


    // 5. Determine expiry date
    const expiryDate =
      updateBatchDto.expiryDate !== undefined
        ? updateBatchDto.expiryDate
        : batch.expiryDate;


    // 6. Validate dates
    if (expiryDate && expiryDate < mfgDate) {
      throw new BadRequestException(
        'Expiry date cannot be earlier than manufacturing date',
      );
    }


    // 7. Update batch
    Object.assign(batch, {
      ...updateBatchDto,
      itemVariantId,
      mfgDate,
      expiryDate,
    });


    // 8. Save using the organization's repository
    return batchRepository.save(batch);
  }
}