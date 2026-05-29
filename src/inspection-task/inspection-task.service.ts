import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateInspectionTaskDto } from './dto/create-inspection-task.dto';
import { TaskStatus, AuditAction } from '@prisma/client';

@Injectable()
export class InspectionTaskService {
  constructor(private prisma: PrismaService) {}

  async create(createInspectionTaskDto: CreateInspectionTaskDto, userId: string) {
    const plan = await this.prisma.inspectionPlan.findUnique({
      where: { id: createInspectionTaskDto.planId },
    });

    if (!plan) {
      throw new NotFoundException('检验计划不存在');
    }

    const taskNo = await this.generateTaskNo();

    const task = await this.prisma.inspectionTask.create({
      data: {
        taskNo,
        planId: createInspectionTaskDto.planId,
        batchNo: createInspectionTaskDto.batchNo,
        supplierName: createInspectionTaskDto.supplierName,
        materialName: createInspectionTaskDto.materialName,
        quantity: createInspectionTaskDto.quantity,
        unit: createInspectionTaskDto.unit,
        assigneeId: createInspectionTaskDto.assigneeId,
        status: TaskStatus.pending,
      },
      include: {
        plan: true,
        assignee: { select: { id: true, name: true } },
      },
    });

    await this.prisma.auditLog.create({
      data: {
        userId,
        action: AuditAction.CREATE_TASK,
        targetId: task.id,
        detail: `创建检验任务 ${taskNo}`,
      },
    });

    return task;
  }

  async findAll(status?: TaskStatus, userId?: string) {
    const where: any = {};
    if (status) {
      where.status = status;
    }
    if (userId) {
      where.OR = [{ assigneeId: userId }, { inspectorId: userId }];
    }

    return this.prisma.inspectionTask.findMany({
      where,
      include: {
        plan: { select: { id: true, name: true, code: true } },
        assignee: { select: { id: true, name: true } },
        inspector: { select: { id: true, name: true } },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async findOne(id: string) {
    const task = await this.prisma.inspectionTask.findUnique({
      where: { id },
      include: {
        plan: true,
        assignee: { select: { id: true, name: true, username: true } },
        inspector: { select: { id: true, name: true, username: true } },
        results: true,
        defects: true,
        dispositionOrder: true,
      },
    });

    if (!task) {
      throw new NotFoundException('检验任务不存在');
    }

    return task;
  }

  async startTask(taskId: string, inspectorId: string) {
    const task = await this.prisma.inspectionTask.findUnique({
      where: { id: taskId },
    });

    if (!task) {
      throw new NotFoundException('检验任务不存在');
    }

    if (task.status !== TaskStatus.pending && task.status !== TaskStatus.inspecting) {
      throw new BadRequestException('任务状态不允许开始检验');
    }

    const updatedTask = await this.prisma.inspectionTask.update({
      where: { id: taskId },
      data: {
        status: TaskStatus.inspecting,
        inspectorId,
        startedAt: new Date(),
      },
    });

    await this.prisma.auditLog.create({
      data: {
        userId: inspectorId,
        action: AuditAction.UPDATE_STATUS,
        targetId: taskId,
        detail: `开始检验任务 ${task.taskNo}`,
      },
    });

    return updatedTask;
  }

  private async generateTaskNo(): Promise<string> {
    const date = new Date();
    const dateStr = `${date.getFullYear()}${String(date.getMonth() + 1).padStart(2, '0')}${String(date.getDate()).padStart(2, '0')}`;
    
    const latestTask = await this.prisma.inspectionTask.findFirst({
      where: { taskNo: { startsWith: `IT-${dateStr}` } },
      orderBy: { taskNo: 'desc' },
    });

    let seq = 1;
    if (latestTask) {
      const match = latestTask.taskNo.match(/-(\d{4})$/);
      if (match) {
        seq = parseInt(match[1]) + 1;
      }
    }

    return `IT-${dateStr}-${String(seq).padStart(4, '0')}`;
  }
}
