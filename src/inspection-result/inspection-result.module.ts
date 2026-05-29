import { Module } from '@nestjs/common';
import { InspectionResultService } from './inspection-result.service';
import { InspectionResultController } from './inspection-result.controller';
import { PrismaModule } from '../prisma/prisma.module';

@Module({
  imports: [PrismaModule],
  controllers: [InspectionResultController],
  providers: [InspectionResultService],
  exports: [InspectionResultService],
})
export class InspectionResultModule {}
