import { Module } from '@nestjs/common';
import { DispositionOrderService } from './disposition-order.service';
import { DispositionOrderController } from './disposition-order.controller';
import { PrismaModule } from '../prisma/prisma.module';

@Module({
  imports: [PrismaModule],
  controllers: [DispositionOrderController],
  providers: [DispositionOrderService],
  exports: [DispositionOrderService],
})
export class DispositionOrderModule {}
