import { Test, TestingModule } from '@nestjs/testing';
import { DeliveryVanController } from './delivery-van.controller';
import { DeliveryVanService } from './delivery-van.service';

describe('DeliveryVanController', () => {
  let controller: DeliveryVanController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [DeliveryVanController],
      providers: [DeliveryVanService],
    }).compile();

    controller = module.get<DeliveryVanController>(DeliveryVanController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
