import FdCalculator from '@/app/components/fd-calculator';

export default function Home() {
  return (
    <main className="flex flex-col items-center justify-center min-h-screen p-4 sm:p-6 lg:p-8">
      <div className="w-full max-w-6xl mx-auto">
        <header className="text-center mb-8 md:mb-12">
          <h1 className="font-headline text-3xl md:text-5xl font-bold text-primary">
            FD Navigator
          </h1>
          <p className="mt-2 text-md md:text-lg text-muted-foreground">
            Your smart fixed deposit calculator.
          </p>
        </header>
        <FdCalculator />
      </div>
    </main>
  );
}
