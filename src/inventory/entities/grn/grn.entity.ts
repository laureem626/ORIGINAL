import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  CreateDateColumn,
  UpdateDateColumn,
  OneToMany,
  Generated,
  JoinColumn,
  Index,
} from 'typeorm';
import { Store } from '../stores/store.entity';
import { User } from '../../../users/entities/users.entity';
import { GrnItem } from './grn-item.entity';


export enum GrnStatus {
  OPEN= 'Open',
  CLOSED = 'Closed'
}

@Entity('inventories_grn')
export class Grn {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: 'uuid', unique: true })
  @Generated('uuid')
  uuid: string;

  @Column({ type: 'varchar', length: 15, unique: true })
  number: string;

  @Column({ type: 'date' })
  date: string;

  @Column({ type: 'varchar', length: 100, unique: true })
  deliveryNote: string;
 
  @Column({ type: 'varchar', length: 100, unique: true })
  poid: string;


  @Column({ nullable: true })
  storeId: number; // Foreign key for Store

  @ManyToOne(() => Store, (store) => store.grns, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'storeId' })
  store: Store;

  @Column({ nullable: true })
  supplierId: number; // Foreign key for CompanyType


  @Column({ type: 'varchar', length: 125, nullable: true })
  attachment: string;

  @Column({ type: 'varchar', length: 125, nullable: true })
  transporterName: string;

  @Column({ type: 'varchar', length: 100, nullable: true })
  receivedFrom: string;

  @Column({ type: 'varchar', length: 100 })
  receiverName: string;

  @Column({ type: 'varchar', length: 125, nullable: true })
  driver: string;

  @Column({ type: 'varchar', nullable: true })
  mobile: string;

  @Column({ type: 'varchar', length: 25, nullable: true })
  plateNo: string;


  @Column({ type: 'boolean', default: false })
  isUsed: boolean;

  @ManyToOne(() => User)
  createdBy: User;

  @ManyToOne(() => User)
  updatedBy: User;

  @CreateDateColumn({ type: 'timestamp' })
  createdAt: Date;

  @UpdateDateColumn({ type: 'timestamp' })
  updatedAt: Date;

  @OneToMany(() => GrnItem, (grnItem) => grnItem.grn, { cascade: true })
  grnItems: GrnItem[];


  @Column({
  type: 'enum',
  enum: GrnStatus,
  default: GrnStatus.OPEN,
})
status: GrnStatus;
}
