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
// import { StoreItem } from './store-item.entity';
// import { Grn } from '../grns/grn.entity';
// import { Issue } from '../issues/issues.entity';
import { User } from '../../../users/entities/users.entity';
import { StoreLedger } from './store-ledger.entity';
import { StoreItemVariant } from './store-item-variant';
import { Grn } from '../grn/grn.entity';


@Entity('inventories_store')
export class Store {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: 'uuid', unique: true })
  @Generated('uuid')
  uuid: string;

  @Column({ unique: true, length: 125 })
  name: string;

  @Column({ length: 25 })
  region: string;

  @Column({ length: 25 })
  district: string;

  @Column({ length: 80 })
  council: string;

  @Column({ length: 50 })
  ward: string;

  @Column({ length: 50 })
  street: string;

  @Index()
  @Column({ default: true })
  isActive: boolean;

  @Index()
  @ManyToOne(() => User, {
    nullable: true,
    onDelete: 'SET NULL',
    eager: false,
  })
  createdBy: User;

  @ManyToOne(() => User, {
    nullable: true,
    onDelete: 'SET NULL',
    eager: false,
  })
  updatedBy: User;

  @Index()
  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;

  //Referenced Relationships

//   @OneToMany(() => Issue, (issue) => issue.store)
//   issues: Issue[];

//   @OneToMany(() => Grn, (grns) => grns.store)
//   grns: Grn[];


 @OneToMany(() => Store, (transfer) => transfer.transferFrom)
 transferFrom: Store[];

 @OneToMany(() => Store, (transfer) => transfer.transferFrom)
 transferTo: Store[];

//   @OneToMany(() => Store, (issue) => issue.transferFrom)
//   issuedFrom: Store[];

  @OneToMany(() => StoreLedger, (ledger) => ledger.store)
  ledgers: StoreLedger[];

  @OneToMany(() => StoreItemVariant, (storeItemVariant) => storeItemVariant.store)
  storeItems: StoreItemVariant[];

  @OneToMany(() => Grn, (grn) => grn.store)
grns: Grn[];

  constructor(store: Partial<Store>) {
    Object.assign(this, store);
  }
}
