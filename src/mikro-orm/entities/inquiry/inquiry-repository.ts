import { EntityRepository } from '@mikro-orm/sqlite';
import { InquiryEntity, ConsultationStatus } from './inquiry-entity';
import { FilterQuery } from '@mikro-orm/core';
import { GetInquiriesDto } from '../../../api/internal/dto/get-inquiries.dto';

export class InquiryRepository extends EntityRepository<InquiryEntity> {
  
  async findByPhoneNumber(phoneNumber: string): Promise<InquiryEntity[]> {
    const cleanPhone = phoneNumber.replace(/\D/g, '');
    const lastFourDigits = cleanPhone.slice(-4);
    
    return this.find({
      phoneLastFour: lastFourDigits,
    } as FilterQuery<InquiryEntity>);
  }

  async findWithFilters(filters: GetInquiriesDto): Promise<[InquiryEntity[], number]> {
    const { phoneNumber, startDate, endDate, status, todayContactOnly, page = 1, limit = 10 } = filters;
    
    const where: FilterQuery<InquiryEntity> = {};

    if (phoneNumber) {
      const cleanPhone = phoneNumber.replace(/\D/g, '');
      where.phoneLastFour = cleanPhone.slice(-4);
    }

    if (startDate || endDate) {
      where.createdAt = {};
      
      if (startDate) {
        const start = new Date(startDate);
        start.setHours(0, 0, 0, 0);
        where.createdAt.$gte = start;
      }
      
      if (endDate) {
        const end = new Date(endDate);
        end.setHours(23, 59, 59, 999);
        where.createdAt.$lte = end;
      }
    }

    if (status) {
      where.status = status;
    }

    if (todayContactOnly) {
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      const tomorrow = new Date(today);
      tomorrow.setDate(tomorrow.getDate() + 1);

      where.scheduledAt = {
        $gte: today,
        $lt: tomorrow,
      };
      where.status = ConsultationStatus.PENDING;
    }

    const [inquiries, total] = await this.findAndCount(where, {
      offset: (page - 1) * limit,
      limit,
      orderBy: { createdAt: 'DESC' },
    });

    return [inquiries, total];
  }

  async findDueReminders(): Promise<InquiryEntity[]> {
    const now = new Date();
    const reminderStart = new Date(now.getTime() + 30 * 60 * 1000); 
    const reminderEnd = new Date(reminderStart.getTime() + 5 * 60 * 1000); 

    return this.find({
      scheduledAt: {
        $gte: reminderStart,
        $lt: reminderEnd,
      },
      status: ConsultationStatus.PENDING,
      remindedAt: null,
    } as FilterQuery<InquiryEntity>);
  }

  async findPendingConsultations(): Promise<InquiryEntity[]> {
    const now = new Date();
    
    return this.find({
      scheduledAt: {
        $lte: now,
      },
      status: ConsultationStatus.PENDING,
    } as FilterQuery<InquiryEntity>);
  }
}