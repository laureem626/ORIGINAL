import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
} from 'typeorm';

export enum EquipmentType {
  HEAVY_DUTY = 'Heavy Duty',
  LIGHT_DUTY = 'Light Duty',
}

export enum EquipmentStatus {
  OPERATIONAL = 'Operational',
  MAINTENANCE = 'Maintenance',
  BROKEN = 'Broken',
}

@Entity('equipment')
export class Equipment {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: 'uuid', unique: true, generated: 'uuid' })
  uuid: string;

  @Column({ type: 'varchar', length: 150 ,unique:true})
  name: string;

  @Column({ type: 'int', default: 0 })
  qty: number;

  // @Column({ type: 'decimal', precision: 15, scale: 2, default: 0 })
  // amount: string;

  @Column({
    type: 'enum',
    enum: EquipmentType,
  })
  type: EquipmentType;

  @Column({ type: 'text', nullable: true })
  description: string | null;

  @Column({
    type: 'enum',
    enum: EquipmentStatus,
    default: EquipmentStatus.OPERATIONAL,
  })
  status: EquipmentStatus;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}