import { Injectable, Logger } from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';
import { InjectRepository } from '@mikro-orm/nestjs';
import { InquiryRepository } from '../mikro-orm/entities/inquiry/inquiry-repository';
import { InquiryEntity, ConsultationStatus } from '../mikro-orm/entities/inquiry/inquiry-entity';
import { ConsultationSchedulerService } from '../common/services/consultation-scheduler.service';
import { PhoneUtils } from '../common/utils/phone.utils';

@Injectable()
export class BatchService {
  private readonly logger = new Logger(BatchService.name);

  constructor(
    @InjectRepository(InquiryEntity)
    private readonly inquiryRepository: InquiryRepository,
    private readonly consultationScheduler: ConsultationSchedulerService,
  ) {}

  @Cron(CronExpression.EVERY_5_MINUTES)
  async handleConsultationReminders() {
    this.logger.log('Starting consultation reminder batch job...');

    try {
      const dueReminders = await this.inquiryRepository.findDueReminders();
      this.logger.log(`Found ${dueReminders.length} due reminders`);

      for (const inquiry of dueReminders) {
        await this.sendReminder(inquiry);
      }

      this.logger.log('Consultation reminder batch job completed');
    } catch (error) {
      this.logger.error('Error in consultation reminder batch job:', error);
    }
  }

  @Cron(CronExpression.EVERY_HOUR)
  async handleCompletedConsultations() {
    this.logger.log('Starting completed consultations batch job...');

    try {
      const pendingConsultations = await this.inquiryRepository.findPendingConsultations();
      this.logger.log(`Found ${pendingConsultations.length} pending consultations`);

      for (const inquiry of pendingConsultations) {
        if (this.consultationScheduler.isConsultationTimePassed(inquiry.scheduledAt)) {
          await this.markAsCompleted(inquiry);
        }
      }

      this.logger.log('Completed consultations batch job finished');
    } catch (error) {
      this.logger.error('Error in completed consultations batch job:', error);
    }
  }

  private async sendReminder(inquiry: InquiryEntity): Promise<void> {
    try {
      if (!this.consultationScheduler.shouldSendReminder(inquiry.scheduledAt, 30)) {
        this.logger.log(`Reminder window passed for inquiry ${inquiry.id}`);
        return;
      }

      const phoneNumber = PhoneUtils.decryptPhone(inquiry.encryptedPhone);

      await this.sendKakaoTalkMessage(phoneNumber, inquiry);

      inquiry.status = ConsultationStatus.REMINDED;
      inquiry.remindedAt = new Date();
      
      await this.inquiryRepository.getEntityManager().persistAndFlush(inquiry);

      this.logger.log(`Reminder sent for inquiry ${inquiry.id} to ${phoneNumber}`);
    } catch (error) {
      this.logger.error(`Failed to send reminder for inquiry ${inquiry.id}:`, error);
    }
  }

  private async markAsCompleted(inquiry: InquiryEntity): Promise<void> {
    try {
      inquiry.status = ConsultationStatus.COMPLETED;
      inquiry.completedAt = new Date();
      
      await this.inquiryRepository.getEntityManager().persistAndFlush(inquiry);

      this.logger.log(`Marked inquiry ${inquiry.id} as completed`);
    } catch (error) {
      this.logger.error(`Failed to mark inquiry ${inquiry.id} as completed:`, error);
    }
  }

  private async sendKakaoTalkMessage(phoneNumber: string, inquiry: InquiryEntity): Promise<void> {
    const message = `[아이샵케어] 상담 예약 안내
고객님의 상담 예약 시간이 ${inquiry.preferredTime}으로 예약되어 있습니다.
30분 후 상담이 시작될 예정이니 준비 부탁드립니다.`;

    this.logger.log(`Sending KakaoTalk to ${phoneNumber}: ${message}`);
    
    // In a real implementation later, integrate with KakaoTalk API here.
    await new Promise(resolve => setTimeout(resolve, 100));
  }
}