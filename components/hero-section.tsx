'use client';

import { useState } from 'react';
import Link from 'next/link';
import { ArrowRight, Check, Loader2, Shield, Sparkles } from 'lucide-react';
import { Button } from '@/components/ui/button';
import type { User } from '@/lib/supabase/types';

const included = [
  'Email and Google sign-in',
  'Stripe one-time payments',
  'Postgres with row level security',
  'Responsive UI components',
  'TypeScript and Next.js',
];

interface HeroSectionProps {
  user: User | null;
  needsAccess?: boolean;
}

export function HeroSection({ user, needsAccess = false }: HeroSectionProps) {
  if (user?.has_access) {
    return (
      <HeroShell>
        <div className="text-center max-w-3xl mx-auto">
          <div className="badge badge-success mb-8">
            <Shield className="w-4 h-4 mr-2" />
            Access granted
          </div>
          <Title first="Welcome" second="back" />
          <p className="text-xl text-muted-foreground mb-10">Your account has full access to the app.</p>
          <Button asChild size="lg" className="gradient-bg hover-lift">
            <Link href="/app">
              Go to the app
              <ArrowRight className="ml-2 h-5 w-5" />
            </Link>
          </Button>
        </div>
      </HeroShell>
    );
  }

  if (user) {
    return (
      <HeroShell>
        <div className="text-center max-w-3xl mx-auto">
          <div className="badge badge-primary mb-8">
            <Sparkles className="w-4 h-4 mr-2" />
            {needsAccess ? 'Access required' : 'Almost there'}
          </div>
          <Title first="Unlock" second="the app" />
          <p className="text-xl text-muted-foreground mb-10">
            {needsAccess
              ? 'The app is for paying users. Complete checkout to continue.'
              : 'Your account is ready. Complete checkout to get access.'}
          </p>
        </div>
        <div className="max-w-md mx-auto">
          <PricingCard signedIn />
        </div>
      </HeroShell>
    );
  }

  return (
    <HeroShell>
      <div className="grid lg:grid-cols-2 gap-12 items-center">
        <div className="text-center lg:text-left">
          <div className="badge badge-primary mb-8">
            <Sparkles className="w-4 h-4 mr-2" />
            Free and open source
          </div>
          <Title first="Build your" second="SaaS faster" />
          <p className="text-xl text-muted-foreground mb-8">
            Start from working authentication, payments and database security, in a codebase small enough for an AI
            assistant to understand.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center lg:justify-start">
            <Button asChild size="lg" className="gradient-bg hover-lift">
              <Link href="/sign-up">
                Try the demo
                <ArrowRight className="ml-2 h-5 w-5" />
              </Link>
            </Button>
            <Button asChild variant="outline" size="lg">
              <Link href="#features">See what&apos;s included</Link>
            </Button>
          </div>
        </div>
        <PricingCard />
      </div>
    </HeroShell>
  );
}

function HeroShell({ children }: { children: React.ReactNode }) {
  return (
    <section className="relative min-h-[calc(100dvh-4.5rem)] flex items-center overflow-hidden">
      <div className="absolute inset-0" aria-hidden="true">
        <div className="absolute top-1/4 right-1/3 w-96 h-96 rounded-full bg-primary/15 blur-3xl animate-float" />
        <div className="absolute bottom-1/4 left-1/3 w-80 h-80 rounded-full bg-primary/20 blur-3xl animate-float" />
      </div>
      <div className="relative w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 animate-slide-up">{children}</div>
    </section>
  );
}

function Title({ first, second }: { first: string; second: string }) {
  return (
    <h1 className="text-5xl md:text-7xl font-bold text-foreground mb-6 leading-tight">
      {first}
      <span className="block gradient-text">{second}</span>
    </h1>
  );
}

// Example pricing. Change the price here and STRIPE_PRICE_ID together.
function PricingCard({ signedIn = false }: { signedIn?: boolean }) {
  return (
    <div className="bg-background rounded-lg shadow-2xl border border-border overflow-hidden">
      <h2 className="gradient-bg text-primary-foreground px-6 py-4 text-lg font-semibold text-center">
        Example pricing
      </h2>
      <div className="p-6">
        <p className="text-center mb-6 text-4xl font-bold text-foreground">
          $49<span className="text-lg font-normal text-muted-foreground"> one-time</span>
        </p>
        <ul className="space-y-3 mb-6">
          {included.map((feature) => (
            <li key={feature} className="flex items-center text-sm text-muted-foreground">
              <Check className="w-4 h-4 mr-3 flex-shrink-0 text-primary" />
              {feature}
            </li>
          ))}
        </ul>
        {signedIn ? (
          <CheckoutButton />
        ) : (
          <Button asChild size="lg" className="w-full gradient-bg">
            <Link href="/sign-up">Create an account</Link>
          </Button>
        )}
      </div>
    </div>
  );
}

function CheckoutButton() {
  const [pending, setPending] = useState(false);
  const [error, setError] = useState('');

  const handleCheckout = async () => {
    setPending(true);
    setError('');
    try {
      const response = await fetch('/api/stripe/checkout', { method: 'POST' });
      const data = await response.json();

      if (response.status === 401) {
        window.location.href = data.redirectTo || '/sign-in';
        return;
      }
      if (!response.ok || !data.checkoutUrl) {
        throw new Error(data.error || 'No checkout URL received');
      }
      window.location.href = data.checkoutUrl;
    } catch (error) {
      console.error('Checkout error:', error);
      setError('Could not start checkout. Please try again.');
      setPending(false);
    }
  };

  return (
    <>
      <Button onClick={handleCheckout} disabled={pending} size="lg" className="w-full gradient-bg">
        {pending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
        Get access
      </Button>
      {error && <p role="alert" className="mt-3 text-sm text-center text-destructive">{error}</p>}
    </>
  );
}
