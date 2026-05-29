import { Module } from '@nestjs/common';
import { DefectRecordService } from './defect-record.service';
import { DefectRecordController } from './defect-record.controller';
import { PrismaModule } from '../prisma/prisma.module';

@Module({
  imports: [PrismaModule],
  controllers: [DefectRecordController],
  providers: [DefectRecordService],
  exports: [DefectRecordService],
})
export class DefectRecordModule {}
