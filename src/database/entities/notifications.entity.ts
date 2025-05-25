
import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { User } from './user.entity';
import { Package } from './package.entity';
import { Journeys } from './journeys.entity';

@Entity('Notification')
export class Notification {
  @PrimaryGeneratedColumn()
  notification_id!: number;

  @Column()
  message!: string;

  @Column({ type: 'timestamp' })
  sent_at!: Date;

  @Column({
    type: 'enum',
    enum: ['info', 'alert', 'status delivery'],
    default: 'alert',
  })
  type!: 'info' | 'alert' | 'status delivery';

  // Añadir estas columnas para la FK compuesta
  @Column({ type: 'int' })
  journeys_id!: number;

  @Column({ type: 'int' })
  assignment_id!: number;

  @Column({ type: 'int' })
  couriers_id!: number;

  //Relaciones
  @ManyToOne(() => User)
  @JoinColumn({ name: 'user_id' })
  user!: User;

  @ManyToOne(() => Package)
  @JoinColumn({
    name: 'tracking_number',
    referencedColumnName: 'tracking_number',
  })
  package!: Package;

  @ManyToOne(() => Journeys, (journey) => journey.notifications)
  @JoinColumn([
    { name: 'journeys_id', referencedColumnName: 'journeys_id' },
    { name: 'assignment_id', referencedColumnName: 'assignment_id' },
    { name: 'user_id', referencedColumnName: 'couriers_id' },
  ])
  journey!: Journeys;
}
