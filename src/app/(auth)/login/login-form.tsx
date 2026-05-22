'use client';

import { useState, useTransition } from 'react';
import { MailIcon } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Separator } from '@/components/ui/separator';
import { cn } from '@/lib/utils';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function GoogleGlyph() {
  return (
    <svg viewBox="0 0 18 18" aria-hidden className="size-4">
      <path
        fill="#4285F4"
        d="M17.64 9.205c0-.639-.057-1.252-.164-1.841H9v3.481h4.844a4.14 4.14 0 0 1-1.796 2.716v2.259h2.909c1.702-1.567 2.683-3.875 2.683-6.615Z"
      />
      <path
        fill="#34A853"
        d="M9 18c2.43 0 4.467-.806 5.956-2.18l-2.909-2.259c-.806.54-1.838.859-3.047.859-2.344 0-4.328-1.583-5.036-3.71H.957v2.332A9 9 0 0 0 9 18Z"
      />
      <path
        fill="#FBBC05"
        d="M3.964 10.71A5.41 5.41 0 0 1 3.682 9c0-.593.102-1.17.282-1.71V4.958H.957A9.003 9.003 0 0 0 0 9c0 1.452.348 2.827.957 4.042l3.007-2.332Z"
      />
      <path
        fill="#EA4335"
        d="M9 3.58c1.321 0 2.508.454 3.44 1.346l2.582-2.582C13.464.891 11.426 0 9 0A9 9 0 0 0 .957 4.958L3.964 7.29C4.672 5.163 6.656 3.58 9 3.58Z"
      />
    </svg>
  );
}

export function LoginForm() {
  const [email, setEmail] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  // TODO(backend): replace with magic-link server action that calls Supabase Auth.
  const handleMagicLink = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmed = email.trim();
    if (!trimmed) {
      setError('Enter your work email.');
      return;
    }
    if (!EMAIL_RE.test(trimmed)) {
      setError("That doesn't look like an email address.");
      return;
    }
    setError(null);
    startTransition(() => {
      toast.info('Magic-link wiring pending (Backend agent).');
    });
  };

  // TODO(backend): replace with Google OAuth redirect via Supabase Auth.
  const handleGoogle = () => {
    toast.info('Google sign-in wiring pending (Backend agent).');
  };

  return (
    <form onSubmit={handleMagicLink} className="flex flex-col gap-4" noValidate>
      <div className="flex flex-col gap-2">
        <Label htmlFor="email" className={cn(error && 'text-destructive')}>
          Work email
        </Label>
        <div className="relative">
          <MailIcon
            className="text-muted-foreground absolute top-1/2 left-3 size-4 -translate-y-1/2"
            aria-hidden
          />
          <Input
            id="email"
            name="email"
            type="email"
            autoComplete="email"
            required
            placeholder="you@apar.example"
            value={email}
            onChange={(event) => {
              setEmail(event.target.value);
              if (error) setError(null);
            }}
            disabled={isPending}
            aria-invalid={error ? true : undefined}
            aria-describedby={error ? 'email-error' : undefined}
            className="h-10 pl-9"
          />
        </div>
        {error ? (
          <p id="email-error" role="alert" className="text-destructive text-xs font-medium">
            {error}
          </p>
        ) : null}
      </div>
      <Button type="submit" className="h-10 w-full cursor-pointer font-medium" disabled={isPending}>
        {isPending ? 'Sending link…' : 'Email me a magic link'}
      </Button>
      <div className="relative my-1">
        <Separator />
        <span className="bg-card text-muted-foreground absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 px-2 text-[10px] tracking-widest uppercase">
          or
        </span>
      </div>
      <Button
        type="button"
        variant="outline"
        className="h-10 w-full cursor-pointer gap-2"
        onClick={handleGoogle}
      >
        <GoogleGlyph />
        Continue with Google
      </Button>
    </form>
  );
}
