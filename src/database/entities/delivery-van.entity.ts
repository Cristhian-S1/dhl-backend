
import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  OneToMany,
  JoinColumn,
} from 'typeorm';
import { Branch } from './branch.entity';
import { PackageListAssignment } from './package-assignment.entity';

@Entity('delivery_vans')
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

  // **************** NUEVO *******************
  @Column({ type: 'int', nullable: true, default: null }) 
  branches_id!: number | null;

  // **************** NUEVO *******************
  @ManyToOne(() => Branch, (branch) => branch.vans, {
  nullable: true,
  onDelete: 'SET NULL', 
  })
  @JoinColumn({ name: 'branches_id', referencedColumnName: 'branches_id' })
  branch!: Branch | null;



  @OneToMany(() => PackageListAssignment, (assignment) => assignment.van)
  assignments!: PackageListAssignment[];

}
