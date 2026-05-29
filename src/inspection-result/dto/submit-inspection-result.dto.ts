import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsNotEmpty, IsBoolean, IsOptional, IsNumber, IsArray, ValidateNested } from 'class-validator';
import { Type } from 'class-transformer';
import { InspectionType } from '@prisma/client';

class InspectionItemResultDto {
  @ApiProperty({ description: '检验项名称', example: '外观检查' })
  @IsString()
  @IsNotEmpty()
  itemName: string;

  @ApiProperty({ description: '检验类型', example: 'TEXT', enum: InspectionType })
  @IsString()
  @IsNotEmpty()
  itemType: InspectionType;

  @ApiProperty({ description: '规格说明', example: '无明显划痕', required: false })
  @IsString()
  @IsOptional()
  specification?: string;

  @ApiProperty({ description: '下限值', example: 9.5, required: false })
  @IsOptional()
  @IsNumber()
  lowerLimit?: number;

  @ApiProperty({ description: '上限值', example: 10.5, required: false })
  @IsOptional()
  @IsNumber()
  upperLimit?: number;

  @ApiProperty({ description: '实际值', example: '合格' })
  @IsString()
  @IsOptional()
  actualValue?: string;

  @ApiProperty({ description: '是否通过', example: true })
  @IsBoolean()
  @IsNotEmpty()
  isPassed: boolean;

  @ApiProperty({ description: '备注', required: false })
  @IsString()
  @IsOptional()
  remark?: string;
}

class DefectRecordDto {
  @ApiProperty({ description: '检验项名称', example: '外观检查' })
  @IsString()
  @IsNotEmpty()
  itemName: string;

  @ApiProperty({ description: '缺陷描述', example: '表面有明显划痕' })
  @IsString()
  @IsNotEmpty()
  description: string;

  @ApiProperty({ description: '严重程度', example: '严重', required: false })
  @IsString()
  @IsOptional()
  severity?: string;

  @ApiProperty({ description: '图片路径', example: '/uploads/defect_001.jpg', required: false })
  @IsString()
  @IsOptional()
  imagePath?: string;
}

export class SubmitInspectionResultDto {
  @ApiProperty({ description: '检验任务ID', example: 'uuid-of-task' })
  @IsString()
  @IsNotEmpty()
  taskId: string;

  @ApiProperty({ description: '幂等键（用于防止重复提交）', example: 'key-20240101-001' })
  @IsString()
  @IsNotEmpty()
  idempotencyKey: string;

  @ApiProperty({ description: '检验项结果列表', type: [InspectionItemResultDto] })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => InspectionItemResultDto)
  results: InspectionItemResultDto[];

  @ApiProperty({ description: '缺陷记录列表', type: [DefectRecordDto], required: false })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => DefectRecordDto)
  @IsOptional()
  defects?: DefectRecordDto[];
}
