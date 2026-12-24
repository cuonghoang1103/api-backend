import { Fragment } from 'react';
import { tachChuCoMa } from './tachChuCoMa';

/** Chữ thường có lẫn mã, xem tachChuCoMa.ts. */
export function ChuCoMa({ chu }: { chu: string }) {
  return <>{tachChuCoMa(chu).map((k, i) => (k.ma ? <code key={i}>{k.chu}</code> : <Fragment key={i}>{k.chu}</Fragment>))}</>;
}
