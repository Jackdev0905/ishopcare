import { ApiProperty } from '@nestjs/swagger';
import { ConsultationTime, ConsultationStatus } from '../../../mikro-orm/entities/inquiry/inquiry-entity';

export class CreateInquiryResponseDto {
  @ApiProperty()
  id!: string;

  @ApiProperty()
  customerName!: string;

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
}