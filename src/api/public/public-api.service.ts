import { Injectable, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@mikro-orm/nestjs';
import { InquiryRepository } from '../../mikro-orm/entities/inquiry/inquiry-repository';
import { InquiryEntity, ConsultationTime, ConsultationStatus } from '../../mikro-orm/entities/inquiry/inquiry-entity';
import { CreateInquiryDto } from './dto/create-inquiry.dto';
import { CreateInquiryResponseDto } from './dto/create-inquiry-response.dto';
import { PhoneUtils } from '../../common/utils/phone.utils';
import { ConsultationSchedulerService } from '../../common/services/consultation-scheduler.service';

@Injectable()
export class PublicApiService {
  constructor(
    @InjectRepository(InquiryEntity)
    private readonly inquiryRepository: InquiryRepository,
    private readonly consultationScheduler: ConsultationSchedulerService,
  ) {}

  async createInquiry(createInquiryDto: CreateInquiryDto): Promise<CreateInquiryResponseDto> {
    try {
      if (!PhoneUtils.validatePhoneNumber(createInquiryDto.phoneNumber)) {
        throw new BadRequestException('유효하지 않은 전화번호 형식입니다.');
      }

      
      const encryptedPhone = PhoneUtils.encryptPhone(createInquiryDto.phoneNumber);
      const phoneLastFour = PhoneUtils.getLastFourDigits(createInquiryDto.phoneNumber);

      const scheduledAt = this.consultationScheduler.calculateScheduledAt(
        createInquiryDto.preferredTime
      );

      const inquiry = new InquiryEntity(
        createInquiryDto.customerName,
        encryptedPhone,
        phoneLastFour,
        createInquiryDto.productInterest,
        createInquiryDto.preferredTime,
        scheduledAt
      );

      await this.inquiryRepository.getEntityManager().persistAndFlush(inquiry);

      return {
        id: inquiry.id,
        customerName: inquiry.customerName,
        productInterest: inquiry.productInterest,
        preferredTime: inquiry.preferredTime,
        scheduledAt: inquiry.scheduledAt,
        status: inquiry.status,
        createdAt: inquiry.createdAt,
      };
    } catch (error) {
      if (error instanceof BadRequestException) {
        throw error;
      }
      throw new BadRequestException('구매 상담 등록에 실패했습니다.');
    }
  }
}