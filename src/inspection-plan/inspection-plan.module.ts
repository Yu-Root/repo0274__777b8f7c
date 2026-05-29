import { Module } from '@nestjs/common';
import { InspectionPlanService } from './inspection-plan.service';
import { InspectionPlanController } from './inspection-plan.controller';
import { PrismaModule } from '../prisma/prisma.module';

@Module({
  imports: [PrismaModule],
  controllers: [InspectionPlanController],
  providers: [InspectionPlanService],
  exports: [InspectionPlanService],
})
export class InspectionPlanModule {}
