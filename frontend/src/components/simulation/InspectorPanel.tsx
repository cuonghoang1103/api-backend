'use client';

/**
 * Bảng soi — "DevTools" của studio.
 *
 * Đây là nơi giảng viên chỉ vào khi nói "các bạn nhìn header này": thân
 * JSON, header, tham số truy vấn, mã trạng thái, độ trễ mô phỏng và nhật ký
 * kiểu terminal. Bảng này KHÔNG nằm trong video (video chỉ có canvas) — nó
 * dành cho màn hình của người dạy và cho người tự học đọc trên web.
 */

import { useEffect, useRef, useState } from 'react';
import { AlertTriangle, BookOpen, Check, ChevronRight, Clipboard, ExternalLink, Gauge, Terminal } from 'lucide-react';
import { JsonView } from './JsonView';
import { FLOW_STYLES, flowLabel, statusColor } from './theme';
import type { Lang, Scenario, SimStep } from './types';
import { tr } from './types';

interface Props {
  steps: SimStep[];
  stepIndex: number;
  lang: Lang;
  /** Để đặt đúng tên loại luồng của kịch bản (xem `Scenario.flowLabels`). */
  scenario?: Pick<Scenario, 'flowLabels' | 'references'> & Partial<Pick<Scenario, 'nodes' | 'edges'>>;
}

function formatLatency(ms: number): string {
  if (ms >= 1000) return `${(ms / 1000).toFixed(ms >= 10000 ? 0 : 2)} s`;
  if (ms < 1) return `${ms.toFixed(2)} ms`;
  return `${ms.toFixed(ms < 10 ? 1 : 0)} ms`;
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="space-y-1.5">
      <div className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#5d6d8c]">
        <ChevronRight className="h-3 w-3" />
        {title}
      </div>
      {children}
    </div>
  );
}

function KeyValues({ data }: { data: Record<string, string> }) {
  return (
    <div className="overflow-hidden rounded-lg border border-[#1b2440] bg-[#070b16]">
      {Object.entries(data).map(([k, v], i) => (
        <div
          key={k}
          className={`flex gap-3 px-3 py-1.5 font-mono text-[12px] leading-relaxed ${i > 0 ? 'border-t border-[#141c31]' : ''}`}
        >
          <span className="shrink-0 text-[#7dd3fc]">{k}</span>
          <span className="min-w-0 break-all text-[#b6c4dd]">{v}</span>
        </div>
      ))}
    </div>
  );
}

