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
import { Item } from '../item.entity';
import { User } from '../../../users/entities/users.entity';

export enum ReferenceType {
  TRANSFER = 'TRANSFER',
  RECEIVE = 'RECEIVE',
  ISSUE = 'ISSUE',
  INPUT = 'INPUT',
}

export enum NatureStore {
  IN = 'IN',
  OUT = 'OUT',
}

@Entity('inventories_store_ledger')
export class StoreLedger {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: 'date' })
  date: Date;

  @Column('decimal', { precision: 20, scale: 2, default: 0 })
  quantity: string;

 @ManyToOne(
  () => Item,
  (item: Item) => item.ledgers,
  { onDelete: 'CASCADE' },
)
@JoinColumn({ name: 'itemId' })
item: Item;

  @ManyToOne(() => Store, (store) => store.ledgers, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'storeId' })
  store: Store;

  @Column({
    type: 'varchar',
    length: 5,
    enum: NatureStore,
  })
  nature: NatureStore;

  @Column({ type: 'varchar', length: 100 })
  reference: string;

  @Column({
    type: 'varchar',
    length: 15,
    enum: ReferenceType,
  })
  referenceType: ReferenceType;

  @ManyToOne(() => User, { onDelete: 'SET NULL', nullable: true })
  createdBy: User;

  @ManyToOne(() => User, { onDelete: 'SET NULL', nullable: true })
  updatedBy: User;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;

  constractor(storeLedger: Partial<StoreLedger>) {
    Object.assign(this, storeLedger);
  }
}
