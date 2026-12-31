'use client';

import React, { useMemo, useState } from 'react';
import {
  BookOpen,
  Brain,
  Salad,
  Footprints,
  Heart,
  HeartPulse,
  CalendarCheck,
  CalendarRange,
  ShieldCheck,
  Lightbulb,
  ChevronDown,
  ChevronUp,
  Utensils,
  Clock,
} from 'lucide-react';
import type { KnowledgeCategory } from '@/lib/types';
import {
  DAILY_TIPS,
  KNOWLEDGE_ARTICLES,
  KNOWLEDGE_CATEGORIES,
  MEAL_PLAN_7_DAYS,
} from '@/lib/knowledgeData';
import { useClientNowMs } from '@/lib/useClientNow';

const CATEGORY_ICONS: Record<KnowledgeCategory, typeof BookOpen> = {
  'Nguyên lý tập': Brain,
  'Dinh dưỡng': Salad,
  'Vận động hằng ngày': Footprints,
  'Mặt & Tư thế': Heart,
  'Core kiểm soát': HeartPulse,
  'Quy tắc lịch & tập bù': CalendarCheck,
  'Phục hồi & An toàn': ShieldCheck,
  'Lộ trình 12 tháng': CalendarRange,
};

const CATEGORY_ACCENTS: Record<KnowledgeCategory, string> = {
  'Nguyên lý tập': 'text-emerald-400',
  'Dinh dưỡng': 'text-lime-400',
  'Vận động hằng ngày': 'text-sky-400',
  'Mặt & Tư thế': 'text-rose-400',
  'Core kiểm soát': 'text-amber-400',
  'Quy tắc lịch & tập bù': 'text-violet-400',
  'Phục hồi & An toàn': 'text-teal-400',
  'Lộ trình 12 tháng': 'text-orange-400',
};

