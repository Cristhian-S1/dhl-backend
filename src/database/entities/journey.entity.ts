import {
  JOURNEY_STATUS,
  JourneyStatus,
} from 'src/common/constants/journey.constants';
import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  OneToMany,
  OneToOne,
  JoinColumn,
} from 'typeorm';
import { ListAssignment } from './list-assignment.entity';
import { JourneyRoute } from './journey-route.entity';

@Entity('journeys')
export class Journey {
  @PrimaryGeneratedColumn()
  journey_id!: number;

  @OneToOne(() => ListAssignment, (assignment) => assignment.journey)
  @JoinColumn({ name: 'assignment_id', referencedColumnName: 'assignment_id' })
  assignment!: ListAssignment;

  @Column({ type: 'timestamp' })
  start_time!: Date;

  @Column({ type: 'timestamp', nullable: true })
  end_time!: Date | null;

  @Column({ type: 'enum', enum: JOURNEY_STATUS, default: JOURNEY_STATUS[0] })
  status!: JourneyStatus;

  @OneToMany(() => JourneyRoute, (jr) => jr.journey)
  journeyRoutes!: JourneyRoute[];
}
