import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  CreateDateColumn,
  UpdateDateColumn,
  JoinColumn,
} from 'typeorm';

import { Store } from './store.entity';
import { Batch } from '../batch.entity';
import { ItemVariant } from '../item-variant.entity';
import { Item } from '../item.entity';
import { User } from '../../../users/entities/users.entity';

@Entity('inventories_store_item_variant')
export class StoreItemVariant {
  @PrimaryGeneratedColumn()
  id: number;

  @Column('decimal', { precision: 20, scale: 2, default: 0 })
  balance: string;

  // Item
  @Column()
  itemId: number;

  @ManyToOne(
  () => Item,
  (item: Item) => item.storeItemVariants,
  { onDelete: 'CASCADE' },
)
@JoinColumn({ name: 'itemId' })
item: Item;
  // Item Variant
  @Column()
  itemVariantId: number;

  @ManyToOne(() => ItemVariant, {
    onDelete: 'RESTRICT',
  })
  @JoinColumn({ name: 'itemVariantId' })
  itemVariant: ItemVariant;

  // Batch (Optional)
  @Column({ nullable: true })
  batchId: number | null;

  @ManyToOne(() => Batch, {
    nullable: true,
    onDelete: 'SET NULL',
  })
  @JoinColumn({ name: 'batchId' })
  batch: Batch | null;

  // Store
  @Column()
  storeId: number;

  @ManyToOne(() => Store, (store) => store.storeItems)
  @JoinColumn({ name: 'storeId' })
  store: Store;

  // Created By
  @ManyToOne(() => User, {
    onDelete: 'SET NULL',
    nullable: true,
  })
  createdBy: User | null;

  // Updated By
  @ManyToOne(() => User, {
    onDelete: 'SET NULL',
    nullable: true,
  })
  updatedBy: User | null;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}