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
    enum: TrafficPattern,
    default: TrafficPattern.LIGERO,
  })
  traffic_pattern!: TrafficPattern;

  @Column({
    type: 'enum',
    enum: WeatherCondition,
    default: WeatherCondition.SOLEADO,
  })
  weather_condition!: WeatherCondition;

  @Column({
    type: 'enum',
    enum: RouteStatus,
    default: RouteStatus.ACTIVA,
  })
  status!: RouteStatus;

  @ManyToOne(() => Branch)
  @JoinColumn({ name: 'branches_id' })
  startBranch!: Branch;

  @ManyToOne(() => Branch)
  @JoinColumn({ name: 'endsbranches_id' })
  endBranch!: Branch;

  @Column({ nullable: true, type: 'int' })
  estimated_time!: number;
}
