import { Module } from '@nestjs/common';
import { CouriersService } from './couriers.service';
import { CouriersController } from './couriers.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { User } from 'src/database/entities/user.entity';
import { ListAssignment } from 'src/database/entities/list-assignment.entity';

@Module({
  imports: [TypeOrmModule.forFeature([User, ListAssignment])],
  controllers: [CouriersController],
  providers: [CouriersService],
})
export class CouriersModule {}
