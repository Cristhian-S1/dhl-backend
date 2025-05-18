import {
  Entity,
  PrimaryColumn,
  Column,
  ManyToOne,
  JoinColumn,
  Unique,
} from 'typeorm';
import { Journeys } from './journeys.entity';
import { Route } from './route.entity';
import { ApiProperty } from '@nestjs/swagger';

//Entidad hijo de Routes y Journeys
@Entity('Journey_routes')
@Unique(['journey_route_id', 'journeys_id', 'assignment_id', 'couriers_id'])
export class JourneyRoute {
  //Clave parcial
  @ApiProperty({ example: 1, description: 'ID del recorrido dentro del viaje' })
  @PrimaryColumn({ type: 'int' })
  journey_route_id!: number;

  //Compuesta de Journey
  @ApiProperty({ example: 10, description: 'ID del viaje' })
  @PrimaryColumn({ type: 'int' })
  journeys_id!: number;

  @ApiProperty({ example: 2, description: 'ID de la asignación' })
  @PrimaryColumn({ type: 'int' })
  assignment_id!: number;

  @ApiProperty({ example: 3, description: 'ID del mensajero' })
  @PrimaryColumn({ type: 'int' })
  couriers_id!: number;

  //Foranea de Route
  @ApiProperty({ example: 5, description: 'ID de la ruta asociada' })
  @PrimaryColumn({ type: 'int' })
  routes_id!: number;

  //Atributos
  @ApiProperty({ example: 1, description: 'Posición de la ruta en el viaje' })
  @Column({ type: 'int' })
  position!: number;

  @ApiProperty({ example: false, description: 'Indicador si ya fue visitada' })
  @Column({ type: 'boolean', default: false })
  visited!: boolean;

  @ApiProperty({
    example: false,
    description: 'Indicador de activación en el plan',
  })
  @Column({ type: 'boolean', default: true })
  active_plan!: boolean;

  @ApiProperty({
    example: '2025-05-06T03:00:02.000Z',
    description: 'Fecha y hora planificada',
  })
  @Column({ type: 'timestamp' })
  planned_at!: Date;

  //Relaciones
  @ManyToOne(() => Journeys, (journey_route) => journey_route.journey_routes)
  @JoinColumn([
    { name: 'journeys_id', referencedColumnName: 'journeys_id' },
    { name: 'assignment_id', referencedColumnName: 'assignment_id' },
    { name: 'couriers_id', referencedColumnName: 'couriers_id' },
  ])
  journey!: Journeys;

  @ManyToOne(() => Route, (route) => route.journeyRoutes)
  @JoinColumn({ name: 'routes_id' })
  route!: Route;
}
