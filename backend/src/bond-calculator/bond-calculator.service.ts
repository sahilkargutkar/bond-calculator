import { Injectable } from '@nestjs/common';

export class BondInputDto {
    faceValue: number;
    couponRate: number; // percentage
    marketPrice: number;
    yearsToMaturity: number;
    frequency: 'annual' | 'semi-annual';
}

export interface CashFlow {
    period: number;
    paymentDate: string;
    couponPayment: number;
    cumulativeInterest: number;
    remainingPrincipal: number;
}

export interface BondResult {
    currentYield: number;
    yieldToMaturity: number;
    totalInterestEarned: number;
    premiumOrDiscount: 'Premium' | 'Discount' | 'Par';
    cashFlows: CashFlow[];
}

@Injectable()
export class BondCalculatorService {
    calculate(input: BondInputDto): BondResult {
        const { faceValue, couponRate, marketPrice, yearsToMaturity, frequency } = input;

        const isSemi = frequency === 'semi-annual';
        const frequencyMultiplier = isSemi ? 2 : 1;

        const annualCoupon = faceValue * (couponRate / 100);
        const periodCoupon = annualCoupon / frequencyMultiplier;
        const totalPeriods = yearsToMaturity * frequencyMultiplier;

        const currentYield = this.calculateCurrentYield(annualCoupon, marketPrice);
        const totalInterestEarned = this.calculateTotalInterest(annualCoupon, yearsToMaturity);
        const premiumOrDiscount = this.determinePremiumOrDiscount(marketPrice, faceValue);
        const yieldToMaturity = this.calculateYTM(marketPrice, faceValue, periodCoupon, totalPeriods, frequencyMultiplier);
        const cashFlows = this.generateCashFlowSchedule(faceValue, periodCoupon, totalPeriods, isSemi);

        return {
            currentYield,
            yieldToMaturity,
            totalInterestEarned,
            premiumOrDiscount,
            cashFlows
        };
    }

    private calculateCurrentYield(annualCoupon: number, marketPrice: number): number {
        return (annualCoupon / marketPrice) * 100;
    }

    private calculateTotalInterest(annualCoupon: number, yearsToMaturity: number): number {
        return annualCoupon * yearsToMaturity;
    }

    private determinePremiumOrDiscount(marketPrice: number, faceValue: number): 'Premium' | 'Discount' | 'Par' {
        if (marketPrice > faceValue) {
            return 'Premium';
        } else if (marketPrice < faceValue) {
            return 'Discount';
        }
        return 'Par';
    }

    private calculateYTM(
        marketPrice: number,
        faceValue: number,
        periodCoupon: number,
        totalPeriods: number,
        frequencyMultiplier: number
    ): number {
        // Calculate YTM using bisection method
        let low = -0.999; // Allows for negative yields up to nearly -100%
        let high = 1000; // Allows for yields up to 100,000%
        const tolerance = 0.00001;
        let ytmPeriod = 0;

        const calculatePV = (rate: number) => {
            if (rate === 0) return (periodCoupon * totalPeriods) + faceValue;
            let pv = 0;
            for (let t = 1; t <= totalPeriods; t++) {
                pv += periodCoupon / Math.pow(1 + rate, t);
            }
            pv += faceValue / Math.pow(1 + rate, totalPeriods);
            return pv;
        };

        for (let i = 0; i < 100; i++) {
            const mid = (low + high) / 2;
            const pv = calculatePV(mid);

            if (Math.abs(pv - marketPrice) < tolerance) {
                ytmPeriod = mid;
                break;
            }

            // Price is inversely related to yield
            if (pv > marketPrice) {
                // Yield is too low
                low = mid;
            } else {
                // Yield is too high
                high = mid;
            }
            ytmPeriod = mid; // fallback
        }

        // Annualize YTM (Bond Equivalent Yield)
        return ytmPeriod * frequencyMultiplier * 100;
    }

    private generateCashFlowSchedule(
        faceValue: number,
        periodCoupon: number,
        totalPeriods: number,
        isSemi: boolean
    ): CashFlow[] {
        const cashFlows: CashFlow[] = [];
        let cumulativeInterest = 0;
        const startDate = new Date();

        for (let period = 1; period <= totalPeriods; period++) {
            cumulativeInterest += periodCoupon;

            // Calculate date
            const paymentDate = new Date(startDate);
            const monthsToAdd = isSemi ? 6 * period : 12 * period;
            paymentDate.setMonth(paymentDate.getMonth() + monthsToAdd);

            const isLastPeriod = period === totalPeriods;
            const remainingPrincipal = isLastPeriod ? 0 : faceValue;
            const actualCouponPayment = isLastPeriod ? periodCoupon + faceValue : periodCoupon;

            cashFlows.push({
                period,
                paymentDate: paymentDate.toLocaleDateString(),
                couponPayment: isLastPeriod ? actualCouponPayment : periodCoupon,
                cumulativeInterest,
                remainingPrincipal
            });
        }

        return cashFlows;
    }
}
