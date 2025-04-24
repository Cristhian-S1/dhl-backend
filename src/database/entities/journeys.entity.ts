/* eslint-disable prettier/prettier */
import { Entity, PrimaryColumn, Column, ManyToOne, JoinColumn } from 'typeorm';
import { User } from './user.entity';
import { DeliveryVans } from './delivery-van.entity';

@Entity('Journeys')
export class Journeys {
  @PrimaryColumn({ type: 'int' })
  journeys_id!: number;

  @PrimaryColumn({ type: 'int' })
  couriers_id!: number;

  @Column({ type: 'int' })
  start_time!: number;

  @Column({ type: 'int' })
  status!: number;

  @Column({ type: 'int', nullable: true })
  end_time?: number;

  @Column({ type: 'int' })
  van_id!: number;

  @ManyToOne(() => User)
  @JoinColumn({ name: 'couriers_id' })
  courier!: User;

  @ManyToOne(() => DeliveryVans)
  @JoinColumn({ name: 'van_id' })
  van!: DeliveryVans;
}
