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
  routes_id!: number;

  @Column({ type: 'int' })
  position!: number;

  @Column({ type: 'boolean', default: false })
  visited!: boolean;

  @Column({ type: 'boolean', default: false })
  active_plan!: boolean;

  @Column({ type: 'timestamp' })
  planned_at!: Date;

  @ManyToOne(() => Journeys)
  @JoinColumn({ name: 'journeys_id' })
  journey!: Journeys;

  @ManyToOne(() => Route)
  @JoinColumn({ name: 'routes_id' })
  route!: Route;
}
