'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Mail, ArrowLeft, Loader2, Clock, Send, KeyRound } from 'lucide-react';
import { motion } from 'framer-motion';
import { authApi } from '@/lib/api';
import { TurnstileWidget } from '@/components/TurnstileWidget';
import { toast } from 'sonner';
import { OtpInput } from '@/components/OtpInput';
import { useTranslation } from '@/context/LocaleContext';
import { CHU_QUEN_MK, loiApi, loiMatKhau } from './chu';

const schema = z.object({
  // Thông điệp là KHOÁ trong bảng chữ — dịch lúc hiện, để đổi ngôn ngữ thì lỗi đang hiện đổi theo.
  email: z.string().min(1, 'emailTrong').email('emailSai'),
});

type FormData = z.infer<typeof schema>;

type Stage = 'email' | 'otp' | 'newpass' | 'success';

export function ForgotPasswordForm() {
  const router = useRouter();
  const { locale } = useTranslation();
  const t = CHU_QUEN_MK[locale];
  const [stage, setStage] = useState<Stage>('email');
  const [email, setEmail] = useState('');
  const [code, setCode] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [countdown, setCountdown] = useState(0);
  const [resendCount, setResendCount] = useState(0);
  const [error, setError] = useState('');

  const [captchaSiteKey, setCaptchaSiteKey] = useState<string | null>(null);
  const [captchaEnabled, setCaptchaEnabled] = useState(false);
  const [captchaToken, setCaptchaToken] = useState<string>('');
  const [captchaError, setCaptchaError] = useState(false);

  const { register, handleSubmit, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(schema),
  });

  useEffect(() => {
    if (countdown <= 0) return;
    const timer = setTimeout(() => setCountdown((c) => c - 1), 1000);
    return () => clearTimeout(timer);
  }, [countdown]);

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

  const captchaReady = !captchaEnabled || captchaToken.length > 0;

  const onSubmitEmail = async (data: FormData) => {
    setIsLoading(true);
    setError('');
    try {
      const res = await authApi.forgotPassword(data.email, captchaEnabled ? captchaToken : undefined);
      setEmail(data.email);
      const ttl = (res.data as { ttl?: number })?.ttl ?? 600;
      setCountdown(ttl);
      setStage('otp');
      toast.success(t.daGui(data.email));
    } catch (err: unknown) {
      setError(loiApi(t, err, t.loiGui).cau);
    } finally {
      setIsLoading(false);
    }
  };

  const handleResend = async () => {
    if (countdown > 0 || resendCount >= 3 || !email) return;
    setIsLoading(true);
    try {
      const res = await authApi.forgotPassword(email, captchaEnabled ? captchaToken : undefined);
      const ttl = (res.data as { ttl?: number })?.ttl ?? 600;
      setCountdown(ttl);
      setResendCount((c) => c + 1);
      toast.success(t.daGuiLai);
    } catch (err: unknown) {
      toast.error(loiApi(t, err, t.loiGui).cau);
    } finally {
      setIsLoading(false);
    }
  };

  const handleOtpComplete = (otp: string) => {
    if (otp.length === 6) {
      setCode(otp);
      setStage('newpass');
    }
  };

  const onSubmitNewPassword = async () => {
    setError('');

    const loi = loiMatKhau(newPassword, confirmPassword);
    if (loi) { setError(t.loiMk[loi]); return; }

    setIsLoading(true);
    try {
      await authApi.resetPasswordOtp({ email, code, newPassword });
      setStage('success');
      toast.success(t.daDatLai);
      setTimeout(() => router.push('/login'), 3000);
    } catch (err: unknown) {
      const { cau, maSai } = loiApi(t, err, t.loiDatLai);
      setError(cau);
      if (maSai) {
        setStage('otp');
        setCode('');
      }
    } finally {
      setIsLoading(false);
    }
  };

  const formatCountdown = (s: number) => {
    const m = Math.floor(s / 60);
    const sec = s % 60;
    return `${m}:${sec.toString().padStart(2, '0')}`;
  };

  return (
    <div className="min-h-screen bg-[var(--bg-primary)] flex items-center justify-center px-4 py-8">
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-amber-500/10 rounded-full blur-[150px]" />
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-red-500/10 rounded-full blur-[150px]" />
      </div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="relative w-full max-w-md"
      >
        <div className="text-center mb-8">
          <Link href="/" className="inline-block">
            <img src="/images/avatar.png" alt="CuongHoang" className="w-16 h-16 mx-auto rounded-2xl object-cover mb-4" />
          </Link>
          <h1 className="text-3xl font-heading font-bold text-text-primary">
            {stage === 'success' ? t.xong : t.tieuDe}
          </h1>
          <p className="text-text-secondary mt-2">
            {t.moTa[stage]}
          </p>
        </div>

        <div className="bg-[var(--bg-card)] border border-[var(--border-color)] rounded-2xl p-8">
          {stage === 'email' && (
            <form onSubmit={handleSubmit(onSubmitEmail)} className="space-y-5">
              <div>
                <label htmlFor="fp-email" className="block text-sm font-medium text-text-primary mb-2">Email</label>
                <div className="relative">
                  <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-text-muted" />
                  <input
                    {...register('email')}
                    id="fp-email"
                    type="email"
                    autoComplete="email"
                    aria-invalid={!!errors.email}
                    aria-describedby={errors.email ? 'fp-email-loi' : undefined}
                    placeholder="you@example.com"
                    className="w-full pl-12 pr-4 py-3 rounded-xl bg-[var(--bg-primary)] border border-[var(--border-color)] text-text-primary placeholder:text-text-muted focus:outline-none focus:border-neon-violet/50 transition-colors"
                  />
                </div>
                {errors.email && <p id="fp-email-loi" role="alert" className="text-tone-red text-sm mt-1">{errors.email.message === 'emailTrong' ? t.emailTrong : t.emailSai}</p>}
              </div>
              {error && <p role="alert" className="text-tone-red text-sm">{error}</p>}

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
                <p className="text-tone-red text-sm text-center">
                  {t.captcha}
                </p>
              )}

              <button
                type="submit"
                disabled={isLoading || !captchaReady}
                className="w-full py-3.5 bg-gradient-to-r from-neon-indigo to-neon-violet text-white font-semibold rounded-xl hover:opacity-90 transition-opacity disabled:opacity-50 flex items-center justify-center gap-2"
              >
                {isLoading ? <Loader2 className="w-5 h-5 animate-spin" /> : <Send className="w-5 h-5" />}
                {isLoading ? t.dangGui : t.guiMa}
              </button>
            </form>
          )}

          {stage === 'otp' && (
            <>
              <OtpInput
                length={6}
                value={code}
                onChange={(v) => { setCode(v); setError(''); }}
                onComplete={handleOtpComplete}
                disabled={isLoading}
                error={error}
              />
              <div className="mt-6 text-center">
                <p className="text-text-muted text-sm mb-2">{t.khongNhan}</p>
                <button
                  onClick={handleResend}
                  disabled={countdown > 0 || resendCount >= 3}
                  className="inline-flex items-center gap-2 text-sm text-tone-violet hover:text-tone-violet transition-colors disabled:text-text-muted disabled:cursor-not-allowed"
                >
                  {countdown > 0 ? (
                    <>
                      <Clock className="w-4 h-4" />
                      {t.guiLaiSau(formatCountdown(countdown))}
                    </>
                  ) : (
                    <>
                      <Send className="w-4 h-4" />
                      {t.guiLai}
                    </>
                  )}
                </button>
              </div>
              <button
                onClick={() => { setStage('email'); setCode(''); setError(''); }}
                className="mt-4 w-full text-sm text-text-muted hover:text-text-primary transition-colors"
              >
                {t.doiEmail}
              </button>
            </>
          )}

          {stage === 'newpass' && (
            <form onSubmit={(e) => { e.preventDefault(); onSubmitNewPassword(); }} className="space-y-4">
              <div>
                <label htmlFor="fp-mk" className="block text-sm font-medium text-text-primary mb-2">{t.mkMoi}</label>
                <div className="relative">
                  <KeyRound className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-text-muted" />
                  <input
                    id="fp-mk"
                    type="password"
                    autoComplete="new-password"
                    value={newPassword}
                    onChange={(e) => { setNewPassword(e.target.value); setError(''); }}
                    placeholder={t.goiYMk}
                    className="w-full pl-12 pr-4 py-3 rounded-xl bg-[var(--bg-primary)] border border-[var(--border-color)] text-text-primary placeholder:text-text-muted focus:outline-none focus:border-neon-violet/50"
                  />
                </div>
              </div>
              <div>
                <label htmlFor="fp-mk2" className="block text-sm font-medium text-text-primary mb-2">{t.mkLai}</label>
                <div className="relative">
                  <KeyRound className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-text-muted" />
                  <input
                    id="fp-mk2"
                    type="password"
                    autoComplete="new-password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    className="w-full pl-12 pr-4 py-3 rounded-xl bg-[var(--bg-primary)] border border-[var(--border-color)] text-text-primary placeholder:text-text-muted focus:outline-none focus:border-neon-violet/50"
                  />
                </div>
              </div>
              {error && <p role="alert" className="text-tone-red text-sm">{error}</p>}
              <button
                type="submit"
                disabled={isLoading}
                className="w-full py-3.5 bg-gradient-to-r from-neon-indigo to-neon-violet text-white font-semibold rounded-xl hover:opacity-90 disabled:opacity-50 flex items-center justify-center gap-2"
              >
                {isLoading && <Loader2 className="w-5 h-5 animate-spin" />}
                {isLoading ? t.dangXuLy : t.datLai}
              </button>
            </form>
          )}

          {stage === 'success' && (
            <div className="text-center space-y-4">
              <div className="w-16 h-16 mx-auto rounded-full bg-green-500/10 flex items-center justify-center">
                <svg className="w-8 h-8 text-tone-green" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
              </div>
              <p className="text-text-secondary">{t.daDatLai}</p>
              <p className="text-text-muted text-sm">{t.tuChuyen}</p>
              <Link href="/login" className="inline-block w-full py-3 rounded-xl bg-gradient-to-r from-neon-indigo to-neon-violet text-white font-semibold">
                {t.dangNhapNgay}
              </Link>
            </div>
          )}
        </div>

        <p className="text-center text-text-muted text-sm mt-6">
          <Link href="/login" className="inline-flex items-center gap-1 hover:text-text-primary transition-colors">
            <ArrowLeft className="w-4 h-4" />
            {t.veDangNhap}
          </Link>
        </p>
      </motion.div>
    </div>
  );
}
