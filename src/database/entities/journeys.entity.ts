import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  JoinColumn,
  OneToMany,
  PrimaryColumn,
  OneToOne,
} from 'typeorm';
import { PackageListAssignment } from './package-assignment.entity';
import { JourneyRoute } from './journey-route.entity';
import { Notification } from './notifications.entity';

@Entity('Journeys')
export class Journeys {
  @PrimaryColumn({ type: 'int' })
  journeys_id!: number;

  @PrimaryColumn({ type: 'int' })
  assignment_id!: number;

  @PrimaryColumn({ type: 'int' })
  couriers_id!: number;

  @Column({ type: 'timestamp' })
  start_time!: Date;

  @Column({
    type: 'enum',
    enum: ['en progreso', 'terminado'],
    default: 'en progreso',
  })
  status!: 'en progreso' | 'terminado';

  @Column({ type: 'timestamp', nullable: true })
  end_time?: Date;

  //Relaciones
  //Doble name porque esas claves componen a la FK
  @OneToOne(() => PackageListAssignment)
  @JoinColumn([
    { name: 'assignment_id', referencedColumnName: 'assignment_id' },
    { name: 'couriers_id', referencedColumnName: 'couriers_id' },
  ])
  assignment!: PackageListAssignment;

  @OneToMany(() => JourneyRoute, (journey_route) => journey_route.journey)
  journey_route!: JourneyRoute[];

  @OneToMany(() => Notification, (notification) => notification.journey)
  notification!: Notification[];
}
