'use client';

import * as React from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import {
  Calculator,
  CalendarDays,
  Landmark,
  Loader2,
  Percent,
  PieChartIcon,
  Repeat,
  RotateCcw,
} from 'lucide-react';
import { Pie, PieChart, ResponsiveContainer } from 'recharts';

import { calculateMaturityAmount } from '@/ai/flows/calculate-maturity-amount';
import type { CalculateMaturityAmountOutput } from '@/ai/flows/calculate-maturity-amount';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from '@/components/ui/chart';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { useToast } from '@/hooks/use-toast';

const formSchema = z.object({
  principal: z.coerce
    .number({ invalid_type_error: 'Please enter a valid amount.' })
    .min(1000, { message: 'Principal must be at least ₹1,000.' })
    .max(10000000, { message: 'Principal cannot exceed ₹1,00,00,000.' }),
  interestRate: z.coerce
    .number({ invalid_type_error: 'Please enter a valid rate.' })
    .min(1, { message: 'Interest rate must be at least 1%.' })
    .max(25, { message: 'Interest rate cannot exceed 25%.' }),
  years: z.coerce
    .number({ invalid_type_error: 'Please enter valid years.' })
    .int()
    .min(0, { message: 'Years cannot be negative.' })
    .max(50, { message: 'Years cannot exceed 50.' }),
  months: z.coerce
    .number({ invalid_type_error: 'Please enter valid months.' })
    .int()
    .min(0, { message: 'Months cannot be negative.' })
    .max(11, { message: 'Months must be less than 12.' }),
  compoundingFrequency: z.enum(['monthly', 'quarterly', 'annually'], {
    required_error: 'You need to select a compounding frequency.',
  }),
}).refine(data => data.years > 0 || data.months > 0, {
  message: "Investment period must be at least 1 month.",
  path: ["years"],
});

type ResultState = (CalculateMaturityAmountOutput & { principal: number }) | null;

