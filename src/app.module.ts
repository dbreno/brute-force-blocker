import { Module } from '@nestjs/common';
import { UsersModule } from './users/users.module';
import { AuthModule } from './auth/auth.module';
import { ThrottlerModule, ThrottlerGuard } from '@nestjs/throttler';
import { APP_GUARD } from '@nestjs/core';

@Module({
  imports: [
    UsersModule,
    AuthModule,
    ThrottlerModule.forRoot([
      {
        // TTL (Time To Live): 5 minutos em milissegundos
        ttl: 300000,
        // Limit: Máximo de 5 tentativas dentro da janela de TTL
        limit: 5,
      },
    ]),
  ],
  // Adiciona o ThrottlerGuard globalmente para proteger todas as rotas
  providers: [
    {
      provide: APP_GUARD,
      useClass: ThrottlerGuard,
    },
  ],
})
export class AppModule {}
