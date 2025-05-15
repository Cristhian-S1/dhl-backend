
import {
  Entity,
  PrimaryColumn,
  Column,
  ManyToOne,
  JoinColumn,
  BeforeInsert,
} from 'typeorm';
import { nanoid } from 'nanoid';
import { User } from './user.entity';
import { Branch } from './branch.entity';
import { PackageListAssignment } from './package-assignment.entity';
import { IsPositive } from 'class-validator';

@Entity('Package')
export class Package {
  @PrimaryColumn({ type: 'varchar', length: 25 })
  tracking_number!: string;

  @Column({ type: 'int' })
  @IsPositive()
  weight!: number;

  @Column({ type: 'int' })
  @IsPositive()
  height!: number;

  @Column({ type: 'int' })
  @IsPositive()
  length!: number;

  @Column({ type: 'int' })
  @IsPositive()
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
  assignment_id?: number | null;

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

  @ManyToOne(() => PackageListAssignment, (assignment) => assignment.packages, { nullable: true })
  @JoinColumn({ name: 'assignment_id', referencedColumnName: 'assignment_id' })
  assignment?: PackageListAssignment;

  // Hook para generar automáticamente el tracking_number
  @BeforeInsert()
  generateTrackingNumber() {
  this.tracking_number = nanoid(15);
}
}
