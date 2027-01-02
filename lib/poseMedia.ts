import type { PoseKey } from './types';
import { getPoseImagePath } from './assetPath';

export interface PoseMediaEntry {
  key: PoseKey;
  /** 'photo' = photorealistic real-PT studio photo; 'studio3d' = multi-phase Blender-style 3D studio render. */
  kind: 'photo' | 'studio3d';
  /** Vietnamese alt description for screen readers and image fallback. */
  altVi: string;
  /** Short labels matching the multi-panel studio PT image. */
  panelLabels: string[];
  /** True for face/neck/eye close-up portrait framing. */
  isCloseUp?: boolean;
}

const REAL_PHOTO_KEYS = new Set<PoseKey>([
  'stomach-vacuum',
  'rkc-plank',
  'leg-hold-45',
  'facial-morning-combo',
  'temporalis-balance',
  'chin-tuck-wall',
  'wall-angel',
  'eye-relax-reset',
  'nasal-lip-posture',
  'mid-range-pushup-hold',
  'hollow-body-hold',
  'self-resisted-bicep-curl',
  'facial-evening-tmj',
  'facial-deep-combo',
]);

type RawPoseMediaEntry = Omit<PoseMediaEntry, 'kind'>;

const RAW_POSE_MEDIA: Record<PoseKey, RawPoseMediaEntry> = {
  'stomach-vacuum': {
    key: 'stomach-vacuum',
    altVi: 'PT hướng dẫn hóp bụng chân không: hít thở sạch khí rồi rút rốn sâu vào cột sống',
    panelLabels: ['1. Thở sạch khí', '2. Rút rốn sâu'],
  },
  'rkc-plank': {
    key: 'rkc-plank',
    altVi: 'PT hướng dẫn RKC Plank siết cực đại: cẳng tay song song, thân thẳng, cuộn hông siết mông bụng',
    panelLabels: ['Góc ngang chuẩn', 'Góc trước 3/4'],
  },
  'leg-hold-45': {
    key: 'leg-hold-45',
    altVi: 'PT hướng dẫn nằm giữ 2 chân góc 45 độ, thắt lưng ép sát sàn, đầu vai hơi nhấc',
    panelLabels: ['Góc ngang 45°', 'Góc 3/4 ép lưng'],
  },
  'facial-morning-combo': {
    key: 'facial-morning-combo',
    altVi: 'PT hướng dẫn combo cân bằng hàm má cổ sáng: giãn cổ SCM và day nhẹ cơ cắn',
    panelLabels: ['1. Giãn cổ SCM', '2. Day cơ cắn'],
    isCloseUp: true,
  },
  'temporalis-balance': {
    key: 'temporalis-balance',
    altVi: 'PT hướng dẫn xoa ấm và day tròn nhẹ cơ thái dương hai bên trên tai',
    panelLabels: ['1. Áp ấm thái dương', '2. Day tròn nhẹ'],
    isCloseUp: true,
  },
  'chin-tuck-wall': {
    key: 'chin-tuck-wall',
    altVi: 'PT hướng dẫn Chin Tuck tựa tường chữa cổ rùa: trượt cằm lùi ngang, đỉnh đầu vươn cao',
    panelLabels: ['1. Tựa tường chuẩn', '2. Trượt cằm lùi ngang'],
    isCloseUp: true,
  },
  'wall-angel': {
    key: 'wall-angel',
    altVi: 'PT hướng dẫn Wall Angel mở ngực tựa tường: trượt hai tay từ chữ W lên chữ Y',
    panelLabels: ['1. Tư thế chữ W', '2. Trượt lên chữ Y'],
  },
  'eye-relax-reset': {
    key: 'eye-relax-reset',
    altVi: 'PT hướng dẫn thư giãn mắt: úp hờ lòng bàn tay ấm lên hốc mắt không đè nhãn cầu',
    panelLabels: ['1. Úp lòng bàn tay ấm', '2. Nhìn xa thư giãn'],
    isCloseUp: true,
  },
  'nasal-lip-posture': {
    key: 'nasal-lip-posture',
    altVi: 'PT hướng dẫn thở mũi, khép môi tự nhiên và đặt lưỡi áp vòm miệng trên',
    panelLabels: ['Góc chính diện', 'Góc nghiêng trục cổ'],
    isCloseUp: true,
  },
  'tempo-pushup': {
    key: 'tempo-pushup',
    altVi: 'PT hướng dẫn chống đẩy chậm Tempo Push-Up: khuỷu tay chếch 45 độ, hạ chậm sát sàn',
    panelLabels: ['1. Tư thế cao', '2. Hạ chậm sát sàn 45°'],
  },
  'bottom-pushup-hold': {
    key: 'bottom-pushup-hold',
    altVi: 'PT hướng dẫn giữ chống đẩy cách sàn 3cm: khuỷu chếch 45 độ, thân thẳng cứng',
    panelLabels: ['Góc ngang 3cm', 'Góc trước khuỷu 45°'],
  },
  'isometric-prayer-press': {
    key: 'isometric-prayer-press',
    altVi: 'PT hướng dẫn ép gốc lòng bàn tay trước ngực gồng cơ ngực tối đa, vai hạ thấp',
    panelLabels: ['Góc chính diện', 'Góc ngang cẳng tay'],
  },
  'towel-sliding-row': {
    key: 'towel-sliding-row',
    altVi: 'PT hướng dẫn kéo khăn trượt sàn Towel Sliding Row: duỗi tay trước rồi kéo khuỷu về eo',
    panelLabels: ['1. Duỗi tay trên khăn', '2. Kéo về eo ép bả vai'],
  },
  'supine-floor-elbow-press': {
    key: 'supine-floor-elbow-press',
    altVi: 'PT hướng dẫn nằm ngửa ấn cùi chỏ nâng lưng trên (Back Widow), ép hai bả vai vào nhau',
    panelLabels: ['1. Nằm chuẩn bị', '2. Ấn cùi chỏ nâng ngực'],
  },
  'self-resisted-bicep-curl': {
    key: 'self-resisted-bicep-curl',
    altVi: 'PT hướng dẫn tự kháng lực bắp tay trước góc 90 độ: lòng bàn tay ngửa, tay kia đè cổ tay',
    panelLabels: ['Góc chính diện', 'Góc ngang góc 90°'],
  },
  'hollow-body-hold': {
    key: 'hollow-body-hold',
    altVi: 'PT hướng dẫn giữ thân hình quả chuối Hollow Body Hold: thắt lưng ép sàn, tay duỗi quá đầu',
    panelLabels: ['Góc ngang chuẩn', 'Góc 3/4 dán lưng'],
  },
  'kegel-hold': {
    key: 'kegel-hold',
    altVi: 'PT hướng dẫn nằm ngửa co gối giữ cơ sàn chậu Kegel, mông đùi thả lỏng',
    panelLabels: ['Tư thế nằm co gối', 'Cảm nhận bụng mềm'],
  },
  'reverse-kegel-breathing': {
    key: 'reverse-kegel-breathing',
    altVi: 'PT hướng dẫn nằm ngửa thở bụng 4-6 thả lỏng cơ sàn chậu Reverse Kegel',
    panelLabels: ['1. Hít mũi 4s phình bụng', '2. Thở miệng 6s thả lỏng'],
  },
  'pseudo-planche-lean': {
    key: 'pseudo-planche-lean',
    altVi: 'PT hướng dẫn Pseudo-Planche Lean: ngón tay xoay chếch 45 độ, khóa khuỷu đổ vai vượt cổ tay',
    panelLabels: ['1. Plank chuẩn bị', '2. Đổ vai vượt cổ tay'],
  },
  'pike-isometric-hold': {
    key: 'pike-isometric-hold',
    altVi: 'PT hướng dẫn giữ tĩnh chữ V ngược Pike Hold: đẩy hông cao, gập nhẹ khuỷu dồn lực xuống vai',
    panelLabels: ['1. Chữ V ngược', '2. Hạ đỉnh đầu gần sàn'],
  },
  'self-resisted-lateral-raise': {
    key: 'self-resisted-lateral-raise',
    altVi: 'PT hướng dẫn tự kháng lực dang tay ngang vai giữa: cánh tay ngang vai, tay kia giữ đối trọng',
    panelLabels: ['Góc chính diện', 'Góc 3/4 vai hạ'],
  },
  'prone-ytw-hold': {
    key: 'prone-ytw-hold',
    altVi: 'PT hướng dẫn nằm sấp giữ tay chữ Y, chữ T và chữ W siết lưng trên và vai sau',
    panelLabels: ['1. Chữ Y', '2. Chữ T', '3. Chữ W'],
  },
  'self-resisted-hammer-hold': {
    key: 'self-resisted-hammer-hold',
    altVi: 'PT hướng dẫn tự kháng lực nắm kiểu búa Hammer Hold: ngón cái hướng lên, tay kia đè cổ tay',
    panelLabels: ['Góc chính diện', 'Góc ngang nắm búa'],
  },
  'v-sit-isometric-hold': {
    key: 'v-sit-isometric-hold',
    altVi: 'PT hướng dẫn giữ bụng chữ V (V-Sit): ngả lưng thẳng 45 độ, chân duỗi nâng chữ V, tay song song sàn',
    panelLabels: ['Góc ngang chữ V', 'Góc 3/4 mở ngực'],
  },
  'side-plank-hold': {
    key: 'side-plank-hold',
    altVi: 'PT hướng dẫn Plank nghiêng siết eo: cẳng tay vuông góc thân, đầu vai hông chân thẳng hàng',
    panelLabels: ['Góc chính diện', 'Góc 3/4 nâng hông'],
  },
  'single-leg-glute-bridge': {
    key: 'single-leg-glute-bridge',
    altVi: 'PT hướng dẫn cầu mông 1 chân: đạp gót chân trụ, chân kia duỗi trên không, đẩy hông thẳng hàng',
    panelLabels: ['1. Chuẩn bị 1 chân', '2. Đẩy hông lên đỉnh'],
  },
  'wall-sit-hold': {
    key: 'wall-sit-hold',
    altVi: 'PT hướng dẫn ngồi dựa tường Wall Sit: lưng áp sát tường, gối gập 90 độ, đùi song song sàn',
    panelLabels: ['Góc ngang 90°', 'Góc trước 3/4'],
  },
  'hip-flexor-stretch': {
    key: 'hip-flexor-stretch',
    altVi: 'PT hướng dẫn giãn cơ gập hông quỳ 1 gối: cuộn xương chậu, siết mông đưa hông nhẹ về trước',
    panelLabels: ['1. Quỳ 1 gối 90°', '2. Đưa hông nhẹ về trước'],
  },
  'dead-bug-control': {
    key: 'dead-bug-control',
    altVi: 'PT hướng dẫn Bọ chết kiểm soát Dead Bug: hạ tay và duỗi chân đối diện, thắt lưng dính sàn',
    panelLabels: ['1. Tư thế mặt bàn', '2. Duỗi tay chân chéo'],
  },
  'slow-pause-mountain-climber': {
    key: 'slow-pause-mountain-climber',
    altVi: 'PT hướng dẫn leo núi chậm dừng 3 giây: plank cao kéo gối sát ngực, giữ hông không nhấp nhô',
    panelLabels: ['1. Plank cao chuẩn', '2. Kéo gối dừng 3s'],
  },
  'mid-range-pushup-hold': {
    key: 'mid-range-pushup-hold',
    altVi: 'PT hướng dẫn giữ chống đẩy giữa chừng góc 90 độ: khuỷu chếch 45 độ, thân phẳng như tấm ván',
    panelLabels: ['Góc ngang 90°', 'Góc 3/4 khuỷu 45°'],
  },
  'self-resisted-bicep-tricep-superset': {
    key: 'self-resisted-bicep-tricep-superset',
    altVi: 'PT hướng dẫn tự kháng lực bắp tay trước và sau liên hoàn: kéo lên rồi đổi tay đỡ đẩy xuống',
    panelLabels: ['1. Kéo lên (Bicep)', '2. Đẩy xuống (Tricep)'],
  },
  'reverse-plank-hold': {
    key: 'reverse-plank-hold',
    altVi: 'PT hướng dẫn Plank ngược: tay đặt sau hông, đẩy hông cao thẳng từ vai đến gót chân',
    panelLabels: ['1. Ngồi chuẩn bị', '2. Đẩy hông thẳng hàng'],
  },
  'leg-hold-flutter-pulse': {
    key: 'leg-hold-flutter-pulse',
    altVi: 'PT hướng dẫn nằm giữ chân 45 độ kết hợp nhịp chân nhỏ đều, thắt lưng dán chặt sàn',
    panelLabels: ['1. Nhịp chân trái cao', '2. Đổi nhịp nhỏ 5–10cm'],
  },
  'split-squat': {
    key: 'split-squat',
    altVi: 'PT hướng dẫn Split Squat chùng chân tách: hạ thẳng như thang máy, gối trước 90 độ',
    panelLabels: ['1. Đứng tách chân', '2. Hạ gối sau gần sàn'],
  },
  'glute-bridge-hold': {
    key: 'glute-bridge-hold',
    altVi: 'PT hướng dẫn cầu mông tĩnh Glute Bridge Hold: đạp hai gót đẩy hông thẳng hàng vai hông gối',
    panelLabels: ['Góc ngang thẳng hàng', 'Góc 3/4 siết mông'],
  },
  'facial-evening-tmj': {
    key: 'facial-evening-tmj',
    altVi: 'PT hướng dẫn thả lỏng cơ hàm TMJ buổi tối: day cơ cắn từ gò má xuống góc hàm và thái dương',
    panelLabels: ['1. Day cơ cắn góc hàm', '2. Day tròn thái dương'],
    isCloseUp: true,
  },
  'doorway-chest-stretch': {
    key: 'doorway-chest-stretch',
    altVi: 'PT hướng dẫn giãn cơ ngực khung cửa: đặt cẳng tay góc 90 độ ngang vai, bước chân xoay mở ngực',
    panelLabels: ['1. Đặt tay khung cửa', '2. Bước nhẹ mở ngực'],
  },
  'facial-deep-combo': {
    key: 'facial-deep-combo',
    altVi: 'PT hướng dẫn combo cải thiện lệch mặt chuyên sâu: giãn cổ SCM, day hàm và thu cằm tựa tường',
    panelLabels: ['1. Giãn cổ SCM', '2. Day cơ cắn', '3. Thu cằm tường'],
    isCloseUp: true,
  },
  'full-body-decompression-stretch': {
    key: 'full-body-decompression-stretch',
    altVi: 'PT hướng dẫn giãn cơ toàn thân giải nén cột sống: Child Pose, Sphinx/Cobra và đan tay sau lưng',
    panelLabels: ['1. Child Pose', '2. Sphinx/Cobra', '3. Đan tay mở ngực'],
  },
};

export const POSE_MEDIA: Record<PoseKey, PoseMediaEntry> = Object.fromEntries(
  (Object.entries(RAW_POSE_MEDIA) as Array<[PoseKey, RawPoseMediaEntry]>).map(
    ([key, entry]) => [
      key,
      {
        ...entry,
        kind: REAL_PHOTO_KEYS.has(key) ? 'photo' : 'studio3d',
      },
    ]
  )
) as Record<PoseKey, PoseMediaEntry>;

export function getPoseMedia(poseKey: PoseKey): PoseMediaEntry & { imageUrl: string } {
  const entry = POSE_MEDIA[poseKey];
  return {
    ...entry,
    imageUrl: getPoseImagePath(poseKey),
  };
}
