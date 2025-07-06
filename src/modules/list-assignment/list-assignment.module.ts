import { forwardRef, Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ListAssignment } from 'src/database/entities/list-assignment.entity';
import { User } from 'src/database/entities/user.entity';
import { DeliveryVan } from 'src/database/entities/delivery-van.entity';
import { Branch } from 'src/database/entities/branch.entity';
import { Package } from 'src/database/entities/package.entity';
import { ListAssignmentService } from './list-assignment.service';
import { ListAssignmentController } from './list-assignment.controller';
import { JourneyModule } from '../journey/journey.module';
import { PackageHistory } from 'src/database/entities/package-history.entity';
import { JourneyRoute } from 'src/database/entities/journey-route.entity';
import { HistoryPackageModule } from '../history-package/history-package.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      ListAssignment,
      User,
      DeliveryVan,
      Branch,
      Package,
      PackageHistory,
      JourneyRoute,
    ]),
    forwardRef(() => JourneyModule),
    HistoryPackageModule,
  ],
  controllers: [ListAssignmentController],
  providers: [ListAssignmentService],
  exports: [ListAssignmentService],
})
export class ListAssignmentModule {}
