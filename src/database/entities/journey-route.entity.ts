import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { Journey } from './journey.entity';
import { Route } from './route.entity';
import { IsOptional } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

@Entity('journey_routes')
export class JourneyRoute {
  @ApiProperty({ example: 1, description: 'ID único de la relación' })
  @PrimaryGeneratedColumn()
  id!: number;

  @ApiProperty({ type: () => Journey, description: 'Journey asociado' })
  @ManyToOne(() => Journey, (journey) => journey.journeyRoutes)
  @JoinColumn({ name: 'journey_id', referencedColumnName: 'journey_id' })
  journey!: Journey;

  @ApiProperty({ type: () => Route, description: 'Ruta asociada' })
  @ManyToOne(() => Route)
  @JoinColumn({ name: 'route_id', referencedColumnName: 'route_id' })
  route!: Route;

  @ApiProperty({ example: 1, description: 'Orden de secuencia en el journey' })
  @Column({ type: 'int' })
  sequence!: number;

  @ApiProperty({
    example: false,
    description: 'Indica si la ruta fue visitada',
    default: false,
  })
  @Column({ type: 'boolean', default: false })
  visited!: boolean;

  @ApiProperty({
    example: '2025-07-25T10:30:00Z',
    description: 'Fecha y hora de visita',
    nullable: true,
  })
  @Column({ type: 'timestamp', nullable: true })
  @IsOptional()
  visited_at?: Date;

  /** TRUE = origin→destination;  FALSE = destination→origin */
  @ApiProperty({
    example: true,
    description:
      'Dirección del recorrido: true=origen→destino, false=destino→origen',
    default: true,
  })
  @Column({ type: 'boolean', name: 'is_forward', default: true })
  isForward!: boolean;
}
