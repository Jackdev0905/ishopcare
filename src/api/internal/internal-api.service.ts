import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@mikro-orm/nestjs';
import { InquiryRepository } from '../../mikro-orm/entities/inquiry/inquiry-repository';
import { InquiryEntity } from '../../mikro-orm/entities/inquiry/inquiry-entity';
import { GetInquiriesDto } from './dto/get-inquiries.dto';
import { InquiryResponseDto, InquiriesListResponseDto } from './dto/inquiry-response.dto';
import { PhoneUtils } from '../../common/utils/phone.utils';

@Injectable()
export class InternalApiService {
  constructor(
    @InjectRepository(InquiryEntity)
    private readonly inquiryRepository: InquiryRepository,
  ) {}

  async getInquiries(filters: GetInquiriesDto): Promise<InquiriesListResponseDto> {
    const [inquiries, total] = await this.inquiryRepository.findWithFilters(filters);
    
    const responseInquiries = inquiries.map(inquiry => 
      this.mapToResponseDto(inquiry)
    );

    return {
      inquiries: responseInquiries,
      total,
      page: filters.page || 1,
      limit: filters.limit || 10,
      totalPages: Math.ceil(total / (filters.limit || 10)),
    };
  }

  async findByPhoneNumber(phoneNumber: string): Promise<InquiryResponseDto[]> {
    const inquiries = await this.inquiryRepository.findByPhoneNumber(phoneNumber);
    return inquiries.map(inquiry => this.mapToResponseDto(inquiry));
  }

  private mapToResponseDto(inquiry: InquiryEntity): InquiryResponseDto {
    return {
      id: inquiry.id,
      customerName: inquiry.customerName,
      phoneLastFour: inquiry.phoneLastFour || '',
      productInterest: inquiry.productInterest,
      preferredTime: inquiry.preferredTime,
      scheduledAt: inquiry.scheduledAt,
      status: inquiry.status,
      createdAt: inquiry.createdAt,
      remindedAt: inquiry.remindedAt,
      completedAt: inquiry.completedAt,
    };
  }

  async getDecryptedPhoneNumber(inquiryId: string): Promise<string> {
    const inquiry = await this.inquiryRepository.findOne(inquiryId);
    if (!inquiry) {
      throw new Error('Inquiry not found');
    }
    return PhoneUtils.decryptPhone(inquiry.encryptedPhone);
  }
}