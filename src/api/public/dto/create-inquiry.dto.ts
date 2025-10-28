import { ApiProperty } from '@nestjs/swagger';
import { ConsultationTime } from '../../../mikro-orm/entities/inquiry/inquiry-entity';
import { IsEnum, IsNotEmpty, IsString, Matches, Validate } from 'class-validator';
import { PhoneNumberValidator } from '../../../common/validators/phone.validator';

export class CreateInquiryDto {
  @ApiProperty({ example: '홍길동', description: '고객 이름' })
  @IsNotEmpty()
  @IsString()
  customerName!: string;

  @ApiProperty({ example: '010-1234-5678', description: '전화번호' })
  @IsNotEmpty()
  @Validate(PhoneNumberValidator)
  phoneNumber!: string;

  @ApiProperty({ example: '아이샵 제품', description: '관심 제품' })
  @IsNotEmpty()
  @IsString()
  productInterest!: string;

  @ApiProperty({ 
    enum: ConsultationTime, 
    example: ConsultationTime.MORNING,
    description: '선호 상담 시간' 
  })
  @IsEnum(ConsultationTime)
  preferredTime!: ConsultationTime;
}