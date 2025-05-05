import { Entity, PrimaryColumn, Column, ManyToOne, JoinColumn } from 'typeorm';
import { Journeys } from './journeys.entity';
import { Route } from './route.entity';

//Entidad hijo de Routes y Journeys
@Entity('Journey_routes')
export class JourneyRoute {
  //Clave parcial
  @PrimaryColumn({ type: 'int' })
  journey_route_id!: number;

  //Compuesta de Journey
  @PrimaryColumn({ type: 'int' })
  journeys_id!: number;
  @PrimaryColumn({ type: 'int' })
  assignment_id!: number;
  @PrimaryColumn({ type: 'int' })
  couriers_id!: number;

  //Foranea de Route
  @PrimaryColumn({ type: 'int' })
  routes_id!: number;

  //Atributos
  @Column({ type: 'int' })
  position!: number;

  @Column({ type: 'boolean', default: false })
  visited!: boolean;

  @Column({ type: 'boolean', default: false })
  active_plan!: boolean;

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