export function KnowledgeHub() {
  const nowMs = useClientNowMs();
  const [activeCategory, setActiveCategory] = useState<KnowledgeCategory | 'all'>('all');
  const [expandedIds, setExpandedIds] = useState<Record<string, boolean>>(() => ({
    [KNOWLEDGE_ARTICLES[0]?.id ?? '']: true,
  }));

  const tipIndex = useMemo(() => {
    const now = nowMs !== null ? new Date(nowMs) : new Date(2026, 0, 1);
    const start = new Date(now.getFullYear(), 0, 0);
    const dayOfYear = Math.floor((now.getTime() - start.getTime()) / 86400000);
    return Math.abs(dayOfYear) % DAILY_TIPS.length;
  }, [nowMs]);

  const filteredArticles = useMemo(
    () =>
      activeCategory === 'all'
        ? KNOWLEDGE_ARTICLES
        : KNOWLEDGE_ARTICLES.filter((a) => a.category === activeCategory),
    [activeCategory]
  );

  const showMealPlan = activeCategory === 'all' || activeCategory === 'Dinh dưỡng';

  const toggleArticle = (id: string) => {
    setExpandedIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  return (
    <div className="space-y-7">
      <header className="space-y-1.5 border-b border-[#1F2937] pb-5">
        <h1 className="font-display text-3xl sm:text-4xl font-bold text-slate-50">
          Cẩm Nang Kiến Thức &amp; Hướng Dẫn
        </h1>
        <p className="text-sm text-slate-400 leading-relaxed max-w-3xl">
          Tất cả những gì cần biết để tập đúng, ăn đúng và hiểu vì sao lộ trình
          này hiệu quả: nguyên lý gồng tĩnh, dinh dưỡng, vận động hằng ngày,
          lệch mặt, core kiểm soát, quy tắc nghỉ – tập bù và an toàn.
        </p>
      </header>

      {/* Tip of the day */}
      <div className="rounded-2xl bg-[#111827] border border-amber-500/30 p-5 flex items-start gap-3.5">
        <div className="w-9 h-9 rounded-xl bg-amber-500/15 text-amber-400 flex items-center justify-center shrink-0">
          <Lightbulb className="w-5 h-5" />
        </div>
        <div className="space-y-1">
          <p className="text-xs font-bold text-amber-400 uppercase tracking-wide">
            Tip tà đạo hôm nay
          </p>
          <p className="text-sm text-slate-100 leading-relaxed">
            {DAILY_TIPS[tipIndex]}
          </p>
        </div>
      </div>

      {/* Category filter */}
      <div
        className="flex flex-wrap gap-2"
        role="group"
        aria-label="Lọc kiến thức theo chủ đề"
      >
        <button
          type="button"
          onClick={() => setActiveCategory('all')}
          className={`min-h-[40px] px-3.5 py-1.5 rounded-xl border text-xs font-semibold transition-colors cursor-pointer ${
            activeCategory === 'all'
              ? 'bg-emerald-500 border-emerald-500 text-[#090D16]'
              : 'bg-[#111827] border-[#1F2937] text-slate-300 hover:border-slate-600'
          }`}
        >
          Tất cả ({KNOWLEDGE_ARTICLES.length})
        </button>
        {KNOWLEDGE_CATEGORIES.map((category) => {
          const Icon = CATEGORY_ICONS[category];
          const count = KNOWLEDGE_ARTICLES.filter((a) => a.category === category).length;
          const active = activeCategory === category;
          return (
            <button
              key={category}
              type="button"
              onClick={() => setActiveCategory(category)}
              className={`min-h-[40px] px-3.5 py-1.5 rounded-xl border text-xs font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer ${
                active
                  ? 'bg-emerald-500 border-emerald-500 text-[#090D16]'
                  : 'bg-[#111827] border-[#1F2937] text-slate-300 hover:border-slate-600'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>
                {category} ({count})
              </span>
            </button>
          );
        })}
      </div>

      {/* Articles accordion */}
      <div className="space-y-3">
        {filteredArticles.map((article) => {
          const Icon = CATEGORY_ICONS[article.category];
          const expanded = Boolean(expandedIds[article.id]);
          return (
            <article
              key={article.id}
              className="rounded-2xl bg-[#111827] border border-[#1F2937] overflow-hidden"
            >
              <button
                type="button"
                onClick={() => toggleArticle(article.id)}
                aria-expanded={expanded}
                className="w-full text-left p-5 flex items-start justify-between gap-4 hover:bg-slate-800/30 transition-colors cursor-pointer"
              >
                <div className="flex items-start gap-3.5 min-w-0">
                  <div
                    className={`w-10 h-10 rounded-xl bg-[#090D16] border border-[#1F2937] flex items-center justify-center shrink-0 ${CATEGORY_ACCENTS[article.category]}`}
                  >
                    <Icon className="w-5 h-5" />
                  </div>
                  <div className="min-w-0 space-y-1">
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[11px]">
                      <span className={`font-semibold ${CATEGORY_ACCENTS[article.category]}`}>
                        {article.category}
                      </span>
                      <span className="text-slate-600" aria-hidden="true">
                        ·
                      </span>
                      <span className="text-slate-500 inline-flex items-center gap-1">
                        <Clock className="w-3 h-3" />
                        {article.readMinutes} phút đọc
                      </span>
                    </div>
                    <h2 className="font-display text-xl sm:text-2xl font-bold text-slate-50 leading-snug">
                      {article.title}
                    </h2>
                    <p className="text-sm text-slate-300 leading-relaxed">
                      {article.summary}
                    </p>
                  </div>
                </div>
                <span className="text-slate-400 shrink-0 mt-1">
                  {expanded ? (
                    <ChevronUp className="w-5 h-5" />
                  ) : (
                    <ChevronDown className="w-5 h-5" />
                  )}
                </span>
              </button>

              {expanded && (
                <div className="px-5 pb-5 space-y-5 border-t border-[#1F2937] pt-4">
                  {article.quickRules.length > 0 && (
                    <div className="rounded-xl bg-[#090D16] border border-amber-500/25 p-4 space-y-2">
                      <p className="text-xs font-bold text-amber-400">
                        Quy tắc nhanh cần nhớ
                      </p>
                      <ul className="space-y-1.5 text-sm text-slate-100">
                        {article.quickRules.map((rule, idx) => (
                          <li key={idx} className="flex gap-2 leading-relaxed">
                            <span className="text-amber-400 shrink-0" aria-hidden="true">
                              ▸
                            </span>
                            <span>{rule}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {article.sections.map((section, idx) => (
                    <section key={idx} className="space-y-2">
                      <h3 className="text-sm font-bold text-emerald-300">
                        {section.heading}
                      </h3>
                      {section.body && (
                        <p className="text-sm text-slate-300 leading-relaxed">
                          {section.body}
                        </p>
                      )}
                      {section.bullets && (
                        <ul className="space-y-1.5 text-sm text-slate-300 leading-relaxed">
                          {section.bullets.map((bullet, bIdx) => (
                            <li key={bIdx} className="flex gap-2">
                              <span className="text-slate-500 shrink-0" aria-hidden="true">
                                •
                              </span>
                              <span>{bullet}</span>
                            </li>
                          ))}
                        </ul>
                      )}
                    </section>
                  ))}
                </div>
              )}
            </article>
          );
        })}
      </div>

      {/* 7-day Vietnamese meal plan */}
      {showMealPlan && (
        <section
          aria-labelledby="meal-plan-heading"
          className="rounded-2xl bg-[#111827] border border-[#1F2937] p-5 sm:p-6 space-y-4"
        >
          <div className="space-y-1">
            <h2
              id="meal-plan-heading"
              className="font-display text-2xl font-bold text-slate-50 flex items-center gap-2"
            >
              <Utensils className="w-5 h-5 text-lime-400" />
              <span>Thực Đơn Mẫu 7 Ngày Việt Nam</span>
            </h2>
            <p className="text-xs text-slate-400 leading-relaxed">
              Tham khảo, không bắt buộc — chỉ cần giữ nguyên tắc 1/2 rau – 1/4
              đạm nạc – 1/4 tinh bột chậm và điều chỉnh khẩu phần theo cân nặng
              (~70kg nam vận động nhẹ cần khoảng 1.700–2.000 kcal/ngày khi giảm
              mỡ; nữ 1.300–1.600 kcal tùy vóc dáng). Uống 2–2,5 lít nước mỗi ngày.
            </p>
          </div>

          <div className="space-y-2.5">
            {MEAL_PLAN_7_DAYS.map((day) => (
              <div
                key={day.day}
                className="rounded-xl bg-[#090D16] border border-[#1F2937] p-4 space-y-2.5"
              >
                <div className="flex items-center justify-between gap-2">
                  <p className="text-sm font-bold text-emerald-300">{day.day}</p>
                </div>
                <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-2 text-xs">
                  <div>
                    <dt className="text-slate-500 font-semibold">Sáng</dt>
                    <dd className="text-slate-200 leading-relaxed mt-0.5">
                      {day.breakfast}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-slate-500 font-semibold">Trưa</dt>
                    <dd className="text-slate-200 leading-relaxed mt-0.5">
                      {day.lunch}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-slate-500 font-semibold">Tối</dt>
                    <dd className="text-slate-200 leading-relaxed mt-0.5">
                      {day.dinner}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-slate-500 font-semibold">Bữa phụ</dt>
                    <dd className="text-slate-200 leading-relaxed mt-0.5">
                      {day.snack}
                    </dd>
                  </div>
                </dl>
                <p className="text-[11px] text-amber-300/90 leading-relaxed pt-1 border-t border-[#1F2937]">
                  {day.note}
                </p>
              </div>
            ))}
          </div>
        </section>
      )}

      <p className="text-[11px] text-slate-500 leading-relaxed">
        Nội dung mang tính giáo dục thể hình phổ thông, không thay thế chẩn đoán
        hoặc điều trị y khoa. Nếu có bệnh nền, đau khớp kéo dài, đau vùng chậu
        hoặc bất kỳ dấu hiệu bất thường nào, hãy dừng tập và hỏi bác sĩ chuyên
        khoa.
      </p>
    </div>
  );
}
