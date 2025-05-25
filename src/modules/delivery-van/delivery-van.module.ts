import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { DeliveryVanService } from './delivery-van.service';
import { DeliveryVanController } from './delivery-van.controller';
import { DeliveryVans } from 'src/database/entities/delivery-van.entity';
import { Branch } from 'src/database/entities/branch.entity';
import { Package } from 'src/database/entities/package.entity';
import { PackageListAssignment } from 'src/database/entities/package-assignment.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([DeliveryVans, Branch, Package, PackageListAssignment]),
  ],
  controllers: [DeliveryVanController],
  providers: [DeliveryVanService],
})
export class DeliveryVanModule {}
