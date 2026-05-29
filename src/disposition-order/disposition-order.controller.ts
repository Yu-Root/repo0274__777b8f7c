import { Controller, Get, Param, Put, Body, Query, UseGuards, Request } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth, ApiQuery } from '@nestjs/swagger';
import { DispositionOrderService } from './disposition-order.service';
import { UpdateDispositionDto } from './dto/update-disposition.dto';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { UserRole } from '@prisma/client';

@ApiTags('处置单')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('disposition-orders')
export class DispositionOrderController {
  constructor(private readonly dispositionOrderService: DispositionOrderService) {}

  @Get()
  @ApiOperation({ summary: '获取处置单列表' })
  @ApiQuery({ name: 'isClosed', required: false, type: Boolean })
  findAll(@Query('isClosed') isClosed?: string) {
    const closed = isClosed === 'true' ? true : isClosed === 'false' ? false : undefined;
    return this.dispositionOrderService.findAll(closed);
  }

  @Get(':id')
  @ApiOperation({ summary: '获取处置单详情' })
  findOne(@Param('id') id: string) {
    return this.dispositionOrderService.findOne(id);
  }

  @Put(':id/disposition')
  @Roles(UserRole.QUALITY_MANAGER, UserRole.ADMIN)
  @ApiOperation({ summary: '创建/更新处置结论' })
  updateDisposition(
    @Param('id') id: string,
    @Body() dto: UpdateDispositionDto,
    @Request() req,
  ) {
    return this.dispositionOrderService.updateDisposition(id, dto, req.user.userId);
  }

  @Put(':id/close')
  @Roles(UserRole.QUALITY_MANAGER, UserRole.ADMIN)
  @ApiOperation({ summary: '关闭处置单' })
  closeDisposition(@Param('id') id: string, @Request() req) {
    return this.dispositionOrderService.closeDisposition(id, req.user.userId);
  }
}
