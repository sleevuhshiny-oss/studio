'use server';

/**
 * @fileOverview Fixed Deposit Maturity Amount Calculator AI agent.
 *
 * - calculateMaturityAmount - A function that handles the fixed deposit maturity amount calculation process.
 * - CalculateMaturityAmountInput - The input type for the calculateMaturityAmount function.
 * - CalculateMaturityAmountOutput - The return type for the calculateMaturityAmount function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const CalculateMaturityAmountInputSchema = z.object({
  principal: z.number().describe('The initial fixed deposit amount.'),
  interestRate: z.number().describe('The annual interest rate (as a decimal, e.g., 0.05 for 5%).'),
  years: z.number().describe('The investment period in years.'),
  months: z.number().describe('The investment period in months.'),
  compoundingFrequency: z
    .enum(['monthly', 'quarterly', 'annually'])
    .describe('The compounding frequency of the interest.'),
});
export type CalculateMaturityAmountInput = z.infer<typeof CalculateMaturityAmountInputSchema>;

const CalculateMaturityAmountOutputSchema = z.object({
  maturityAmount: z.number().describe('The calculated maturity amount.'),
  totalInterest: z.number().describe('The total interest earned over the investment period.'),
});
export type CalculateMaturityAmountOutput = z.infer<typeof CalculateMaturityAmountOutputSchema>;

export async function calculateMaturityAmount(
  input: CalculateMaturityAmountInput
): Promise<CalculateMaturityAmountOutput> {
  return calculateMaturityAmountFlow(input);
}

const calculateMaturityAmountFlow = ai.defineFlow(
  {
    name: 'calculateMaturityAmountFlow',
    inputSchema: CalculateMaturityAmountInputSchema,
    outputSchema: CalculateMaturityAmountOutputSchema,
  },
  async input => {
    const {principal, interestRate, years, months, compoundingFrequency} = input;

    const totalMonths = years * 12 + months;
    let n;
    switch (compoundingFrequency) {
      case 'monthly':
        n = 12;
        break;
      case 'quarterly':
        n = 4;
        break;
      case 'annually':
        n = 1;
        break;
    }

    const ratePerPeriod = interestRate / n;
    const numberOfPeriods = n * (totalMonths / 12);
    const maturityAmount = principal * Math.pow(1 + ratePerPeriod, numberOfPeriods);
    const totalInterest = maturityAmount - principal;

    return {
      maturityAmount: parseFloat(maturityAmount.toFixed(2)),
      totalInterest: parseFloat(totalInterest.toFixed(2)),
    };
  }
);
