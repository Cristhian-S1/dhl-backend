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

@Entity('notifications')
export class Notification {
  @PrimaryGeneratedColumn()
  id!: number;

  @ManyToOne(() => User)
  @JoinColumn({ name: 'user_id', referencedColumnName: 'user_id' })
  user!: User;

  @Column({ type: 'text' })
  message!: string;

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

  @Column({ type: 'boolean', default: false })
  is_read!: boolean;

  @Column({ type: 'timestamp' })
  sent_time!: Date;
}
