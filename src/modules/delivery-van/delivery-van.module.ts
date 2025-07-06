import { Module } from '@nestjs/common';
import { DeliveryVanService } from './delivery-van.service';
import { DeliveryVanController } from './delivery-van.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { DeliveryVan } from 'src/database/entities/delivery-van.entity';
import { Branch } from 'src/database/entities/branch.entity';

@Module({
  imports: [TypeOrmModule.forFeature([DeliveryVan, Branch])],
  controllers: [DeliveryVanController],
  providers: [DeliveryVanService],
})
export class DeliveryVanModule {}
