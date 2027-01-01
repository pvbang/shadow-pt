'use client';

import React, { useRef, useState } from 'react';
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
  Download,
  Upload,
  Database,
  Volume2,
  VolumeX,
  Mic,
  MicOff,
  Copy,
  Share2,
  ClipboardPaste,
  ShieldCheck,
} from 'lucide-react';
import type {
  BodyMetricEntry,
  FacialTightSide,
  ScheduleMode,
  ShadowPtState,
} from '@/lib/types';
import {
  calculateBmi,
  calculateStreak,
  getDateKey,
  getFacialDynamicDirective,
  getProteinTargetGrams,
} from '@/lib/scheduleLogic';
import { isValidDateKey, logSatisfiesSession } from '@/lib/progressCalendar';
import {
  decodeBackupCode,
  encodeBackupCode,
  exportShadowPtStateJson,
  getLastBackupAt,
  importShadowPtStateJson,
  setLastBackupAt,
} from '@/lib/storage';
import { useClientNowMs } from '@/lib/useClientNow';
import { ProgressChartSvg } from './ProgressChartSvg';

interface ProgressSettingsProps {
  appState: ShadowPtState;
  onUpdateScheduleMode: (mode: ScheduleMode) => void;
  onUpdateFacialSide: (side: FacialTightSide) => void;
  onUpdateOverload: (bonusSeconds: number) => void;
  onAddBodyMetric: (entry: Omit<BodyMetricEntry, 'id'>) => void;
  onDeleteBodyMetric: (id: string) => void;
  onUpdateRkcRecord: (seconds: number) => void;
  onImportState: (state: ShadowPtState) => void;
  onToggleSound: () => void;
  onToggleVoice: () => void;
  onUpdateProfile: (profile: {
    heightCm: number;
    startWeightKg: number;
    programStartDate: string;
  }) => void;
}

const OVERLOAD_PRESETS = [
  { value: 0, label: 'Mức chuẩn (+0s)', desc: 'Thời gian gốc cho người mới bắt đầu' },
  { value: 5, label: 'Tăng tiến +5s', desc: 'Cộng 5 giây cho toàn bộ bài giữ tĩnh' },
  { value: 10, label: 'Tăng tiến +10s', desc: 'Cộng 10 giây — đốt cơ sâu hơn rõ rệt' },
  { value: 15, label: 'Khắc nghiệt +15s', desc: 'Cộng 15 giây — cường độ Calisthenics nâng cao' },
];

