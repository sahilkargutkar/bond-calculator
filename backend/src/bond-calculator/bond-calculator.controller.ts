import { Controller, Post, Body, ParseFloatPipe, ParseIntPipe, ParseEnumPipe } from '@nestjs/common';
import { BondCalculatorService, BondInputDto } from './bond-calculator.service';

@Controller('bond')
export class BondCalculatorController {
    constructor(private readonly bondService: BondCalculatorService) { }

    @Post('calculate')
    calculate(@Body() input: BondInputDto) {
        if (!input.faceValue || !input.marketPrice || !input.yearsToMaturity || !input.frequency || input.couponRate === undefined) {
            throw new Error('Invalid input data');
        }
        return this.bondService.calculate(input);
    }
}
