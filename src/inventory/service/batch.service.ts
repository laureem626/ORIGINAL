import {
  Injectable,
  NotFoundException,
} from '@nestjs/common';

import { Repository } from 'typeorm';

import { Batch } from '../entities/batch.entity';
import { CreateBatchDto } from '../dto/batch/create-batch.dto';
import { UpdateBatchDto } from '../dto/batch/update-batch.dto';


@Injectable()
export class BatchService {

  // GENERATE BATCH NUMBER
  private async generateBatchNumber(
    repository: Repository<Batch>,
  ): Promise<string> {

    const lastBatch = await repository.findOne({
      order: {
        id: 'DESC',
      },
    });

    const nextNumber = lastBatch
      ? lastBatch.id + 1
      : 1;

    return `BATCH-${nextNumber.toString().padStart(4, '0')}`;
  }

  // CREATE BATCH
  async create(
    repository: Repository<Batch>,
    dto: CreateBatchDto,
  ): Promise<Batch> {

    const batchNumber = await this.generateBatchNumber(repository);

    const batch = repository.create({
      ...dto,
      batchNumber,
    });

    return await repository.save(batch);
  }

  // GET ALL BATCHES
  async findAll(
    repository: Repository<Batch>,
  ): Promise<Batch[]> {

    return await repository.find({
      relations: {
        itemVariant: true,
      },
      order: {
        createdAt: 'DESC',
      },
    });
  }

  // GET ONE BATCH USING UUID
  async findOne(
    repository: Repository<Batch>,
    uuid: string,
  ): Promise<Batch> {

    const batch = await repository.findOne({
      where: { uuid },
      relations: {
        itemVariant: true,
      },
    });

    if (!batch) {
      throw new NotFoundException(
        `Batch with UUID ${uuid} not found`,
      );
    }

    return batch;
  }

  // UPDATE BATCH USING UUID
  async update(
    repository: Repository<Batch>,
    uuid: string,
    dto: UpdateBatchDto,
  ): Promise<Batch> {

    const batch = await this.findOne(repository, uuid);

    Object.assign(batch, dto);

    return await repository.save(batch);
  }

  // DELETE BATCH USING UUID
  async remove(
    repository: Repository<Batch>,
    uuid: string,
  ): Promise<{ message: string }> {

    const batch = await this.findOne(repository, uuid);

    await repository.remove(batch);

    return {
      message: 'Batch deleted successfully',
    };
  }
}