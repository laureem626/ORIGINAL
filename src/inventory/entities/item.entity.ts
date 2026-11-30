import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  JoinColumn,
  Generated,
  OneToMany,
  Index,
} from 'typeorm';

import { ItemCategory } from './item-category.entity';
import { StoreLedger } from './stores/store-ledger.entity';
import { StoreItemVariant } from './stores/store-item-variant';


@Entity('inventories_items')
export class Item {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: 'uuid', unique: true })
  @Generated('uuid')
  uuid: string;


  @Column({
    type: 'varchar',
    length: 20,
    unique: true,
  })
  number: string;

  @Column({ type: 'varchar', length: 150 })
  name: string;

  @Column({ type: 'varchar', length: 50 })
  containingUnit: string;

  @Index()
  @Column({ type: 'int' })
  categoryId: number;

  @ManyToOne(
    () => ItemCategory,
    (category) => category.items,
    { onDelete: 'RESTRICT' },
  )
  @JoinColumn({ name: 'categoryId' })
  category: ItemCategory;

  @Column({ type: 'varchar', length: 50 })
  buy_unit: string;

  @Column({
    type: 'decimal',
    precision: 15,
    scale: 2,
    default: 0,
  })
  buy_qty: string;

  @Column({ type: 'varchar', length: 50 })
  store_unit: string;

  @Column({
    type: 'decimal',
    precision: 15,
    scale: 2,
    default: 0,
  })
  store_qty: string;

  @Column({
    type: 'decimal',
    precision: 15,
    scale: 2,
    default: 0,
  })
  avg_value: string;

  @Column({ type: 'boolean', default: false })
  track_expiry: boolean;

  @Column({ type: 'boolean', default: false })
  track_batch: boolean;

 // Relationship with StoreLedger
@OneToMany(
  () => StoreLedger,
  (ledger: StoreLedger) => ledger.item,
)
ledgers: StoreLedger[];

// Relationship with StoreItemVariant
@OneToMany(
  () => StoreItemVariant,
  (storeItemVariant: StoreItemVariant) => storeItemVariant.item,
)
storeItemVariants: StoreItemVariant[];
  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}