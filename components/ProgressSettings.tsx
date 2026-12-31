'use client';

import React, { useState } from 'react';
import {
  Flame,
  Sun,
  Moon,
  TrendingUp,
  Plus,
  Minus,
  Trash2,
  AlertCircle,
  CheckCircle2,
  HelpCircle,
  Trophy,
} from 'lucide-react';
import type { BodyMetricEntry, FacialTightSide, ShadowPtState } from '@/lib/types';
import {
  calculateStreak,
  getDateKey,
  getFacialDynamicDirective,
} from '@/lib/scheduleLogic';
import { useClientNowMs } from '@/lib/useClientNow';
import { ProgressChartSvg } from './ProgressChartSvg';

interface ProgressSettingsProps {
  appState: ShadowPtState;
  onUpdateFacialSide: (side: FacialTightSide) => void;
  onUpdateOverload: (bonusSeconds: number) => void;
  onAddBodyMetric: (entry: Omit<BodyMetricEntry, 'id'>) => void;
  onDeleteBodyMetric: (id: string) => void;
  onUpdateRkcRecord: (seconds: number) => void;
}

const OVERLOAD_PRESETS = [
  { value: 0, label: 'Mức chuẩn (+0s)', desc: 'Thời gian gốc cho người mới bắt đầu' },
  { value: 5, label: 'Tăng tiến +5s', desc: 'Cộng 5 giây cho toàn bộ bài giữ tĩnh' },
  { value: 10, label: 'Tăng tiến +10s', desc: 'Cộng 10 giây — đốt cơ sâu hơn rõ rệt' },
  { value: 15, label: 'Khắc nghiệt +15s', desc: 'Cộng 15 giây — cường độ Calisthenics nâng cao' },
];

