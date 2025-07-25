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
import { ApiProperty } from '@nestjs/swagger';

@Entity('delivery_vans')
export class DeliveryVan {
  @ApiProperty({ example: 1, description: 'ID único de la van' })
  @PrimaryGeneratedColumn()
  van_id!: number;

  @ApiProperty({
    example: 'ABC-1234',
    description: 'Placa/licencia única del vehículo',
  })
  @Column({ type: 'varchar' })
  license_plate!: string;

  @ApiProperty({
    example: 'Ford Transit 2025',
    description: 'Modelo y año del vehículo',
  })
  @Column({ type: 'varchar' })
  model!: string;

  @ApiProperty({
    example: 1500,
    description: 'Capacidad de carga en kilogramos',
  })
  @Column({ type: 'float' })
  capacity!: number;

  @ApiProperty({
    example: 12.5,
    description: 'Capacidad volumétrica en metros cúbicos',
  })
  @Column({ type: 'float' })
  volumen_capacity!: number;

  @ApiProperty({
    type: () => Branch,
    nullable: true,
    description: 'Sucursal asignada',
  })
  @ManyToOne(() => Branch, { nullable: true })
  @JoinColumn({ name: 'branch_id', referencedColumnName: 'branch_id' })
  branch!: Branch | null;

  @ApiProperty({
    example: false,
    description: 'Indica si la van está actualmente en uso',
    default: false,
  })
  @Column({ type: 'boolean', default: false })
  isInUse!: boolean;

  @ApiProperty({
    example: true,
    description: 'Indica si la van está activa en el sistema',
    default: true,
  })
  @Column({ type: 'boolean', default: true })
  isActive!: boolean;

  @ApiProperty({
    type: () => ListAssignment,
    isArray: true,
    description: 'Asignaciones de esta van',
  })
  @OneToMany(() => ListAssignment, (assignment) => assignment.van)
  assignments!: ListAssignment[];
}
