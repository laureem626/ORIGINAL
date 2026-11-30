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

import { Item } from './item.entity';

@Entity('inventories_item_variants')
export class ItemVariant {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: 'uuid', unique: true })
  @Generated('uuid')
  uuid: string;

  @Column({ type: 'varchar', length: 150 })
  name: string;

  @Index()
  @Column({ type: 'int' })
  itemId: number;

  @ManyToOne(
    () => Item,
    { onDelete: 'CASCADE' },
  )
  @JoinColumn({ name: 'itemId' })
  item: Item;

  @Column({
    type: 'varchar',
    length: 20,
    unique: true,
  })
  number: string;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}