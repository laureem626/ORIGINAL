import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  OneToMany,
  CreateDateColumn,
  UpdateDateColumn,
} from 'typeorm';
import { User } from '../../users/entities/users.entity';


@Entity({ name: 'organisations', schema: 'public' })
export class Organisation {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: 'uuid', unique: true, generated: 'uuid' })
  uuid: string;

  @Column()
  name: string;

  @Column({ unique: true })
  tin: string;

  @Column({ unique: true })
  regNo: string;

  @Column({ type: 'date', nullable: true })
  regDate: Date;

  @Column({ nullable: true })
  telephone1: string;

  @Column({ nullable: true })
  poBox: string;

  @Column({ nullable: true })
  email: string;

  @Column({ nullable: true })
  website: string;

  @Column({ nullable: true })
  slogan: string;

  @Column({ nullable: true })
  mspCode: string;

  @Column({ nullable: true })
  region: string;

  @Column({ nullable: true })
  district: string;

  @Column({ nullable: true })
  street: string;

  @Column({ nullable: true })
  logo: string;

  @Column({ nullable: true })
  address: string;

  // The name of this organisation's PostgreSQL schema.
  @Column({ unique: true })
  schemaName: string;

  @OneToMany(() => User, (user) => user.organisation)
  users: User[];

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}