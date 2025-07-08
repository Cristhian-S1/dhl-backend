import { forwardRef, Module } from '@nestjs/common';
import { RouteService } from './route.service';
import { RouteController } from './route.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Route } from 'src/database/entities/route.entity';
import { Branch } from 'src/database/entities/branch.entity';
import { Journey } from 'src/database/entities/journey.entity';
import { JourneyModule } from '../journey/journey.module';
import { OptimizerModule } from '../optimizer/optimizer.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([Route, Branch, Journey]),
    forwardRef(() => JourneyModule),
    OptimizerModule,
  ],
  controllers: [RouteController],
  providers: [RouteService],
  exports: [RouteService],
})
export class RouteModule {}
