import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Req,
  UseGuards,
} from '@nestjs/common';
import { NotificationService } from './notification.service';
import { Request } from 'express';
import { CreateNotificationDto } from './dto/create-notification.dto';
import { UpdateNotificationDto } from './dto/update-notification.dto';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { JwtAuthGuard } from 'src/common/guards/jwt-auth.guard';
import { RolesGuard } from 'src/common/guards/roles.guard';
import { Roles } from 'src/common/decorators/roles.decorator';

@ApiTags('Notifications')
@ApiBearerAuth()
@Controller('notification')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('client', 'courier', 'admin')
export class NotificationController {
  constructor(private readonly notificationService: NotificationService) {}

  @Post()
  create(@Body() dto: CreateNotificationDto, @Req() req: Request) {
    const user = req.user as any;
    return this.notificationService.create(user.user_id as number, dto);
  }

  @Get()
  findAll(@Req() req: Request) {
    const userId = (req.user as any).user_id;
    return this.notificationService.findAllByUser(userId);
  }

  @Get(':id')
  findOne(@Param('id') id: number, @Req() req: Request) {
    const userId = (req.user as any).user_id;
    return this.notificationService.findOneByUser(userId, id);
  }

  @Patch(':id')
  update(
    @Param('id') id: number,
    @Body() dto: UpdateNotificationDto,
    @Req() req: Request,
  ) {
    const userId = (req.user as any).user_id;
    return this.notificationService.update(userId, id, dto);
  }

  @Delete(':id')
  remove(@Param('id') id: number, @Req() req: Request) {
    const userId = (req.user as any).user_id;
    return this.notificationService.remove(userId, id);
  }
}
