import { Injectable } from '@nestjs/common';
import { ConsultationTime } from '../../mikro-orm/entities/inquiry/inquiry-entity';

@Injectable()
export class ConsultationSchedulerService {
  calculateScheduledAt(preferredTime: ConsultationTime): Date {
    const now = new Date();
    const scheduledDate = new Date();
    
    const [startHour, endHour] = this.parseTimeSlot(preferredTime);
    
    const hasPassedToday = now.getHours() > endHour || 
      (now.getHours() === endHour && now.getMinutes() > 0);
    
    if (hasPassedToday) {
      scheduledDate.setDate(scheduledDate.getDate() + 1);
    }
    
    scheduledDate.setHours(startHour, 0, 0, 0);
    
    return scheduledDate;
  }

  private parseTimeSlot(timeSlot: ConsultationTime): [number, number] {
    switch (timeSlot) {
      case ConsultationTime.MORNING:
        return [9, 12];
      case ConsultationTime.AFTERNOON:
        return [13, 16];
      case ConsultationTime.EVENING:
        return [16, 19];
      default:
        throw new Error(`Invalid time slot: ${timeSlot}`);
    }
  }

  shouldSendReminder(scheduledAt: Date, minutesBefore: number = 30): boolean {
    const now = new Date();
    const reminderTime = new Date(scheduledAt.getTime() - minutesBefore * 60 * 1000);
    
    return now >= reminderTime && now < scheduledAt;
  }

  isConsultationTimePassed(scheduledAt: Date): boolean {
    const now = new Date();
    const endTime = new Date(scheduledAt);
    endTime.setHours(scheduledAt.getHours() + 3); 
    
    return now > endTime;
  }

  isWithinConsultationWindow(scheduledAt: Date): boolean {
    const now = new Date();
    const startTime = new Date(scheduledAt);
    const endTime = new Date(scheduledAt);
    endTime.setHours(scheduledAt.getHours() + 3);
    
    return now >= startTime && now <= endTime;
  }
}