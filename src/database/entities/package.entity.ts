/* eslint-disable prettier/prettier */
import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { User } from './user.entity';
import { Branch } from './branch.entity';
import { PackageListAssignment } from './package-assignment.entity';

@Entity('Package')
export class Package {
  @PrimaryGeneratedColumn({ type: 'int' })
  package_id!: number;

  @Column({ type: 'int' })
  weight!: number;

  @Column({ type: 'int' })
  height!: number;

  @Column({ type: 'int' })
  length!: number;

  @Column({ type: 'int' })
  width!: number;

  @Column()
  sender_id!: number;

  @Column()
  receiveuser_id!: number;

  @Column()
  endbranches_id!: number;

  @Column()
  startsbranches_id!: number;

  @Column({ nullable: true })
  assignment_id?: number;

  // Relaciones

  @ManyToOne(() => User)
  @JoinColumn({ name: 'sender_id' })
  sender!: User;

  @ManyToOne(() => User)
  @JoinColumn({ name: 'receiveuser_id' })
  receiver!: User;

  @ManyToOne(() => Branch)
  @JoinColumn({ name: 'endbranches_id' })
  destinationBranch!: Branch;

  @ManyToOne(() => Branch)
  @JoinColumn({ name: 'startsbranches_id' })
  originBranch!: Branch;

  @ManyToOne(() => PackageListAssignment)
  @JoinColumn({ name: 'assignment_id', referencedColumnName: 'assignment_id' })
  assignment?: PackageListAssignment;
}
