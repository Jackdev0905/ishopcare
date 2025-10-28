import { ApiProperty } from '@nestjs/swagger';
import { ConsultationStatus, ConsultationTime } from 'src/mikro-orm/entities/inquiry/inquiry-entity';

export class InquiryResponseDto {
  @ApiProperty()
  id!: string;

  @ApiProperty()
  customerName!: string;

  @ApiProperty()
  phoneLastFour!: string;

  @ApiProperty()
  productInterest!: string;

  @ApiProperty({ enum: ConsultationTime })
  preferredTime!: ConsultationTime;

  @ApiProperty()
  scheduledAt!: Date;

  @ApiProperty({ enum: ConsultationStatus })
  status!: ConsultationStatus;

  @ApiProperty()
  createdAt!: Date;

  @ApiProperty({ nullable: true })
  remindedAt?: Date;

  @ApiProperty({ nullable: true })
  completedAt?: Date;
}

export class InquiriesListResponseDto {
  @ApiProperty({ type: [InquiryResponseDto] })
  inquiries!: InquiryResponseDto[];

  @ApiProperty()
  total!: number;

  @ApiProperty()
  page!: number;

  @ApiProperty()
  limit!: number;

  @ApiProperty()
  totalPages!: number;
}