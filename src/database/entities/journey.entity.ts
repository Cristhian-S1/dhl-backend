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
import { ApiProperty } from '@nestjs/swagger';

@Entity('journeys')
export class Journey {
  @ApiProperty({ example: 1, description: 'ID único del journey' })
  @PrimaryGeneratedColumn()
  journey_id!: number;

  @ApiProperty({
    type: () => ListAssignment,
    description: 'Asignación asociada',
  })
  @OneToOne(() => ListAssignment, (assignment) => assignment.journey)
  @JoinColumn({ name: 'assignment_id', referencedColumnName: 'assignment_id' })
  assignment!: ListAssignment;

  @ApiProperty({
    example: '2025-07-25T08:00:00Z',
    description: 'Fecha y hora de inicio',
  })
  @Column({ type: 'timestamp' })
  start_time!: Date;

  @ApiProperty({
    example: '2025-07-25T18:30:00Z',
    description: 'Fecha y hora de finalización',
    nullable: true,
  })
  @Column({ type: 'timestamp', nullable: true })
  end_time!: Date | null;

  @ApiProperty({
    enum: JOURNEY_STATUS,
    example: 'in_progress',
    description: 'Estado actual del journey',
  })
  @Column({ type: 'enum', enum: JOURNEY_STATUS, default: JOURNEY_STATUS[0] })
  status!: JourneyStatus;

  @ApiProperty({
    type: () => JourneyRoute,
    isArray: true,
    description: 'Rutas del journey',
  })
  @OneToMany(() => JourneyRoute, (jr) => jr.journey)
  journeyRoutes!: JourneyRoute[];
}
