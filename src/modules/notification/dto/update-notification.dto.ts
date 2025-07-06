import { ApiProperty } from '@nestjs/swagger';
import { IsBoolean } from 'class-validator';

export class UpdateNotificationDto {
  @ApiProperty({
    example: true,
    description: 'Marcar como leída (solo puede pasar de false a true)',
  })
  @IsBoolean()
  is_read!: boolean;
}
