import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Notification } from 'src/database/entities/notification.entity';
import { User } from 'src/database/entities/user.entity';
import { Repository } from 'typeorm';
import { CreateNotificationDto } from './dto/create-notification.dto';
import { UpdateNotificationDto } from './dto/update-notification.dto';

@Injectable()
export class NotificationService {
  constructor(
    @InjectRepository(Notification)
    private readonly notificationRepo: Repository<Notification>,
    @InjectRepository(User)
    private readonly userRepo: Repository<User>,
  ) {}

  async create(
    user_id: number,
    dto: CreateNotificationDto,
  ): Promise<Notification> {
    const user = await this.userRepo.findOne({ where: { user_id: user_id } });
    if (!user) throw new NotFoundException('Usuario no encontrado');

    const notification = this.notificationRepo.create({
      ...dto,
      user,
      sent_time: new Date(),
    });
    return this.notificationRepo.save(notification);
  }

  async findAllByUser(user_id: number): Promise<Notification[]> {
    return this.notificationRepo.find({
      where: { user: { user_id } },
      order: { sent_time: 'DESC' },
    });
  }

  async findOneByUser(user_id: number, id: number): Promise<Notification> {
    const notification = await this.notificationRepo.findOne({
      where: {
        id,
        user: { user_id },
      },
    });

    if (!notification)
      throw new NotFoundException('Notificación no encontrada');
    return notification;
  }

  async update(
    user_id: number,
    id: number,
    dto: UpdateNotificationDto,
  ): Promise<Notification> {
    const notification = await this.findOneByUser(user_id, id);

    if (notification.is_read && dto.is_read === false) {
      throw new BadRequestException('No se puede marcar como no leída');
    }

    notification.is_read = dto.is_read;
    return this.notificationRepo.save(notification);
  }

  async remove(user_id: number, id: number): Promise<void> {
    const notification = await this.findOneByUser(user_id, id);
    await this.notificationRepo.remove(notification);
  }
}
