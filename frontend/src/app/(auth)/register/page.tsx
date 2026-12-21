'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Eye, EyeOff, Loader2, CheckCircle2, XCircle } from 'lucide-react';
import { motion } from 'framer-motion';
import { toast } from 'sonner';

import { authApi } from '@/lib/api';
import type { ApiError } from '@/lib/api';
import { TurnstileWidget } from '@/components/TurnstileWidget';
import { NutDangNhapMxh } from '@/components/auth/NutDangNhapMxh';
import { Button, Card, Input } from '@/components/ui';
import { duongQuayVe, kemQuayVe } from '@/lib/duongQuayVe';
import { useTranslation } from '@/context/LocaleContext';

const registerSchema = z
  .object({
    username: z
      .string()
      .min(3, 'Username must be at least 3 characters')
      .max(50, 'Username max 50 characters')
      .regex(/^[a-zA-Z0-9_]+$/, 'Username can only contain letters, numbers and underscore'),
    email: z.string().email('Invalid email address'),
    fullName: z.string().optional(),
    password: z
      .string()
      .min(12, 'Password must be at least 12 characters')
      .max(100, 'Password max 100 characters')
      .regex(/[A-Z]/, 'Password must contain at least 1 uppercase letter')
      .regex(/[a-z]/, 'Password must contain at least 1 lowercase letter')
      .regex(/[0-9]/, 'Password must contain at least 1 number')
      .regex(/[^A-Za-z0-9]/, 'Password must contain at least 1 special character'),
    confirmPassword: z.string(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: 'Passwords do not match',
    path: ['confirmPassword'],
  });

type RegisterForm = z.infer<typeof registerSchema>;

export default function RegisterPage() {
  const router = useRouter();
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [backendError, setBackendError] = useState('');
  const [registeredEmail, setRegisteredEmail] = useState('');
  const { locale } = useTranslation();
  const [quayVe, setQuayVe] = useState<string | null>(null);
  useEffect(() => setQuayVe(duongQuayVe(new URLSearchParams(window.location.search))), []);

  // ─── CAPTCHA state ────────────────────────────────────────
  const [captchaSiteKey, setCaptchaSiteKey] = useState<string | null>(null);
  const [captchaEnabled, setCaptchaEnabled] = useState(false);
  const [captchaToken, setCaptchaToken] = useState<string>('');
  const [captchaError, setCaptchaError] = useState(false);

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm<RegisterForm>({
    resolver: zodResolver(registerSchema),
    mode: 'onBlur',
  });

  const password = watch('password');

  const passwordChecks = [
    { label: 'At least 12 characters', ok: !!(password && password.length >= 12) },
    { label: 'Contains uppercase letter (A-Z)', ok: !!(password && /[A-Z]/.test(password)) },
    { label: 'Contains lowercase letter (a-z)', ok: !!(password && /[a-z]/.test(password)) },
    { label: 'Contains a number (0-9)', ok: !!(password && /[0-9]/.test(password)) },
    { label: 'Contains a special character (!@#$...)', ok: !!(password && /[^A-Za-z0-9]/.test(password)) },
  ];

  const allChecksPassed = passwordChecks.every((c) => c.ok);
  // CAPTCHA is soft on this route — backend accepts a missing token
  // and relies on the email-OTP step for the real anti-abuse check.
  // Don't gate the submit button on the widget (which may never load
  // on networks blocking challenges.cloudflare.com).
  const captchaReady = true;

  // Fetch CAPTCHA config once on mount. If disabled on backend, we just
  // skip the widget entirely so the form still works in dev / local.
  useEffect(() => {
    let cancelled = false;
    authApi
      .getCaptchaConfig()
      .then((cfg) => {
        if (cancelled) return;
        setCaptchaEnabled(!!cfg?.enabled);
        setCaptchaSiteKey(cfg?.siteKey ?? null);
      })
      .catch(() => {
        if (!cancelled) {
          setCaptchaEnabled(false);
          setCaptchaSiteKey(null);
        }
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const onSubmit = async (data: RegisterForm) => {
    setIsLoading(true);
    setBackendError('');
    try {
      // Go through /api/auth/register (Next.js route handler) so the
      // backend_token httpOnly cookie is set. Going through
      // authApi.register() directly would succeed at the API level
      // but leave the cookie empty, breaking every subsequent
      // authenticated call (e.g. enrolling in a free course).
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          username: data.username,
          email: data.email,
          password: data.password,
          fullName: data.fullName || undefined,
          captchaToken: captchaEnabled ? captchaToken : undefined,
        }),
      });
      const json = await res.json().catch(() => null);
      if (!res.ok || !json?.success) {
        const msg = json?.message || 'Something went wrong. Please try again.';
        setBackendError(msg);
        toast.error(msg);
        return;
      }
      setRegisteredEmail(data.email);
      toast.success('Account created! Check your email to verify.');
    } catch (err: unknown) {
      const error = err as ApiError;
      const msg = error.userFriendlyMessage || 'Something went wrong. Please try again.';
      setBackendError(msg);
      toast.error(msg);
    } finally {
      setIsLoading(false);
    }
  };

  // ─── After successful registration: redirect to OTP verification ───
  if (registeredEmail) {
    // Use replace to allow back-button to skip this state
    if (typeof window !== 'undefined') {
      router.replace(`/verify-otp?email=${encodeURIComponent(registeredEmail)}&resend=1${quayVe ? `&callbackUrl=${encodeURIComponent(quayVe)}` : ''}`);
    }
    return (
      <div className="min-h-screen bg-ct-canvas flex items-center justify-center px-4 py-12">
        <Loader2 className="w-8 h-8 text-ct-accent animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-ct-canvas flex items-center justify-center px-4 py-12">
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.2 }}
        className="w-full max-w-[400px]"
      >
        {/* Logo */}
        <div className="text-center mb-8">
          <Link href="/" className="inline-block">
            <img
              src="/images/avatar.png"
              alt="CuongThai"
              className="w-12 h-12 mx-auto rounded-ct-md ring-1 ring-ct-border object-cover mb-4"
            />
          </Link>
          <h1 className="font-ct-heading text-ct-h2 text-ct-text">
            Create Account
          </h1>
          <p className="text-ct-sm text-ct-text-2 mt-2">
            Join the CuongThai community today
          </p>
        </div>

        {/* Form Card */}
        <Card padding="none" className="p-6 sm:p-8">
          {/* Đặt trước cả biểu mẫu lẫn nút Google/GitHub/Apple: áp cho mọi cách đăng ký. */}
          <p className="mb-5 text-ct-xs text-ct-text-2">
            {locale === 'en' ? 'By signing up, with the form or with Google, GitHub or Apple, you agree to the ' : 'Bằng việc đăng ký, qua biểu mẫu hay Google, GitHub, Apple, bạn đồng ý với '}
            <Link href="/dieu-khoan-su-dung" target="_blank" className="text-ct-accent-text underline underline-offset-4">
              {locale === 'en' ? 'Terms of use' : 'Điều khoản sử dụng'}
            </Link>
            {locale === 'en' ? ' and the ' : ' và '}
            <Link href="/chinh-sach-bao-mat" target="_blank" className="text-ct-accent-text underline underline-offset-4">
              {locale === 'en' ? 'Privacy policy' : 'Chính sách bảo mật'}
            </Link>
            .
          </p>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
            {/* Backend error banner */}
            {backendError && (
              <div className="bg-ct-danger-bg text-ct-danger border border-transparent rounded-ct-sm px-4 py-3 text-ct-sm">
                {backendError}
              </div>
            )}

            {/* Username */}
            <Input
              label="Username"
              type="text"
              placeholder="cuongthai"
              autoComplete="username"
              error={errors.username?.message}
              {...register('username')}
            />

            {/* Email */}
            <Input
              label="Email"
              type="email"
              placeholder="you@example.com"
              autoComplete="email"
              error={errors.email?.message}
              {...register('email')}
            />

            {/* Full Name */}
            <Input
              label="Full Name (optional)"
              type="text"
              placeholder="John Doe"
              autoComplete="name"
              {...register('fullName')}
            />

            {/* Password */}
            <div>
              <Input
                label="Password"
                type={showPassword ? 'text' : 'password'}
                placeholder="Create a strong password"
                autoComplete="new-password"
                error={errors.password?.message}
                className="pr-12"
                rightSlot={
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    className="-mr-2 inline-flex h-10 w-10 items-center justify-center rounded-ct-sm text-ct-text-3 hover:text-ct-text transition-colors ct-focus"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                }
                {...register('password')}
              />
              {/* Password strength hints */}
              {password && (
                <div className="mt-2 space-y-1">
                  {passwordChecks.map((check, i) => (
                    <div key={i} className="flex items-center gap-2 text-ct-xs">
                      {check.ok ? (
                        <CheckCircle2 className="w-3.5 h-3.5 text-ct-success shrink-0" />
                      ) : (
                        <XCircle className="w-3.5 h-3.5 text-ct-text-3 shrink-0" />
                      )}
                      <span className={check.ok ? 'text-ct-success' : 'text-ct-text-3'}>
                        {check.label}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Confirm Password */}
            <Input
              label="Confirm Password"
              type={showConfirm ? 'text' : 'password'}
              placeholder="Re-enter your password"
              autoComplete="new-password"
              error={errors.confirmPassword?.message}
              className="pr-12"
              rightSlot={
                <button
                  type="button"
                  onClick={() => setShowConfirm(!showConfirm)}
                  aria-label={showConfirm ? 'Hide password' : 'Show password'}
                  className="-mr-2 inline-flex h-10 w-10 items-center justify-center rounded-ct-sm text-ct-text-3 hover:text-ct-text transition-colors ct-focus"
                >
                  {showConfirm ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              }
              {...register('confirmPassword')}
            />

            {/* CAPTCHA — Cloudflare Turnstile (only rendered if backend has it enabled) */}
            {captchaEnabled && captchaSiteKey && (
              <div className="flex justify-center">
                <TurnstileWidget
                  siteKey={captchaSiteKey}
                  theme="dark"
                  onVerify={(token) => { setCaptchaToken(token); setCaptchaError(false); }}
                  onError={() => { setCaptchaToken(''); setCaptchaError(true); }}
                  onExpire={() => { setCaptchaToken(''); }}
                />
              </div>
            )}
            {captchaError && (
              <p className="text-ct-danger text-ct-sm text-center">
                CAPTCHA verification failed. Please try again.
              </p>
            )}

            {/* Submit */}
            <Button
              type="submit"
              variant="primary"
              size="lg"
              fullWidth
              loading={isLoading}
              disabled={!allChecksPassed || !captchaReady}
            >
              {isLoading ? 'Creating account...' : 'Create Account'}
            </Button>
          </form>

          {/* Đăng ký bằng Google/GitHub/Apple — cùng một luồng với đăng nhập: lần đầu tạo
              tài khoản, email đã có tài khoản thì gắn nhà cung cấp vào tài khoản đó. */}
          <div className="relative my-6">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-ct-border" />
            </div>
            <div className="relative flex justify-center">
              <span className="bg-ct-surface px-3 text-ct-xs text-ct-text-3">or sign up with</span>
            </div>
          </div>

          <NutDangNhapMxh callbackUrl={() => kemQuayVe('/oauth-callback', quayVe, 'redirect')} />

          {/* Footer */}
          <p className="text-center text-ct-text-2 text-ct-sm mt-6">
            Already have an account?{' '}
            <Link
              href={kemQuayVe('/login', quayVe)}
              className="text-ct-accent-text hover:underline underline-offset-4 font-medium"
            >
              Sign In
            </Link>
          </p>
        </Card>

        <p className="text-center mt-6">
          <Link href="/" className="text-ct-sm text-ct-text-3 hover:text-ct-text transition-colors">
            ← Back to Home
          </Link>
        </p>
      </motion.div>
    </div>
  );
}
