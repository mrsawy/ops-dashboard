'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { RadioTower } from 'lucide-react';
import { useForm } from 'react-hook-form';
import {
  Alert,
  AlertDescription,
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  Input,
  Label,
  ThemeToggle,
} from '@/shared/ui';
import { useSignIn } from '../../hooks/use-sign-in.hook';
import { useIsSigningOut } from '../../hooks/use-sign-out.hook';
import { signInSchema, type SignInValues } from './sign-in.schema';

export interface DemoAccount extends SignInValues {
  label: string;
}

interface SignInViewProps {
  returnPath: string;
  hasExpired: boolean;
  /** Seeded test accounts. The first one fills in the form. Empty outside a demo. */
  demoAccounts: DemoAccount[];
}

export function SignInView({ returnPath, hasExpired, demoAccounts }: SignInViewProps) {
  const { mutate, error, isPending, isSuccess } = useSignIn(returnPath);
  const isSigningOut = useIsSigningOut();
  const [first] = demoAccounts;
  const { register, handleSubmit, reset, formState } = useForm<SignInValues>({
    resolver: zodResolver(signInSchema),
    defaultValues: { email: first?.email ?? '', password: first?.password ?? '' },
  });
  const { errors } = formState;
  const isBusy = isPending || isSuccess || isSigningOut;

  return (
    <main className="relative flex min-h-svh flex-col items-center justify-center gap-6 bg-muted p-6">
      <div className="absolute top-4 right-4">
        <ThemeToggle />
      </div>
      <div className="flex w-full max-w-sm flex-col gap-6">
        <div className="flex items-center gap-2 self-center font-medium">
          <span className="flex size-6 items-center justify-center rounded-md bg-primary text-primary-foreground">
            <RadioTower aria-hidden className="size-4" />
          </span>
          Operations Dashboard
        </div>
        {hasExpired && (
          <Alert>
            <AlertDescription>Your session has ended. Sign in to continue.</AlertDescription>
          </Alert>
        )}
        <Card>
          <CardHeader className="text-center">
            <CardTitle className="text-xl">
              <h1>Sign in</h1>
            </CardTitle>
            <CardDescription>Monitor requests and providers</CardDescription>
          </CardHeader>
          <CardContent>
            {/* POST keeps the password out of the address if the form is sent before React is ready. */}
            <form
              method="post"
              noValidate
              className="flex flex-col gap-5"
              onSubmit={(event) => void handleSubmit((values) => mutate(values))(event)}
            >
              <div className="grid gap-2">
                <Label htmlFor="email">Email</Label>
                <Input
                  id="email"
                  type="email"
                  autoComplete="username"
                  aria-invalid={Boolean(errors.email)}
                  aria-describedby={errors.email && 'email-error'}
                  {...register('email')}
                />
                {errors.email && (
                  <p id="email-error" className="text-sm text-destructive">
                    {errors.email.message}
                  </p>
                )}
              </div>
              <div className="grid gap-2">
                <Label htmlFor="password">Password</Label>
                <Input
                  id="password"
                  type="password"
                  autoComplete="current-password"
                  aria-invalid={Boolean(errors.password)}
                  aria-describedby={errors.password && 'password-error'}
                  {...register('password')}
                />
                {errors.password && (
                  <p id="password-error" className="text-sm text-destructive">
                    {errors.password.message}
                  </p>
                )}
              </div>
              {error && (
                <p role="alert" className="text-sm text-destructive">
                  {error.message}
                </p>
              )}
              <Button type="submit" disabled={isBusy}>
                {isBusy ? 'One moment…' : 'Sign in'}
              </Button>
            </form>
          </CardContent>
        </Card>
        {demoAccounts.length > 0 && (
          <section aria-label="Test accounts" className="rounded-xl border bg-card p-4 text-sm">
            <p className="mb-2 font-medium">Test accounts (made-up data)</p>
            <ul className="grid gap-2">
              {demoAccounts.map(({ label, email, password }) => (
                <li key={email} className="flex items-center justify-between gap-2">
                  <span className="min-w-0">
                    <span className="block">{label}</span>
                    <span className="block truncate text-xs text-muted-foreground">{email}</span>
                  </span>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    aria-label={`Fill in ${label}`}
                    onClick={() => reset({ email, password })}
                  >
                    Fill in
                  </Button>
                </li>
              ))}
            </ul>
          </section>
        )}
      </div>
    </main>
  );
}
