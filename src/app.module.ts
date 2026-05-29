import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { APP_GUARD } from '@nestjs/core';
import { PrismaModule } from './prisma/prisma.module';
import { AuthModule } from './auth/auth.module';
import { JwtAuthGuard } from './common/guards/jwt-auth.guard';
import { RolesGuard } from './common/guards/roles.guard';
import { InspectionPlanModule } from './inspection-plan/inspection-plan.module';
import { InspectionTaskModule } from './inspection-task/inspection-task.module';
import { InspectionResultModule } from './inspection-result/inspection-result.module';
import { DefectRecordModule } from './defect-record/defect-record.module';
import { DispositionOrderModule } from './disposition-order/disposition-order.module';
import { AuditLogModule } from './audit-log/audit-log.module';
import { StatisticsModule } from './statistics/statistics.module';
import { HealthModule } from './health/health.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
    }),
    PrismaModule,
    AuthModule,
    InspectionPlanModule,
    InspectionTaskModule,
    InspectionResultModule,
    DefectRecordModule,
    DispositionOrderModule,
    AuditLogModule,
    StatisticsModule,
    HealthModule,
  ],
  providers: [
    {
      provide: APP_GUARD,
      useClass: JwtAuthGuard,
    },
    {
      provide: APP_GUARD,
      useClass: RolesGuard,
    },
  ],
})
export class AppModule {}
