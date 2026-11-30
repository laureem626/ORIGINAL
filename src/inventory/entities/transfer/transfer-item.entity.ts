import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  Generated,
} from 'typeorm';
import { Transfer } from './transfer.entity';
import { Item } from '../item.entity';

@Entity('inventories_transfer_item')
export class TransferItem {
  @PrimaryGeneratedColumn() // Auto-incrementing integer ID
  id: number;

  @Column({ type: 'uuid', unique: true })
  @Generated('uuid') // Automatically generates UUID
  uuid: string;

  @Column('decimal', { precision: 20, scale: 2, default: 0 })
  quantity: number;

  @Column({ type: 'text', nullable: true })
  comment: string;

  @ManyToOne(() => Transfer, (transfer) => transfer.transferItems, {
    onDelete: 'CASCADE',
  })
  transfer: Transfer;

  @ManyToOne(() => Item, { eager: true })
  item: Item;
}
