import { Controller, Get, Post, Body, Param, Query, UseGuards, Request, Put } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth, ApiQuery } from '@nestjs/swagger';
import { InspectionTaskService } from './inspection-task.service';
import { CreateInspectionTaskDto } from './dto/create-inspection-task.dto';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { TaskStatus } from '@prisma/client';

@ApiTags('检验任务')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('inspection-tasks')
export class InspectionTaskController {
  constructor(private readonly inspectionTaskService: InspectionTaskService) {}

  @Post()
  @ApiOperation({ summary: '创建检验任务' })
  create(@Body() createInspectionTaskDto: CreateInspectionTaskDto, @Request() req) {
    return this.inspectionTaskService.create(createInspectionTaskDto, req.user.userId);
  }

  @Get()
  @ApiOperation({ summary: '获取检验任务列表' })
  @ApiQuery({ name: 'status', required: false, enum: TaskStatus })
  findAll(@Query('status') status?: TaskStatus, @Request() req?) {
    const userId = req?.user?.userId;
    return this.inspectionTaskService.findAll(status, userId);
  }

  @Get(':id')
  @ApiOperation({ summary: '获取检验任务详情' })
  findOne(@Param('id') id: string) {
    return this.inspectionTaskService.findOne(id);
  }

  @Put(':id/start')
  @ApiOperation({ summary: '开始检验任务' })
  startTask(@Param('id') id: string, @Request() req) {
    return this.inspectionTaskService.startTask(id, req.user.userId);
  }
}
