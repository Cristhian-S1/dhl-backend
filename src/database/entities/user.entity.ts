// src/database/entities/user.entity.ts
import { Entity, PrimaryGeneratedColumn, Column, OneToMany } from 'typeorm';
import { USER_ROLES, UserRole } from 'src/common/constants/roles.constant';
import { ListAssignment } from './list-assignment.entity';
import { Package } from './package.entity';
import { Notification } from './notification.entity';

@Entity('users')
export class User {
  @PrimaryGeneratedColumn()
  user_id!: number;

  @Column({ type: 'varchar' })
  email!: string;

  @Column({ type: 'varchar', select: true })
  password!: string;

  @Column({ type: 'varchar' })
  firstName!: string;

  @Column({ type: 'varchar' })
  lastName!: string;

  @Column({ type: 'varchar' })
  phone!: string;

  @Column({ type: 'enum', enum: USER_ROLES, default: USER_ROLES[0] })
  role?: UserRole;

  @Column({ type: 'boolean', default: true })
  isActive?: boolean;

  @OneToMany(() => ListAssignment, (assignment) => assignment.courier)
  assignments!: ListAssignment[];

  @OneToMany(() => Package, (pkg) => pkg.sender)
  sentPackages!: Package[];

  @OneToMany(() => Package, (pkg) => pkg.receiver)
  receiverPackages!: Package[];

  @OneToMany(() => Notification, (notification) => notification.user)
  notifications!: Notification[];
}
