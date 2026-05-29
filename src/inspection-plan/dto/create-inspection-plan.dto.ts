import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsNotEmpty, IsOptional, IsArray, ValidateNested } from 'class-validator';
import { Type } from 'class-transformer';

class InspectionItemDto {
  @ApiProperty({ description: '检验项名称', example: '外观检查' })
  @IsString()
  @IsNotEmpty()
  name: string;

  @ApiProperty({ description: '检验类型', example: 'TEXT', enum: ['TEXT', 'NUMERIC'] })
  @IsString()
  @IsNotEmpty()
  type: 'TEXT' | 'NUMERIC';

  @ApiProperty({ description: '规格说明（文本型）', example: '无明显划痕、变形', required: false })
  @IsString()
  @IsOptional()
  specification?: string;

  @ApiProperty({ description: '下限值（数值型）', example: 9.5, required: false })
  @IsOptional()
  lowerLimit?: number;

  @ApiProperty({ description: '上限值（数值型）', example: 10.5, required: false })
  @IsOptional()
  upperLimit?: number;

  @ApiProperty({ description: '单位', example: 'mm', required: false })
  @IsString()
  @IsOptional()
  unit?: string;
}

export class CreateInspectionPlanDto {
  @ApiProperty({ description: '计划名称', example: '医用导管检验计划' })
  @IsString()
  @IsNotEmpty()
  name: string;

  @ApiProperty({ description: '计划编号', example: 'IP-2024-001' })
  @IsString()
  @IsNotEmpty()
  code: string;

  @ApiProperty({ description: '描述', example: '用于医疗器械配件来料检验', required: false })
  @IsString()
  @IsOptional()
  description?: string;

  @ApiProperty({ description: '检验项列表', type: [InspectionItemDto] })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => InspectionItemDto)
  items: InspectionItemDto[];
}
