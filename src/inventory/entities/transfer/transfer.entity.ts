import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  CreateDateColumn,
  UpdateDateColumn,
  OneToMany,
  Generated,
  Index,
} from 'typeorm';
import { Store } from '../stores/store.entity';
import { TransferItem } from './transfer-item.entity';
import { User } from '../../../users/entities/users.entity';


export enum TransferType {
  DIRECT = 'Direct',
  TRANSIT = 'Transit',
}

export enum TransferStatus {
  DELIVERED = 'Delivered',
  TRANSIT = 'Transit',
  CANCELED = 'Canceled',
}

@Entity('inventories_transfer')
export class Transfer {
  @PrimaryGeneratedColumn() // Auto-incrementing integer ID
  id: number;

  @Column({ type: 'uuid', unique: true })
  @Generated('uuid') // Automatically generates UUID
  uuid: string;

  @Column({ unique: true })
  number: string;

  @Column('date')
  date: string;

  @Column({
    type: 'varchar',
    length: 15,
    enum: TransferType,
    default: 'Direct',
  })
  type: TransferType;

  @Column({ type: 'text', nullable: true })
  attachment: string;

  @ManyToOne(() => Store, (store) => store.transferFrom, {
    onDelete: 'CASCADE',
  })
  storeFrom: Store;

  @ManyToOne(() => Store, (store) => store.transferTo, { onDelete: 'CASCADE' })
  storeTo: Store;

  @Column({ length: 100 })
  receiverName: string;

  @Column({ length: 30, nullable: true, default: null })
  issueNumber: string;

  @Column({ default: 'Delivered' })
  status: string;

  @OneToMany(() => TransferItem, (transferItems) => transferItems.transfer)
  transferItems: TransferItem[];

  @ManyToOne(() => User, {
    onDelete: 'SET NULL',
    nullable: true,
  })
  createdBy: User;

  @ManyToOne(() => User, {
    onDelete: 'SET NULL',
    nullable: true,
  })
  updatedBy: User;

  @Index()
  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
