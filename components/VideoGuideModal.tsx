'use client';

import React, { useEffect, useRef, useState } from 'react';
import {
  X,
  ExternalLink,
  Link2,
  Trash2,
  CheckCircle2,
  AlertCircle,
  Play,
  Youtube,
} from 'lucide-react';
import type { ExerciseItem } from '@/lib/types';
import {
  buildYoutubeEmbedUrl,
  buildYoutubeSearchUrl,
  buildYoutubeWatchUrl,
  extractYoutubeVideoId,
} from '@/lib/youtube';

interface VideoGuideModalProps {
  exercise: ExerciseItem | null;
  savedCustomUrl: string;
  onSaveCustomUrl: (exerciseId: string, rawUrl: string) => void;
  onRemoveCustomUrl: (exerciseId: string) => void;
  onClose: () => void;
}

export function VideoGuideModal({
  exercise,
  savedCustomUrl,
  onSaveCustomUrl,
  onRemoveCustomUrl,
  onClose,
}: VideoGuideModalProps) {
  const [urlInput, setUrlInput] = useState(savedCustomUrl);
  const [preferredLang, setPreferredLang] = useState<'vi' | 'en'>(
    exercise?.videoViId ? 'vi' : 'en'
  );
  const [errorMsg, setErrorMsg] = useState('');
  const [savedNotice, setSavedNotice] = useState(false);
  const dialogRef = useRef<HTMLDivElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);

  // Focus management, Escape-to-close, focus trap and body scroll lock.
  useEffect(() => {
    if (!exercise) return;
    const previouslyFocused =
      document.activeElement instanceof HTMLElement ? document.activeElement : null;
    closeButtonRef.current?.focus();

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
        return;
      }
      if (e.key !== 'Tab') return;
      const container = dialogRef.current;
      if (!container) return;
      const focusables = Array.from(
        container.querySelectorAll<HTMLElement>(
          'button:not([disabled]), a[href], input:not([disabled]), select, textarea, iframe, [tabindex]:not([tabindex="-1"])'
        )
      ).filter((el) => el.offsetParent !== null || el.tagName === 'IFRAME');
      if (focusables.length === 0) return;
      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      const active = document.activeElement;
      if (e.shiftKey && (active === first || !container.contains(active))) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && (active === last || !container.contains(active))) {
        e.preventDefault();
        first.focus();
      }
    };

    window.addEventListener('keydown', onKeyDown);
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      document.body.style.overflow = previousOverflow;
      previouslyFocused?.focus?.();
    };
  }, [exercise, onClose]);

  if (!exercise) return null;

  const customVideoId = extractYoutubeVideoId(savedCustomUrl);
  const presetViId = exercise.videoViId
    ? extractYoutubeVideoId(exercise.videoViId)
    : null;
  const presetEnId = exercise.defaultVideoId
    ? extractYoutubeVideoId(exercise.defaultVideoId)
    : null;
  const hasVi = Boolean(presetViId);
  const hasEn = Boolean(presetEnId);
  // A pinned custom video overrides presets, so only offer the VI/EN switch for presets.
  const hasLanguageChoice = !customVideoId && hasVi && hasEn;
  // Default to Vietnamese whenever a verified Vietnamese tutorial exists;
  // fall back to English if there is no Vietnamese preset.
  const effectiveLang: 'vi' | 'en' =
    preferredLang === 'vi' && hasVi ? 'vi' : hasEn ? 'en' : 'vi';
  const presetVideoId = effectiveLang === 'vi' ? presetViId : presetEnId;
  const presetTitle =
    effectiveLang === 'vi' ? exercise.videoViTitle : exercise.videoTitle;
  const activeVideoId = customVideoId ?? presetVideoId;
  const usingCustomVideo = Boolean(customVideoId);
  const embedUrl = activeVideoId ? buildYoutubeEmbedUrl(activeVideoId) : null;
  const watchUrl = activeVideoId ? buildYoutubeWatchUrl(activeVideoId) : null;
  const searchEnUrl = buildYoutubeSearchUrl(exercise.youtubeQueryEn);
  const searchViUrl = buildYoutubeSearchUrl(exercise.youtubeQueryVi);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = urlInput.trim();
    if (!trimmed) {
      setErrorMsg('Vui lòng dán đường dẫn YouTube trước khi lưu.');
      setSavedNotice(false);
      return;
    }

    const parsedId = extractYoutubeVideoId(trimmed);
    if (!parsedId) {
      setErrorMsg(
        'Link YouTube chưa hợp lệ. Hỗ trợ youtube.com/watch?v=..., youtu.be/..., hoặc youtube.com/shorts/...'
      );
      setSavedNotice(false);
      return;
    }

    setErrorMsg('');
    onSaveCustomUrl(exercise.id, trimmed);
    setSavedNotice(true);
  };

  const handleRemove = () => {
    onRemoveCustomUrl(exercise.id);
    setUrlInput('');
    setErrorMsg('');
    setSavedNotice(false);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/80 backdrop-blur-sm sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="video-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        ref={dialogRef}
        tabIndex={-1}
        className="w-full max-w-2xl max-h-[92dvh] overflow-y-auto rounded-t-2xl sm:rounded-2xl bg-[#111827] border border-[#1F2937] shadow-2xl focus:outline-none"
      >
        {/* Header */}
        <div className="sticky top-0 z-10 bg-[#111827]/95 backdrop-blur border-b border-[#1F2937] flex items-start justify-between gap-4 px-5 py-4">
          <div className="min-w-0">
            <h2
              id="video-modal-title"
              className="text-lg font-bold text-slate-100 leading-snug"
            >
              {exercise.nameVi}
            </h2>
            <p className="text-xs text-slate-400 mt-0.5 truncate">
              {exercise.nameEn}
            </p>
          </div>
          <button
            ref={closeButtonRef}
            type="button"
            onClick={onClose}
            aria-label="Đóng hướng dẫn video"
            className="min-h-[44px] min-w-[44px] -mr-2 -mt-1 flex items-center justify-center rounded-xl text-slate-400 hover:text-slate-100 hover:bg-slate-800 transition-colors shrink-0 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-4 sm:p-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] space-y-5">
          {/* Embedded YouTube Player or Clean Empty Guide */}
          {embedUrl ? (
            <div className="space-y-2">
              {hasLanguageChoice && (
                <div className="flex items-center justify-between gap-2 flex-wrap">
                  <span className="text-xs font-semibold text-slate-300">
                    Ngôn ngữ video hướng dẫn
                  </span>
                  <div
                    role="group"
                    aria-label="Chọn ngôn ngữ video hướng dẫn"
                    className="inline-flex p-1 rounded-lg bg-[#090D16] border border-[#1F2937]"
                  >
                    <button
                      type="button"
                      aria-pressed={effectiveLang === 'vi'}
                      onClick={() => setPreferredLang('vi')}
                      className={`min-h-[36px] px-3 py-1 rounded-md text-xs font-semibold transition-colors cursor-pointer ${
                        effectiveLang === 'vi'
                          ? 'bg-emerald-500 text-[#090D16]'
                          : 'text-slate-300 hover:text-slate-100'
                      }`}
                    >
                      Tiếng Việt
                    </button>
                    <button
                      type="button"
                      aria-pressed={effectiveLang === 'en'}
                      onClick={() => setPreferredLang('en')}
                      className={`min-h-[36px] px-3 py-1 rounded-md text-xs font-semibold transition-colors cursor-pointer ${
                        effectiveLang === 'en'
                          ? 'bg-emerald-500 text-[#090D16]'
                          : 'text-slate-300 hover:text-slate-100'
                      }`}
                    >
                      Tiếng Anh
                    </button>
                  </div>
                </div>
              )}
              <div className="relative w-full aspect-video rounded-xl overflow-hidden bg-[#090D16] border border-[#1F2937]">
                <iframe
                  key={activeVideoId ?? 'none'}
                  src={embedUrl}
                  title={`Video hướng dẫn ${exercise.nameVi}`}
                  className="absolute inset-0 w-full h-full"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                  allowFullScreen
                  referrerPolicy="strict-origin-when-cross-origin"
                />
              </div>
              <div className="flex flex-col gap-1.5 text-xs">
                <div className="flex items-center justify-between gap-2 flex-wrap">
                  <span
                    className={`font-medium ${
                      usingCustomVideo ? 'text-amber-300' : 'text-emerald-400'
                    }`}
                  >
                    {usingCustomVideo
                      ? 'Đang phát video bạn đã ghim'
                      : effectiveLang === 'vi'
                      ? 'Video hướng dẫn tiếng Việt đã chọn sẵn'
                      : 'Video kỹ thuật gốc (tiếng Anh) đã chọn sẵn'}
                  </span>
                  {usingCustomVideo ? (
                    <button
                      type="button"
                      onClick={handleRemove}
                      className="inline-flex items-center gap-1.5 text-slate-400 hover:text-rose-400 transition-colors py-1 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>Gỡ video đã ghim (về video mặc định)</span>
                    </button>
                  ) : null}
                </div>
                {!usingCustomVideo && presetTitle && (
                  <p className="text-slate-400 leading-relaxed">
                    Nguồn: {presetTitle}
                  </p>
                )}
                {watchUrl && (
                  <a
                    href={watchUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-sky-400 hover:text-sky-300 underline underline-offset-2 py-0.5 w-fit"
                  >
                    <Youtube className="w-3.5 h-3.5" />
                    <span>Mở trực tiếp trên YouTube</span>
                    <ExternalLink className="w-3 h-3" />
                  </a>
                )}
              </div>
            </div>
          ) : (
            <div className="rounded-xl bg-[#090D16] border border-[#1F2937] p-5 text-center space-y-2">
              <div className="mx-auto w-11 h-11 rounded-full bg-emerald-500/10 text-emerald-400 flex items-center justify-center">
                <Play className="w-5 h-5" />
              </div>
              <p className="text-sm font-medium text-slate-200">
                Chưa có video cho động tác này
              </p>
              <p className="text-xs text-slate-400 max-w-md mx-auto leading-relaxed">
                Chọn một trong hai nút tìm kiếm chuẩn kỹ thuật bên dưới, sau đó
                dán link video bạn thấy dễ hiểu nhất để phát trực tiếp ngay
                trong ứng dụng.
              </p>
            </div>
          )}

          {/* Quick YouTube Search Links (Zero Dead Links) */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <a
              href={searchEnUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="min-h-[44px] flex items-center justify-between gap-2 px-4 py-3 rounded-xl bg-emerald-500/10 hover:bg-emerald-500/20 border border-emerald-500/30 text-emerald-300 text-xs sm:text-sm font-medium transition-colors"
            >
              <span className="truncate">
                Tìm video khác (Tiếng Anh – chuẩn kỹ thuật)
              </span>
              <ExternalLink className="w-4 h-4 shrink-0" />
            </a>
            <a
              href={searchViUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="min-h-[44px] flex items-center justify-between gap-2 px-4 py-3 rounded-xl bg-slate-800/80 hover:bg-slate-800 border border-[#1F2937] text-slate-200 text-xs sm:text-sm font-medium transition-colors"
            >
              <span className="truncate">Tìm video (Tiếng Việt)</span>
              <ExternalLink className="w-4 h-4 shrink-0" />
            </a>
          </div>

          {/* Pin Custom YouTube Link Form */}
          <form
            onSubmit={handleSave}
            className="pt-4 border-t border-[#1F2937] space-y-3"
          >
            <label
              htmlFor="custom-youtube-url"
              className="block text-sm font-semibold text-slate-200"
            >
              Ghim link YouTube yêu thích của tôi
            </label>
            <div className="flex flex-col sm:flex-row gap-2.5">
              <div className="relative flex-1">
                <Link2 className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  id="custom-youtube-url"
                  type="text"
                  inputMode="url"
                  value={urlInput}
                  onChange={(e) => {
                    setUrlInput(e.target.value);
                    if (errorMsg) setErrorMsg('');
                    if (savedNotice) setSavedNotice(false);
                  }}
                  placeholder="Dán link youtube.com/watch?v=..., youtu.be/..., hoặc Shorts"
                  className="w-full min-h-[44px] pl-10 pr-3 py-2.5 rounded-xl bg-[#090D16] border border-[#1F2937] text-sm text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-emerald-500"
                />
              </div>
              <button
                type="submit"
                className="min-h-[44px] px-5 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-[#090D16] font-semibold text-sm transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                Lưu &amp; phát ngay
              </button>
            </div>

            {errorMsg && (
              <p className="flex items-center gap-2 text-xs text-rose-400" role="alert">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{errorMsg}</span>
              </p>
            )}

            {savedNotice && !errorMsg && (
              <p className="flex items-center gap-2 text-xs text-emerald-400">
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                <span>Đã lưu vào bộ nhớ máy và phát trực tiếp ngay trong ứng dụng.</span>
              </p>
            )}
          </form>

          {/* Compact Hack Cue reference inside video modal */}
          <div className="pt-4 border-t border-[#1F2937] space-y-2 text-xs">
            <p className="text-amber-400 font-semibold">Mẹo tà đạo:</p>
            <p className="text-slate-300 leading-relaxed">{exercise.hackCue}</p>
          </div>
        </div>
      </div>
    </div>
  );
}
