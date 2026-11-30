import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  Generated,
  JoinColumn,
} from 'typeorm';

import { Grn } from './grn.entity';
import { Batch } from '../batch.entity';
import { ItemVariant } from '../item-variant.entity';

@Entity('inventories_grn_item')
export class GrnItem {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: 'uuid', unique: true })
  @Generated('uuid')
  uuid: string;

  // GRN Relationship
  @Column()
  grnId: number;

  @ManyToOne(() => Grn, (grn) => grn.grnItems, {
    nullable: false,
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'grnId' })
  grn: Grn;

  // Batch Relationship
  @Column()
  batchId: number;

  @ManyToOne(() => Batch, {
    nullable: false,
  })
  @JoinColumn({ name: 'batchId' })
  batch: Batch;

  // Item Variant Relationship
  @Column()
  itemVariantId: number;

  @ManyToOne(() => ItemVariant, {
    nullable: false,
  })
  @JoinColumn({ name: 'itemVariantId' })
  itemVariant: ItemVariant;

  @Column('decimal', { precision: 20, scale: 2, default: 0 })
  quantity: string;

  @Column('decimal', { precision: 20, scale: 4 })
  value: string;

  @Column({ type: 'text', nullable: true })
  comment: string | null;
}