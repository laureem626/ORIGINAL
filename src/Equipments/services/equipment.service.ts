import {
  Injectable,
  NotFoundException,
  ConflictException,
} from '@nestjs/common';

import { Repository } from 'typeorm';
import { Equipment } from '../entities/equipment.entity';

import { CreateEquipmentDto } from '../dto/create-equipment.dto';
import { UpdateEquipmentDto } from '../dto/update-equipment.dto';

@Injectable()
export class EquipmentService {

  // CREATE EQUIPMENT
  async create(
    equipmentRepository: Repository<Equipment>,
    dto: CreateEquipmentDto,
  ) {
    // Check if equipment name already exists
    const existingEquipment = await equipmentRepository.findOne({
      where: {
        name: dto.name,
      },
    });

    if (existingEquipment) {
      throw new ConflictException(
        'Equipment with this name already exists',
      );
    }

    const equipment = equipmentRepository.create({
      name: dto.name,
      qty: dto.qty ?? 0,
      type: dto.type,
      description: dto.description ?? null,
      status: dto.status,
    });

    const savedEquipment = await equipmentRepository.save(equipment);

    return {
      message: 'Equipment created successfully',
      data: savedEquipment,
    };
  }

  // GET ALL EQUIPMENT
  async findAll(
    equipmentRepository: Repository<Equipment>,
  ) {
    const equipment = await equipmentRepository.find({
      order: {
        createdAt: 'DESC',
      },
    });

    return {
      message: 'Equipment retrieved successfully',
      total: equipment.length,
      data: equipment,
    };
  }

  // GET ONE EQUIPMENT USING UUID
  async findOne(
    equipmentRepository: Repository<Equipment>,
    uuid: string,
  ) {
    const equipment = await equipmentRepository.findOne({
      where: {
        uuid,
      },
    });

    if (!equipment) {
      throw new NotFoundException(
        `Equipment with UUID ${uuid} not found`,
      );
    }

    return {
      message: 'Equipment retrieved successfully',
      data: equipment,
    };
  }

  // UPDATE EQUIPMENT USING UUID
  async update(
    equipmentRepository: Repository<Equipment>,
    uuid: string,
    dto: UpdateEquipmentDto,
  ) {
    const equipment = await equipmentRepository.findOne({
      where: {
        uuid,
      },
    });

    if (!equipment) {
      throw new NotFoundException(
        `Equipment with UUID ${uuid} not found`,
      );
    }

    // Check duplicate name when name is being changed
    if (dto.name && dto.name !== equipment.name) {
      const existingEquipment = await equipmentRepository.findOne({
        where: {
          name: dto.name,
        },
      });

      if (existingEquipment) {
        throw new ConflictException(
          'Equipment with this name already exists',
        );
      }
    }

    Object.assign(equipment, dto);

    const updatedEquipment = await equipmentRepository.save(equipment);

    return {
      message: 'Equipment updated successfully',
      data: updatedEquipment,
    };
  }

  // DELETE EQUIPMENT USING UUID
  async remove(
    equipmentRepository: Repository<Equipment>,
    uuid: string,
  ) {
    const equipment = await equipmentRepository.findOne({
      where: {
        uuid,
      },
    });

    if (!equipment) {
      throw new NotFoundException(
        `Equipment with UUID ${uuid} not found`,
      );
    }

    await equipmentRepository.remove(equipment);

    return {
      message: 'Equipment deleted successfully',
    };
  }
}