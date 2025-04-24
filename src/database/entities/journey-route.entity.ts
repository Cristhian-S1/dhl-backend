/* eslint-disable prettier/prettier */
import { Entity, PrimaryColumn, Column, ManyToOne, JoinColumn } from 'typeorm';
import { Journeys } from './journeys.entity';
import { Route } from './route.entity';

@Entity('Journey_routes')
export class JourneyRoute {
  @PrimaryColumn({ type: 'int' })
  journey_route_id!: number;

  @PrimaryColumn({ type: 'int' })
  journeys_id!: number;

  @PrimaryColumn({ type: 'int' })
  couriers_id!: number; // corresponde a user_id en la tabla de Journeys

  @PrimaryColumn({ type: 'int' })
  routes_id!: number;

  @Column({ type: 'int' })
  position!: number;

  @Column({ type: 'int' })
  visited!: number;

  @Column({ type: 'int' })
  active_plan!: number;

  @Column({ type: 'int' })
  planned_at!: number;

  @ManyToOne(() => Journeys)
  @JoinColumn([
    { name: 'journeys_id', referencedColumnName: 'journeys_id' },
    { name: 'couriers_id', referencedColumnName: 'couriers_id' },
  ])
  journey!: Journeys;

  @ManyToOne(() => Route)
  @JoinColumn({ name: 'routes_id' })
  route!: Route;
}
