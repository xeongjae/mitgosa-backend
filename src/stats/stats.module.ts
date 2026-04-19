import { MiddlewareConsumer, Module, NestModule } from '@nestjs/common';
import { StatsController } from './stats.controller';
import { StatsMiddleware } from './stats.middleware';
import { StatsService } from './stats.service';

@Module({
  controllers: [StatsController],
  providers: [StatsService],
  exports: [StatsService],
})
export class StatsModule implements NestModule {
  configure(consumer: MiddlewareConsumer) {
    consumer.apply(StatsMiddleware).forRoutes('*');
  }
}
