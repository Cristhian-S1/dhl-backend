import { Test, TestingModule } from '@nestjs/testing';
import { DeliveryVanService } from './delivery-van.service';

describe('DeliveryVanService', () => {
  let service: DeliveryVanService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [DeliveryVanService],
    }).compile();

    service = module.get<DeliveryVanService>(DeliveryVanService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
