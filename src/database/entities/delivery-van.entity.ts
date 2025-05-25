import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  JoinColumn,
  OneToMany,
} from 'typeorm';
import { Branch } from './branch.entity';
import { PackageListAssignment } from './package-assignment.entity';

@Entity('Delivery_vans')
export class DeliveryVans {
  @PrimaryGeneratedColumn({ type: 'int' })
  van_id!: number;

  @Column({ type: 'varchar', length: 255, unique: true })
  license_plate!: string;

  @Column({ type: 'int' })
  capacity_kg!: number;

  @Column({ type: 'int' })
  volume_capacity_m3!: number;

  @Column({ type: 'boolean', default: true })
  isActive!: boolean;

  @Column({ type: 'boolean', default: false })
  isInUse!: boolean; // Indica si la van está en uso

  @Column({ type: 'int' })
  branches_id!: number;

  //Relaciones

  @ManyToOne(() => Branch, { nullable: false })
  @JoinColumn({ name: 'branches_id', referencedColumnName: 'branches_id' })
  branches!: Branch;

  @OneToMany(
    () => PackageListAssignment,
    (assignment) => assignment.assignment_id,
  )
  assignment?: PackageListAssignment[];
}
