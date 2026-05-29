import { Controller, Get, Query, Param, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth, ApiQuery } from '@nestjs/swagger';
import { DefectRecordService } from './defect-record.service';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';

@ApiTags('缺陷记录')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('defect-records')
export class DefectRecordController {
  constructor(private readonly defectRecordService: DefectRecordService) {}

  @Get()
  @ApiOperation({ summary: '获取缺陷记录列表' })
  @ApiQuery({ name: 'taskId', required: false, type: String })
  findAll(@Query('taskId') taskId?: string) {
    return this.defectRecordService.findAll(taskId);
  }

  @Get('task/:taskId')
  @ApiOperation({ summary: '获取任务的缺陷记录' })
  findByTaskId(@Param('taskId') taskId: string) {
    return this.defectRecordService.findByTaskId(taskId);
  }
}
