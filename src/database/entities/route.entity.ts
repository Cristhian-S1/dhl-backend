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

@Entity('routes')
export class Route {
  @PrimaryGeneratedColumn()
  route_id!: number;

  @ManyToOne(() => Branch)
  @JoinColumn({ name: 'origin_id', referencedColumnName: 'branch_id' })
  origin!: Branch;

  @ManyToOne(() => Branch)
  @JoinColumn({ name: 'destination_id', referencedColumnName: 'branch_id' })
  destination!: Branch;

  @Column({ type: 'enum', enum: ROUTE_STATUS, default: ROUTE_STATUS[0] })
  status!: RouteStatus;

  @Column({
    type: 'enum',
    enum: TRAFFIC_PATTERNS,
    default: TRAFFIC_PATTERNS[0],
  })
  traffic_pattern!: RouteTraffic;

  @Column({
    type: 'enum',
    enum: WEATHER_CONDITIONS,
    default: WEATHER_CONDITIONS[0],
  })
  weather_condition!: RouteWeather;

  @Column({ type: 'float' })
  distance_km!: number;

  @Column({ type: 'time' })
  estimed_time!: string;

  @Column({ type: 'boolean', default: true })
  isActive?: boolean;

  @OneToMany(() => JourneyRoute, (jr) => jr.route)
  journeyRoutes!: JourneyRoute[];
}
