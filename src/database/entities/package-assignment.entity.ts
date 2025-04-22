/* eslint-disable prettier/prettier */
import { Entity, PrimaryColumn, Column, ManyToOne, JoinColumn } from 'typeorm';
import { User } from './user.entity';

@Entity()
export class PackageListAssignment {
  @PrimaryColumn({ type: 'int' })
  assignment_id!: number;

  @PrimaryColumn({ type: 'int' })
  user_id!: number;

  @Column({ type: 'int' })
  assigned_at!: number;

  @ManyToOne(() => User, (user) => user.user_id)
  @JoinColumn({ name: 'user_id' })
  user?: User;
}
