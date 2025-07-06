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

@Entity('journey_routes')
export class JourneyRoute {
  @PrimaryGeneratedColumn()
  id!: number;

  @ManyToOne(() => Journey)
  @JoinColumn({ name: 'journey_id', referencedColumnName: 'journey_id' })
  journey!: Journey;

  @ManyToOne(() => Route)
  @JoinColumn({ name: 'route_id', referencedColumnName: 'route_id' })
  route!: Route;

  @Column({ type: 'int' })
  sequence!: number;

  @Column({ type: 'boolean', default: false })
  visited!: boolean;

  @Column({ type: 'timestamp', nullable: true })
  @IsOptional()
  visited_at?: Date;

  /** TRUE = origin→destination;  FALSE = destination→origin */
  @Column({ type: 'boolean', name: 'is_forward', default: true })
  isForward!: boolean;
}
