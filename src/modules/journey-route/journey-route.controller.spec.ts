import { Test, TestingModule } from '@nestjs/testing';
import { JourneyRouteController } from './journey-route.controller';
import { JourneyRouteService } from './journey-route.service';

describe('JourneyRouteController', () => {
  let controller: JourneyRouteController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [JourneyRouteController],
      providers: [JourneyRouteService],
    }).compile();

    controller = module.get<JourneyRouteController>(JourneyRouteController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