export function ProgressSettings({
  appState,
  onUpdateScheduleMode,
  onUpdateFacialSide,
  onUpdateOverload,
  onAddBodyMetric,
  onDeleteBodyMetric,
  onUpdateRkcRecord,
  onImportState,
  onToggleSound,
  onToggleVoice,
  onUpdateProfile,
}: ProgressSettingsProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [backupMessage, setBackupMessage] = useState('');
  const [backupError, setBackupError] = useState('');
  const [generatedBackup, setGeneratedBackup] = useState<{
    code: string;
    snapshot: string;
  } | null>(null);
  const [restoreOpen, setRestoreOpen] = useState(false);
  const [restoreCodeInput, setRestoreCodeInput] = useState('');
  const [restoring, setRestoring] = useState(false);

  const [profileHeightOverride, setProfileHeightOverride] = useState<string | null>(null);
  const [profileWeightOverride, setProfileWeightOverride] = useState<string | null>(null);
  const [profileStartOverride, setProfileStartOverride] = useState<string | null>(null);
  const [profileError, setProfileError] = useState('');
  const [profileSaved, setProfileSaved] = useState(false);
  const profileHeightInput = profileHeightOverride ?? String(appState.heightCm);
  const profileWeightInput = profileWeightOverride ?? String(appState.startWeightKg);
  const profileStartDateInput = profileStartOverride ?? appState.programStartDate;
  const previewHeight = Number(profileHeightInput);
  const previewWeight = Number(profileWeightInput);
  const previewBmi =
    Number.isFinite(previewHeight) && Number.isFinite(previewWeight)
      ? calculateBmi(previewHeight, previewWeight)
      : 0;
  const previewProtein =
    Number.isFinite(previewWeight) && previewWeight > 0
      ? getProteinTargetGrams(previewWeight)
      : { min: 0, max: 0 };
  const nowMs = useClientNowMs();
  const todayKey = nowMs !== null ? getDateKey(new Date(nowMs)) : '2026-12-31';
  const lastBackupAt = nowMs !== null ? getLastBackupAt() : null;
  const lastBackupLabel = lastBackupAt
    ? new Date(lastBackupAt).toLocaleString('vi-VN', {
        hour: '2-digit',
        minute: '2-digit',
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
      })
    : null;
  // Only show the generated code while it still matches the current state;
  // any later edit hides it so an outdated code can never be copied by mistake.
  const currentStateSnapshot = JSON.stringify(appState);
  const backupCode =
    generatedBackup && generatedBackup.snapshot === currentStateSnapshot
      ? generatedBackup.code
      : '';
  const backupCodeOutdated = Boolean(generatedBackup && !backupCode);

  const [chartMetric, setChartMetric] = useState<'waistCm' | 'weightKg'>('waistCm');
  const [dateOverride, setDateOverride] = useState<string | null>(null);
  const dateInput = dateOverride ?? (nowMs !== null ? todayKey : '');
  const setDateInput = (val: string) => setDateOverride(val);
  const [waistInput, setWaistInput] = useState<string>('');
  const [weightInput, setWeightInput] = useState<string>('');
  const [noteInput, setNoteInput] = useState<string>('');
  const [formError, setFormError] = useState<string>('');
  const [formSuccess, setFormSuccess] = useState<string>('');

  const [rkcOverride, setRkcOverride] = useState<string | null>(null);
  // Controlled by current state unless the user is mid-edit (also syncs after backup import).
  const rkcInput =
    rkcOverride ?? String(appState.rkcMaxHoldBestSeconds);
  const setRkcInput = (value: string) => setRkcOverride(value);
  const [rkcSaved, setRkcSaved] = useState(false);

  const streak = calculateStreak(appState.completedSessions, todayKey);
  const morningCount = appState.completedSessions.filter((s) =>
    logSatisfiesSession(s, 'morning', 'split')
  ).length;
  const eveningCount = appState.completedSessions.filter((s) =>
    logSatisfiesSession(s, 'evening', 'split')
  ).length;

  const singleMode = appState.scheduleMode === 'single';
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
    setRkcOverride(null);
    setRkcSaved(true);
    window.setTimeout(() => setRkcSaved(false), 2500);
  };

  const completedMakeupCount = appState.completedSessions.filter(
    (s) => s.isMakeup || (s.forDate && s.forDate !== s.date)
  ).length;

  const markBackupDone = () => {
    const iso = new Date().toISOString();
    setLastBackupAt(iso);
    return iso;
  };

  const handleExportBackup = () => {
    try {
      const json = exportShadowPtStateJson(appState);
      const blob = new Blob([json], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const anchor = document.createElement('a');
      anchor.href = url;
      anchor.download = `shadow-pt-backup-${todayKey}.json`;
      document.body.appendChild(anchor);
      anchor.click();
      anchor.remove();
      URL.revokeObjectURL(url);
      markBackupDone();
      setBackupError('');
      setBackupMessage(
        'Đã tạo tệp sao lưu JSON trong thư mục Tải xuống — hãy lưu tệp vào Google Drive / Ghi chú / Zalo để dùng khi đổi máy.'
      );
    } catch {
      setBackupMessage('');
      setBackupError('Không thể tạo tệp sao lưu trên trình duyệt này.');
    }
  };

  const handleCopyBackupCode = async () => {
    try {
      const snapshot = JSON.stringify(appState);
      const code = await encodeBackupCode(appState);
      setGeneratedBackup({ code, snapshot });
      setBackupError('');
      try {
        await navigator.clipboard.writeText(code);
        markBackupDone();
        setBackupMessage(
          `Đã sao chép mã sao lưu (${code.length.toLocaleString('vi-VN')} ký tự). Hãy dán vào Ghi chú / Zalo / Google Drive để dành — trên máy mới chỉ cần dán lại vào “Khôi phục từ mã”.`
        );
      } catch {
        setBackupMessage(
          'Mã sao lưu đã tạo bên dưới. Bấm vào ô mã, sao chép thủ công (Ctrl/Cmd + C) — khi bạn sao chép xong app sẽ ghi nhận đã sao lưu.'
        );
      }
    } catch {
      setBackupMessage('');
      setBackupError('Không thể tạo mã sao lưu trên trình duyệt này. Hãy thử xuất tệp JSON.');
    }
  };

  const handleManualCodeCopy = () => {
    if (!backupCode) return;
    markBackupDone();
    setBackupError('');
    setBackupMessage(
      'Đã sao chép mã sao lưu — hãy lưu vào Ghi chú / Zalo / Google Drive để dùng khi đổi máy.'
    );
  };

  const handleShareBackup = async () => {
    try {
      const snapshot = JSON.stringify(appState);
      const code = await encodeBackupCode(appState);
      setGeneratedBackup({ code, snapshot });
      setBackupError('');
      let shared = false;
      if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
        try {
          await navigator.share({
            title: 'SHADOW PT — mã sao lưu tiến độ',
            text: code,
          });
          shared = true;
          markBackupDone();
          setBackupMessage(
            'Đã mở bảng chia sẻ — chọn Ghi chú / Google Drive / Zalo để lưu mã sao lưu này.'
          );
        } catch (err) {
          if (err instanceof DOMException && err.name === 'AbortError') return;
          // Share unavailable in this context (desktop/unsupported) → fall back to clipboard.
        }
      }
      if (!shared) {
        try {
          await navigator.clipboard.writeText(code);
          markBackupDone();
          setBackupMessage(
            'Đã sao chép mã sao lưu (trình duyệt không hỗ trợ bảng chia sẻ) — hãy dán vào Ghi chú / Zalo / Google Drive để dành.'
          );
        } catch {
          setBackupMessage(
            'Trình duyệt không hỗ trợ bảng chia sẻ — mã đã hiện bên dưới, hãy bấm vào ô mã và sao chép thủ công.'
          );
        }
      }
    } catch {
      setBackupMessage('');
      setBackupError('Không thể tạo mã sao lưu để chia sẻ trên trình duyệt này.');
    }
  };

  const handleRestoreFromCode = async (e: React.FormEvent) => {
    e.preventDefault();
    if (restoring) return;
    setRestoring(true);
    try {
      const imported = await decodeBackupCode(restoreCodeInput);
      const confirmed = window.confirm(
        'Khôi phục từ mã sẽ thay thế toàn bộ tiến độ hiện tại trên máy này. Bạn có chắc muốn tiếp tục?'
      );
      if (!confirmed) return;
      onImportState(imported);
      markBackupDone();
      setGeneratedBackup(null);
      setRestoreCodeInput('');
      setRestoreOpen(false);
      setBackupError('');
      setBackupMessage(
        `Đã khôi phục tiến độ: ${imported.completedSessions.length} buổi tập, ${imported.bodyMetrics.length} số đo, chuỗi thói quen đã lưu.`
      );
    } catch (err) {
      setBackupMessage('');
      setBackupError(
        err instanceof Error ? err.message : 'Không đọc được mã sao lưu.'
      );
    } finally {
      setRestoring(false);
    }
  };

  const handleImportFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    try {
      const text = await file.text();
      const imported = importShadowPtStateJson(text);
      const confirmed = window.confirm(
        'Nhập bản sao sẽ thay thế toàn bộ tiến độ hiện tại trên máy này. Bạn có chắc muốn tiếp tục?'
      );
      if (!confirmed) return;
      onImportState(imported);
      markBackupDone();
      setGeneratedBackup(null);
      setBackupError('');
      setBackupMessage(
        `Đã khôi phục bản sao: ${imported.completedSessions.length} buổi tập, ${imported.bodyMetrics.length} số đo.`
      );
    } catch (err) {
      setBackupMessage('');
      setBackupError(
        err instanceof Error ? err.message : 'Không đọc được tệp sao lưu.'
      );
    }
  };

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    const heightVal = Number(profileHeightInput);
    const weightVal = Number(profileWeightInput);
    if (!Number.isFinite(heightVal) || heightVal < 120 || heightVal > 230) {
      setProfileError('Chiều cao hợp lệ từ 120 đến 230 cm.');
      setProfileSaved(false);
      return;
    }
    if (!Number.isFinite(weightVal) || weightVal < 30 || weightVal > 200) {
      setProfileError('Cân nặng hợp lệ từ 30 đến 200 kg.');
      setProfileSaved(false);
      return;
    }
    if (!isValidDateKey(profileStartDateInput)) {
      setProfileError('Ngày bắt đầu lộ trình chưa hợp lệ (định dạng YYYY-MM-DD).');
      setProfileSaved(false);
      return;
    }
    setProfileError('');
    onUpdateProfile({
      heightCm: Math.round(heightVal),
      startWeightKg: Math.round(weightVal * 10) / 10,
      programStartDate: profileStartDateInput,
    });
    setProfileHeightOverride(null);
    setProfileWeightOverride(null);
    setProfileStartOverride(null);
    setProfileSaved(true);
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

        {singleMode ? (
          <>
            <div className="rounded-2xl bg-[#111827] border border-[#1F2937] p-5 space-y-1.5">
              <p className="text-xs text-slate-400 flex items-center gap-1.5">
                <Moon className="w-3.5 h-3.5 text-amber-400" />
                <span>Buổi tối / tổng hợp xong</span>
              </p>
              <p className="font-display text-4xl font-bold text-slate-100 tabular-nums">
                {eveningCount}{' '}
                <span className="text-sm font-sans font-normal text-slate-400">buổi</span>
              </p>
            </div>

            <div className="rounded-2xl bg-[#111827] border border-[#1F2937] p-5 space-y-1.5">
              <p className="text-xs text-slate-400 flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                <span>Tổng buổi đã tập</span>
              </p>
              <p className="font-display text-4xl font-bold text-slate-100 tabular-nums">
                {appState.completedSessions.length}{' '}
                <span className="text-sm font-sans font-normal text-slate-400">buổi</span>
              </p>
            </div>
          </>
        ) : (
          <>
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
          </>
        )}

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

      {/* Schedule mode: single merged evening session (default) or split morning + evening */}
      <section
        aria-labelledby="schedule-mode-heading"
        className="rounded-2xl bg-[#111827] border border-[#1F2937] p-5 sm:p-6 space-y-4"
      >
        <div className="space-y-1">
          <h2
            id="schedule-mode-heading"
            className="font-display text-2xl font-bold text-slate-50"
          >
            Chế Độ Lịch Tập Mỗi Ngày
          </h2>
          <p className="text-xs text-slate-400 leading-relaxed">
            Chọn{' '}
            <strong className="text-slate-200">1 buổi tối tổng hợp</strong> (mặc
            định — gộp trọn Sáng + Tối) hoặc tách{' '}
            <strong className="text-slate-200">2 ca Sáng + Tối</strong>. Đổi bất cứ
            lúc nào, không mất tiến độ.
          </p>
        </div>

        <div
          className="grid grid-cols-1 md:grid-cols-2 gap-3"
          role="radiogroup"
          aria-label="Chế độ lịch tập mỗi ngày"
        >
          <button
            type="button"
            role="radio"
            aria-checked={singleMode}
            onClick={() => onUpdateScheduleMode('single')}
            className={`min-h-[46px] rounded-xl border p-4 text-left space-y-1.5 transition-colors cursor-pointer ${
              singleMode
                ? 'bg-emerald-500/15 border-emerald-500'
                : 'bg-[#090D16] border-[#1F2937] hover:border-slate-600'
            }`}
          >
            <div className="flex items-start justify-between gap-2">
              <p
                className={`text-sm font-bold ${
                  singleMode ? 'text-emerald-300' : 'text-slate-100'
                }`}
              >
                1 buổi/ngày — Buổi tối tổng hợp
              </p>
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-emerald-500/15 border border-emerald-500/35 text-emerald-300 whitespace-nowrap">
                MẶC ĐỊNH
              </span>
            </div>
            <p className="text-xs text-slate-400 leading-relaxed">
              Gộp trọn Ca Sáng + Ca Tối vào một buổi tối (18:00–20:00, ~51–56
              phút; Chủ Nhật phục hồi ~37 phút). Chỉ cần tập một lần mỗi ngày.
            </p>
          </button>

          <button
            type="button"
            role="radio"
            aria-checked={!singleMode}
            onClick={() => onUpdateScheduleMode('split')}
            className={`min-h-[46px] rounded-xl border p-4 text-left space-y-1.5 transition-colors cursor-pointer ${
              !singleMode
                ? 'bg-amber-500/15 border-amber-500'
                : 'bg-[#090D16] border-[#1F2937] hover:border-slate-600'
            }`}
          >
            <div className="flex items-start justify-between gap-2">
              <p
                className={`text-sm font-bold ${
                  !singleMode ? 'text-amber-300' : 'text-slate-100'
                }`}
              >
                2 buổi/ngày — Ca Sáng + Ca Tối
              </p>
            </div>
            <p className="text-xs text-slate-400 leading-relaxed">
              Giữ lịch tách ca: Ca Sáng 22–24 phút (bụng phẳng + Mặt – Cổ – Dáng)
              và Ca Tối 30–35 phút (thân trên, core, giãn cơ). Chủ Nhật tối có
              thể nghỉ hoàn toàn.
            </p>
          </button>
        </div>

        <p className="text-[11px] text-slate-400 leading-relaxed">
          Đổi chế độ không xóa lịch sử: buổi gộp được tính đủ cho cả Sáng + Tối
          nếu bạn chuyển lại 2 ca; buổi cũ vẫn hiện trong Lịch 30 ngày.
        </p>
      </section>

      {/* Module 1 & 2: Facial Asymmetry Personalization + Progressive Overload */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Facial Asymmetry Personalization */}
        <div className="lg:col-span-7 rounded-2xl bg-[#111827] border border-[#1F2937] p-6 space-y-5">
          <div className="space-y-1">
            <h2 className="font-display text-2xl font-bold text-slate-50">
              Cá Nhân Hóa Mặt – Dáng (Lệch Mặt &amp; Cổ – Vai)
            </h2>
            <p className="text-sm text-slate-300">
              Bên mặt nào đang to hơn hoặc cơ hàm cứng hơn? (Bạn hay nhai bên nào?)
            </p>
            <p className="text-xs text-slate-400 leading-relaxed">
              Bạn cho biết trước đây hay nhai bên trái nên máy mới đã mặc định chọn{' '}
              <strong className="text-slate-200">Bên Trái</strong>. Nếu máy này đang để
              “Chưa rõ”, hãy bấm <strong className="text-slate-200">Bên Trái</strong> một
              lần; khi chọn bên, hướng dẫn nhả cơ cắn – thái dương, kích hoạt gò má và
              nhai lại sẽ tự đổi theo.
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

      {/* Personal profile & programme start date */}
      <section className="rounded-2xl bg-[#111827] border border-[#1F2937] p-6 space-y-4">
        <div className="space-y-1">
          <h2 className="font-display text-2xl font-bold text-slate-50">
            Hồ Sơ Cá Nhân &amp; Ngày Bắt Đầu Lộ Trình
          </h2>
          <p className="text-xs text-slate-400 leading-relaxed">
            Dùng để tính BMI và mục tiêu đạm mỗi ngày (1,6–2,2 g/kg). Bạn có thể
            đặt ngày bắt đầu là <strong className="text-slate-200">01/01/2027</strong>{' '}
            để lịch 30 ngày và chuỗi ngày tập bắt đầu đúng từ ngày đó.
          </p>
        </div>

        <form onSubmit={handleSaveProfile} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label htmlFor="profile-height" className="block text-xs text-slate-400 mb-1.5">
                Chiều cao (cm)
              </label>
              <input
                id="profile-height"
                type="number"
                step="1"
                min={120}
                max={230}
                value={profileHeightInput}
                onChange={(e) => {
                  setProfileHeightOverride(e.target.value);
                  if (profileError) setProfileError('');
                  if (profileSaved) setProfileSaved(false);
                }}
                className="w-full min-h-[44px] px-3 py-2 rounded-xl bg-[#090D16] border border-[#1F2937] text-sm font-mono text-slate-100 tabular-nums focus:outline-none focus:border-emerald-500"
              />
            </div>
            <div>
              <label htmlFor="profile-weight" className="block text-xs text-slate-400 mb-1.5">
                Cân nặng ban đầu (kg)
              </label>
              <input
                id="profile-weight"
                type="number"
                step="0.1"
                min={30}
                max={200}
                value={profileWeightInput}
                onChange={(e) => {
                  setProfileWeightOverride(e.target.value);
                  if (profileError) setProfileError('');
                  if (profileSaved) setProfileSaved(false);
                }}
                className="w-full min-h-[44px] px-3 py-2 rounded-xl bg-[#090D16] border border-[#1F2937] text-sm font-mono text-slate-100 tabular-nums focus:outline-none focus:border-emerald-500"
              />
            </div>
            <div>
              <label htmlFor="profile-start-date" className="block text-xs text-slate-400 mb-1.5">
                Ngày bắt đầu lộ trình
              </label>
              <input
                id="profile-start-date"
                type="date"
                value={profileStartDateInput}
                onChange={(e) => {
                  setProfileStartOverride(e.target.value);
                  if (profileError) setProfileError('');
                  if (profileSaved) setProfileSaved(false);
                }}
                className="w-full min-h-[44px] px-3 py-2 rounded-xl bg-[#090D16] border border-[#1F2937] text-sm font-mono text-slate-100 focus:outline-none focus:border-emerald-500"
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-slate-300">
            <span>
              BMI xem trước:{' '}
              <strong className="font-mono text-emerald-400">
                {previewBmi > 0 ? previewBmi.toFixed(1) : '—'}
              </strong>
            </span>
            <span>
              Đạm mục tiêu:{' '}
              <strong className="font-mono text-amber-300">
                {previewProtein.min}–{previewProtein.max} g/ngày
              </strong>
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="submit"
              className="min-h-[44px] px-5 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-[#090D16] font-bold text-sm transition-colors cursor-pointer"
            >
              Lưu hồ sơ &amp; ngày bắt đầu
            </button>
            {profileError && (
              <p className="flex items-center gap-1.5 text-xs text-rose-400" role="alert">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{profileError}</span>
              </p>
            )}
            {profileSaved && !profileError && (
              <p className="flex items-center gap-1.5 text-xs text-emerald-400">
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                <span>Đã lưu hồ sơ và ngày bắt đầu lộ trình.</span>
              </p>
            )}
          </div>
        </form>
      </section>

      {/* Audio preferences + Data backup */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-5 rounded-2xl bg-[#111827] border border-[#1F2937] p-6 space-y-4">
          <div className="space-y-1">
            <h2 className="font-display text-2xl font-bold text-slate-50">
              Âm Thanh &amp; Giọng PT
            </h2>
            <p className="text-xs text-slate-400 leading-relaxed">
              Tiếng bíp đếm ngược, chuông vào hiệp và giọng đọc &ldquo;Mẹo tà
              đạo&rdquo; khi tập PT rảnh tay.
            </p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={onToggleSound}
              aria-pressed={appState.soundEnabled}
              className={`min-h-[46px] px-4 py-2.5 rounded-xl border text-xs font-semibold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer ${
                appState.soundEnabled
                  ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-300'
                  : 'bg-[#090D16] border-[#1F2937] text-slate-400'
              }`}
            >
              {appState.soundEnabled ? (
                <Volume2 className="w-4 h-4" />
              ) : (
                <VolumeX className="w-4 h-4" />
              )}
              <span>{appState.soundEnabled ? 'Âm báo: Đang bật' : 'Âm báo: Đang tắt'}</span>
            </button>
            <button
              type="button"
              onClick={onToggleVoice}
              aria-pressed={appState.voiceEnabled}
              className={`min-h-[46px] px-4 py-2.5 rounded-xl border text-xs font-semibold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer ${
                appState.voiceEnabled
                  ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-300'
                  : 'bg-[#090D16] border-[#1F2937] text-slate-400'
              }`}
            >
              {appState.voiceEnabled ? (
                <Mic className="w-4 h-4" />
              ) : (
                <MicOff className="w-4 h-4" />
              )}
              <span>{appState.voiceEnabled ? 'Giọng PT: Đang bật' : 'Giọng PT: Đang tắt'}</span>
            </button>
          </div>
          <p className="text-[11px] text-slate-500 leading-relaxed">
            Giọng đọc ưu tiên tiếng Việt (vi-VN) nếu thiết bị có sẵn; nếu không,
            trình duyệt sẽ đọc bằng giọng mặc định hoặc chỉ phát tiếng bíp.
          </p>
        </div>

        <div className="lg:col-span-7 rounded-2xl bg-[#111827] border border-[#1F2937] p-6 space-y-4">
          <div className="space-y-1">
            <h2 className="font-display text-2xl font-bold text-slate-50 flex items-center gap-2">
              <Database className="w-5 h-5 text-emerald-400" />
              <span>Sao Lưu &amp; Chuyển Máy (Không Mất Tiến Độ)</span>
            </h2>
            <p className="text-xs text-slate-400 leading-relaxed">
              Tiến độ được lưu tự động ngay trên máy (localStorage + bản sao lưu dự
              phòng) nên <strong className="text-slate-300">cập nhật app không làm mất tiến độ</strong>.
              Khi đổi điện thoại hoặc xóa dữ liệu trình duyệt, hãy dùng một trong hai cách
              bên dưới để mang tiến độ sang máy mới — không cần tài khoản hay máy chủ.
            </p>
          </div>

          <div className="rounded-xl bg-[#090D16] border border-emerald-500/25 p-3.5 space-y-1.5">
            <p className="text-xs font-semibold text-emerald-300">
              Cách chuyển sang điện thoại mới (khuyên dùng)
            </p>
            <ol className="text-[11px] text-slate-300 leading-relaxed list-decimal pl-4 space-y-1">
              <li>Trên máy cũ: bấm <strong className="text-slate-100">Sao chép mã sao lưu</strong> (hoặc Chia sẻ / Xuất tệp JSON) rồi lưu vào Google Drive, Ghi chú hoặc Zalo.</li>
              <li>Trên máy mới: mở app, vào tab này, bấm <strong className="text-slate-100">Khôi phục từ mã</strong> (hoặc Nhập tệp JSON) và dán mã đã lưu.</li>
              <li>Số buổi tập, chuỗi thói quen, số đo, cài đặt mặt – dáng và video đã ghim sẽ trở lại nguyên vẹn.</li>
            </ol>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={handleCopyBackupCode}
              className="min-h-[46px] px-4 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-[#090D16] text-sm font-bold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
            >
              <Copy className="w-4 h-4" />
              <span>Sao chép mã sao lưu</span>
            </button>
            <button
              type="button"
              onClick={handleShareBackup}
              className="min-h-[46px] px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 border border-[#1F2937] text-slate-100 text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
            >
              <Share2 className="w-4 h-4 text-sky-400" />
              <span>Chia sẻ / lưu vào ứng dụng khác</span>
            </button>
            <button
              type="button"
              onClick={() => setRestoreOpen((prev) => !prev)}
              aria-expanded={restoreOpen}
              className="min-h-[46px] px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 border border-[#1F2937] text-slate-100 text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
            >
              <ClipboardPaste className="w-4 h-4 text-amber-400" />
              <span>{restoreOpen ? 'Đóng ô khôi phục' : 'Khôi phục từ mã'}</span>
            </button>
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="min-h-[46px] px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 border border-[#1F2937] text-slate-100 text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
            >
              <Upload className="w-4 h-4 text-amber-400" />
              <span>Nhập tệp JSON</span>
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept="application/json,.json"
              onChange={handleImportFile}
              className="sr-only"
              aria-label="Chọn tệp sao lưu JSON"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={handleExportBackup}
              className="min-h-[44px] px-4 py-2 rounded-xl bg-[#090D16] hover:bg-slate-800 border border-[#1F2937] text-slate-200 text-xs font-semibold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
            >
              <Download className="w-4 h-4 text-emerald-400" />
              <span>Xuất tệp JSON dự phòng</span>
            </button>
            <span className="text-[11px] text-slate-500 inline-flex items-center gap-1.5">
              <ShieldCheck className="w-3.5 h-3.5 text-slate-500" />
              {lastBackupLabel
                ? `Lần sao lưu gần nhất: ${lastBackupLabel}`
                : 'Chưa sao lưu lần nào — hãy tạo mã hoặc tệp dự phòng.'}
            </span>
          </div>

          {backupCodeOutdated && (
            <p className="text-[11px] text-amber-300 leading-relaxed" role="status">
              Tiến độ đã thay đổi sau lần tạo mã trước — mã cũ đã được ẩn để tránh sao chép nhầm.
              Hãy bấm <strong className="text-slate-100">Sao chép mã sao lưu</strong> để tạo mã mới trước khi chuyển máy.
            </p>
          )}

          {backupCode && (
            <div className="space-y-1.5">
              <label htmlFor="backup-code-output" className="block text-[11px] font-semibold text-slate-300">
                Mã sao lưu của bạn (bấm vào ô để chọn toàn bộ; chỉ lưu ở nơi riêng tư)
              </label>
              <textarea
                id="backup-code-output"
                readOnly
                value={backupCode}
                onClick={(e) => e.currentTarget.select()}
                onCopy={handleManualCodeCopy}
                rows={3}
                aria-label="Mã sao lưu tiến độ"
                className="w-full rounded-xl bg-[#090D16] border border-[#1F2937] p-3 text-[10px] font-mono text-slate-300 break-all focus:outline-none focus:border-emerald-500"
              />
            </div>
          )}

          {restoreOpen && (
            <form
              onSubmit={handleRestoreFromCode}
              className="rounded-xl bg-[#090D16] border border-amber-500/30 p-3.5 space-y-2.5"
            >
              <label htmlFor="restore-code-input" className="block text-xs font-semibold text-amber-300">
                Dán mã sao lưu (SPT1Z... / SPT1...) hoặc nội dung JSON đã sao lưu
              </label>
              <textarea
                id="restore-code-input"
                value={restoreCodeInput}
                onChange={(e) => {
                  setRestoreCodeInput(e.target.value);
                  if (backupError) setBackupError('');
                }}
                rows={4}
                placeholder="Dán mã bắt đầu bằng SPT1Z. hoặc SPT1. (hoặc toàn bộ JSON backup)"
                className="w-full rounded-xl bg-[#111827] border border-[#1F2937] p-3 text-xs font-mono text-slate-100 placeholder:text-slate-600 focus:outline-none focus:border-emerald-500"
              />
              <div className="flex flex-wrap items-center gap-2.5">
                <button
                  type="submit"
                  disabled={restoring || !restoreCodeInput.trim()}
                  className="min-h-[44px] px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 disabled:opacity-40 text-[#090D16] text-xs font-bold transition-colors cursor-pointer disabled:cursor-not-allowed"
                >
                  {restoring ? 'Đang khôi phục...' : 'Khôi phục tiến độ'}
                </button>
                <span className="text-[11px] text-slate-400 leading-relaxed">
                  Thao tác này thay thế tiến độ hiện tại trên máy này (sẽ hỏi xác nhận trước).
                </span>
              </div>
            </form>
          )}

          {backupMessage && (
            <p className="flex items-start gap-2 text-xs text-emerald-400" role="status">
              <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{backupMessage}</span>
            </p>
          )}
          {backupError && (
            <p className="flex items-start gap-2 text-xs text-rose-400" role="alert">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{backupError}</span>
            </p>
          )}

          <div className="pt-3 border-t border-[#1F2937] flex flex-wrap gap-x-5 gap-y-1 text-[11px] text-slate-500">
            <span>
              Ngày bắt đầu lộ trình:{' '}
              <strong className="text-slate-300 font-mono">
                {appState.programStartDate || todayKey}
              </strong>
            </span>
            <span>
              Tổng buổi đã hoàn thành:{' '}
              <strong className="text-slate-300 font-mono">
                {appState.completedSessions.length}
              </strong>
            </span>
            <span>
              Trong đó tập bù:{' '}
              <strong className="text-amber-300 font-mono">
                {completedMakeupCount}
              </strong>
            </span>
          </div>
        </div>
      </section>
    </div>
  );
}
