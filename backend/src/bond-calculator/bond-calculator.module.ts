import { Module } from '@nestjs/common';
import { BondCalculatorService } from './bond-calculator.service';
import { BondCalculatorController } from './bond-calculator.controller';

@Module({
    providers: [BondCalculatorService],
    controllers: [BondCalculatorController],
})
export class BondCalculatorModule { }
