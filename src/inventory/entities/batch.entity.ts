import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  JoinColumn,
  Generated,
  Index,
} from 'typeorm';

import { ItemVariant } from './item-variant.entity';

@Entity('inventories_batches')
export class Batch {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: 'uuid', unique: true })
  @Generated('uuid')
  uuid: string;

  @Index()
  @Column({ type: 'int' })
  itemVariantId: number;

  @ManyToOne(
    () => ItemVariant,
    { onDelete: 'RESTRICT' },
  )
  @JoinColumn({ name: 'itemVariantId' })
  itemVariant: ItemVariant;

  @Column({
    type: 'varchar',
    length: 30,
    unique: true,
  })
  batchNumber: string;

  @Column({
    type: 'varchar',
    length: 100,
  })
  referenceNumber: string;

  @Column({
    type: 'date',
  })
  mfgDate: string;

  @Column({
    type: 'date',
    nullable: true,
  })
  expiryDate: string | null;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}