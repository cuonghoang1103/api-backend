'use client';

import { Suspense, useState, useEffect, useRef } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Eye, EyeOff, Loader2 } from 'lucide-react';
import { signIn, signOut } from 'next-auth/react';
import { motion } from 'framer-motion';
import { toast } from 'sonner';
import { useAuthStore } from '@/store/authStore';
import { authApi } from '@/lib/api';
import { TurnstileWidget } from '@/components/TurnstileWidget';
import { NutDangNhapMxh } from '@/components/auth/NutDangNhapMxh';
import { Button, Card, Input } from '@/components/ui';
import { CHU_DANG_NHAP, cauLoi, loiTuMayChu } from '@/components/auth/chuDangNhap';
import { duongQuayVe, kemQuayVe } from '@/lib/duongQuayVe';
import { useTranslation } from '@/context/LocaleContext';
import type { AuthResponse } from '@/types';
import { useTieuDeTab } from '@/hooks/useTieuDeTab';

const loginSchema = z.object({
  username: z.string().min(1, 'tenTrong'),
  password: z.string().min(1, 'mkTrong'),
});

// Named ...Values, not LoginForm: the component below is already called
// LoginForm, and a type sharing a value's name trips ESLint's no-redeclare
// (TypeScript itself allows it — the two live in different namespaces).
type LoginFormValues = z.infer<typeof loginSchema>;

