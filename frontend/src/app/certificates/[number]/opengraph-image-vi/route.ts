import { anhChiaSe } from '@/components/chungNhan/docTo';

export const dynamic = 'force-dynamic';
export const GET = (req: Request, { params }: { params: { number: string } }) => anhChiaSe(req, params.number, 'vi');
