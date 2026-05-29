import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsNotEmpty, IsInt, IsOptional } from 'class-validator';

export class CreateInspectionTaskDto {
  @ApiProperty({ description: '检验计划ID', example: 'uuid-of-plan' })
  @IsString()
  @IsNotEmpty()
  planId: string;

  @ApiProperty({ description: '批次号', example: 'BATCH-2024-001' })
  @IsString()
  @IsNotEmpty()
  batchNo: string;

  @ApiProperty({ description: '供应商名称', example: '供应商A', required: false })
  @IsString()
  @IsOptional()
  supplierName?: string;

  @ApiProperty({ description: '物料名称', example: '医用导管' })
  @IsString()
  @IsNotEmpty()
  materialName: string;

  @ApiProperty({ description: '数量', example: 100 })
  @IsInt()
  @IsNotEmpty()
  quantity: number;

  @ApiProperty({ description: '单位', example: '个', required: false })
  @IsString()
  @IsOptional()
  unit?: string;

  @ApiProperty({ description: '分配的检验员ID', required: false })
  @IsString()
  @IsOptional()
  assigneeId?: string;
}