function isAdminRole(roles: string[]): boolean {
  if (!roles || roles.length === 0) return false;
  return roles.some((r) => {
    const normalized = (r || '').replace(/^ROLE_/i, '').toUpperCase();
    return normalized === 'ADMIN';
  });
}

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { locale, isLoaded } = useTranslation();
  const laVi = locale === 'vi';
  const t = CHU_DANG_NHAP[laVi ? 'vi' : 'en'];
  /**
   * Đường quay về sau khi OAuth xong.
   *
   * App desktop mở trang này kèm `dt_cong` + `dt_nonce` (xem
   * `desktop/src/main/ipc/oauthVong.ts`). Hai tham số đó phải đi THEO qua
   * vòng OAuth để `/oauth-callback` biết trả token về cổng vòng của app —
   * NextAuth không giữ hộ gì cả, rơi mất là người dùng đăng nhập trên web
   * xong mà app vẫn đứng im chờ.
   */
  const duongVe = (): string => {
    const sp = new URLSearchParams(window.location.search);
    const cong = sp.get('dt_cong');
    const nonce = sp.get('dt_nonce');
    // Đăng nhập web: mang theo trang cần quay về — trước 22/12/2026 rơi mất ⇒ Google/GitHub/Apple luôn về /feed.
    if (!cong || !nonce) return kemQuayVe('/oauth-callback', duongQuayVe(sp), 'redirect');
    return `/oauth-callback?dt_cong=${encodeURIComponent(cong)}&dt_nonce=${encodeURIComponent(nonce)}`;
  };


  /*
   * App desktop bấm "Đăng nhập bằng Apple" → mở trang này kèm `dt_nha=apple`.
   * Không đọc tham số đó thì người dùng ra trình duyệt và phải bấm LẠI đúng cái
   * nút vừa bấm — vòng OAuth vẫn chạy được nên không có lỗi nào hiện ra, chỉ có
   * một bước thừa khó hiểu.
   *
   * Ba chốt: chỉ tự chạy khi CÓ ĐỦ `dt_cong`+`dt_nonce` (tức đúng là app gọi),
   * chỉ với nhà cung cấp trong danh sách trắng, và chỉ MỘT lần (React 18 gọi
   * effect hai lượt ở chế độ nghiêm ngặt — không chốt thì mở hai vòng OAuth).
   */
  const daTuChay = useRef(false);
  useEffect(() => {
    if (daTuChay.current) return;
    const sp = new URLSearchParams(window.location.search);
    const nha = sp.get('dt_nha');
    if (!nha || !sp.get('dt_cong') || !sp.get('dt_nonce')) return;
    if (!['google', 'github', 'apple'].includes(nha)) return;
    daTuChay.current = true;
    void signIn(nha, { callbackUrl: duongVe() });
  }, []);

  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [backendError, setBackendError] = useState('');

  // ─── CAPTCHA state ────────────────────────────────────────
  const [captchaSiteKey, setCaptchaSiteKey] = useState<string | null>(null);
  const [captchaEnabled, setCaptchaEnabled] = useState(false);
  const [captchaToken, setCaptchaToken] = useState<string>('');
  const [captchaError, setCaptchaError] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { username: '', password: '' },
  });

  const redirect = duongQuayVe(searchParams);
  const loginError = searchParams.get('error');
  const daBao = useRef<string | null>(null);

  useEffect(() => {
    // Chờ biết ngôn ngữ web (đọc cookie sau khi gắn) rồi mới báo, và mỗi lỗi chỉ báo một lần.
    if (!isLoaded || !loginError || daBao.current === loginError) return;
    const cau = t.thongBao[loginError as keyof typeof t.thongBao];
    if (!cau) return;
    daBao.current = loginError;
    // session_expired — lib/hetPhien.ts: vắng mặt lâu ⇒ cookie phiên hết hạn ⇒ đăng xuất gọn rồi đưa về đây (kèm redirect về trang cũ).
    if (loginError === 'session_expired') toast.info(cau); else toast.error(cau);
  }, [loginError, isLoaded, t]);

  // Fetch CAPTCHA config (best-effort). If disabled, just skip widget.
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

  // Allow user to submit even if the Turnstile widget failed to render
  // (CDN blocked, etc.) — we send an empty token and rely on the
  // backend's CAPTCHA_REQUIRED=false bypass for verified users. The
  // backend rejects with CAPTCHA_REQUIRED only if the user is unknown
  // / unverified, in which case the form-level error message we
  // already show is enough — no need to lock the submit button forever.
  const captchaReady = true;

  const onSubmit = async (data: LoginFormValues) => {
    setIsLoading(true);
    setBackendError('');

    try {
      // Sign out any existing NextAuth session
      try {
        await signOut({ redirect: false });
      } catch {}

      // ─── Step 1: Login via backend API ───────────────────────────
      const loginRes = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({
          username: data.username,
          password: data.password,
          'cf-turnstile-response': captchaEnabled ? captchaToken : undefined,
        }),
      });

      const loginData = await loginRes.json();

      if (!loginRes.ok || !loginData.success) {
        const errorCode = loginData.code;
        const errorMsg = loiTuMayChu(t, laVi, loginRes.status, loginData);

        setBackendError(errorMsg);
        toast.error(errorMsg);

        // Nếu email chưa xác thực → chuyển sang trang OTP verification
        if (errorCode === 'EMAIL_NOT_VERIFIED') {
          const email = loginData.data?.email || data.username;
          setTimeout(() => {
            router.push(`/verify-otp?email=${encodeURIComponent(email)}&resend=1${redirect ? `&callbackUrl=${encodeURIComponent(redirect)}` : ''}`);
          }, 1500);
        }
        return;
      }

      // ─── Step 2: Extract auth data from login response ──────────
      const token: string = loginData.data?.token ?? '';
      const loginRole: string = loginData.data?.role ?? 'ROLE_USER';
      const loginRoles: string[] = loginData.data?.roles ?? [loginRole];
      const loginUserId: number = loginData.data?.userId ?? 0;
      const loginEmail: string = loginData.data?.email ?? '';

      // ─── Step 3: Enrich from full profile (avatarUrl primary) ───
      // avatarUrl now comes straight from the login response (the
      // /api/auth/login route forwards it). We still fetch /profile to
      // refine roles/email and pick up the avatar if it was missing.
      // The proxy authenticates via the httpOnly backend_token cookie
      // (set by the login response), so credentials:'include' is all we
      // need — a client Authorization header would be ignored. AuthBoot
      // re-syncs the profile on mount too, as a backstop.
      let profileRoles: string[] = loginRoles;
      let profileUserId = loginUserId;
      let profileEmail = loginEmail;
      let profileAvatarUrl: string | undefined = loginData.data?.avatarUrl;

      try {
        const profileRes = await fetch('/api/v1/profile', { credentials: 'include' });
        if (profileRes.ok) {
          const profileData = await profileRes.json();
          if (profileData?.data) {
            profileRoles = profileData.data.roles ?? loginRoles;
            profileUserId = profileData.data.id ?? profileUserId;
            profileEmail = profileData.data.email ?? profileEmail;
            profileAvatarUrl = profileData.data.avatarUrl ?? profileAvatarUrl;
          }
        }
      } catch {
        // silently ignore — use whatever we got from the login response
      }

      // ─── Step 4: Build auth state and update store ──────────────
      const authData: AuthResponse = {
        token,
        userId: profileUserId,
        username: data.username,
        email: profileEmail,
        role: profileRoles[0] ?? 'ROLE_USER',
        roles: profileRoles,
        avatarUrl: profileAvatarUrl,
      };

      useAuthStore.getState().setAuth(authData);

      // ─── Step 5: Redirect based on role ─────────────────────────
      const isAdmin = isAdminRole(profileRoles);
      // "/" is now the marketing landing; signed-in users belong on their feed.
      // `redirect` đã qua `duongNoiBo` (chống open redirect) — có thì luôn thắng, kể cả với admin.
      const dest = redirect ?? (isAdmin ? '/admin' : '/feed');

      toast.success(t.xinChao(data.username));

      // Hard navigation - replaces login page in history so back button doesn't return here
      window.location.replace(dest);
    } catch (err: unknown) {
      console.error('[login]', err); // thông báo kỹ thuật ("Failed to fetch") không giúp gì người đăng nhập
      const msg = t.loi.chung;
      setBackendError(msg);
      toast.error(msg);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div suppressHydrationWarning className="min-h-screen bg-ct-canvas flex items-center justify-center px-4 py-12">
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.2 }}
        className="w-full max-w-[400px]"
      >
        <div className="text-center mb-8">
          <Link href="/" className="inline-block">
            <img
              src="/images/avatar.png"
              alt="CuongThai"
              className="w-12 h-12 mx-auto rounded-ct-md ring-1 ring-ct-border object-cover mb-4"
            />
          </Link>
          <h1 className="font-ct-heading text-ct-h2 text-ct-text">
            {t.chao}
          </h1>
          <p className="text-ct-sm text-ct-text-2 mt-2">{t.chaoPhu}</p>
        </div>

        <Card padding="none" className="p-6 sm:p-8">
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
            {backendError && (
              <div className="bg-ct-danger-bg text-ct-danger border border-transparent rounded-ct-sm px-4 py-3 text-ct-sm">
                {backendError}
              </div>
            )}

            <Input
              label={t.tenDangNhap}
              type="text"
              placeholder={t.nhapTen}
              autoComplete="username"
              error={cauLoi(t, errors.username?.message)}
              {...register('username')}
            />

            <Input
              label={t.matKhau}
              type={showPassword ? 'text' : 'password'}
              placeholder={t.nhapMatKhau}
              autoComplete="current-password"
              error={cauLoi(t, errors.password?.message)}
              className="pr-12"
              rightSlot={
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label={showPassword ? t.anMk : t.hienMk}
                  className="-mr-2 inline-flex h-10 w-10 items-center justify-center rounded-ct-sm text-ct-text-3 hover:text-ct-text transition-colors ct-focus"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              }
              {...register('password')}
            />

            <div className="flex items-center justify-end">
              <Link
                href="/forgot-password"
                className="text-ct-sm text-ct-accent-text hover:underline underline-offset-4 font-medium"
              >
                {t.quenMk}
              </Link>
            </div>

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
                {t.captcha}
              </p>
            )}

            <Button
              type="submit"
              variant="primary"
              size="lg"
              fullWidth
              loading={isLoading}
              disabled={!captchaReady}
            >
              {isLoading ? t.dangDangNhap : t.dangNhap}
            </Button>
          </form>

          <div className="relative my-6">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-ct-border" />
            </div>
            <div className="relative flex justify-center">
              <span className="bg-ct-surface px-3 text-ct-xs text-ct-text-3">{t.hoacDangNhap}</span>
            </div>
          </div>

          <NutDangNhapMxh callbackUrl={duongVe} />

          <p className="text-center text-ct-text-2 text-ct-sm mt-6">
            {t.chuaCo}{' '}
            <Link
              href={kemQuayVe('/register', redirect)}
              className="text-ct-accent-text hover:underline underline-offset-4 font-medium"
            >
              {t.dangKy}
            </Link>
          </p>
        </Card>

        <p className="text-center mt-6">
          <Link href="/" className="text-ct-sm text-ct-text-3 hover:text-ct-text transition-colors">
            {t.veTrangChu}
          </Link>
        </p>
      </motion.div>
    </div>
  );
}

function LoginFallback() {
  return (
    <div className="min-h-screen bg-ct-canvas flex items-center justify-center px-4 py-12">
      <Loader2 className="w-8 h-8 animate-spin text-ct-accent" />
    </div>
  );
}

export default function LoginPage() {
  useTieuDeTab('Đăng nhập', 'Login');
  return (
    <Suspense fallback={<LoginFallback />}>
      <LoginForm />
    </Suspense>
  );
}
