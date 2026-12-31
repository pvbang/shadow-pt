'use client';

import React from 'react';
import type { PoseKey } from '@/lib/types';

interface ExercisePoseSvgProps {
  poseKey: PoseKey;
  className?: string;
}

/**
 * Minimalist technical Dark Athletic SVG posture diagrams.
 * Uses slate-300 structural body lines, Emerald (#10B981) muscle tension zones,
 * and Amber (#F59E0B) force direction arrows for instant form recognition.
 */
export function ExercisePoseSvg({ poseKey, className = 'w-full h-36' }: ExercisePoseSvgProps) {
  const floor = (
    <line x1="16" y1="106" x2="224" y2="106" stroke="#1F2937" strokeWidth="2" strokeLinecap="round" />
  );

  const renderPose = () => {
    switch (poseKey) {
      case 'stomach-vacuum':
        return (
          <>
            {floor}
            {/* Standing figure leaning slightly on hands/knees or standing tall with deep vacuum */}
            <circle cx="115" cy="24" r="9" stroke="#CBD5E1" strokeWidth="3" fill="none" />
            <path d="M115 33 L115 56 Q106 64 115 74 L115 106" stroke="#CBD5E1" strokeWidth="3.5" fill="none" strokeLinecap="round" />
            {/* Arms resting on hips */}
            <path d="M115 41 L97 54 L106 67" stroke="#CBD5E1" strokeWidth="3" fill="none" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M115 41 L133 54 L124 67" stroke="#CBD5E1" strokeWidth="3" fill="none" strokeLinecap="round" strokeLinejoin="round" />
            {/* Inward vacuum curve + arrows */}
            <path d="M122 57 Q112 63 122 70" stroke="#10B981" strokeWidth="3" fill="none" strokeLinecap="round" />
            <path d="M150 63 L127 63 M133 58 L127 63 L133 68" stroke="#F59E0B" strokeWidth="2.5" fill="none" strokeLinecap="round" strokeLinejoin="round" />
            <text x="155" y="67" fill="#F59E0B" fontSize="9" fontFamily="monospace">RÚT RỐN</text>
          </>
        );

      case 'rkc-plank':
        return (
          <>
            {floor}
            {/* Head */}
            <circle cx="62" cy="70" r="8" stroke="#CBD5E1" strokeWidth="3" fill="none" />
            {/* Rigid straight torso & legs */}
            <line x1="70" y1="73" x2="188" y2="85" stroke="#CBD5E1" strokeWidth="4" strokeLinecap="round" />
            {/* Forearms on floor */}
            <path d="M76 74 L72 104 L52 104" stroke="#CBD5E1" strokeWidth="3.5" fill="none" strokeLinecap="round" strokeLinejoin="round" />
            {/* Toes on floor */}
            <line x1="188" y1="85" x2="192" y2="105" stroke="#CBD5E1" strokeWidth="3.5" strokeLinecap="round" />
            {/* Core highlight */}
            <line x1="102" y1="78" x2="146" y2="82" stroke="#10B981" strokeWidth="5" strokeLinecap="round" />
            {/* Opposing isometric pull arrows */}
            <path d="M78 96 L112 96 M106 92 L112 96 L106 100" stroke="#F59E0B" strokeWidth="2.2" fill="none" strokeLinecap="round" />
            <path d="M180 96 L146 96 M152 92 L146 96 L152 100" stroke="#F59E0B" strokeWidth="2.2" fill="none" strokeLinecap="round" />
            <text x="115" y="99" fill="#10B981" fontSize="8" fontFamily="monospace">SIẾT</text>
          </>
        );

      case 'leg-hold-45':
      case 'leg-flutter':
        return (
          <>
            {floor}
            {/* Supine torso pressed flat */}
            <circle cx="52" cy="91" r="8" stroke="#CBD5E1" strokeWidth="3" fill="none" />
            <line x1="60" y1="97" x2="128" y2="101" stroke="#CBD5E1" strokeWidth="4" strokeLinecap="round" />
            {/* Flat lower back marker */}
            <line x1="92" y1="102" x2="124" y2="102" stroke="#10B981" strokeWidth="4" strokeLinecap="round" />
            {/* Straight legs at 45 deg */}
            <line x1="128" y1="101" x2="188" y2="46" stroke="#CBD5E1" strokeWidth="4" strokeLinecap="round" />
            {poseKey === 'leg-flutter' && (
              <line x1="128" y1="101" x2="194" y2="58" stroke="#10B981" strokeWidth="2.5" strokeDasharray="4 3" strokeLinecap="round" />
            )}
            {/* 45 degree arc */}
            <path d="M155 104 A27 27 0 0 0 147 84" stroke="#F59E0B" strokeWidth="2" fill="none" />
            <text x="160" y="98" fill="#F59E0B" fontSize="9" fontFamily="monospace">45°</text>
            {/* Press lower back down arrow */}
            <path d="M108 79 L108 95 M104 90 L108 95 L112 90" stroke="#10B981" strokeWidth="2" fill="none" strokeLinecap="round" />
          </>
        );

      case 'facial-combo':
      case 'tmj-relax':
        return (
          <>
            {/* Minimalist symmetrical face & jaw alignment diagram */}
            <line x1="120" y1="14" x2="120" y2="108" stroke="#1F2937" strokeWidth="1.5" strokeDasharray="4 4" />
            {/* Head outline */}
            <path d="M90 36 C90 18 150 18 150 36 L148 64 C146 82 134 94 120 96 C106 94 94 82 92 64 Z" stroke="#CBD5E1" strokeWidth="2.8" fill="none" />
            {/* Neck / SCM lines */}
            <path d="M104 92 L96 110 M136 92 L144 110" stroke="#CBD5E1" strokeWidth="2.5" strokeLinecap="round" />
            {/* Masseter / jaw focus circles */}
            <circle cx="96" cy="72" r="8" stroke="#F59E0B" strokeWidth="2" strokeDasharray="3 2" fill="#F59E0B" fillOpacity="0.12" />
            <circle cx="144" cy="72" r="8" stroke="#10B981" strokeWidth="2" fill="#10B981" fillOpacity="0.12" />
            {/* Cheek lifter / chin tuck arrows */}
            <path d="M148 56 L148 44 M144 48 L148 44 L152 48" stroke="#10B981" strokeWidth="2" fill="none" strokeLinecap="round" />
            <path d="M72 72 L86 72 M82 68 L86 72 L82 76" stroke="#F59E0B" strokeWidth="2" fill="none" strokeLinecap="round" />
            <text x="26" y="75" fill="#F59E0B" fontSize="8" fontFamily="monospace">NHẢ CƠ CẮN</text>
            <text x="160" y="54" fill="#10B981" fontSize="8" fontFamily="monospace">NÂNG MÁ</text>
          </>
        );

      case 'bottom-pushup':
      case 'mid-pushup': {
        const chestY = poseKey === 'bottom-pushup' ? 92 : 76;
        return (
          <>
            {floor}
            <circle cx="56" cy={chestY - 5} r="8" stroke="#CBD5E1" strokeWidth="3" fill="none" />
            <line x1="65" y1={chestY} x2="188" y2={poseKey === 'bottom-pushup' ? 98 : 92} stroke="#CBD5E1" strokeWidth="4" strokeLinecap="round" />
            {/* Bent arm */}
            <path d={`M84 ${chestY + 1} L96 ${chestY - 12} L88 105`} stroke="#10B981" strokeWidth="3.5" fill="none" strokeLinecap="round" strokeLinejoin="round" />
            {/* Toe support */}
            <line x1="188" y1={poseKey === 'bottom-pushup' ? 98 : 92} x2="192" y2="105" stroke="#CBD5E1" strokeWidth="3.5" strokeLinecap="round" />
            {/* Clearance indicator */}
            <path d={`M108 ${chestY + 4} L108 104`} stroke="#F59E0B" strokeWidth="2" strokeDasharray="2 2" />
            <text x="114" y="102" fill="#F59E0B" fontSize="8.5" fontFamily="monospace">
              {poseKey === 'bottom-pushup' ? '3 CM' : 'GÓC 90°'}
            </text>
          </>
        );
      }

      case 'prayer-press':
        return (
          <>
            {/* Torso front view */}
            <circle cx="120" cy="24" r="9" stroke="#CBD5E1" strokeWidth="3" fill="none" />
            <path d="M96 42 L144 42 L138 104 L102 104 Z" stroke="#CBD5E1" strokeWidth="2.5" fill="none" strokeLinejoin="round" />
            {/* Arms bent in prayer press */}
            <path d="M96 46 L76 68 L116 66" stroke="#CBD5E1" strokeWidth="3.5" fill="none" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M144 46 L164 68 L124 66" stroke="#CBD5E1" strokeWidth="3.5" fill="none" strokeLinecap="round" strokeLinejoin="round" />
            {/* Pressed palms center */}
            <line x1="120" y1="54" x2="120" y2="74" stroke="#10B981" strokeWidth="4" strokeLinecap="round" />
            {/* Opposing press arrows */}
            <path d="M84 60 L110 60 M105 56 L110 60 L105 64" stroke="#F59E0B" strokeWidth="2.3" fill="none" strokeLinecap="round" />
            <path d="M156 60 L130 60 M135 56 L130 60 L135 64" stroke="#F59E0B" strokeWidth="2.3" fill="none" strokeLinecap="round" />
            <text x="98" y="92" fill="#10B981" fontSize="8.5" fontFamily="monospace">ÉP 100%</text>
          </>
        );

      case 'supine-elbow-press':
        return (
          <>
            {floor}
            {/* Supine upper back lifted by elbows pressing floor */}
            <circle cx="62" cy="70" r="8" stroke="#CBD5E1" strokeWidth="3" fill="none" />
            <path d="M70 76 L118 96 L150 74 L178 105" stroke="#CBD5E1" strokeWidth="3.8" fill="none" strokeLinecap="round" strokeLinejoin="round" />
            {/* Elbow driving down into floor */}
            <path d="M84 82 L84 104 L76 88" stroke="#10B981" strokeWidth="3.5" fill="none" strokeLinecap="round" strokeLinejoin="round" />
            {/* Force arrows */}
            <path d="M84 52 L84 72 M80 57 L84 52 L88 57" stroke="#10B981" strokeWidth="2.2" fill="none" strokeLinecap="round" />
            <path d="M100 88 L100 103 M96 98 L100 103 L104 98" stroke="#F59E0B" strokeWidth="2.2" fill="none" strokeLinecap="round" />
            <text x="108" y="64" fill="#10B981" fontSize="8" fontFamily="monospace">NÂNG LƯNG</text>
          </>
        );

      case 'bicep-self-resist':
      case 'hammer-self-resist':
      case 'bicep-tricep-superset':
        return (
          <>
            {/* Upper arm + 90-degree forearm with opposing self-resistance arrows */}
            <circle cx="96" cy="24" r="8" stroke="#CBD5E1" strokeWidth="3" fill="none" />
            <line x1="96" y1="33" x2="96" y2="104" stroke="#CBD5E1" strokeWidth="3" strokeLinecap="round" />
            {/* Working arm at 90 deg */}
            <path d="M96 42 L96 74 L144 74" stroke="#10B981" strokeWidth="4.5" fill="none" strokeLinecap="round" strokeLinejoin="round" />
            {/* Resisting opposite arm pressing down on wrist */}
            <path d="M96 46 L128 54 L142 70" stroke="#CBD5E1" strokeWidth="3" fill="none" strokeLinecap="round" strokeLinejoin="round" />
            {/* Opposing force arrows */}
            <path d="M156 54 L156 71 M152 66 L156 71 L160 66" stroke="#F59E0B" strokeWidth="2.4" fill="none" strokeLinecap="round" />
            <path d="M156 96 L156 78 M152 83 L156 78 L160 83" stroke="#10B981" strokeWidth="2.4" fill="none" strokeLinecap="round" />
            <text x="166" y="76" fill="#F59E0B" fontSize="8" fontFamily="monospace">
              {poseKey === 'hammer-self-resist'
                ? 'KIỂU BÚA'
                : poseKey === 'bicep-tricep-superset'
                ? 'KÉO/ĐẨY'
                : 'ĐÈ 100%'}
            </text>
          </>
        );

      case 'hollow-body':
        return (
          <>
            {floor}
            {/* Banana curved hollow hold */}
            <circle cx="72" cy="76" r="7.5" stroke="#CBD5E1" strokeWidth="3" fill="none" />
            {/* Arms extended overhead */}
            <line x1="78" y1="80" x2="40" y2="62" stroke="#CBD5E1" strokeWidth="3.2" strokeLinecap="round" />
            {/* Curved torso + legs */}
            <path d="M78 82 Q120 108 194 74" stroke="#CBD5E1" strokeWidth="4" fill="none" strokeLinecap="round" />
            {/* Core anchor */}
            <path d="M102 95 Q120 101 138 96" stroke="#10B981" strokeWidth="5" fill="none" strokeLinecap="round" />
            <path d="M120 74 L120 92 M116 87 L120 92 L124 87" stroke="#F59E0B" strokeWidth="2.2" fill="none" strokeLinecap="round" />
            <text x="100" y="68" fill="#10B981" fontSize="8" fontFamily="monospace">DÁN LƯNG</text>
          </>
        );

      case 'pseudo-planche':
        return (
          <>
            {floor}
            {/* Forward leaning plank */}
            <circle cx="56" cy="54" r="8" stroke="#CBD5E1" strokeWidth="3" fill="none" />
            <line x1="64" y1="58" x2="188" y2="96" stroke="#CBD5E1" strokeWidth="4" strokeLinecap="round" />
            {/* Straight arms angled backward because shoulders lean forward */}
            <line x1="78" y1="62" x2="104" y2="105" stroke="#10B981" strokeWidth="3.8" strokeLinecap="round" />
            <line x1="188" y1="96" x2="196" y2="105" stroke="#CBD5E1" strokeWidth="3.5" strokeLinecap="round" />
            {/* Forward lean vector */}
            <path d="M106 44 L76 44 M82 40 L76 44 L82 48" stroke="#F59E0B" strokeWidth="2.3" fill="none" strokeLinecap="round" />
            <text x="110" y="47" fill="#F59E0B" fontSize="8" fontFamily="monospace">ĐỔ VAI TRƯỚC</text>
          </>
        );

      case 'pike-hold':
        return (
          <>
            {floor}
            {/* Inverted V pike */}
            <path d="M74 105 L82 82 L126 36 L176 105" stroke="#CBD5E1" strokeWidth="4" fill="none" strokeLinecap="round" strokeLinejoin="round" />
            <circle cx="88" cy="78" r="7.5" stroke="#CBD5E1" strokeWidth="3" fill="none" />
            {/* Shoulders tension */}
            <circle cx="86" cy="74" r="14" stroke="#10B981" strokeWidth="2" strokeDasharray="3 2" fill="#10B981" fillOpacity="0.12" />
            <path d="M108 50 L92 68 M92 62 L92 68 L98 67" stroke="#F59E0B" strokeWidth="2.2" fill="none" strokeLinecap="round" />
            <text x="136" y="42" fill="#F59E0B" fontSize="8" fontFamily="monospace">CHỮ V NGƯỢC</text>
          </>
        );

      case 'prone-ytw':
        return (
          <>
            {floor}
            {/* Prone torso with arms lifted */}
            <circle cx="64" cy="84" r="7.5" stroke="#CBD5E1" strokeWidth="3" fill="none" />
            <path d="M72 89 Q110 102 192 102" stroke="#CBD5E1" strokeWidth="4" fill="none" strokeLinecap="round" />
            {/* Lifted arms in Y-T-W motion */}
            <line x1="84" y1="92" x2="46" y2="62" stroke="#10B981" strokeWidth="3.5" strokeLinecap="round" />
            <line x1="84" y1="92" x2="88" y2="64" stroke="#F59E0B" strokeWidth="2.2" strokeDasharray="3 2" strokeLinecap="round" />
            <text x="108" y="68" fill="#10B981" fontSize="9" fontFamily="monospace">Y → T → W</text>
            <path d="M56 76 L56 58 M52 63 L56 58 L60 63" stroke="#F59E0B" strokeWidth="2" fill="none" strokeLinecap="round" />
          </>
        );

      case 'v-sit':
        return (
          <>
            {floor}
            {/* V-Sit balanced on glutes */}
            <circle cx="72" cy="48" r="8" stroke="#CBD5E1" strokeWidth="3" fill="none" />
            <path d="M78 56 L116 102 L176 46" stroke="#CBD5E1" strokeWidth="4" fill="none" strokeLinecap="round" strokeLinejoin="round" />
            {/* Arms forward parallel to floor */}
            <line x1="88" y1="68" x2="146" y2="68" stroke="#10B981" strokeWidth="3.2" strokeLinecap="round" />
            {/* Core highlight */}
            <circle cx="116" cy="92" r="11" stroke="#F59E0B" strokeWidth="2" strokeDasharray="3 2" fill="#F59E0B" fillOpacity="0.1" />
            <text x="132" y="96" fill="#F59E0B" fontSize="8" fontFamily="monospace">SIẾT 6 MÚI</text>
          </>
        );

      case 'wall-sit':
        return (
          <>
            {floor}
            {/* Wall on left */}
            <line x1="76" y1="16" x2="76" y2="106" stroke="#334155" strokeWidth="4" strokeLinecap="round" />
            {/* Seated against wall */}
            <circle cx="88" cy="30" r="8" stroke="#CBD5E1" strokeWidth="3" fill="none" />
            <path d="M84 39 L84 74 L132 74 L132 105" stroke="#CBD5E1" strokeWidth="4" fill="none" strokeLinecap="round" strokeLinejoin="round" />
            {/* Quad tension */}
            <line x1="88" y1="74" x2="128" y2="74" stroke="#10B981" strokeWidth="5" strokeLinecap="round" />
            <text x="142" y="78" fill="#F59E0B" fontSize="9" fontFamily="monospace">GÓC 90°</text>
          </>
        );

      case 'slow-climber':
        return (
          <>
            {floor}
            {/* High plank with one knee tucked tight to chest */}
            <circle cx="58" cy="58" r="8" stroke="#CBD5E1" strokeWidth="3" fill="none" />
            <line x1="66" y1="62" x2="188" y2="102" stroke="#CBD5E1" strokeWidth="4" strokeLinecap="round" />
            <line x1="78" y1="66" x2="76" y2="105" stroke="#CBD5E1" strokeWidth="3.5" strokeLinecap="round" />
            {/* Tucked knee */}
            <path d="M132 84 L96 86 L120 100" stroke="#10B981" strokeWidth="4" fill="none" strokeLinecap="round" strokeLinejoin="round" />
            {/* Pause 3s marker */}
            <text x="90" y="54" fill="#F59E0B" fontSize="8.5" fontFamily="monospace">GIỮ 3 GIÂY</text>
          </>
        );

      case 'reverse-plank':
        return (
          <>
            {floor}
            {/* Facing up reverse plank */}
            <circle cx="56" cy="56" r="8" stroke="#CBD5E1" strokeWidth="3" fill="none" />
            <line x1="64" y1="62" x2="192" y2="102" stroke="#CBD5E1" strokeWidth="4" strokeLinecap="round" />
            {/* Supporting straight arm */}
            <line x1="78" y1="67" x2="70" y2="105" stroke="#CBD5E1" strokeWidth="3.5" strokeLinecap="round" />
            {/* Glute/hip push upward arrow */}
            <path d="M126 100 L126 84 M122 89 L126 84 L130 89" stroke="#10B981" strokeWidth="2.4" fill="none" strokeLinecap="round" />
            <text x="112" y="64" fill="#10B981" fontSize="8" fontFamily="monospace">ĐẨY HÔNG CAO</text>
          </>
        );

      case 'kegel-hold':
        return (
          <>
            {floor}
            {/* Lying supine, knees bent, isolating the pelvic floor */}
            <circle cx="48" cy="92" r="8" stroke="#CBD5E1" strokeWidth="3" fill="none" />
            <path d="M56 97 L126 98" stroke="#CBD5E1" strokeWidth="4" fill="none" strokeLinecap="round" />
            <path d="M126 98 L160 72 L182 104" stroke="#CBD5E1" strokeWidth="3.6" fill="none" strokeLinecap="round" strokeLinejoin="round" />
            {/* Pelvic floor tension zone */}
            <ellipse cx="126" cy="95" rx="13" ry="6" fill="#10B981" fillOpacity="0.28" stroke="#10B981" strokeWidth="2.2" />
            <path d="M126 88 L126 66 M121 72 L126 66 L131 72" stroke="#F59E0B" strokeWidth="2.4" fill="none" strokeLinecap="round" strokeLinejoin="round" />
            <text x="140" y="58" fill="#F59E0B" fontSize="8.5" fontFamily="monospace">CO &amp; KÉO LÊN RỐN</text>
            <text x="140" y="72" fill="#10B981" fontSize="8" fontFamily="monospace">GIỮ 10s · THẢ 10s</text>
          </>
        );

      case 'reverse-kegel':
        return (
          <>
            {floor}
            {/* Supine 4-6 breathing, belly rising and pelvic floor releasing */}
            <circle cx="48" cy="92" r="8" stroke="#CBD5E1" strokeWidth="3" fill="none" />
            <path d="M56 97 L182 98" stroke="#CBD5E1" strokeWidth="4" fill="none" strokeLinecap="round" />
            {/* Belly dome */}
            <path d="M92 95 Q104 80 118 95" stroke="#10B981" strokeWidth="3" fill="none" strokeLinecap="round" />
            <path d="M104 88 L104 73 M100 78 L104 73 L108 78" stroke="#F59E0B" strokeWidth="2.2" fill="none" strokeLinecap="round" strokeLinejoin="round" />
            {/* Pelvic release arrow downward */}
            <path d="M128 96 L128 103 M124 100 L128 104 L132 100" stroke="#10B981" strokeWidth="2.2" fill="none" strokeLinecap="round" strokeLinejoin="round" />
            <text x="136" y="54" fill="#F59E0B" fontSize="8.5" fontFamily="monospace">HÍT 4s · THỞ 6s</text>
            <text x="136" y="68" fill="#10B981" fontSize="8" fontFamily="monospace">THẢ CƠ SÀN CHẬU</text>
          </>
        );

      case 'glute-bridge':
        return (
          <>
            {floor}
            {/* Glute bridge hold: shoulders down, hips lifted, knees bent */}
            <circle cx="42" cy="94" r="8" stroke="#CBD5E1" strokeWidth="3" fill="none" />
            <path d="M50 100 L62 102 L124 70" stroke="#CBD5E1" strokeWidth="4" fill="none" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M124 70 L166 74 L184 104" stroke="#CBD5E1" strokeWidth="3.8" fill="none" strokeLinecap="round" strokeLinejoin="round" />
            {/* Glute tension highlight */}
            <ellipse cx="118" cy="78" rx="15" ry="8" fill="#10B981" fillOpacity="0.28" stroke="#10B981" strokeWidth="2.2" />
            <path d="M118 68 L118 50 M113 56 L118 50 L123 56" stroke="#F59E0B" strokeWidth="2.4" fill="none" strokeLinecap="round" strokeLinejoin="round" />
            <text x="134" y="46" fill="#F59E0B" fontSize="8.5" fontFamily="monospace">SIẾT MÔNG · ĐẨY HÔNG</text>
            <text x="128" y="60" fill="#10B981" fontSize="8" fontFamily="monospace">VAI–HÔNG–GỐI THẲNG</text>
          </>
        );

      case 'towel-row':
        return (
          <>
            {floor}
            {/* Prone figure pulling a towel toward the waist */}
            <circle cx="44" cy="70" r="8" stroke="#CBD5E1" strokeWidth="3" fill="none" />
            <path d="M52 76 L150 98" stroke="#CBD5E1" strokeWidth="4" fill="none" strokeLinecap="round" />
            <path d="M66 80 L86 94" stroke="#CBD5E1" strokeWidth="3.2" fill="none" strokeLinecap="round" />
            <path d="M74 78 L100 72 L126 86" stroke="#CBD5E1" strokeWidth="3.2" fill="none" strokeLinecap="round" strokeLinejoin="round" />
            {/* Towel under hands */}
            <rect x="98" y="94" width="30" height="6" rx="3" fill="#10B981" fillOpacity="0.35" stroke="#10B981" strokeWidth="2" />
            {/* Pull arrow toward waist */}
            <path d="M150 84 L118 84 M126 79 L118 84 L126 89" stroke="#F59E0B" strokeWidth="2.4" fill="none" strokeLinecap="round" strokeLinejoin="round" />
            <text x="150" y="64" fill="#F59E0B" fontSize="8.5" fontFamily="monospace">KÉO VỀ EO</text>
            <text x="150" y="77" fill="#10B981" fontSize="8" fontFamily="monospace">SIẾT XÔ 1 GIÂY</text>
          </>
        );

      case 'side-plank':
        return (
          <>
            {floor}
            {/* Side plank on forearm, hips lifted, straight line */}
            <circle cx="50" cy="76" r="8" stroke="#CBD5E1" strokeWidth="3" fill="none" />
            <path d="M58 82 L76 84 L190 101" stroke="#CBD5E1" strokeWidth="4" fill="none" strokeLinecap="round" strokeLinejoin="round" />
            {/* Supporting forearm on floor */}
            <path d="M76 84 L76 104 L46 104" stroke="#CBD5E1" strokeWidth="3.4" fill="none" strokeLinecap="round" strokeLinejoin="round" />
            {/* Oblique tension zone */}
            <ellipse cx="118" cy="88" rx="16" ry="7" fill="#10B981" fillOpacity="0.28" stroke="#10B981" strokeWidth="2.2" />
            <path d="M118 80 L118 62 M113 68 L118 62 L123 68" stroke="#F59E0B" strokeWidth="2.4" fill="none" strokeLinecap="round" strokeLinejoin="round" />
            <text x="136" y="62" fill="#F59E0B" fontSize="8.5" fontFamily="monospace">HÔNG CAO</text>
            <text x="136" y="75" fill="#10B981" fontSize="8" fontFamily="monospace">SIẾT EO BÊN</text>
          </>
        );

      case 'dead-bug':
        return (
          <>
            {floor}
            {/* Supine dead bug: opposite arm and leg extended, low back glued */}
            <circle cx="44" cy="96" r="7.5" stroke="#CBD5E1" strokeWidth="3" fill="none" />
            <path d="M52 99 L122 99" stroke="#CBD5E1" strokeWidth="4" fill="none" strokeLinecap="round" />
            {/* Raised arm and bent leg */}
            <path d="M74 97 L74 68" stroke="#CBD5E1" strokeWidth="3.2" fill="none" strokeLinecap="round" />
            <path d="M118 97 L148 70 L170 70" stroke="#CBD5E1" strokeWidth="3.4" fill="none" strokeLinecap="round" strokeLinejoin="round" />
            {/* Extended arm and leg */}
            <path d="M66 97 L36 86" stroke="#CBD5E1" strokeWidth="3" fill="none" strokeLinecap="round" strokeOpacity="0.75" />
            <path d="M120 99 L182 94" stroke="#CBD5E1" strokeWidth="3" fill="none" strokeLinecap="round" strokeOpacity="0.75" />
            {/* Core brace highlight */}
            <line x1="76" y1="99" x2="112" y2="99" stroke="#10B981" strokeWidth="5" strokeLinecap="round" />
            <text x="130" y="112" fill="#F59E0B" fontSize="8.5" fontFamily="monospace">LƯNG DÁN SÀN</text>
          </>
        );

      case 'split-squat':
        return (
          <>
            {floor}
            {/* Lunge split squat: front knee ~90, back knee lowering */}
            <circle cx="118" cy="28" r="8" stroke="#CBD5E1" strokeWidth="3" fill="none" />
            <path d="M116 36 L114 72" stroke="#CBD5E1" strokeWidth="4" fill="none" strokeLinecap="round" />
            {/* Front leg */}
            <path d="M114 72 L154 74 L156 105" stroke="#CBD5E1" strokeWidth="3.8" fill="none" strokeLinecap="round" strokeLinejoin="round" />
            {/* Back leg */}
            <path d="M114 72 L80 94 L60 105" stroke="#CBD5E1" strokeWidth="3.6" fill="none" strokeLinecap="round" strokeLinejoin="round" />
            {/* Front quad highlight + arrows */}
            <line x1="118" y1="72" x2="150" y2="74" stroke="#10B981" strokeWidth="5" strokeLinecap="round" />
            <path d="M178 66 L178 94 M173 88 L178 94 L183 88" stroke="#F59E0B" strokeWidth="2.2" fill="none" strokeLinecap="round" strokeLinejoin="round" />
            <text x="180" y="56" fill="#F59E0B" fontSize="8" fontFamily="monospace">HẠ 3s</text>
            <text x="164" y="110" fill="#10B981" fontSize="8" fontFamily="monospace">GỐI 90°</text>
          </>
        );

      case 'lateral-raise':
        return (
          <>
            {floor}
            {/* Standing front view: upper arm horizontal, elbow 90, other hand pressing down */}
            <circle cx="112" cy="26" r="8" stroke="#CBD5E1" strokeWidth="3" fill="none" />
            <path d="M112 35 L112 82" stroke="#CBD5E1" strokeWidth="4" fill="none" strokeLinecap="round" />
            <path d="M112 82 L98 105 M112 82 L126 105" stroke="#CBD5E1" strokeWidth="3.4" fill="none" strokeLinecap="round" />
            {/* Lifting arm: shoulder to elbow horizontal, forearm up */}
            <path d="M112 44 L154 44 L154 20" stroke="#CBD5E1" strokeWidth="3.6" fill="none" strokeLinecap="round" strokeLinejoin="round" />
            {/* Other arm pressing down on elbow */}
            <path d="M112 46 L134 58 L148 48" stroke="#CBD5E1" strokeWidth="3.2" fill="none" strokeLinecap="round" strokeLinejoin="round" />
            {/* Lateral delt highlight + lift arrow */}
            <ellipse cx="128" cy="44" rx="12" ry="6" fill="#10B981" fillOpacity="0.3" stroke="#10B981" strokeWidth="2" />
            <path d="M170 62 L170 38 M165 44 L170 38 L175 44" stroke="#F59E0B" strokeWidth="2.4" fill="none" strokeLinecap="round" strokeLinejoin="round" />
            <text x="180" y="50" fill="#F59E0B" fontSize="8.5" fontFamily="monospace">ĐẨY NGANG</text>
            <text x="180" y="63" fill="#10B981" fontSize="8" fontFamily="monospace">VAI GIỮA</text>
          </>
        );

      case 'posture-wall':
        return (
          <>
            {floor}
            {/* Wall */}
            <line x1="46" y1="12" x2="46" y2="108" stroke="#334155" strokeWidth="4" strokeLinecap="round" />
            {/* Standing profile facing right, back against wall */}
            <circle cx="74" cy="30" r="9" stroke="#CBD5E1" strokeWidth="3" fill="none" />
            <path d="M69 39 L66 62 Q64 74 70 82 L68 104 L98 104" stroke="#CBD5E1" strokeWidth="3.6" fill="none" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M68 48 L92 58 L84 74" stroke="#CBD5E1" strokeWidth="3" fill="none" strokeLinecap="round" strokeLinejoin="round" />
            {/* Contact points on wall */}
            <circle cx="56" cy="30" r="3" fill="#10B981" />
            <circle cx="56" cy="54" r="3" fill="#10B981" />
            <circle cx="56" cy="82" r="3" fill="#10B981" />
            {/* Chin tuck arrow (horizontal retraction) */}
            <path d="M118 36 L94 36 M100 31 L94 36 L100 41" stroke="#F59E0B" strokeWidth="2.4" fill="none" strokeLinecap="round" strokeLinejoin="round" />
            <text x="124" y="39" fill="#F59E0B" fontSize="8.5" fontFamily="monospace">CHIN TUCK</text>
            <path d="M118 78 L172 78" stroke="#10B981" strokeWidth="1.8" strokeDasharray="4 3" />
            <text x="124" y="90" fill="#10B981" fontSize="8" fontFamily="monospace">TAI – VAI – HÔNG</text>
          </>
        );

      case 'neck-stretch':
        return (
          <>
            {/* Shoulders + tilted head stretching side of neck */}
            <path d="M62 86 Q60 70 78 66 L120 66 Q138 70 136 86 L136 102 L62 102 Z" stroke="#CBD5E1" strokeWidth="3" fill="none" strokeLinejoin="round" />
            <line x1="99" y1="104" x2="99" y2="66" stroke="#334155" strokeWidth="1.5" strokeDasharray="3 3" />
            <circle cx="112" cy="34" r="11" stroke="#CBD5E1" strokeWidth="3" fill="none" />
            <path d="M104 44 L99 66" stroke="#CBD5E1" strokeWidth="3.2" strokeLinecap="round" />
            {/* Stretch arrow */}
            <path d="M134 38 Q146 32 154 24 M146 25 L154 24 L153 32" stroke="#F59E0B" strokeWidth="2.2" fill="none" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M88 52 Q76 44 72 32" stroke="#10B981" strokeWidth="2" fill="none" strokeDasharray="4 3" />
            <text x="158" y="46" fill="#F59E0B" fontSize="8.5" fontFamily="monospace">NGHIÊNG ĐẦU</text>
            <text x="64" y="34" fill="#10B981" fontSize="8" fontFamily="monospace">GIÃN SCM</text>
          </>
        );

      case 'temple-massage':
        return (
          <>
            <line x1="120" y1="14" x2="120" y2="110" stroke="#1F2937" strokeWidth="1.5" strokeDasharray="4 4" />
            {/* Face outline */}
            <path d="M92 38 C92 20 148 20 148 38 L146 66 C144 84 132 96 120 98 C108 96 96 84 94 66 Z" stroke="#CBD5E1" strokeWidth="2.8" fill="none" />
            {/* Eyes / nose / lips minimal */}
            <path d="M104 52 Q108 49 112 52 M128 52 Q132 49 136 52" stroke="#94A3B8" strokeWidth="1.8" fill="none" strokeLinecap="round" />
            <path d="M120 60 L118 70 Q120 72 123 70" stroke="#94A3B8" strokeWidth="1.6" fill="none" strokeLinecap="round" />
            <path d="M113 82 Q120 86 127 82" stroke="#94A3B8" strokeWidth="1.8" fill="none" strokeLinecap="round" />
            {/* Temple massage circles */}
            <circle cx="86" cy="42" r="9" stroke="#F59E0B" strokeWidth="2.2" strokeDasharray="3 2" fill="#F59E0B" fillOpacity="0.14" />
            <circle cx="154" cy="42" r="9" stroke="#10B981" strokeWidth="2.2" fill="#10B981" fillOpacity="0.14" />
            <path d="M74 66 L58 66 M62 62 L58 66 L62 70" stroke="#F59E0B" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round" />
            <text x="18" y="54" fill="#F59E0B" fontSize="8" fontFamily="monospace">DAY NHẸ</text>
            <text x="164" y="54" fill="#10B981" fontSize="8" fontFamily="monospace">THÁI DƯƠNG</text>
          </>
        );

      case 'eye-relax':
        return (
          <>
            {/* Face with closed eyes + warm palms over eyes */}
            <path d="M92 38 C92 20 148 20 148 38 L146 66 C144 84 132 96 120 98 C108 96 96 84 94 66 Z" stroke="#CBD5E1" strokeWidth="2.8" fill="none" />
            <path d="M102 52 Q108 56 114 52 M126 52 Q132 56 138 52" stroke="#10B981" strokeWidth="2.4" fill="none" strokeLinecap="round" />
            <path d="M113 82 Q120 85 127 82" stroke="#94A3B8" strokeWidth="1.8" fill="none" strokeLinecap="round" />
            {/* Palms */}
            <path d="M78 40 Q86 30 98 34 L98 60 Q84 62 78 52 Z" stroke="#F59E0B" strokeWidth="2.2" fill="#F59E0B" fillOpacity="0.12" strokeLinejoin="round" />
            <path d="M162 40 Q154 30 142 34 L142 60 Q156 62 162 52 Z" stroke="#F59E0B" strokeWidth="2.2" fill="#F59E0B" fillOpacity="0.12" strokeLinejoin="round" />
            <text x="86" y="14" fill="#F59E0B" fontSize="8.5" fontFamily="monospace">ÚP LÒNG BÀN TAY ẤM</text>
            <text x="72" y="112" fill="#10B981" fontSize="8" fontFamily="monospace">20-20-20 · NHÌN XA 6M</text>
          </>
        );

      case 'full-stretch':
      default:
        return (
          <>
            {floor}
            {/* Child pose / decompression stretch */}
            <circle cx="88" cy="92" r="7.5" stroke="#CBD5E1" strokeWidth="3" fill="none" />
            <path d="M44 103 L96 90 Q138 78 164 98 L138 104" stroke="#CBD5E1" strokeWidth="3.8" fill="none" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M56 80 L40 80 M45 76 L40 80 L45 84" stroke="#10B981" strokeWidth="2" fill="none" strokeLinecap="round" />
            <text x="64" y="72" fill="#10B981" fontSize="8" fontFamily="monospace">GIÃN CỘT SỐNG</text>
          </>
        );
    }
  };

  return (
    <div className={`relative rounded-xl bg-[#0B1120] border border-[#1F2937] flex items-center justify-center overflow-hidden ${className}`}>
      <svg
        viewBox="0 0 240 120"
        className="w-full h-full max-h-40"
        role="img"
        aria-label={`Minh họa tư thế ${poseKey}`}
      >
        {/* Subtle technical grid */}
        <defs>
          <pattern id={`grid-${poseKey}`} width="20" height="20" patternUnits="userSpaceOnUse">
            <path d="M 20 0 L 0 0 0 20" fill="none" stroke="#1E293B" strokeWidth="0.6" strokeOpacity="0.45" />
          </pattern>
        </defs>
        <rect width="240" height="120" fill={`url(#grid-${poseKey})`} />
        {renderPose()}
      </svg>
    </div>
  );
}
