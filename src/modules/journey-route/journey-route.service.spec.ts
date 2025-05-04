import { Test, TestingModule } from '@nestjs/testing';
import { JourneyRouteService } from './journey-route.service';

describe('JourneyRouteService', () => {
  let service: JourneyRouteService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [JourneyRouteService],
    }).compile();

    service = module.get<JourneyRouteService>(JourneyRouteService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
