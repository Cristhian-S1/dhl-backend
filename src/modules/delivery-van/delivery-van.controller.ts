import {  Controller,
          Get,
          Post,
          Body,
          Param,
          Patch,
          Delete,
          ParseIntPipe,
} from '@nestjs/common';
import { CreateDeliveryVanDTO } from './dto/create-deliveryvan.dto';
import { UpdateDeliveryVanDTO } from './dto/update-deliveryvan.dto';
import { DeliveryVanService } from './delivery-van.service';
import { DeliveryVans } from 'src/database/entities/delivery-van.entity';


@Controller('delivery-vans')
export class DeliveryVanController {
  constructor(private readonly deliveryVanService: DeliveryVanService) {}

  @Post() 
  create(@Body() CreateDeliveryVanDTO: CreateDeliveryVanDTO): Promise<DeliveryVans>{
    return this.deliveryVanService.create(CreateDeliveryVanDTO);
  }

  @Get()
  findAll(): Promise<DeliveryVans[]> {
    return this.deliveryVanService.findAll();
  }

  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number): Promise<DeliveryVans> {
    return this.deliveryVanService.findOne(id);
  }

  @Patch(':id')
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() UpdateDeliveryVanDTO: UpdateDeliveryVanDTO,
  ): Promise<DeliveryVans> {
    return this.deliveryVanService.update(id, UpdateDeliveryVanDTO);
  }

  @Delete(':id')
  remove(@Param('id', ParseIntPipe) id: number): Promise<{ message: string }> {
    return this.deliveryVanService.delete(id);
  }
}
