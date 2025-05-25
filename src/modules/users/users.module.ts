import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { User } from '../../database/entities/user.entity';
import { UsersService } from './users.service';
import { UsersController } from './users.controller';
import { PackageListAssignment } from 'src/database/entities/package-assignment.entity';

@Module({
  imports: [TypeOrmModule.forFeature([User, PackageListAssignment])],
  controllers: [UsersController],
  providers: [UsersService],
})
export class UsersModule {}
