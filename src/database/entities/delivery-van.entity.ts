// src/database/entities/delivery-van.entity.ts
import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  OneToMany,
  JoinColumn,
} from 'typeorm';
import { ListAssignment } from './list-assignment.entity';
import { Branch } from './branch.entity';

@Entity('delivery_vans')
export class DeliveryVan {
  @PrimaryGeneratedColumn()
  van_id!: number;

  @Column({ type: 'varchar' })
  license_plate!: string;

  @Column({ type: 'varchar' })
  model!: string;

  @Column({ type: 'float' })
  capacity!: number;

  @Column({ type: 'float' })
  volumen_capacity!: number;

  @ManyToOne(() => Branch, { nullable: true })
  @JoinColumn({ name: 'branch_id', referencedColumnName: 'branch_id' })
  branch!: Branch | null;

  @Column({ type: 'boolean', default: false })
  isInUse!: boolean;

  @Column({ type: 'boolean', default: true })
  isActive!: boolean;

  @OneToMany(() => ListAssignment, (assignment) => assignment.van)
  assignments!: ListAssignment[];
}
