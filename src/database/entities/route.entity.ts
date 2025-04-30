/* eslint-disable prettier/prettier */
import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { Branch } from './branch.entity';

export enum RouteStatus {
  ACTIVA = 'Activa',
  INACTIVA = 'Inactiva',
  EN_MANTENIMIENTO = 'En mantenimiento',
  BLOQUEADA = 'Bloqueada',
  PLANIFICADA = 'Planificada',
}

export enum WeatherCondition {
  SOLEADO = 'Soleado',
  NUBLADO = 'Nublado',
  LLUVIOSO = 'Lluvioso',
  TORMENTA = 'Tormenta',
  NIEBLA = 'Niebla',
  VIENTO = 'Viento',
}

export enum TrafficPattern {
  LIGERO = 'Ligero',
  MODERADO = 'Moderado',
  PESADO = 'Pesado',
  DETENIDO = 'Detenido',
}

@Entity('Routes')
export class Route {
  @PrimaryGeneratedColumn({ type: 'int' })
  routes_id!: number;

  @Column({ type: 'int' })
  distance!: number;

  @Column({
    type: 'enum',
    enum: ['Ligero', 'moderado', 'Pesado', 'Detenido'],
    default: 'Ligero',
  })
  traffic_pattern!: string;

  @Column({
    type: 'enum',
    enum: ['Soleado', 'Nublado', 'Lluvioso', 'Tormenta', 'Niebla', 'Viento'],
    default: 'Soleado',
  })
  weather_condition!: string;

  @Column({
    type: 'enum',
    enum: [
      'Activa',
      'Inactiva',
      'En mantenimiento',
      'Bloqueada',
      'Planificada',
    ],
    default: 'Activa',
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
}
