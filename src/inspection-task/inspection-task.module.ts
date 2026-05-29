import { Module } from '@nestjs/common';
import { InspectionTaskService } from './inspection-task.service';
import { InspectionTaskController } from './inspection-task.controller';
import { PrismaModule } from '../prisma/prisma.module';

@Module({
  imports: [PrismaModule],
  controllers: [InspectionTaskController],
  providers: [InspectionTaskService],
  exports: [InspectionTaskService],
})
export class InspectionTaskModule {}
