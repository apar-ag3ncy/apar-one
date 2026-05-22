import type { Metadata } from 'next';
import { ShieldCheckIcon } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { LoginForm } from './login-form';

export const metadata: Metadata = {
  title: 'Sign in · Apār Dashboard',
};

export default function LoginPage() {
  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col items-center gap-3 text-center">
        {/* Apār wordmark — Khand, red, uppercase, matching the menu-bar wordmark
            in the Apār One desktop mock. */}
        <div className="font-display text-primary text-[44px] leading-none font-bold uppercase tracking-[0.04em]">
          Apār
        </div>
        <p className="text-muted-foreground text-xs tracking-[0.12em] uppercase">Operations</p>
      </div>

      <Card className="border-border bg-card shadow-[0_18px_38px_-16px_rgba(20,8,4,0.18),0_4px_12px_-4px_rgba(20,8,4,0.08)]">
        <CardHeader className="space-y-1.5 pb-4 text-center">
          <CardTitle className="font-display text-xl">Welcome back</CardTitle>
          <CardDescription className="text-xs">
            Sign in to continue. We&apos;ll email you a one-time link.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <LoginForm />
        </CardContent>
      </Card>

      <div className="text-muted-foreground flex items-center justify-center gap-1.5 text-[11px]">
        <ShieldCheckIcon
          className="size-3.5 text-[color:var(--apar-green)]"
          aria-hidden
        />
        <span>Encrypted in transit · KYC stored in restricted bucket</span>
      </div>
    </div>
  );
}
