import { Injectable, NotFoundException, BadRequestException, ConflictException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { SubmitInspectionResultDto } from './dto/submit-inspection-result.dto';
import { TaskStatus, AuditAction, Prisma } from '@prisma/client';

@Injectable()
export class InspectionResultService {
  constructor(private prisma: PrismaService) {}

  async submitResult(dto: SubmitInspectionResultDto, inspectorId: string) {
    const existingIdempotencyRecord = await this.prisma.idempotencyRecord.findUnique({
      where: {
        taskId_idempotencyKey: {
          taskId: dto.taskId,
          idempotencyKey: dto.idempotencyKey,
        },
      },
    });

    if (existingIdempotencyRecord) {
      const existingTask = await this.prisma.inspectionTask.findUnique({
        where: { id: dto.taskId },
        include: {
          results: true,
          defects: true,
          dispositionOrder: true,
        },
      });

      if (!existingTask) {
        throw new NotFoundException('检验任务不存在');
      }

      return {
        message: '幂等请求：已提交过相同的结果',
        taskId: dto.taskId,
        idempotencyKey: dto.idempotencyKey,
        isProcessed: existingIdempotencyRecord.isProcessed,
        resultSummary: existingIdempotencyRecord.resultSummary,
        task: existingTask,
        hasDisposition: !!existingTask.dispositionOrder,
        dispositionOrder: existingTask.dispositionOrder,
      };
    }

    const task = await this.prisma.inspectionTask.findUnique({
      where: { id: dto.taskId },
      include: {
        plan: true,
        results: true,
        dispositionOrder: true,
      },
    });

    if (!task) {
      throw new NotFoundException('检验任务不存在');
    }

    if (task.status !== TaskStatus.inspecting) {
      throw new BadRequestException('任务状态不允许提交结果');
    }

    const allPassed = dto.results.every((r) => r.isPassed);
    const hasDefects = dto.defects && dto.defects.length > 0;
    const resultSummary = allPassed ? '全部合格' : `不合格项: ${dto.results.filter(r => !r.isPassed).length}/${dto.results.length}`;

    let idempotencyRecord: { id: string; taskId: string; idempotencyKey: string; isProcessed: boolean; resultSummary: string | null; createdAt: Date; processedAt: Date | null } | null = null;

    try {
      idempotencyRecord = await this.prisma.idempotencyRecord.create({
        data: {
          taskId: dto.taskId,
          idempotencyKey: dto.idempotencyKey,
          isProcessed: false,
          resultSummary,
        },
      });
    } catch (error) {
      if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002') {
        const existingRecord = await this.prisma.idempotencyRecord.findUnique({
          where: {
            taskId_idempotencyKey: {
              taskId: dto.taskId,
              idempotencyKey: dto.idempotencyKey,
            },
          },
        });

        const existingTask = await this.prisma.inspectionTask.findUnique({
          where: { id: dto.taskId },
          include: {
            results: true,
            defects: true,
            dispositionOrder: true,
          },
        });

        return {
          message: '幂等请求：已提交过相同的结果',
          taskId: dto.taskId,
          idempotencyKey: dto.idempotencyKey,
          isProcessed: existingRecord?.isProcessed,
          resultSummary: existingRecord?.resultSummary,
          task: existingTask,
          hasDisposition: !!existingTask?.dispositionOrder,
          dispositionOrder: existingTask?.dispositionOrder,
        };
      }
      throw error;
    }

    try {
      await this.prisma.$transaction(async (prisma) => {
        for (const result of dto.results) {
          await prisma.inspectionResult.create({
            data: {
              taskId: dto.taskId,
              inspectorId,
              idempotencyKey: dto.idempotencyKey,
              itemName: result.itemName,
              itemType: result.itemType,
              specification: result.specification,
              lowerLimit: result.lowerLimit,
              upperLimit: result.upperLimit,
              actualValue: result.actualValue,
              isPassed: result.isPassed,
              remark: result.remark,
            },
          });
        }

        if (hasDefects) {
          for (const defect of dto.defects) {
            await prisma.defectRecord.create({
              data: {
                taskId: dto.taskId,
                itemName: defect.itemName,
                description: defect.description,
                severity: defect.severity,
                imagePath: defect.imagePath,
              },
            });
          }
        }

        const newStatus = allPassed ? TaskStatus.passed : TaskStatus.failed;

        await prisma.inspectionTask.update({
          where: { id: dto.taskId },
          data: {
            status: newStatus,
            completedAt: new Date(),
          },
        });

        if (!allPassed) {
          const orderNo = await this.generateDispositionOrderNo();
          await prisma.dispositionOrder.create({
            data: {
              orderNo,
              taskId: dto.taskId,
              idempotencyKey: dto.idempotencyKey,
              isClosed: false,
            },
          });
        }

        await prisma.auditLog.create({
          data: {
            userId: inspectorId,
            action: AuditAction.SUBMIT_RESULT,
            targetId: dto.taskId,
            detail: `提交检验任务 ${task.taskNo} 结果，状态：${allPassed ? '合格' : '不合格'}`,
          },
        });

        await prisma.idempotencyRecord.update({
          where: { id: idempotencyRecord.id },
          data: {
            isProcessed: true,
            processedAt: new Date(),
          },
        });
      });

      const updatedTask = await this.prisma.inspectionTask.findUnique({
        where: { id: dto.taskId },
        include: {
          results: true,
          defects: true,
          dispositionOrder: true,
        },
      });

      return {
        message: '提交成功',
        taskId: dto.taskId,
        idempotencyKey: dto.idempotencyKey,
        resultCount: dto.results.length,
        passedCount: dto.results.filter(r => r.isPassed).length,
        failedCount: dto.results.filter(r => !r.isPassed).length,
        hasDisposition: !allPassed,
        task: updatedTask,
      };
    } catch (error) {
      await this.prisma.idempotencyRecord.update({
        where: { id: idempotencyRecord.id },
        data: {
          resultSummary: `处理失败: ${error instanceof Error ? error.message : '未知错误'}`,
        },
      });
      throw error;
    }
  }

  async findByTaskId(taskId: string) {
    return this.prisma.inspectionResult.findMany({
      where: { taskId },
      orderBy: { createdAt: 'asc' },
    });
  }

  private async generateDispositionOrderNo(): Promise<string> {
    const date = new Date();
    const dateStr = `${date.getFullYear()}${String(date.getMonth() + 1).padStart(2, '0')}${String(date.getDate()).padStart(2, '0')}`;

    const latestOrder = await this.prisma.dispositionOrder.findFirst({
      where: { orderNo: { startsWith: `DO-${dateStr}` } },
      orderBy: { orderNo: 'desc' },
    });

    let seq = 1;
    if (latestOrder) {
      const match = latestOrder.orderNo.match(/-(\d{4})$/);
      if (match) {
        seq = parseInt(match[1]) + 1;
      }
    }

    return `DO-${dateStr}-${String(seq).padStart(4, '0')}`;
  }
}
