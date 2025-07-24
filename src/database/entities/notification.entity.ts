import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import {
  NOTIFICATION_TYPES,
  NotificationType,
} from 'src/common/constants/notification.constants';
import { User } from './user.entity';
import { ApiProperty } from '@nestjs/swagger';

@Entity('notifications')
export class Notification {
  @ApiProperty({ example: 1, description: 'ID único de la notificación' })
  @PrimaryGeneratedColumn()
  id!: number;

  @ApiProperty({ type: () => User, description: 'Usuario destinatario' })
  @ManyToOne(() => User)
  @JoinColumn({ name: 'user_id', referencedColumnName: 'user_id' })
  user!: User;

  @ApiProperty({
    example: 'Tu paquete ha sido entregado',
    description: 'Mensaje de la notificación',
  })
  @Column({ type: 'text' })
  message!: string;

  @ApiProperty({
    enum: NOTIFICATION_TYPES,
    example: 'delivery',
    description: 'Tipo de notificación',
  })
  @Column({
    type: 'enum',
    enum: NOTIFICATION_TYPES,
    default: NOTIFICATION_TYPES[0],
  })
  type!: NotificationType;

  //   @ManyToOne(() => Journey, { nullable: true })
  //   journey!: Journey;
  // @Column({ type: 'varchar' })
  // tracking_number!: string;

  @ApiProperty({
    example: false,
    description: 'Indica si la notificación fue leída',
    default: false,
  })
  @Column({ type: 'boolean', default: false })
  is_read!: boolean;

  @ApiProperty({
    example: '2025-07-25T14:30:00Z',
    description: 'Fecha y hora de envío',
  })
  @Column({ type: 'timestamp' })
  sent_time!: Date;
}
