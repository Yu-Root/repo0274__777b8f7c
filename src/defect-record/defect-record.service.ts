import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class DefectRecordService {
  constructor(private prisma: PrismaService) {}

  async findAll(taskId?: string) {
    const where: any = {};
    if (taskId) {
      where.taskId = taskId;
    }

    return this.prisma.defectRecord.findMany({
      where,
      include: {
        task: {
          select: {
            id: true,
            taskNo: true,
            materialName: true,
            batchNo: true,
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async findByTaskId(taskId: string) {
    return this.prisma.defectRecord.findMany({
      where: { taskId },
      orderBy: { createdAt: 'asc' },
    });
  }
}
