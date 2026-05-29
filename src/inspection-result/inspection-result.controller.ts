import { Controller, Post, Body, Get, Param, UseGuards, Request } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { InspectionResultService } from './inspection-result.service';
import { SubmitInspectionResultDto } from './dto/submit-inspection-result.dto';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';

@ApiTags('检验结果')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('inspection-results')
export class InspectionResultController {
  constructor(private readonly inspectionResultService: InspectionResultService) {}

  @Post('submit')
  @ApiOperation({ summary: '提交检验结果（支持幂等）' })
  submit(@Body() dto: SubmitInspectionResultDto, @Request() req) {
    return this.inspectionResultService.submitResult(dto, req.user.userId);
  }

  @Get('task/:taskId')
  @ApiOperation({ summary: '获取任务的检验结果' })
  findByTaskId(@Param('taskId') taskId: string) {
    return this.inspectionResultService.findByTaskId(taskId);
  }
}
