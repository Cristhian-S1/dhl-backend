
import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  JoinColumn,
  OneToMany,
} from 'typeorm';
import { Branch } from './branch.entity';

import {
  TRAFFIC_PATTERNS,
  WEATHER_CONDITIONS,
  ROUTE_STATUSES,
} from '../../common/constants/route.enums';
import { JourneyRoute } from './journey-route.entity';
import { ApiProperty } from '@nestjs/swagger';

@Entity('Routes')
export class Route {
  //Clave primaria autogenerada
  @ApiProperty({ example: 5, description: 'ID único de la ruta' })
  @PrimaryGeneratedColumn({ type: 'int' })
  routes_id!: number;

  //Atributos
  @ApiProperty({ example: 120, description: 'Distancia en kilómetros' })
  @Column({ type: 'int' })
  distance!: number;

  @ApiProperty({
    example: TRAFFIC_PATTERNS[0],
    enum: TRAFFIC_PATTERNS,
    description: 'Patrón de tráfico',
  })
  @Column({
    type: 'enum',
    enum: TRAFFIC_PATTERNS,
    default: TRAFFIC_PATTERNS[0],
  })
  traffic_pattern!: string;

  @ApiProperty({
    example: WEATHER_CONDITIONS[0],
    enum: WEATHER_CONDITIONS,
    description: 'Condición climática',
  })
  @Column({
    type: 'enum',
    enum: WEATHER_CONDITIONS,
    default: WEATHER_CONDITIONS[0],
  })
  weather_condition!: string;

  @ApiProperty({
    example: ROUTE_STATUSES[0],
    enum: ROUTE_STATUSES,
    description: 'Estado de la ruta',
  })
  @Column({
    type: 'enum',
    enum: ROUTE_STATUSES,
    default: ROUTE_STATUSES[0],
  })
  status?: string;

  @ApiProperty({
    example: 90,
    description: 'Tiempo estimado en minutos',
    required: false,
  })
  @Column({ nullable: true, type: 'int' })
  estimated_time!: number;

  @ApiProperty({ example: true, description: 'Indica si la ruta está activa' })
  @Column({ type: 'boolean', default: true })
  isActive!: boolean;

  //Relaciones
  @ManyToOne(() => Branch, (branch) => branch.startRoutes)
  @JoinColumn({ name: 'branches_id' })
  startBranch!: Branch;

  @ManyToOne(() => Branch, (branch) => branch.endRoutes)
  @JoinColumn({ name: 'endsbranches_id' })
  endBranch!: Branch;

  @OneToMany(() => JourneyRoute, (journeyRoute) => journeyRoute.route)
  journeyRoutes?: JourneyRoute[];
}
