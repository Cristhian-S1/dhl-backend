import { ApiProperty } from '@nestjs/swagger';
import { IsEnum, IsNotEmpty, IsString } from 'class-validator';
import {
  NOTIFICATION_TYPES,
  NotificationType,
} from 'src/common/constants/notification.constants';

export class CreateNotificationDto {
  @ApiProperty({
    example: 'Nuevo paquete en camino',
    description: 'Mensaje de la notificación',
  })
  @IsString()
  @IsNotEmpty()
  message!: string;

  @ApiProperty({
    example: 'package',
    enum: NOTIFICATION_TYPES,
    description: 'Tipo de la notificación',
  })
  @IsEnum(NOTIFICATION_TYPES)
  type!: NotificationType;
}