export function ProgressSettings({
  appState,
  onUpdateFacialSide,
  onUpdateOverload,
  onAddBodyMetric,
  onDeleteBodyMetric,
  onUpdateRkcRecord,
}: ProgressSettingsProps) {
  const nowMs = useClientNowMs();
  const todayKey = nowMs !== null ? getDateKey(new Date(nowMs)) : '2026-12-31';

  const [chartMetric, setChartMetric] = useState<'waistCm' | 'weightKg'>('waistCm');
  const [dateOverride, setDateOverride] = useState<string | null>(null);
  const dateInput = dateOverride ?? (nowMs !== null ? todayKey : '');
  const setDateInput = (val: string) => setDateOverride(val);
  const [waistInput, setWaistInput] = useState<string>('');
  const [weightInput, setWeightInput] = useState<string>('');
  const [noteInput, setNoteInput] = useState<string>('');
  const [formError, setFormError] = useState<string>('');
  const [formSuccess, setFormSuccess] = useState<string>('');

  const [rkcInput, setRkcInput] = useState<string>(
    String(appState.rkcMaxHoldBestSeconds)
  );
  const [rkcSaved, setRkcSaved] = useState(false);

  const streak = calculateStreak(appState.completedSessions, todayKey);
  const morningCount = appState.completedSessions.filter(
    (s) => s.sessionType === 'morning'
  ).length;
  const eveningCount = appState.completedSessions.filter(
    (s) => s.sessionType === 'evening'
  ).length;

  const facialDirective = getFacialDynamicDirective(appState.facialTightSide);

  const sortedMetrics = [...appState.bodyMetrics].sort((a, b) =>
    a.date.localeCompare(b.date)
  );
  const latestMetric = sortedMetrics[sortedMetrics.length - 1];
  const firstMetric = sortedMetrics[0];
  const waistDelta =
    latestMetric && firstMetric && sortedMetrics.length > 1
      ? latestMetric.waistCm - firstMetric.waistCm
      : null;

  const handleLogMetric = (e: React.FormEvent) => {
    e.preventDefault();
    const waistVal = Number(waistInput);
    const weightVal = Number(weightInput);

    if (!dateInput) {
      setFormError('Vui lòng chọn ngày ghi chép.');
      setFormSuccess('');
      return;
    }
    if (!waistInput.trim() || !Number.isFinite(waistVal) || waistVal < 40 || waistVal > 180) {
      setFormError('Vui lòng nhập số đo vòng bụng hợp lệ (từ 40 đến 180 cm).');
      setFormSuccess('');
      return;
    }
    if (!weightInput.trim() || !Number.isFinite(weightVal) || weightVal < 30 || weightVal > 200) {
      setFormError('Vui lòng nhập cân nặng hợp lệ (từ 30 đến 200 kg).');
      setFormSuccess('');
      return;
    }

    setFormError('');
    onAddBodyMetric({
      date: dateInput,
      waistCm: Math.round(waistVal * 10) / 10,
      weightKg: Math.round(weightVal * 10) / 10,
      note: noteInput.trim() || undefined,
    });
    setWaistInput('');
    setWeightInput('');
    setNoteInput('');
    setFormSuccess('Đã lưu số đo tuần mới và cập nhật biểu đồ.');
  };

  const handleSaveRkc = (e: React.FormEvent) => {
    e.preventDefault();
    const val = Math.floor(Number(rkcInput));
    if (!Number.isFinite(val) || val < 5 || val > 600) return;
    onUpdateRkcRecord(val);
    setRkcSaved(true);
    window.setTimeout(() => setRkcSaved(false), 2500);
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <header className="space-y-1.5 border-b border-[#1F2937] pb-5">
        <h1 className="font-display text-3xl sm:text-4xl font-bold text-slate-50">
          Tiến Độ & Cài Đặt Cá Nhân Hóa
        </h1>
        <p className="text-sm text-slate-400">
          Theo dõi chuỗi ngày tập, vòng bụng theo tuần, mức tăng tiến giữ tĩnh và cấu hình bài tập lệch mặt theo cơ địa của bạn.
        </p>
      </header>

      {/* 4 Summary Metrics */}
      <section
        aria-label="Chỉ số tổng quan"
        className="grid grid-cols-2 lg:grid-cols-4 gap-4"
      >
        <div className="rounded-2xl bg-[#111827] border border-[#1F2937] p-5 space-y-1.5">
          <p className="text-xs text-slate-400 flex items-center gap-1.5">
            <Flame className="w-3.5 h-3.5 text-amber-400" />
            <span>Chuỗi ngày tập</span>
          </p>
          <p className="font-display text-4xl font-bold text-emerald-400 tabular-nums">
            {streak} <span className="text-sm font-sans font-normal text-slate-400">ngày</span>
          </p>
        </div>

        <div className="rounded-2xl bg-[#111827] border border-[#1F2937] p-5 space-y-1.5">
          <p className="text-xs text-slate-400 flex items-center gap-1.5">
            <Sun className="w-3.5 h-3.5 text-emerald-400" />
            <span>Ca Sáng hoàn thành</span>
          </p>
          <p className="font-display text-4xl font-bold text-slate-100 tabular-nums">
            {morningCount}{' '}
            <span className="text-sm font-sans font-normal text-slate-400">buổi</span>
          </p>
        </div>

        <div className="rounded-2xl bg-[#111827] border border-[#1F2937] p-5 space-y-1.5">
          <p className="text-xs text-slate-400 flex items-center gap-1.5">
            <Moon className="w-3.5 h-3.5 text-amber-400" />
            <span>Ca Tối hoàn thành</span>
          </p>
          <p className="font-display text-4xl font-bold text-slate-100 tabular-nums">
            {eveningCount}{' '}
            <span className="text-sm font-sans font-normal text-slate-400">buổi</span>
          </p>
        </div>

        <div className="rounded-2xl bg-[#111827] border border-[#1F2937] p-5 space-y-1.5">
          <p className="text-xs text-slate-400 flex items-center gap-1.5">
            <Trophy className="w-3.5 h-3.5 text-amber-400" />
            <span>Kỷ lục RKC Plank</span>
          </p>
          <p className="font-display text-4xl font-bold text-amber-400 tabular-nums">
            {appState.rkcMaxHoldBestSeconds}
            <span className="text-sm font-sans font-normal text-slate-400"> giây</span>
          </p>
        </div>
      </section>

      {/* Module 1 & 2: Facial Asymmetry Personalization + Progressive Overload */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Facial Asymmetry Personalization */}
        <div className="lg:col-span-7 rounded-2xl bg-[#111827] border border-[#1F2937] p-6 space-y-5">
          <div className="space-y-1">
            <h2 className="font-display text-2xl font-bold text-slate-50">
              Cá Nhân Hóa &ldquo;Cải Thiện Lệch Mặt&rdquo;
            </h2>
            <p className="text-sm text-slate-300">
              Bên mặt nào đang to hoặc cơ hàm cứng hơn?
            </p>
          </div>

          <div
            className="grid grid-cols-1 sm:grid-cols-3 gap-2.5"
            role="radiogroup"
            aria-label="Bên mặt đang to hoặc cơ hàm cứng hơn"
          >
            {[
              { id: 'left' as const, label: 'Bên Trái' },
              { id: 'right' as const, label: 'Bên Phải' },
              { id: 'unknown' as const, label: 'Chưa rõ — Tự kiểm tra' },
            ].map((option) => {
              const selected = appState.facialTightSide === option.id;
              return (
                <button
                  key={option.id}
                  type="button"
                  role="radio"
                  aria-checked={selected}
                  onClick={() => onUpdateFacialSide(option.id)}
                  className={`min-h-[46px] px-4 py-2.5 rounded-xl border text-sm font-semibold transition-colors cursor-pointer ${
                    selected
                      ? 'bg-emerald-500 border-emerald-500 text-[#090D16]'
                      : 'bg-[#090D16] border-[#1F2937] text-slate-300 hover:border-slate-600'
                  }`}
                >
                  {option.label}
                </button>
              );
            })}
          </div>

          {/* Live Dynamic Directive Preview */}
          <div className="rounded-xl bg-[#090D16] border border-[#1F2937] p-4 space-y-2">
            <p className="text-xs font-bold text-emerald-400">
              Hướng dẫn tự động trong bài tập lệch mặt:
            </p>
            <p className="text-sm font-medium text-slate-100 leading-relaxed">
              {facialDirective.shortSummary}
            </p>
            <p className="text-xs text-slate-400 leading-relaxed">
              {facialDirective.detailedRule}
            </p>
          </div>

          {/* Self-Check Guide when Unknown */}
          {appState.facialTightSide === 'unknown' && (
            <div className="pt-3 border-t border-[#1F2937] space-y-2.5">
              <p className="text-xs font-semibold text-amber-400 flex items-center gap-1.5">
                <HelpCircle className="w-4 h-4" />
                <span>Cách tự kiểm tra chính xác trong 30 giây</span>
              </p>
              <ol className="text-xs text-slate-300 space-y-1.5 list-decimal pl-4 leading-relaxed">
                <li>
                  Đặt 2 đầu ngón tay lên hai góc hàm dưới rồi cắn nhẹ răng hàm: bên cơ phồng to, dày và cứng hơn là bên cơ cắn đang quá tải.
                </li>
                <li>
                  Nhớ lại thói quen ăn uống &amp; ngủ: bạn thường nhai cơm chủ yếu bên nào và hay nằm nghiêng áp má nào xuống gối?
                </li>
                <li>
                  Chụp ảnh camera sau (không lật gương) khi thả lỏng mặt: bên góc hàm vuông/to hơn là bên cần ưu tiên Massage nhả cơ cắn 60s.
                </li>
              </ol>
            </div>
          )}
        </div>

        {/* Progressive Overload Control + RKC Max Hold Record */}
        <div className="lg:col-span-5 rounded-2xl bg-[#111827] border border-[#1F2937] p-6 flex flex-col justify-between gap-6">
          <div className="space-y-4">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2 className="font-display text-2xl font-bold text-slate-50 flex items-center gap-2">
                  <TrendingUp className="w-5 h-5 text-emerald-400" />
                  <span>Tăng Tiến Tự Động</span>
                </h2>
                <p className="text-xs text-slate-400 mt-0.5">
                  Cộng thêm thời gian giữ cho toàn bộ bài Isometric khi mức hiện tại đã nhẹ.
                </p>
              </div>
              <span className="font-mono text-xl font-bold text-emerald-400 tabular-nums shrink-0">
                +{appState.overloadBonusSeconds}s
              </span>
            </div>

            {/* Stepper + Quick Presets */}
            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={() =>
                  onUpdateOverload(Math.max(0, appState.overloadBonusSeconds - 5))
                }
                disabled={appState.overloadBonusSeconds <= 0}
                aria-label="Giảm 5 giây tăng tiến"
                className="min-h-[44px] flex-1 px-3 py-2 rounded-xl bg-[#090D16] hover:bg-slate-800 disabled:opacity-40 border border-[#1F2937] text-slate-200 text-sm font-semibold inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer disabled:cursor-not-allowed"
              >
                <Minus className="w-4 h-4" />
                <span>Giảm 5s</span>
              </button>
              <button
                type="button"
                onClick={() =>
                  onUpdateOverload(Math.min(30, appState.overloadBonusSeconds + 5))
                }
                disabled={appState.overloadBonusSeconds >= 30}
                aria-label="Tăng 5 giây tăng tiến"
                className="min-h-[44px] flex-1 px-3 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 disabled:opacity-40 text-[#090D16] text-sm font-bold inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer disabled:cursor-not-allowed"
              >
                <Plus className="w-4 h-4" />
                <span>Tăng +5s</span>
              </button>
            </div>

            <div className="grid grid-cols-2 gap-2">
              {OVERLOAD_PRESETS.map((preset) => {
                const active = appState.overloadBonusSeconds === preset.value;
                return (
                  <button
                    key={preset.value}
                    type="button"
                    onClick={() => onUpdateOverload(preset.value)}
                    className={`min-h-[44px] px-3 py-2 rounded-xl border text-left transition-colors cursor-pointer ${
                      active
                        ? 'bg-emerald-500/15 border-emerald-500 text-emerald-300'
                        : 'bg-[#090D16] border-[#1F2937] text-slate-300 hover:border-slate-600'
                    }`}
                  >
                    <p className="text-xs font-bold">{preset.label}</p>
                    <p className="text-[11px] text-slate-400 mt-0.5 line-clamp-1">
                      {preset.desc}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>

          {/* RKC Max Hold Record Logger */}
          <form
            onSubmit={handleSaveRkc}
            className="pt-4 border-t border-[#1F2937] space-y-2.5"
          >
            <label
              htmlFor="rkc-record-input"
              className="block text-xs font-semibold text-slate-300"
            >
              Cập nhật kỷ lục RKC Plank Chủ Nhật (giây)
            </label>
            <div className="flex items-center gap-2">
              <input
                id="rkc-record-input"
                type="number"
                min={5}
                max={600}
                value={rkcInput}
                onChange={(e) => setRkcInput(e.target.value)}
                className="w-28 min-h-[44px] px-3 py-2 rounded-xl bg-[#090D16] border border-[#1F2937] text-sm font-mono text-slate-100 tabular-nums focus:outline-none focus:border-emerald-500"
              />
              <button
                type="submit"
                className="min-h-[44px] px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 border border-[#1F2937] text-slate-100 text-xs font-semibold transition-colors cursor-pointer"
              >
                Lưu kỷ lục
              </button>
              {rkcSaved && (
                <span className="text-xs text-emerald-400 font-medium">
                  Đã lưu!
                </span>
              )}
            </div>
          </form>
        </div>
      </section>

      {/* Weekly Waist & Weight Tracker + SVG Line Chart */}
      <section className="rounded-2xl bg-[#111827] border border-[#1F2937] p-6 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="font-display text-2xl font-bold text-slate-50">
              Biểu Đồ Vòng Bụng (cm) & Cân Nặng (kg)
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">
              Đo vòng bụng ngang rốn vào buổi sáng bụng đói mỗi tuần một lần để thấy bụng phẳng rõ rệt.
              {waistDelta !== null && (
                <span className="ml-2 font-mono font-semibold text-emerald-400">
                  Biến thiên vòng bụng: {waistDelta > 0 ? `+${waistDelta.toFixed(1)}` : waistDelta.toFixed(1)} cm
                </span>
              )}
            </p>
          </div>

          <div
            className="inline-flex p-1 rounded-xl bg-[#090D16] border border-[#1F2937] self-start"
            role="group"
            aria-label="Chọn chỉ số hiển thị biểu đồ"
          >
            <button
              type="button"
              onClick={() => setChartMetric('waistCm')}
              className={`min-h-[38px] px-4 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                chartMetric === 'waistCm'
                  ? 'bg-emerald-500 text-[#090D16]'
                  : 'text-slate-400 hover:text-slate-100'
              }`}
            >
              Vòng bụng (cm)
            </button>
            <button
              type="button"
              onClick={() => setChartMetric('weightKg')}
              className={`min-h-[38px] px-4 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                chartMetric === 'weightKg'
                  ? 'bg-amber-500 text-[#090D16]'
                  : 'text-slate-400 hover:text-slate-100'
              }`}
            >
              Cân nặng (kg)
            </button>
          </div>
        </div>

        {/* SVG Chart */}
        <ProgressChartSvg entries={appState.bodyMetrics} metric={chartMetric} />

        {/* Add Weekly Measurement Form */}
        <form
          onSubmit={handleLogMetric}
          className="pt-5 border-t border-[#1F2937] space-y-4"
        >
          <h3 className="text-sm font-semibold text-slate-200">
            Ghi chép số đo tuần mới
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            <div>
              <label
                htmlFor="metric-date"
                className="block text-xs text-slate-400 mb-1.5"
              >
                Ngày đo
              </label>
              <input
                id="metric-date"
                type="date"
                value={dateInput}
                onChange={(e) => setDateInput(e.target.value)}
                className="w-full min-h-[44px] px-3 py-2 rounded-xl bg-[#090D16] border border-[#1F2937] text-sm font-mono text-slate-100 focus:outline-none focus:border-emerald-500"
              />
            </div>

            <div>
              <label
                htmlFor="metric-waist"
                className="block text-xs text-slate-400 mb-1.5"
              >
                Vòng bụng (cm)
              </label>
              <input
                id="metric-waist"
                type="number"
                step="0.1"
                placeholder="VD: 81.2"
                value={waistInput}
                onChange={(e) => setWaistInput(e.target.value)}
                className="w-full min-h-[44px] px-3 py-2 rounded-xl bg-[#090D16] border border-[#1F2937] text-sm font-mono text-slate-100 placeholder:text-slate-600 focus:outline-none focus:border-emerald-500"
              />
            </div>

            <div>
              <label
                htmlFor="metric-weight"
                className="block text-xs text-slate-400 mb-1.5"
              >
                Cân nặng (kg)
              </label>
              <input
                id="metric-weight"
                type="number"
                step="0.1"
                placeholder="VD: 69.5"
                value={weightInput}
                onChange={(e) => setWeightInput(e.target.value)}
                className="w-full min-h-[44px] px-3 py-2 rounded-xl bg-[#090D16] border border-[#1F2937] text-sm font-mono text-slate-100 placeholder:text-slate-600 focus:outline-none focus:border-emerald-500"
              />
            </div>

            <div>
              <label
                htmlFor="metric-note"
                className="block text-xs text-slate-400 mb-1.5"
              >
                Ghi chú (tùy chọn)
              </label>
              <input
                id="metric-note"
                type="text"
                placeholder="VD: Bụng dưới phẳng hơn"
                value={noteInput}
                onChange={(e) => setNoteInput(e.target.value)}
                className="w-full min-h-[44px] px-3 py-2 rounded-xl bg-[#090D16] border border-[#1F2937] text-sm text-slate-100 placeholder:text-slate-600 focus:outline-none focus:border-emerald-500"
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="submit"
              className="min-h-[44px] px-5 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-[#090D16] font-bold text-sm transition-colors cursor-pointer"
            >
              Lưu số đo tuần
            </button>
            {formError && (
              <p className="flex items-center gap-1.5 text-xs text-rose-400" role="alert">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{formError}</span>
              </p>
            )}
            {formSuccess && !formError && (
              <p className="flex items-center gap-1.5 text-xs text-emerald-400">
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                <span>{formSuccess}</span>
              </p>
            )}
          </div>
        </form>

        {/* Measurement History Table */}
        <div className="pt-4 border-t border-[#1F2937] overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-[#1F2937] text-xs text-slate-400">
                <th className="py-2.5 pr-4 font-medium">Ngày</th>
                <th className="py-2.5 px-4 font-medium text-right">Vòng bụng</th>
                <th className="py-2.5 px-4 font-medium text-right">Cân nặng</th>
                <th className="py-2.5 px-4 font-medium">Ghi chú</th>
                <th className="py-2.5 pl-4 font-medium text-right">Xóa</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#1F2937]">
              {[...sortedMetrics].reverse().map((entry) => (
                <tr key={entry.id} className="hover:bg-slate-800/30">
                  <td className="py-2.5 pr-4 font-mono text-xs text-slate-300 tabular-nums whitespace-nowrap">
                    {entry.date}
                  </td>
                  <td className="py-2.5 px-4 font-mono font-semibold text-emerald-400 text-right tabular-nums whitespace-nowrap">
                    {entry.waistCm.toFixed(1)} cm
                  </td>
                  <td className="py-2.5 px-4 font-mono text-amber-400 text-right tabular-nums whitespace-nowrap">
                    {entry.weightKg.toFixed(1)} kg
                  </td>
                  <td className="py-2.5 px-4 text-xs text-slate-400 max-w-xs truncate">
                    {entry.note || '—'}
                  </td>
                  <td className="py-2.5 pl-4 text-right">
                    <button
                      type="button"
                      onClick={() => onDeleteBodyMetric(entry.id)}
                      aria-label={`Xóa bản ghi ngày ${entry.date}`}
                      className="min-h-[36px] min-w-[36px] inline-flex items-center justify-center rounded-lg text-slate-500 hover:text-rose-400 hover:bg-slate-800 transition-colors cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
