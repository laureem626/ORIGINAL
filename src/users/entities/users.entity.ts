import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  JoinColumn,
  CreateDateColumn,
  UpdateDateColumn,
} from 'typeorm';

import { Organisation } from '../../organisation/entities/organisation.entity';

export enum UserRole {
  SUPER_ADMIN = 'superadmin',
  ADMIN = 'admin',
  FIELD_ASSISTANT = 'fieldAssistant',
  FIELD_SUPERVISOR = 'fieldSupervisor',
}

@Entity({ name: 'users', schema: 'public' })
export class User {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: 'uuid', unique: true, generated: 'uuid' })
  uuid: string;

  @Column({
    type: 'enum',
    enum: UserRole,
    default: UserRole.FIELD_ASSISTANT,
  })
  role: UserRole;

  @Column()
  firstName: string;

  @Column()
  lastName: string;

  @Column({ unique: true })
  email: string;

  @Column({ unique: true })
  mobile: string;

  // select:false prevents TypeORM from returning passwords by default.
  @Column({ select: false })
  password: string;

@Column({ type: 'int', nullable: true })
organisationId: number | null;

@ManyToOne(
  () => Organisation,
  (organisation) => organisation.users,
  { nullable: true },
)
@JoinColumn({ name: 'organisationId' })
organisation: Organisation | null;

@Column({
  type: 'boolean',
  default: false,
})
isSuperAdmin: boolean;

@Column({
  type: 'varchar',
  nullable: true,
  select: false,
})
refreshToken: string | null;

  @Column({ default: true })
  isActive: boolean;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}