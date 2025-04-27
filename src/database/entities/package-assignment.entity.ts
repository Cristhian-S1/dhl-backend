import {
  Entity,
  PrimaryColumn,
  Column,
  ManyToOne,
  JoinColumn,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { User } from './user.entity';

@Entity()
export class PackageListAssignment {
  @PrimaryGeneratedColumn({ type: 'int' })
  assignment_id!: number;

  @PrimaryColumn({ type: 'int' })
  couriers_id!: number;

  @Column({ type: 'int' })
  assigned_at!: number;
  @ManyToOne(() => User)
  @JoinColumn({ name: 'couriers_id', referencedColumnName: 'user_id' })
  courier!: User;
}