export default function InspectorPanel({ steps, stepIndex, lang, scenario }: Props) {
  const step = steps[stepIndex];
  const [copied, setCopied] = useState(false);
  const logRef = useRef<HTMLDivElement>(null);

  // Nhật ký cuộn theo bước đang chạy, giống console của DevTools.
  useEffect(() => {
    const el = logRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [stepIndex]);

  useEffect(() => {
    if (!copied) return;
    const t = window.setTimeout(() => setCopied(false), 1600);
    return () => window.clearTimeout(t);
  }, [copied]);

  if (!step) return null;
  const flow = FLOW_STYLES[step.kind];

  const copyPayload = async () => {
    if (step.payload === undefined) return;
    try {
      await navigator.clipboard.writeText(JSON.stringify(step.payload, null, 2));
      setCopied(true);
    } catch {
      /* Clipboard bị chặn (thường do không phải HTTPS) — bỏ qua im lặng. */
    }
  };

  const visibleLogs = steps.slice(0, stepIndex + 1).filter((s) => s.log);

  // Chiều của bước đang chạy bằng CHỮ (mục 51): “Nguồn → Đích”, khớp nhãn
  // TỪ/TỚI vẽ trên sơ đồ. Bước xử lý tại chỗ thì ghi tên node đang làm việc.
  const nodeName = (id?: string) => {
    if (!id) return null;
    const n = scenario?.nodes?.find((x) => x.id === id);
    return n ? n.label : id;
  };
  const edge = step.edge ? scenario?.edges?.find((e) => e.id === step.edge) : undefined;
  const route = edge
    ? { from: nodeName(step.reverse ? edge.to : edge.from), to: nodeName(step.reverse ? edge.from : edge.to) }
    : null;
  const atName = !edge && step.at ? nodeName(step.at) : null;

  return (
    <div className="flex h-full flex-col gap-4 overflow-y-auto p-4">
      {/* Thẻ tóm tắt bước */}
      <div className="rounded-xl border border-[#1d2740] bg-[#0a0f1e] p-3.5">
        <div className="mb-2 flex flex-wrap items-center gap-1.5">
          <span
            className="rounded-md px-2 py-0.5 font-mono text-[11px] font-bold"
            style={{ background: `${flow.color}22`, color: flow.color, border: `1px solid ${flow.color}55` }}
          >
            {flowLabel(step.kind, lang, scenario)}
          </span>
          {step.status ? (
            <span
              className="rounded-md px-2 py-0.5 font-mono text-[11px] font-bold"
              style={{ background: `${statusColor(step.status)}22`, color: statusColor(step.status), border: `1px solid ${statusColor(step.status)}55` }}
            >
              {step.status}
            </span>
          ) : null}
          {step.latencyMs != null ? (
            <span className="inline-flex items-center gap-1 rounded-md border border-[#1e3a5f] bg-[#0d1a2e] px-2 py-0.5 font-mono text-[11px] font-bold text-[#38bdf8]">
              <Gauge className="h-3 w-3" />
              {formatLatency(step.latencyMs)}
            </span>
          ) : null}
        </div>
        <div className="mb-1 font-mono text-[11px] font-semibold text-[#6f8098]" aria-live="polite">
          {lang === 'vi' ? 'Bước' : 'Step'} {stepIndex + 1}/{steps.length}
        </div>
        {route ? (
          <div className="mb-1.5 flex flex-wrap items-center gap-1.5 text-[12.5px] font-semibold text-[#c9d5ea]">
            <span className="rounded border border-dashed border-[#3a4d7a] px-1.5 py-0.5">
              {lang === 'vi' ? 'Từ' : 'From'} {route.from}
            </span>
            <span aria-hidden className="text-[#a78bfa]">→</span>
            <span className="rounded border border-[#a78bfa] px-1.5 py-0.5 text-[#e8eefc]">
              {lang === 'vi' ? 'Tới' : 'To'} {route.to}
            </span>
          </div>
        ) : atName ? (
          <div className="mb-1.5 text-[12.5px] font-semibold text-[#c9d5ea]">
            {lang === 'vi' ? 'Xử lý tại' : 'Processing at'} {atName}
          </div>
        ) : null}
        <h3 className="text-[16px] font-bold leading-snug text-[#e8eefc]">{tr(step.title, lang)}</h3>
        <p className="mt-1.5 text-[14px] leading-relaxed text-[#b6c4dd]">{tr(step.detail, lang)}</p>
      </div>

      {/* Gợi ý điểm dừng cho giảng viên */}
      {step.teachingNote ? (
        <div className="flex gap-2.5 rounded-xl border border-[#3f3410] bg-[#1a1503] p-3">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-[#fbbf24]" />
          <div>
            <div className="text-[11px] font-bold uppercase tracking-wider text-[#fbbf24]">
              {lang === 'vi' ? 'Điểm dừng để giảng' : 'Pause point'}
            </div>
            <p className="mt-1 text-[12.5px] leading-relaxed text-[#e2cf9a]">{tr(step.teachingNote, lang)}</p>
          </div>
        </div>
      ) : null}

      {step.query ? (
        <Section title={lang === 'vi' ? 'Tham số truy vấn' : 'Query params'}>
          <KeyValues data={step.query} />
        </Section>
      ) : null}

      {step.headers ? (
        <Section title="Headers">
          <KeyValues data={step.headers} />
        </Section>
      ) : null}

      {step.payload !== undefined ? (
        <Section title={lang === 'vi' ? 'Thân dữ liệu' : 'Payload'}>
          <div className="relative">
            <button
              type="button"
              onClick={copyPayload}
              className="absolute right-2 top-2 z-10 inline-flex items-center gap-1 rounded-md border border-[#243050] bg-[#0d1426] px-2 py-1 text-[10.5px] font-semibold text-[#93a4c4] transition-colors hover:border-[#3a4d7a] hover:text-[#e8eefc]"
            >
              {copied ? <Check className="h-3 w-3 text-[#4ade80]" /> : <Clipboard className="h-3 w-3" />}
              {copied ? (lang === 'vi' ? 'Đã chép' : 'Copied') : (lang === 'vi' ? 'Chép' : 'Copy')}
            </button>
            <JsonView data={step.payload} />
          </div>
        </Section>
      ) : null}

      {/* Nhật ký tích luỹ tới bước hiện tại */}
      {visibleLogs.length > 0 ? (
        <Section title={lang === 'vi' ? 'Nhật ký' : 'Log'}>
          <div
            ref={logRef}
            className="max-h-48 overflow-y-auto rounded-lg border border-[#1b2440] bg-[#070b16] p-2.5 font-mono text-[11.5px] leading-relaxed"
          >
            {visibleLogs.map((s, i) => (
              <div key={s.id} className="flex gap-2">
                <Terminal className="mt-[3px] h-3 w-3 shrink-0" style={{ color: FLOW_STYLES[s.kind].color }} />
                <span className={i === visibleLogs.length - 1 ? 'text-[#e8eefc]' : 'text-[#6b7c9b]'}>
                  {tr(s.log, lang)}
                </span>
              </div>
            ))}
          </div>
        </Section>
      ) : null}

      {/* Nguồn chính thức + tài liệu dễ học: người học mở bản gốc khi chưa hiểu. */}
      {scenario?.references && scenario.references.length > 0 ? (
        <Section title={lang === 'vi' ? 'Nguồn & đọc thêm' : 'Sources & further reading'}>
          <ul className="space-y-1.5">
            {scenario.references.map((r) => (
              <li key={r.url}>
                <a
                  href={r.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group flex gap-2 rounded-lg border border-[#1b2440] bg-[#070b16] p-2.5 transition-colors hover:border-[#3a4d7a] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#a78bfa]"
                >
                  <BookOpen
                    className="mt-[2px] h-3.5 w-3.5 shrink-0"
                    style={{ color: r.kind === 'official' ? '#7dd3fc' : '#c4b5fd' }}
                    aria-hidden
                  />
                  <span className="min-w-0 flex-1">
                    <span className="flex items-start gap-1 text-[12.5px] font-semibold leading-snug text-[#e8eefc]">
                      <span className="min-w-0 break-words">{r.title}</span>
                      <ExternalLink className="mt-[2px] h-3 w-3 shrink-0 text-[#6f8098] group-hover:text-[#e8eefc]" aria-hidden />
                    </span>
                    <span className="mt-0.5 block text-[10.5px] font-semibold uppercase tracking-wider text-[#5d6d8c]">
                      {r.kind === 'official'
                        ? lang === 'vi' ? 'Nguồn chính thức' : 'Official source'
                        : lang === 'vi' ? 'Tài liệu dễ học' : 'Learning material'}
                    </span>
                    {r.note ? (
                      <span className="mt-1 block text-[12px] leading-relaxed text-[#93a4c4]">{tr(r.note, lang)}</span>
                    ) : null}
                  </span>
                </a>
              </li>
            ))}
          </ul>
        </Section>
      ) : null}
    </div>
  );
}
