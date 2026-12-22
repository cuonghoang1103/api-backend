'use client';

import { useState, useEffect, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { motion } from 'framer-motion';
import Image from 'next/image';
import Link from 'next/link';
import {
  RefreshCw, Package, BookOpen, Download, ShoppingBag,
  ArrowLeft, Clock, CheckCircle, XCircle, FileText,
  Package as PackageIcon, ChevronRight, Loader2, RotateCcw,
  Copy, LifeBuoy,
} from 'lucide-react';
import { toast } from 'sonner';
import { useOrderStore } from '@/store/orderStore';
import { useAuthStore } from '@/store/authStore';
import { useMessagingStore } from '@/store/messagingStore';
import { api, courseOrdersApi, type MyCourseOrder } from '@/lib/api';
import { getOrderByCode, getMyOrders, type OrderResponse } from '@/lib/api/shop';
import { generateInvoicePDF } from '@/lib/invoice';
import ShopOrderExtras from '@/components/shop/ShopOrderExtras';
import type { Order } from '@/types';
import { useTranslation } from '@/hooks/useTranslation';
import { pickLang } from '@/lib/utils';

function formatPrice(price: number): string {
  return new Intl.NumberFormat('vi-VN', {
    style: 'currency',
    currency: 'VND',
    maximumFractionDigits: 0,
  }).format(price);
}

function formatDate(dateStr: string): string {
  return new Intl.DateTimeFormat('vi-VN', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(new Date(dateStr));
}

function StatusBadge({ status, t }: { status: Order['status']; t: (key: string) => string | string[] }) {
  const statusKey = status?.toUpperCase() || 'PENDING';
  const config: Record<string, { icon: typeof CheckCircle; color: string; bg: string; border: string; dot: string }> = {
    PAID: { icon: CheckCircle, color: 'text-green-400', bg: 'bg-green-500/10', border: 'border-green-500/30', dot: 'bg-green-400' },
    COMPLETED: { icon: CheckCircle, color: 'text-green-400', bg: 'bg-green-500/10', border: 'border-green-500/30', dot: 'bg-green-400' },
    COMPLETE: { icon: CheckCircle, color: 'text-green-400', bg: 'bg-green-500/10', border: 'border-green-500/30', dot: 'bg-green-400' },
    PENDING: { icon: Clock, color: 'text-yellow-400', bg: 'bg-yellow-500/10', border: 'border-yellow-500/30', dot: 'bg-yellow-400' },
    REFUNDED: { icon: RotateCcw, color: 'text-purple-300', bg: 'bg-purple-500/10', border: 'border-purple-500/30', dot: 'bg-purple-300' },
    FAILED: { icon: XCircle, color: 'text-red-400', bg: 'bg-red-500/10', border: 'border-red-500/30', dot: 'bg-red-400' },
    CANCELLED: { icon: XCircle, color: 'text-red-400', bg: 'bg-red-500/10', border: 'border-red-500/30', dot: 'bg-red-400' },
  };
  const { icon: Icon, color, bg, border, dot } = config[statusKey] || config.PENDING;

  return (
    <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold border ${bg} ${border} ${color}`}>
      <span className={`w-1.5 h-1.5 rounded-full ${dot}`} />
      <Icon className="w-3.5 h-3.5" />
      {statusKey === 'PAID' || statusKey === 'COMPLETED' || statusKey === 'COMPLETE' ? t('orders.adminStatus.Paid') :
       statusKey === 'PENDING' ? t('orders.status.Pending') :
       statusKey === 'REFUNDED' ? t('orders.adminStatus.Refunded') :
       statusKey === 'FAILED' || statusKey === 'CANCELLED' ? t('orders.status.Failed') : statusKey}
    </span>
  );
}

function MyOrdersContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { t, locale } = useTranslation();
  const { orders, getAllOrders, saveBackendOrder } = useOrderStore();
  const { isAuthenticated, user } = useAuthStore();
  const [adminId, setAdminId] = useState<number | null>(null);
  const [contacting, setContacting] = useState(false);

  // Resolve the admin to contact for order support (cached endpoint).
  useEffect(() => {
    if (!isAuthenticated) return;
    api.get('/social/admin-contact')
      .then((res: any) => setAdminId(res.data?.data?.id ?? null))
      .catch(() => setAdminId(null));
  }, [isAuthenticated]);

  const copyCode = async (code: string) => {
    try {
      await navigator.clipboard.writeText(code);
      toast.success(t('orders.support.copied'));
    } catch {
      toast.error(t('orders.support.copyFailed'));
    }
  };

  // Open a support chat with admin, pre-sending an order-context message so
  // the admin immediately sees WHICH order (and can click the code to jump to
  // it). The customer then describes the problem in the same thread.
  const contactSupport = async (opts: { code: string; title: string; lines: string[] }) => {
    if (!isAuthenticated) {
      router.push('/login?next=/my-orders');
      return;
    }
    if (!adminId) {
      toast.error(t('orders.support.noAdmin'));
      return;
    }
    setContacting(true);
    try {
      const threadId = await useMessagingStore.getState().startUserThread(adminId);
      const body = `${opts.title}\n${opts.lines.join('\n')}\n\n${t('orders.support.problemPrompt')}`;
      await useMessagingStore.getState().sendMessage(threadId, body);
      router.push(`/messages?peer=${adminId}`);
    } catch {
      toast.error(t('orders.support.openError'));
      setContacting(false);
    }
  };

  // Reuse the shop invoice generator for a course purchase by mapping the
  // course order into the shared Order shape (single line item).
  const downloadCourseInvoice = (o: MyCourseOrder) => {
    generateInvoicePDF({
      id: o.orderCode,
      orderCode: o.orderCode,
      items: [{ id: String(o.id), itemType: 'course', name: pickLang(o.course?.title, locale) || 'Khoá học', price: o.amount, quantity: 1, thumbnail: o.course?.thumbnailUrl || '', category: 'Web Template' }],
      subtotal: o.originalAmount ?? o.amount,
      discountAmount: o.originalAmount ? Math.max(0, o.originalAmount - o.amount) : 0,
      discountCode: o.discountCode,
      total: o.amount,
      status: (o.status === 'PAID' ? 'COMPLETED' : o.status) as Order['status'],
      buyerInfo: {
        fullName: (user as { fullName?: string; name?: string; username?: string } | null)?.fullName || (user as { name?: string } | null)?.name || (user as { username?: string } | null)?.username || 'Học viên',
        email: (user as { email?: string } | null)?.email || '',
        phone: '',
        address: '',
      },
      createdAt: o.createdAt,
      completedAt: o.paymentPayDate || undefined,
    } as unknown as Order);
  };
  const [mounted, setMounted] = useState(false);
  const [expandedOrder, setExpandedOrder] = useState<string | null>(null);
  const [downloadingId, setDownloadingId] = useState<string | null>(null);
  const [localOrders, setLocalOrders] = useState<Order[]>([]);
  // Raw backend shop orders (keyed by orderCode) — carry delivery + shipping
  // fields the local Order shape drops, used by ShopOrderExtras.
  const [rawOrders, setRawOrders] = useState<Record<string, OrderResponse>>({});
  const [loading, setLoading] = useState(false);
  const [courseOrders, setCourseOrders] = useState<MyCourseOrder[]>([]);

  useEffect(() => {
    setMounted(true);
  }, []);

  // Course purchases (VNPay) — shown as their own section above shop orders.
  useEffect(() => {
    if (!isAuthenticated) return;
    courseOrdersApi.getMine()
      .then((res) => setCourseOrders(res.data.data || []))
      .catch(() => setCourseOrders([]));
  }, [isAuthenticated]);

  /**
   * ═══ ĐỂ KHÁCH KHÔNG PHẢI TỰ TẢI LẠI TRANG ═══
   *
   * Trang này nạp đúng một lần lúc mở. Khách trả tiền xong quay lại tab cũ thì
   * vẫn thấy "chờ thanh toán" cho tới khi họ tự bấm F5 — và với đơn CHUYỂN
   * KHOẢN (admin duyệt tay) thì khoảng chờ đó tính bằng phút, có khi hàng giờ.
   * Người dùng nói đúng: *"phải realtime chứ reload như này khách không biết"*.
   *
   * `lanNap` tăng lên là hiệu ứng nạp chạy lại. Ba lớp gọi nó: socket (nhanh
   * nhất), nhịp hỏi lại 15 giây khi CÒN đơn chưa trả tiền (lưới đỡ cho socket),
   * và nút Tải lại (cho người sốt ruột, và khi hai lớp trên cùng hỏng).
   */
  const [lanNap, setLanNap] = useState(0);
  const coDonChoTra = localOrders.some((o) => String(o.status).toUpperCase() === 'PENDING');

  useEffect(() => {
    if (!coDonChoTra || !isAuthenticated) return;
    const h = setInterval(() => setLanNap((n) => n + 1), 15_000);
    return () => clearInterval(h);
  }, [coDonChoTra, isAuthenticated]);

  useEffect(() => {
    if (!isAuthenticated) return;
    let huy = false;
    let sk: { off: (s: string) => void } | null = null;
    void import('@/lib/socket')
      .then((m) => {
        const s = (m as { getSocket?: () => unknown }).getSocket?.() as
          | { on: (su: string, cb: (d: unknown) => void) => void; off: (su: string) => void }
          | null | undefined;
        if (!s || huy) return;
        s.on('shop:don-doi-trang-thai', (d) => {
          setLanNap((n) => n + 1);
          const ma = (d as { orderCode?: string } | null)?.orderCode;
          toast.success(
            ma ? `Đơn ${ma} đã thanh toán xong — hàng đã sẵn sàng bên dưới.` : 'Đơn của bạn đã thanh toán xong.',
            { duration: 8000 },
          );
        });
        sk = s;
      })
      .catch(() => { /* không có socket thì đã có nhịp hỏi lại và nút Tải lại */ });
    return () => { huy = true; sk?.off('shop:don-doi-trang-thai'); };
  }, [isAuthenticated]);

  useEffect(() => {
    const storedOrders = getAllOrders();
    setLocalOrders(storedOrders);

    async function loadOrders() {
      setLoading(true);
      try {
        if (isAuthenticated) {
          const res = await getMyOrders();
          const backendOrders = Array.isArray(res.data) ? res.data : [];
          if (backendOrders.length > 0) {
            setRawOrders(Object.fromEntries(backendOrders.map((bo) => [bo.orderCode, bo])));
            const mappedOrders = backendOrders.map((bo) => ({
              id: String(bo.id),
              orderCode: bo.orderCode,
              items: (Array.isArray(bo.items) ? bo.items : []).map((item: any) => ({
                id: String(item.id),
                itemType: 'shop' as const,
                name: item.productName,
                thumbnail: item.productImage || '/images/products/default.jpg',
                price: item.price,
                quantity: item.quantity,
                category: 'Web Template' as const,
              })),
              subtotal: bo.subtotal,
              discountAmount: bo.discountAmount,
              discountCode: bo.discountCode,
              total: bo.total,
              status: bo.status as Order['status'],
              buyerInfo: {
                fullName: bo.buyerName,
                email: bo.buyerEmail,
                phone: bo.buyerPhone || '',
                address: bo.buyerAddress || '',
              },
              createdAt: bo.createdAt,
              completedAt: bo.paidAt,
            }));
            setLocalOrders(mappedOrders);
            mappedOrders.forEach(saveBackendOrder);
            return;
          }
        }

        if (storedOrders.length > 0) {
          const results = await Promise.allSettled(
            storedOrders.map((o) =>
              getOrderByCode(o.orderCode || o.id).then((res) => res.data).catch(() => null)
            )
          );

          const backendOrders = results
            .filter((r) => r.status === 'fulfilled' && (r as any).value)
            .map((r) => (r as any).value as OrderResponse);

          if (backendOrders.length > 0) {
            setRawOrders(Object.fromEntries(backendOrders.map((bo) => [bo.orderCode, bo])));
            setLocalOrders(
              backendOrders.map((bo) => ({
                id: String(bo.id),
                orderCode: bo.orderCode,
                items: (Array.isArray(bo.items) ? bo.items : []).map((item: any) => ({
                  id: String(item.id),
                  itemType: 'shop' as const,
                  name: item.productName,
                  thumbnail: item.productImage || '/images/products/default.jpg',
                  price: item.price,
                  quantity: item.quantity,
                  category: 'Web Template' as const,
                })),
                subtotal: bo.subtotal,
                discountAmount: bo.discountAmount,
                discountCode: bo.discountCode,
                total: bo.total,
                status: bo.status as Order['status'],
                buyerInfo: {
                  fullName: bo.buyerName,
                  email: bo.buyerEmail,
                  phone: bo.buyerPhone || '',
                  address: bo.buyerAddress || '',
                },
                createdAt: bo.createdAt,
                completedAt: bo.paidAt,
              }))
            );
          }
        }
      } finally {
        setLoading(false);
      }
    }

    if (mounted) {
      void loadOrders();
    }
  }, [mounted, isAuthenticated, getAllOrders, saveBackendOrder, lanNap]);

  // Deep-link: /my-orders?code=ORD-... auto-expands the matching order (used by
  // the "order code" links so a customer lands right on the relevant order).
  useEffect(() => {
    const code = searchParams.get('code');
    if (!code) return;
    const match = localOrders.find((o) => (o.orderCode || o.id) === code);
    if (match) setExpandedOrder(match.id);
  }, [searchParams, localOrders]);

  if (!mounted) {
    return (
      <div className="min-h-screen bg-darkbg pt-20 flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-neon-violet" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-darkbg pt-20">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-2xl md:text-3xl font-heading font-bold text-text-primary">
              {t('orders.title')}
            </h1>
            <p className="text-text-muted text-sm mt-1 flex items-center gap-2 flex-wrap">
              <span>{localOrders.length} {localOrders.length === 1 ? t('orders.order') : t('orders.orders')}</span>
              {/* Nói RÕ trang đang tự theo dõi. Không nói thì khách vẫn ngồi
                  bấm F5 — mà chính việc họ không biết phải F5 là vấn đề. */}
              {coDonChoTra && (
                <span className="inline-flex items-center gap-1.5 text-emerald-400">
                  <span className="relative flex h-1.5 w-1.5">
                    <span className="absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-60 animate-ping" />
                    <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-emerald-400" />
                  </span>
                  đang tự theo dõi
                </span>
              )}
            </p>
          </div>
          <div className="flex items-center gap-3">
            <button
              onClick={() => { setLanNap((n) => n + 1); toast.success('Đã kiểm tra lại.'); }}
              disabled={loading}
              title="Kiểm tra lại đơn hàng"
              className="p-2 rounded-lg border border-darkborder text-text-muted hover:text-neon-violet hover:border-neon-violet/40 transition-colors disabled:opacity-50"
              aria-label="Tải lại đơn hàng"
            >
              <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
            </button>
            <Link
              href="/shop"
              className="flex items-center gap-2 text-sm text-text-muted hover:text-neon-violet transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
                {t('common.shop')}
            </Link>
          </div>
        </div>

        {/* Course purchases (VNPay) */}
        {courseOrders.length > 0 && (
          <div className="mb-10">
            <h2 className="text-lg font-heading font-semibold text-text-primary mb-4 flex items-center gap-2">
              <BookOpen className="w-5 h-5 text-neon-violet" /> Khoá học đã mua
            </h2>
            <div className="space-y-3">
              {courseOrders.map((o) => {
                const paid = o.status === 'PAID' || o.status === 'COMPLETED';
                const failed = o.status === 'FAILED' || o.status === 'CANCELLED' || o.status === 'REFUNDED';
                return (
                  <div key={o.id} className="rounded-2xl border border-darkborder bg-darkcard p-4 flex items-center gap-4">
                    <div className="w-16 h-11 rounded-lg overflow-hidden bg-darkbg shrink-0">
                      {o.course?.thumbnailUrl ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={o.course.thumbnailUrl} alt={pickLang(o.course.title, locale)} className="w-full h-full object-cover" />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center"><BookOpen className="w-5 h-5 text-text-muted" /></div>
                      )}
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-medium text-text-primary truncate">{pickLang(o.course?.title, locale) || 'Khoá học'}</p>
                      <p className="text-xs text-text-muted mt-0.5 flex items-center gap-1 flex-wrap">
                        <span className="font-mono">{o.orderCode}</span>
                        <button onClick={() => copyCode(o.orderCode)} title={t('orders.support.copyCode') as string} className="text-text-muted hover:text-neon-violet transition-colors">
                          <Copy className="w-3 h-3" />
                        </button>
                        <span>· {new Date(o.createdAt).toLocaleDateString('vi-VN')} · {o.paymentMethod}</span>
                        {o.discountCode ? <span>· mã {o.discountCode}</span> : null}
                      </p>
                    </div>
                    <div className="text-right shrink-0">
                      <p className="text-sm font-semibold text-text-primary">{formatPrice(o.amount)}</p>
                      <span className={`inline-flex items-center gap-1 text-xs font-semibold ${paid ? 'text-green-400' : failed ? 'text-red-400' : 'text-yellow-400'}`}>
                        {paid ? <CheckCircle className="w-3.5 h-3.5" /> : failed ? <XCircle className="w-3.5 h-3.5" /> : <Clock className="w-3.5 h-3.5" />}
                        {paid ? 'Đã thanh toán' : failed ? 'Thất bại' : 'Chờ thanh toán'}
                      </span>
                      {paid && o.course?.slug && (
                        <Link href={`/courses/${o.course.slug}/learn`} className="block text-xs text-neon-violet hover:underline mt-1">Vào học →</Link>
                      )}
                      <div className="flex items-center gap-2 justify-end mt-1">
                        {paid && (
                          <button onClick={() => downloadCourseInvoice(o)} className="text-xs text-text-muted hover:text-text-primary inline-flex items-center gap-1">
                            <Download className="w-3 h-3" /> Hoá đơn
                          </button>
                        )}
                        <button
                          onClick={() => contactSupport({
                            code: o.orderCode,
                            title: `📚 ${t('orders.support.courseTitle')}`,
                            lines: [
                              `${t('orders.support.code')}: ${o.orderCode}`,
                              `${t('orders.support.course')}: ${pickLang(o.course?.title, locale) || '-'}`,
                              `${t('orders.support.amount')}: ${formatPrice(o.amount)}`,
                              `${t('orders.support.status')}: ${o.status}`,
                            ],
                          })}
                          disabled={contacting}
                          className="text-xs text-amber-300 hover:text-amber-200 inline-flex items-center gap-1 disabled:opacity-50"
                        >
                          <LifeBuoy className="w-3 h-3" /> {t('orders.support.button')}
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {localOrders.length === 0 && courseOrders.length === 0 ? (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center py-20"
          >
            <div className="w-24 h-24 rounded-full bg-darkcard flex items-center justify-center mx-auto mb-6">
              <FileText className="w-12 h-12 text-text-muted/30" />
            </div>
            <h2 className="text-xl font-heading font-bold text-text-primary mb-3">
              {t('orders.noOrders')}
            </h2>
            <p className="text-text-muted mb-8">
              {t('orders.noOrdersDescription')}
            </p>
            <div className="flex items-center justify-center gap-4">
              <Link
                href="/shop"
                className="inline-flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-neon-indigo to-neon-violet text-white font-semibold rounded-xl hover:opacity-90 transition-opacity"
              >
                <ShoppingBag className="w-4 h-4" />
                {t('common.shop')}
              </Link>
              <Link
                href="/academy"
                className="inline-flex items-center gap-2 px-6 py-3 bg-darkcard border border-darkborder text-text-primary font-semibold rounded-xl hover:border-neon-violet/30 transition-colors"
              >
                <BookOpen className="w-4 h-4" />
                {t('common.academy')}
              </Link>
            </div>
          </motion.div>
        ) : (
          <div className="space-y-4">
            {localOrders.map((order, index) => {
              const isExpanded = expandedOrder === order.id;
              const shopItems = order.items.filter((i) => i.itemType === 'shop');
              const academyItems = order.items.filter((i) => i.itemType === 'academy');

              return (
                <motion.div
                  key={order.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.05 }}
                  className="bg-darkcard border border-darkborder rounded-2xl overflow-hidden"
                >
                  {/* Order header */}
                  <button
                    onClick={() => setExpandedOrder(isExpanded ? null : order.id)}
                    className="w-full p-5 flex items-center justify-between text-left hover:bg-darkborder/20 transition-colors"
                  >
                    <div className="flex items-center gap-4">
                      <div className="w-10 h-10 rounded-xl bg-neon-violet/10 flex items-center justify-center flex-shrink-0">
                        <FileText className="w-5 h-5 text-neon-violet" />
                      </div>
                      <div>
                        <div className="flex items-center gap-3 flex-wrap">
                          <p className="font-heading font-bold text-text-primary">
                            #{(order as Order).orderCode || order.id}
                          </p>
                          <StatusBadge status={order.status} t={t} />
                        </div>
                        <p className="text-xs text-text-muted mt-0.5">
                          {formatDate(order.createdAt)}
                          {' · '}
                          {order.items.length} {order.items.length === 1 ? t('orders.product') : t('orders.products')}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-4">
                      <div className="text-right hidden sm:block">
                        <p className="text-lg font-heading font-bold text-neon-violet">
                          {formatPrice(order.total)}
                        </p>
                        {order.discountAmount > 0 && (
                          <p className="text-xs text-green-400">
                            {t('orders.discountApplied')} {formatPrice(order.discountAmount)}
                          </p>
                        )}
                      </div>
                      <ChevronRight className={`w-5 h-5 text-text-muted transition-transform ${isExpanded ? 'rotate-90' : ''}`} />
                    </div>
                  </button>

                  {/* Expanded details */}
                  {isExpanded && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.2 }}
                      className="border-t border-darkborder"
                    >
                      <div className="p-5 space-y-6">
                        {/* Digital delivery + physical shipping timeline */}
                        <ShopOrderExtras order={rawOrders[(order as Order).orderCode || order.id]} />

                        {/* Buyer info */}
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                          <div className="bg-darkbg rounded-xl p-4">
                            <p className="text-xs font-semibold text-text-muted uppercase tracking-wide mb-2">
                              {t('contact.fullName')}
                            </p>
                            <p className="text-sm font-medium text-text-primary">{order.buyerInfo.fullName}</p>
                            <p className="text-xs text-text-muted">{order.buyerInfo.email}</p>
                            {order.buyerInfo.phone && (
                              <p className="text-xs text-text-muted">{order.buyerInfo.phone}</p>
                            )}
                          </div>
                          <div className="bg-darkbg rounded-xl p-4">
                            <p className="text-xs font-semibold text-text-muted uppercase tracking-wide mb-2">
                              {t('orders.orderInfo')}
                            </p>
                            {order.discountCode && (
                              <p className="text-xs text-text-muted">
                                {t('orders.discountCode')}: <span className="text-neon-violet font-semibold">{order.discountCode}</span>
                              </p>
                            )}
                            <p className="text-xs text-text-muted">
                              {t('orders.createdAt')}: {formatDate(order.createdAt)}
                            </p>
                            {order.completedAt && (
                              <p className="text-xs text-text-muted">
                                {t('orders.completedAt')}: {formatDate(order.completedAt)}
                              </p>
                            )}
                          </div>
                        </div>

                        {/* Shop items */}
                        {shopItems.length > 0 && (
                          <div>
                            <div className="flex items-center gap-2 mb-3">
                              <Package className="w-4 h-4 text-neon-indigo" />
                              <span className="text-xs font-semibold text-neon-indigo uppercase tracking-wide">
                                {t('orders.shopProducts')} ({shopItems.length})
                              </span>
                            </div>
                            <div className="space-y-3">
                              {shopItems.map((item) => (
                                <div
                                  key={item.id}
                                  className="flex items-center gap-3 p-3 bg-darkbg rounded-xl"
                                >
                                  <div className="relative w-14 h-14 rounded-lg overflow-hidden flex-shrink-0"                                >
                                  {item.thumbnail ? (
                                    <Image
                                      src={item.thumbnail}
                                      alt={item.name}
                                      fill
                                      className="object-cover"
                                    />
                                  ) : (
                                    <div className="w-full h-full bg-darkcard flex items-center justify-center">
                                      <Package className="w-6 h-6 text-text-muted" />
                                    </div>
                                  )}
                                </div>
                                <div className="flex-1 min-w-0">
                                  <p className="text-sm font-medium text-text-primary truncate">
                                    {item.name}
                                    </p>
                                    <p className="text-xs text-text-muted">{item.category}</p>
                                  </div>
                                  <div className="text-right">
                                    <p className="text-sm font-bold text-text-primary">
                                      {formatPrice(item.price * item.quantity)}
                                    </p>
                                    <p className="text-xs text-text-muted">x{item.quantity}</p>
                                  </div>
                                </div>
                              ))}
                            </div>
                          </div>
                        )}

                        {/* Academy items */}
                        {academyItems.length > 0 && (
                          <div>
                            <div className="flex items-center gap-2 mb-3">
                              <BookOpen className="w-4 h-4 text-neon-violet" />
                              <span className="text-xs font-semibold text-neon-violet uppercase tracking-wide">
                                {t('orders.academyCourses')} ({academyItems.length})
                              </span>
                            </div>
                            <div className="space-y-3">
                              {academyItems.map((item) => (
                                <div
                                  key={item.id}
                                  className="flex items-center gap-3 p-3 bg-darkbg rounded-xl"
                                >
                                  <div className="relative w-14 h-14 rounded-lg overflow-hidden flex-shrink-0"                                >
                                  {item.thumbnail ? (
                                    <Image
                                      src={item.thumbnail}
                                      alt={item.name}
                                      fill
                                      className="object-cover"
                                    />
                                  ) : (
                                    <div className="w-full h-full bg-darkcard flex items-center justify-center">
                                      <Package className="w-6 h-6 text-text-muted" />
                                    </div>
                                  )}
                                </div>
                                <div className="flex-1 min-w-0">
                                  <p className="text-sm font-medium text-text-primary truncate">
                                    {item.name}
                                    </p>
                                    <p className="text-xs text-neon-violet">{t('orders.course')}</p>
                                  </div>
                                  <div className="text-right">
                                    <p className="text-sm font-bold text-text-primary">
                                      {formatPrice(item.price)}
                                    </p>
                                  </div>
                                </div>
                              ))}
                            </div>
                          </div>
                        )}

                        {/* Totals */}
                        <div className="bg-darkbg rounded-xl p-4">
                          <div className="space-y-1.5 mb-3">
                            <div className="flex justify-between text-sm">
                              <span className="text-text-muted">{t('orders.subtotal')}</span>
                              <span className="text-text-primary">{formatPrice(order.subtotal)}</span>
                            </div>
                            {order.discountAmount > 0 && (
                              <div className="flex justify-between text-sm">
                                <span className="text-text-muted">
                                  {t('checkout.discount')} ({order.discountCode})
                                </span>
                                <span className="text-green-400">-{formatPrice(order.discountAmount)}</span>
                              </div>
                            )}
                            <div className="flex justify-between items-center pt-2 border-t border-darkborder">
                              <span className="font-semibold text-text-primary">{t('orders.total')}</span>
                              <span className="text-xl font-heading font-bold text-neon-violet">
                                {formatPrice(order.total)}
                              </span>
                            </div>
                          </div>

                          {/* Actions: copy code · support · invoice */}
                          <div className="flex flex-wrap items-center gap-2">
                            <button
                              onClick={() => copyCode((order as Order).orderCode || order.id)}
                              className="flex items-center gap-1.5 px-3 py-2.5 bg-darkbg border border-darkborder text-text-secondary hover:text-text-primary text-sm rounded-xl transition-colors"
                            >
                              <Copy className="w-4 h-4" /> {t('orders.support.copyCode')}
                            </button>
                            <button
                              onClick={() => contactSupport({
                                code: (order as Order).orderCode || order.id,
                                title: `🛒 ${t('orders.support.shopTitle')}`,
                                lines: [
                                  `${t('orders.support.code')}: ${(order as Order).orderCode || order.id}`,
                                  `${t('orders.support.product')}: ${order.items.map((i) => i.name).join(', ')}`,
                                  `${t('orders.support.amount')}: ${formatPrice(order.total)}`,
                                  `${t('orders.support.status')}: ${order.status}`,
                                ],
                              })}
                              disabled={contacting}
                              className="flex items-center gap-1.5 px-3 py-2.5 bg-amber-500/10 hover:bg-amber-500/20 border border-amber-500/30 text-amber-300 text-sm font-semibold rounded-xl transition-colors disabled:opacity-50"
                            >
                              <LifeBuoy className="w-4 h-4" /> {t('orders.support.button')}
                            </button>
                            {['PAID', 'COMPLETED', 'COMPLETE'].includes(String(order.status).toUpperCase()) && (
                              <button
                                onClick={() => {
                                  setDownloadingId(order.id);
                                  setTimeout(() => {
                                    generateInvoicePDF(order);
                                    setDownloadingId(null);
                                  }, 500);
                                }}
                                className="flex items-center justify-center gap-2 px-4 py-2.5 bg-neon-violet/10 hover:bg-neon-violet/20 border border-neon-violet/30 text-neon-violet text-sm font-semibold rounded-xl transition-colors"
                              >
                                {downloadingId === order.id ? (
                                  <Loader2 className="w-4 h-4 animate-spin" />
                                ) : (
                                  <Download className="w-4 h-4" />
                                )}
                                {t('orders.downloadInvoice')}
                              </button>
                            )}
                          </div>
                        </div>
                      </div>
                    </motion.div>
                  )}
                </motion.div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

export default function MyOrdersPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-darkbg pt-20 flex items-center justify-center"><Loader2 className="w-8 h-8 animate-spin text-neon-violet" /></div>}>
      <MyOrdersContent />
    </Suspense>
  );
}
