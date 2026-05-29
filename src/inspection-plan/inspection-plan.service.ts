import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateInspectionPlanDto } from './dto/create-inspection-plan.dto';

@Injectable()
export class InspectionPlanService {
  constructor(private prisma: PrismaService) {}

  async create(createInspectionPlanDto: CreateInspectionPlanDto) {
    return this.prisma.inspectionPlan.create({
      data: {
        name: createInspectionPlanDto.name,
        code: createInspectionPlanDto.code,
        description: createInspectionPlanDto.description,
        items: createInspectionPlanDto.items as any,
      },
    });
  }

  async findAll() {
    return this.prisma.inspectionPlan.findMany({
      orderBy: { createdAt: 'desc' },
    });
  }

  async findOne(id: string) {
    return this.prisma.inspectionPlan.findUnique({
      where: { id },
    });
  }

  async findByCode(code: string) {
    return this.prisma.inspectionPlan.findUnique({
      where: { code },
    });
  }
}
