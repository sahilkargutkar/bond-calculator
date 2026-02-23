import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { BondCalculatorModule } from './bond-calculator/bond-calculator.module';

@Module({
  imports: [BondCalculatorModule],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule { }
