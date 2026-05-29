import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsNotEmpty, IsOptional, IsEnum } from 'class-validator';
import { DispositionAction } from '@prisma/client';

export class UpdateDispositionDto {
  @ApiProperty({ description: '处置方式', example: 'RETURN', enum: DispositionAction })
  @IsEnum(DispositionAction)
  @IsNotEmpty()
  action: DispositionAction;

  @ApiProperty({ description: '处置原因', example: '外观不合格，无法使用' })
  @IsString()
  @IsNotEmpty()
  reason: string;

  @ApiProperty({ description: '备注', required: false })
  @IsString()
  @IsOptional()
  remark?: string;
}
