import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { UpdateDispositionDto } from './dto/update-disposition.dto';
import { TaskStatus, AuditAction } from '@prisma/client';

@Injectable()
export class DispositionOrderService {
  constructor(private prisma: PrismaService) {}

  async findAll(isClosed?: boolean) {
    const where: any = {};
    if (isClosed !== undefined) {
      where.isClosed = isClosed;
    }

    return this.prisma.dispositionOrder.findMany({
      where,
      include: {
        task: {
          include: {
            plan: { select: { id: true, name: true } },
            defects: true,
          },
        },
        handler: { select: { id: true, name: true } },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async findOne(id: string) {
    const order = await this.prisma.dispositionOrder.findUnique({
      where: { id },
      include: {
        task: {
          include: {
            plan: true,
            results: true,
            defects: true,
          },
        },
        handler: { select: { id: true, name: true } },
      },
    });

    if (!order) {
      throw new NotFoundException('处置单不存在');
    }

    return order;
  }

  async updateDisposition(
    orderId: string,
    dto: UpdateDispositionDto,
    handlerId: string,
  ) {
    const order = await this.prisma.dispositionOrder.findUnique({
      where: { id: orderId },
      include: { task: true },
    });

    if (!order) {
      throw new NotFoundException('处置单不存在');
    }

    if (order.isClosed) {
      throw new BadRequestException('处置单已关闭，无法修改');
    }

    const updatedOrder = await this.prisma.dispositionOrder.update({
      where: { id: orderId },
      data: {
        action: dto.action,
        reason: dto.reason,
        remark: dto.remark,
        handlerId,
      },
      include: {
        handler: { select: { id: true, name: true } },
      },
    });

    await this.prisma.auditLog.create({
      data: {
        userId: handlerId,
        action: AuditAction.CREATE_DISPOSITION,
        targetId: orderId,
        detail: `更新处置单 ${order.orderNo}，处置方式：${dto.action}`,
      },
    });

    return updatedOrder;
  }

  async closeDisposition(orderId: string, handlerId: string) {
    const order = await this.prisma.dispositionOrder.findUnique({
      where: { id: orderId },
      include: { task: true },
    });

    if (!order) {
      throw new NotFoundException('处置单不存在');
    }

    if (order.isClosed) {
      throw new BadRequestException('处置单已关闭');
    }

    if (!order.action) {
      throw new BadRequestException('请先设置处置方式后再关闭');
    }

    await this.prisma.$transaction(async (prisma) => {
      await prisma.dispositionOrder.update({
        where: { id: orderId },
        data: {
          isClosed: true,
          closedAt: new Date(),
          handlerId,
        },
      });

      await prisma.inspectionTask.update({
        where: { id: order.taskId },
        data: {
          status: TaskStatus.disposed,
        },
      });

      await prisma.auditLog.create({
        data: {
          userId: handlerId,
          action: AuditAction.CLOSE_DISPOSITION,
          targetId: orderId,
          detail: `关闭处置单 ${order.orderNo}`,
        },
      });
    });

    return this.findOne(orderId);
  }
}
