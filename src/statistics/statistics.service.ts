import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { TaskStatus, DispositionAction } from '@prisma/client';

@Injectable()
export class StatisticsService {
  constructor(private prisma: PrismaService) {}

  async getStatistics() {
    const [
      totalTasks,
      pendingTasks,
      inspectingTasks,
      passedTasks,
      failedTasks,
      disposedTasks,
      totalDispositions,
      openDispositions,
      closedDispositions,
    ] = await Promise.all([
      this.prisma.inspectionTask.count(),
      this.prisma.inspectionTask.count({ where: { status: TaskStatus.pending } }),
      this.prisma.inspectionTask.count({ where: { status: TaskStatus.inspecting } }),
      this.prisma.inspectionTask.count({ where: { status: TaskStatus.passed } }),
      this.prisma.inspectionTask.count({ where: { status: TaskStatus.failed } }),
      this.prisma.inspectionTask.count({ where: { status: TaskStatus.disposed } }),
      this.prisma.dispositionOrder.count(),
      this.prisma.dispositionOrder.count({ where: { isClosed: false } }),
      this.prisma.dispositionOrder.count({ where: { isClosed: true } }),
    ]);

    const passRate = totalTasks > 0 ? (passedTasks / (passedTasks + failedTasks + disposedTasks) * 100).toFixed(1) : '0.0';

    const dispositionActions = await this.prisma.dispositionOrder.groupBy({
      by: ['action'],
      where: { action: { not: null } },
      _count: true,
    });

    const actionStats: Record<string, number> = {};
    for (const action of Object.values(DispositionAction)) {
      actionStats[action] = 0;
    }
    for (const item of dispositionActions) {
      if (item.action) {
        actionStats[item.action] = item._count;
      }
    }

    const recentTasks = await this.prisma.inspectionTask.findMany({
      take: 10,
      orderBy: { createdAt: 'desc' },
      include: {
        plan: { select: { name: true } },
      },
    });

    return {
      overview: {
        totalTasks,
        pendingTasks,
        inspectingTasks,
        passedTasks,
        failedTasks,
        disposedTasks,
        passRate: parseFloat(passRate),
      },
      dispositions: {
        total: totalDispositions,
        open: openDispositions,
        closed: closedDispositions,
        actionStats,
      },
      recentTasks: recentTasks.map((t) => ({
        id: t.id,
        taskNo: t.taskNo,
        materialName: t.materialName,
        batchNo: t.batchNo,
        status: t.status,
        planName: t.plan.name,
        createdAt: t.createdAt,
      })),
    };
  }
}
