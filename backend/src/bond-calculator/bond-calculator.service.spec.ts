import { Test, TestingModule } from '@nestjs/testing';
import { BondCalculatorService } from './bond-calculator.service';

describe('BondCalculatorService', () => {
    let service: BondCalculatorService;

    beforeEach(async () => {
        const module: TestingModule = await Test.createTestingModule({
            providers: [BondCalculatorService],
        }).compile();

        service = module.get<BondCalculatorService>(BondCalculatorService);
    });

    it('should be defined', () => {
        expect(service).toBeDefined();
    });

    describe('calculate', () => {
        it('should correctly calculate for a 5-year annual bond at a discount', () => {
            const input = {
                faceValue: 1000,
                couponRate: 5, // 5%
                marketPrice: 900,
                yearsToMaturity: 5,
                frequency: 'annual' as 'annual' | 'semi-annual',
            };

            const result = service.calculate(input);

            // Current Yield: (50 / 900) * 100 = 5.5555
            expect(result.currentYield).toBeCloseTo(5.556, 3);
            expect(result.totalInterestEarned).toEqual(250);
            expect(result.premiumOrDiscount).toEqual('Discount');

            // For a discount bond, YTM > Coupon Rate
            // A precise calculator would give YTM ~ 7.44%
            expect(result.yieldToMaturity).toBeGreaterThan(5);
            expect(result.yieldToMaturity).toBeCloseTo(7.44, 1);

            // Cash flows will be 5 periods
            expect(result.cashFlows.length).toEqual(5);
            expect(result.cashFlows[0].couponPayment).toEqual(50);
            expect(result.cashFlows[4].couponPayment).toEqual(1050); // principal returned
            expect(result.cashFlows[4].remainingPrincipal).toEqual(0);
        });

        it('should correctly calculate for a semi-annual bond at a premium', () => {
            const input = {
                faceValue: 1000,
                couponRate: 8, // 8%
                marketPrice: 1100,
                yearsToMaturity: 3,
                frequency: 'semi-annual' as 'annual' | 'semi-annual',
            };

            const result = service.calculate(input);

            // Current Yield: (80 / 1100) * 100
            expect(result.currentYield).toBeCloseTo(7.27, 2);
            expect(result.totalInterestEarned).toEqual(240); // 80 * 3
            expect(result.premiumOrDiscount).toEqual('Premium');

            // YTM < Coupon Rate for premium bond
            expect(result.yieldToMaturity).toBeLessThan(8);

            // Semi-annual for 3 years = 6 periods
            expect(result.cashFlows.length).toEqual(6);
            expect(result.cashFlows[0].couponPayment).toEqual(40); // 8% of 1000 = 80 -> / 2 = 40
            expect(result.cashFlows[5].couponPayment).toEqual(1040); // principal returned
        });

        it('should handle zero coupon rate', () => {
            const input = {
                faceValue: 1000,
                couponRate: 0,
                marketPrice: 800,
                yearsToMaturity: 2,
                frequency: 'annual' as 'annual' | 'semi-annual',
            };

            const result = service.calculate(input);

            expect(result.currentYield).toEqual(0);
            expect(result.totalInterestEarned).toEqual(0);
            expect(result.premiumOrDiscount).toEqual('Discount');

            // YTM solver for zero coupon bond where PV = 800, FV = 1000, n = 2 -> (1000/800)^(1/2) - 1 = ~11.8%
            expect(result.yieldToMaturity).toBeCloseTo(11.8, 1);
            expect(result.cashFlows.length).toEqual(2);
            expect(result.cashFlows[0].couponPayment).toEqual(0);
            expect(result.cashFlows[1].couponPayment).toEqual(1000);
        });

        it('should correctly process extremely low market price (YTM > 100%)', () => {
            // Testing the recent bound changes here
            const input = {
                faceValue: 1000,
                couponRate: 10, // 10%
                marketPrice: 100, // Very low!
                yearsToMaturity: 1,
                frequency: 'annual' as 'annual' | 'semi-annual',
            };

            const result = service.calculate(input);
            expect(result.premiumOrDiscount).toEqual('Discount');

            // If you pay $100 and it returns $1100 in one year, yield is 1000%
            expect(result.yieldToMaturity).toBeCloseTo(1000, 1);
        });

    });
});