export default function FdCalculator() {
  const [result, setResult] = React.useState<ResultState>(null);
  const [isSubmitting, setIsSubmitting] = React.useState(false);
  const { toast } = useToast();

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      principal: 50000,
      interestRate: 6.5,
      years: 5,
      months: 0,
      compoundingFrequency: 'quarterly',
    },
  });

  async function onSubmit(values: z.infer<typeof formSchema>) {
    setIsSubmitting(true);
    setResult(null);
    try {
      const res = await calculateMaturityAmount({
        principal: values.principal,
        interestRate: values.interestRate / 100,
        years: values.years,
        months: values.months,
        compoundingFrequency: values.compoundingFrequency,
      });
      setResult({ ...res, principal: values.principal });
    } catch (error) {
      console.error('Calculation failed:', error);
      toast({
        variant: 'destructive',
        title: 'Calculation Error',
        description: 'Could not calculate the maturity amount. Please try again later.',
      });
    } finally {
      setIsSubmitting(false);
    }
  }

  function handleClear() {
    form.reset();
    setResult(null);
  }

  const formatCurrency = (amount: number) =>
    new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(amount);

  const chartData = result
    ? [
        { name: 'Principal', value: result.principal, fill: 'var(--color-principal)' },
        { name: 'Interest', value: result.totalInterest, fill: 'var(--color-interest)' },
      ]
    : [];

  const chartConfig = {
    principal: { label: 'Principal', color: 'hsl(var(--secondary))' },
    interest: { label: 'Interest', color: 'hsl(var(--primary))' },
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-5 gap-8 items-start">
      <Card className="lg:col-span-3 shadow-lg">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Calculator className="w-6 h-6" />
            FD Calculator
          </CardTitle>
          <CardDescription>Enter your investment details below.</CardDescription>
        </CardHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)}>
            <CardContent className="grid gap-6">
              <FormField
                control={form.control}
                name="principal"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Investment Amount</FormLabel>
                    <FormControl>
                      <div className="relative">
                        <Landmark className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                        <Input type="number" placeholder="e.g., 50000" className="pl-10" {...field} />
                      </div>
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="interestRate"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Interest Rate (% p.a.)</FormLabel>
                    <FormControl>
                      <div className="relative">
                        <Percent className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                        <Input type="number" step="0.01" placeholder="e.g., 6.5" className="pl-10" {...field} />
                      </div>
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <div>
                <FormLabel>Investment Period</FormLabel>
                <div className="grid grid-cols-2 gap-4 mt-2">
                  <FormField
                    control={form.control}
                    name="years"
                    render={({ field }) => (
                      <FormItem>
                        <FormControl>
                          <div className="relative">
                            <CalendarDays className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                            <Input type="number" placeholder="Years" className="pl-10" {...field} />
                          </div>
                        </FormControl>
                         <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="months"
                    render={({ field }) => (
                      <FormItem>
                        <FormControl>
                          <div className="relative">
                            <CalendarDays className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                            <Input type="number" placeholder="Months" className="pl-10" {...field} />
                          </div>
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
              </div>
              <FormField
                control={form.control}
                name="compoundingFrequency"
                render={({ field }) => (
                  <FormItem className="space-y-3">
                    <FormLabel className="flex items-center gap-2"><Repeat className="w-4 h-4" />Compounding Frequency</FormLabel>
                    <FormControl>
                      <RadioGroup
                        onValueChange={field.onChange}
                        defaultValue={field.value}
                        className="flex flex-col sm:flex-row gap-4"
                      >
                        <FormItem className="flex items-center space-x-3 space-y-0">
                          <FormControl>
                            <RadioGroupItem value="monthly" />
                          </FormControl>
                          <FormLabel className="font-normal">Monthly</FormLabel>
                        </FormItem>
                        <FormItem className="flex items-center space-x-3 space-y-0">
                          <FormControl>
                            <RadioGroupItem value="quarterly" />
                          </FormControl>
                          <FormLabel className="font-normal">Quarterly</FormLabel>
                        </FormItem>
                        <FormItem className="flex items-center space-x-3 space-y-0">
                          <FormControl>
                            <RadioGroupItem value="annually" />
                          </FormControl>
                          <FormLabel className="font-normal">Annually</FormLabel>
                        </FormItem>
                      </RadioGroup>
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </CardContent>
            <CardFooter className="flex justify-end gap-4">
              <Button type="button" variant="outline" onClick={handleClear}>
                <RotateCcw />
                Clear
              </Button>
              <Button type="submit" disabled={isSubmitting}>
                {isSubmitting ? <Loader2 className="animate-spin" /> : <Calculator />}
                Calculate
              </Button>
            </CardFooter>
          </form>
        </Form>
      </Card>

      <Card className="lg:col-span-2 shadow-lg sticky top-8">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <PieChartIcon className="w-6 h-6" />
            Summary
          </CardTitle>
          <CardDescription>
            {result ? 'Here is your investment breakdown.' : 'Your results will be displayed here.'}
          </CardDescription>
        </CardHeader>
        <CardContent>
          {isSubmitting ? (
            <div className="flex items-center justify-center h-80">
              <Loader2 className="w-12 h-12 text-primary animate-spin" />
            </div>
          ) : result ? (
            <div className="flex flex-col gap-6">
              <ChartContainer config={chartConfig} className="mx-auto aspect-square h-48">
                <ResponsiveContainer>
                  <PieChart>
                    <ChartTooltip
                      cursor={false}
                      content={<ChartTooltipContent hideLabel indicator="dot" />}
                    />
                    <Pie data={chartData} dataKey="value" nameKey="name" innerRadius={60} strokeWidth={5}>
                      {chartData.map((entry) => (
                        <Pie dataKey="value" key={entry.name} fill={entry.fill} />
                      ))}
                    </Pie>
                  </PieChart>
                </ResponsiveContainer>
              </ChartContainer>

              <div className="flex flex-col gap-4 text-sm">
                <div className="flex justify-between items-center bg-muted/50 p-3 rounded-lg">
                  <span className="text-muted-foreground">Invested Amount</span>
                  <span className="font-semibold text-lg">{formatCurrency(result.principal)}</span>
                </div>
                <div className="flex justify-between items-center bg-muted/50 p-3 rounded-lg">
                  <span className="text-muted-foreground">Total Interest</span>
                  <span className="font-semibold text-lg">{formatCurrency(result.totalInterest)}</span>
                </div>
                <div className="flex justify-between items-center bg-primary/10 p-4 rounded-lg">
                  <span className="text-primary font-bold">Maturity Amount</span>
                  <span className="font-bold text-xl text-primary">{formatCurrency(result.maturityAmount)}</span>
                </div>
              </div>
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center h-80 text-center text-muted-foreground bg-muted/30 rounded-lg">
              <PieChartIcon className="w-16 h-16 mb-4" />
              <p>Enter your details and click 'Calculate'</p>
              <p>to see your FD returns.</p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
