/* eslint-disable prettier/prettier */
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

export enum NotificationType {
  INFO = 'Info',
  ALERTA = 'Alerta',
  ESTADO_ENVIO = 'Estado de Envío',
}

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
    enum: NotificationType,
  })
  type!: NotificationType;

  @ManyToOne(() => User)
  @JoinColumn({ name: 'user_id' })
  user!: User;

  @ManyToOne(() => Package)
  @JoinColumn({ name: 'package_id' })
  package!: Package;

  @ManyToOne(() => Journeys)
  @JoinColumn([
    { name: 'journeys_id', referencedColumnName: 'journeys_id' },
    { name: 'user_id', referencedColumnName: 'couriers_id' },
  ])
  journey!: Journeys;
}
