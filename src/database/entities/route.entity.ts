/* eslint-disable prettier/prettier */
import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { Branch } from './branch.entity';

@Entity('Routes')
export class Route {
  @PrimaryGeneratedColumn({ type: 'int' })
  routes_id!: number;

  @Column({ type: 'int' })
  distance!: number;

  @Column({
    type: 'enum',
    enum: ['ligero', 'moderado', 'pesado', 'detenido'],
    default: 'Ligero',
  })
  traffic_pattern!: string;

  @Column({
    type: 'enum',
    enum: ['soleado', 'nublado', 'lluvioso', 'tormenta', 'niebla', 'viento'],
    default: 'soleado',
  })
  weather_condition!: string;

  @Column({
    type: 'enum',
    enum: ['activa','inactiva','en mantenimiento','bloqueada','planificada',],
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
