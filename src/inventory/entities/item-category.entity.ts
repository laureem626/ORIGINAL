import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  OneToMany,
  Generated,
} from 'typeorm';

import { Item } from './item.entity';

export enum ItemCategoryType {
  ITEM = 'item',
  CONSUMABLE = 'consumable',
  SERVICE = 'service',
}

@Entity('inventories_item_categories')
export class ItemCategory {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: 'uuid', unique: true })
  @Generated('uuid')
  uuid: string;

  @Column({ type: 'varchar', length: 15, unique: true })
  number: string;

  @Column({ type: 'varchar', length: 150, unique: true })
  name: string;

  @Column({
    type: 'enum',
    enum: ItemCategoryType,
  })
  type: ItemCategoryType;

  @Column({ type: 'boolean', default: true })
  isActive: boolean;

  @OneToMany(() => Item, (item) => item.category)
  items: Item[];

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}