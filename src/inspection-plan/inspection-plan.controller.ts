import { Controller, Get, Post, Body, Param, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { InspectionPlanService } from './inspection-plan.service';
import { CreateInspectionPlanDto } from './dto/create-inspection-plan.dto';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { UserRole } from '@prisma/client';

@ApiTags('检验计划')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('inspection-plans')
export class InspectionPlanController {
  constructor(private readonly inspectionPlanService: InspectionPlanService) {}

  @Post()
  @Roles(UserRole.QUALITY_MANAGER, UserRole.ADMIN)
  @ApiOperation({ summary: '创建检验计划' })
  create(@Body() createInspectionPlanDto: CreateInspectionPlanDto) {
    return this.inspectionPlanService.create(createInspectionPlanDto);
  }

  @Get()
  @ApiOperation({ summary: '获取检验计划列表' })
  findAll() {
    return this.inspectionPlanService.findAll();
  }

  @Get(':id')
  @ApiOperation({ summary: '获取检验计划详情' })
  findOne(@Param('id') id: string) {
    return this.inspectionPlanService.findOne(id);
  }
}
