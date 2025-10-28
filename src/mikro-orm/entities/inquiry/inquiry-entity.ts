import { Entity, PrimaryKey, Property, Enum, Index } from '@mikro-orm/core';
import { v4 as uuidv4 } from 'uuid';
import { InquiryRepository } from './inquiry-repository';

export enum ConsultationTime {
  MORNING = '09:00 ~ 12:00',
  AFTERNOON = '13:00 ~ 16:00', 
  EVENING = '16:00 ~ 19:00'
}

export enum ConsultationStatus {
  PENDING = 'pending',
  REMINDED = 'reminded',
  COMPLETED = 'completed',
  CANCELLED = 'cancelled'
}

@Entity({ 
  tableName: 'inquiries',
  repository: () => InquiryRepository,
})
@Index({ properties: ['phoneLastFour'] })
@Index({ properties: ['createdAt'] })
@Index({ properties: ['scheduledAt'] })
@Index({ properties: ['status'] })
@Index({ properties: ['scheduledAt', 'status'] })
export class InquiryEntity {
  @PrimaryKey()
  id: string = uuidv4();

  @Property()
  customerName!: string;

  @Property({ columnType: 'text' })
  encryptedPhone!: string;

  @Property({ nullable: true })
  phoneLastFour?: string;

  @Property()
  productInterest!: string;

  @Enum(() => ConsultationTime)
  preferredTime!: ConsultationTime;

  @Property()
  scheduledAt!: Date;

  @Enum(() => ConsultationStatus)
  status: ConsultationStatus = ConsultationStatus.PENDING;

  @Property()
  createdAt: Date = new Date();

  @Property({ onUpdate: () => new Date() })
  updatedAt: Date = new Date();

  @Property({ nullable: true })
  remindedAt?: Date;

  @Property({ nullable: true })
  completedAt?: Date;

  constructor(
    customerName: string,
    encryptedPhone: string,
    phoneLastFour: string,
    productInterest: string,
    preferredTime: ConsultationTime,
    scheduledAt: Date
  ) {
    this.customerName = customerName;
    this.encryptedPhone = encryptedPhone;
    this.phoneLastFour = phoneLastFour;
    this.productInterest = productInterest;
    this.preferredTime = preferredTime;
    this.scheduledAt = scheduledAt;
  }
}