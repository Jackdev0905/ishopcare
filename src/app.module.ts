import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { MikroOrmModule } from '@mikro-orm/nestjs';
import { PublicApiModule } from './api/public/public-api.module';
import { InternalApiModule } from './api/internal/internal-api.module';
import { BatchModule } from './batch/batch.module';
import { MIKRO_ORM_CONFIG } from './mikro-orm/const';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
    }),
    MikroOrmModule.forRoot(MIKRO_ORM_CONFIG),
    PublicApiModule,
    InternalApiModule,
    BatchModule,
  ],
})
export class AppModule {}