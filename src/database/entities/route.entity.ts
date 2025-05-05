/* eslint-disable prettier/prettier */

import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { Branch } from './branch.entity';

import {
  TRAFFIC_PATTERNS,
  WEATHER_CONDITIONS,
  ROUTE_STATUSES,
} from '../../common/constants/route.enums';

@Entity('Routes')
export class Route {
  @PrimaryGeneratedColumn({ type: 'int' })
  routes_id!: number;

  @Column({ type: 'int' })
  distance!: number;

  @Column({
    type: 'enum',
    enum: TRAFFIC_PATTERNS,
    default: TRAFFIC_PATTERNS[0],
  })
  traffic_pattern!: string;

  @Column({
    type: 'enum',
    enum: WEATHER_CONDITIONS,
    default: WEATHER_CONDITIONS[0],
  })
  weather_condition!: string;

  @Column({
    type: 'enum',
    enum: ROUTE_STATUSES,
    default: ROUTE_STATUSES[0],
  })
  status?: string;

  @ManyToOne(() => Branch)
  @JoinColumn({ name: 'branches_id' })
  startBranch!: Branch;

  @ManyToOne(() => Branch)
  @JoinColumn({ name: 'endsbranches_id' })
  endBranch!: Branch;

  @Column({ nullable: true, type: 'int' })
  estimated_time!: number;

  @Column({ type: 'boolean', default: true })
  isActive!: boolean;
}
