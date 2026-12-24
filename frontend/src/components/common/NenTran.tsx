'use client';
/**
 * Đặt trong khung có `data-nen-tran`: báo cho trang biết nền này tràn tới đáy, khoảng chừa cho nút nổi nằm trong nền (ui-v2.css).
 * Thay cho `.app-main:has([data-nen-tran])` (25/12/2026): luật đó bắt trình duyệt xét lại cả trang mỗi lần có thẻ nào thêm bớt trong trang.
 */
import { useLopHtml } from '@/hooks/useLopHtml';

export default function NenTran() { useLopHtml('nen-tran'); return null; }
