'use client';

import React, { useState } from 'react';
import {
  X,
  ExternalLink,
  Link2,
  Trash2,
  CheckCircle2,
  AlertCircle,
  Play,
} from 'lucide-react';
import type { ExerciseItem } from '@/lib/types';
import {
  buildYoutubeEmbedUrl,
  buildYoutubeSearchUrl,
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
  const [errorMsg, setErrorMsg] = useState('');
  const [savedNotice, setSavedNotice] = useState(false);

  if (!exercise) return null;

  const activeVideoId =
    extractYoutubeVideoId(savedCustomUrl) ??
    (exercise.defaultVideoId ? extractYoutubeVideoId(exercise.defaultVideoId) : null);

  const embedUrl = activeVideoId ? buildYoutubeEmbedUrl(activeVideoId) : null;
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
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="video-modal-title"
    >
      <div className="w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-2xl bg-[#111827] border border-[#1F2937] shadow-2xl">
        {/* Header */}
        <div className="flex items-start justify-between gap-4 px-5 py-4 border-b border-[#1F2937]">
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
            type="button"
            onClick={onClose}
            aria-label="Đóng hướng dẫn video"
            className="min-h-[44px] min-w-[44px] -mr-2 -mt-1 flex items-center justify-center rounded-xl text-slate-400 hover:text-slate-100 hover:bg-slate-800 transition-colors shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-5 space-y-5">
          {/* Embedded YouTube Player or Clean Empty Guide */}
          {embedUrl ? (
            <div className="space-y-2">
              <div className="relative w-full aspect-video rounded-xl overflow-hidden bg-[#090D16] border border-[#1F2937]">
                <iframe
                  src={embedUrl}
                  title={`Video hướng dẫn ${exercise.nameVi}`}
                  className="w-full h-full"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                  referrerPolicy="strict-origin-when-cross-origin"
                />
              </div>
              <div className="flex items-center justify-between text-xs text-slate-400">
                <span className="text-emerald-400 font-medium">
                  Đang phát video đã ghim (ID: {activeVideoId})
                </span>
                <button
                  type="button"
                  onClick={handleRemove}
                  className="inline-flex items-center gap-1.5 text-slate-400 hover:text-rose-400 transition-colors py-1"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Gỡ video đã ghim</span>
                </button>
              </div>
            </div>
          ) : (
            <div className="rounded-xl bg-[#090D16] border border-[#1F2937] p-5 text-center space-y-2">
              <div className="mx-auto w-11 h-11 rounded-full bg-emerald-500/10 text-emerald-400 flex items-center justify-center">
                <Play className="w-5 h-5" />
              </div>
              <p className="text-sm font-medium text-slate-200">
                Chưa ghim video YouTube cho động tác này
              </p>
              <p className="text-xs text-slate-400 max-w-md mx-auto leading-relaxed">
                Chọn một trong hai nút tìm kiếm chuẩn kỹ thuật bên dưới, sau đó dán link video bạn thấy dễ hiểu nhất để phát trực tiếp ngay trong ứng dụng.
              </p>
            </div>
          )}

          {/* Quick YouTube Search Links (Zero Dead Links) */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <a
              href={searchEnUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="min-h-[44px] flex items-center justify-between gap-2 px-4 py-3 rounded-xl bg-emerald-500/10 hover:bg-emerald-500/20 border border-emerald-500/30 text-emerald-300 text-sm font-medium transition-colors"
            >
              <span className="truncate">
                Tìm video hướng dẫn (Tiếng Anh - chuẩn kỹ thuật)
              </span>
              <ExternalLink className="w-4 h-4 shrink-0" />
            </a>
            <a
              href={searchViUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="min-h-[44px] flex items-center justify-between gap-2 px-4 py-3 rounded-xl bg-slate-800/80 hover:bg-slate-800 border border-[#1F2937] text-slate-200 text-sm font-medium transition-colors"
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
                className="min-h-[44px] px-5 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-[#090D16] font-semibold text-sm transition-colors whitespace-nowrap shrink-0"
              >
                Lưu video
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
                <span>Đã lưu vào bộ nhớ cục bộ và phát trực tiếp ngay trong ứng dụng.</span>
              </p>
            )}
          </form>

          {/* Compact Hack Cue & Mistakes reference inside video modal */}
          <div className="pt-4 border-t border-[#1F2937] space-y-2 text-xs">
            <p className="text-amber-400 font-semibold">Mẹo tà đạo:</p>
            <p className="text-slate-300 leading-relaxed">{exercise.hackCue}</p>
          </div>
        </div>
      </div>
    </div>
  );
}
