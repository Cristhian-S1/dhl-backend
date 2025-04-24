/* eslint-disable prettier/prettier */

import { Entity, PrimaryGeneratedColumn, Column } from 'typeorm';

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
}
