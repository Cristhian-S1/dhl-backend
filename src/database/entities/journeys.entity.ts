/* eslint-disable prettier/prettier */

import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { PackageListAssignment } from './package-assignment.entity';

@Entity('Journeys')
export class Journeys {
  @PrimaryGeneratedColumn({ type: 'int' })
  journeys_id!: number;

  @Column({ type: 'timestamp' })
  start_time!: Date;

  @Column({
    type: 'enum',
    enum: ['en progreso', 'terminado'],
    default: 'en progreso',
  })
  status!: 'en progreso' | 'terminado';

  @Column({ type: 'timestamp', nullable: true })
  end_time?: Date;

  @ManyToOne(() => PackageListAssignment)
  @JoinColumn({ name: 'assignment_id' })
  assignment!: PackageListAssignment;
}
