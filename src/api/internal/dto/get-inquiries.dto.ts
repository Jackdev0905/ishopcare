import { ApiProperty } from '@nestjs/swagger';
import { ConsultationStatus } from 'src/mikro-orm/entities/inquiry/inquiry-entity';
import { IsOptional, IsEnum, IsBoolean, IsDateString, IsString, IsNumber, Min } from 'class-validator';
import { Type } from 'class-transformer';

export class GetInquiriesDto {
  @ApiProperty({ 
    required: false,
    example: '010-1234-5678',
    description: '전화번호 검색' 
  })
  @IsOptional()
  @IsString()
  phoneNumber?: string;

  @ApiProperty({ 
    required: false,
    example: '2024-01-01',
    description: '시작일자 (YYYY-MM-DD)' 
  })
  @IsOptional()
  @IsDateString()
  startDate?: string;

  @ApiProperty({ 
    required: false,
    example: '2024-01-31',
    description: '종료일자 (YYYY-MM-DD)' 
  })
  @IsOptional()
  @IsDateString()
  endDate?: string;

  @ApiProperty({ 
    enum: ConsultationStatus,
    required: false,
    description: '상담 상태 필터' 
  })
  @IsOptional()
  @IsEnum(ConsultationStatus)
  status?: ConsultationStatus;

  @ApiProperty({ 
    required: false,
    description: '오늘 컨택해야 하는 내역만 조회' 
  })
  @IsOptional()
  @IsBoolean()
  @Type(() => Boolean)
  todayContactOnly?: boolean;

  @ApiProperty({ 
    required: false,
    default: 1,
    description: '페이지 번호' 
  })
  @IsOptional()
  @IsNumber()
  @Min(1)
  @Type(() => Number)
  page?: number = 1;

  @ApiProperty({ 
    required: false,
    default: 10,
    description: '페이지당 항목 수' 
  })
  @IsOptional()
  @IsNumber()
  @Min(1)
  @Type(() => Number)
  limit?: number = 10;
}