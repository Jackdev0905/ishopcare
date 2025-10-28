import { Module } from '@nestjs/common';
import { ScheduleModule } from '@nestjs/schedule';
import { BatchService } from './batch.service';
import { ConsultationSchedulerService } from '../common/services/consultation-scheduler.service';
import { MikroOrmModule } from '@mikro-orm/nestjs/mikro-orm.module';


@Module({
  imports: [
    ScheduleModule.forRoot(),
    MikroOrmModule,
  ],
  providers: [BatchService, ConsultationSchedulerService],
})
export class BatchModule {}