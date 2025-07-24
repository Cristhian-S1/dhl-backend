import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  OneToMany,
  JoinColumn,
} from 'typeorm';
import {
  ROUTE_STATUS,
  RouteStatus,
  RouteTraffic,
  RouteWeather,
  TRAFFIC_PATTERNS,
  WEATHER_CONDITIONS,
} from 'src/common/constants/route.constants';
import { Branch } from './branch.entity';
import { JourneyRoute } from './journey-route.entity';
import { ApiProperty } from '@nestjs/swagger';

@Entity('routes')
export class Route {
  @ApiProperty({ example: 1, description: 'ID único de la ruta' })
  @PrimaryGeneratedColumn()
  route_id!: number;

  @ApiProperty({ type: () => Branch, description: 'Sucursal de origen' })
  @ManyToOne(() => Branch)
  @JoinColumn({ name: 'origin_id', referencedColumnName: 'branch_id' })
  origin!: Branch;

  @ApiProperty({ type: () => Branch, description: 'Sucursal de destino' })
  @ManyToOne(() => Branch)
  @JoinColumn({ name: 'destination_id', referencedColumnName: 'branch_id' })
  destination!: Branch;

  @ApiProperty({
    enum: ROUTE_STATUS,
    example: 'active',
    description: 'Estado actual de la ruta',
  })
  @Column({ type: 'enum', enum: ROUTE_STATUS, default: ROUTE_STATUS[0] })
  status!: RouteStatus;

  @ApiProperty({
    enum: TRAFFIC_PATTERNS,
    example: 'moderado',
    description: 'Patrón de tráfico actual',
  })
  @Column({
    type: 'enum',
    enum: TRAFFIC_PATTERNS,
    default: TRAFFIC_PATTERNS[0],
  })
  traffic_pattern!: RouteTraffic;

  @ApiProperty({
    enum: WEATHER_CONDITIONS,
    example: 'soleado',
    description: 'Condiciones climáticas actuales',
  })
  @Column({
    type: 'enum',
    enum: WEATHER_CONDITIONS,
    default: WEATHER_CONDITIONS[0],
  })
  weather_condition!: RouteWeather;

  @ApiProperty({ example: 15.3, description: 'Distancia en kilómetros' })
  @Column({ type: 'float' })
  distance_km!: number;

  @ApiProperty({
    example: '01:30:00',
    description: 'Tiempo estimado de recorrido (HH:mm:ss)',
  })
  @Column({ type: 'time' })
  estimed_time!: string;

  @ApiProperty({
    example: true,
    description: 'Indica si la ruta está activa',
    default: true,
  })
  @Column({ type: 'boolean', default: true })
  isActive?: boolean;

  @ApiProperty({
    type: () => JourneyRoute,
    isArray: true,
    description: 'Journeys que usan esta ruta',
  })
  @OneToMany(() => JourneyRoute, (jr) => jr.route)
  journeyRoutes!: JourneyRoute[];
}
