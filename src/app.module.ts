
import { ConfigModule } from '@nestjs/config';
import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { UsersModule } from './users/users.module';
import { ClientsModule } from './clients/clients.module';
import { FacturesModule } from './factures/factures.module';
import { ProduitsModule } from './produits/produits.module';
import { AuthModule } from './auth/auth.module';
import { ProformasModule } from './proformas/proformas.module';
import { ParametresModule } from './parametres/parametres.module';
import { PrismaModule } from './prisma/prisma.module';
import { APP_GUARD } from '@nestjs/core';
import {
  ThrottlerGuard,
  ThrottlerModule,
} from '@nestjs/throttler';
import { getThrottlerTracker } from './common/utils/throttler-tracker';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
    }),
    ThrottlerModule.forRoot([
      {
        ttl: 60000,
        limit: 100,
        getTracker: (req) => getThrottlerTracker(req),
      },
    ]),
    UsersModule,
    ClientsModule,
    FacturesModule,
    ProduitsModule,
    AuthModule,
    ProformasModule,
    ParametresModule,
    PrismaModule,
  ],
  controllers: [AppController],
  providers: [
    AppService,
    {
      provide: APP_GUARD,
      useClass: ThrottlerGuard,
    },
  ],
})
export class AppModule {}
