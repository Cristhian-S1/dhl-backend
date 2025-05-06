import { Test, TestingModule } from '@nestjs/testing';
import { PackageAssignmentController } from './package-assignment.controller';
import { PackageAssignmentService } from './package-assignment.service';

describe('PackageAssignmentController', () => {
  let controller: PackageAssignmentController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [PackageAssignmentController],
      providers: [PackageAssignmentService],
    }).compile();

    controller = module.get<PackageAssignmentController>(PackageAssignmentController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
