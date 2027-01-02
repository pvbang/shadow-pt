import type { PoseKey } from './types';
import {
  mirrorPose,
  poseFromHelper,
  prone,
  standing,
  supine,
  v,
  type MotionSpec,
  type Pose3D,
  type PoseJoints,
} from './pose3d';

/** High-plank / push-up pose generator with anatomically accurate 45° elbow tuck, floor-flat palms & tucked toes. */
function pushupPose(level: 'high' | 'mid' | 'bottom'): Pose3D {
  const yShift = level === 'high' ? 0 : level === 'mid' ? 14 : 23;
  const base = {
    head: v(0, 47 - yShift * 0.84, -65),
    neck: v(0, 45 - yShift * 0.88, -52),
    chest: v(0, 41 - yShift * 0.92, -36),
    pelvis: v(0, 29 - yShift * 0.52, 0),
    leftShoulder: v(17, 43 - yShift * 0.9, -41),
    rightShoulder: v(-17, 43 - yShift * 0.9, -41),
    leftWrist: v(21, 3, -38),
    rightWrist: v(-21, 3, -38),
    leftHand: v(21, 2.5, -47),
    rightHand: v(-21, 2.5, -47),
    leftHip: v(9, 29 - yShift * 0.52, 0),
    rightHip: v(-9, 29 - yShift * 0.52, 0),
    leftKnee: v(10, 19 - yShift * 0.28, 38),
    rightKnee: v(-10, 19 - yShift * 0.28, 38),
    leftAnkle: v(10, 12, 72),
    rightAnkle: v(-10, 12, 72),
    leftToe: v(10, 2, 76),
    rightToe: v(-10, 2, 76),
  };
  const meta = {
    leftPalm: 'floor-flat' as const,
    rightPalm: 'floor-flat' as const,
    leftFoot: 'toes-tucked' as const,
    rightFoot: 'toes-tucked' as const,
  };
  if (level === 'high') {
    return poseFromHelper(
      base as PoseJoints,
      [0, -0.82, -0.57],
      {
        leftElbow: v(19, 23, -39.5),
        rightElbow: v(-19, 23, -39.5),
      },
      meta
    );
  }
  if (level === 'mid') {
    // 45° elbow tuck relative to torso (trails back toward ribs, not flared 90°)
    return poseFromHelper(
      base as PoseJoints,
      [0, -0.8, -0.6],
      {
        leftElbow: v(26, 22, -23),
        rightElbow: v(-26, 22, -23),
      },
      meta
    );
  }
  return poseFromHelper(
    base as PoseJoints,
    [0, -0.78, -0.63],
    {
      leftElbow: v(28, 18, -18),
      rightElbow: v(-28, 18, -18),
    },
    meta
  );
}

function supineLegsAtAngle(angleDeg: number): Partial<PoseJoints> {
  const rad = (angleDeg * Math.PI) / 180;
  const dirY = Math.sin(rad);
  const dirZ = Math.cos(rad);
  return {
    leftKnee: v(10, 10 + 42 * dirY, 12 + 42 * dirZ),
    leftAnkle: v(10, 10 + 82 * dirY, 12 + 82 * dirZ),
    leftToe: v(10, 10 + 95 * dirY, 12 + 95 * dirZ),
    rightKnee: v(-10, 10 + 42 * dirY, 12 + 42 * dirZ),
    rightAnkle: v(-10, 10 + 82 * dirY, 12 + 82 * dirZ),
    rightToe: v(-10, 10 + 95 * dirY, 12 + 95 * dirZ),
  };
}

function singleLeg(angleDeg: number): Partial<PoseJoints> {
  const rad = (angleDeg * Math.PI) / 180;
  const dirY = Math.sin(rad);
  const dirZ = Math.cos(rad);
  return {
    rightKnee: v(-10, 10 + 42 * dirY, 12 + 42 * dirZ),
    rightAnkle: v(-10, 10 + 82 * dirY, 12 + 82 * dirZ),
    rightToe: v(-10, 10 + 95 * dirY, 12 + 95 * dirZ),
  };
}

const motions: Partial<Record<PoseKey, MotionSpec>> = {
  'stomach-vacuum': {
    key: 'stomach-vacuum',
    frames: [
      {
        pose: standing(
          {
            leftElbow: v(30, 104, -6),
            rightElbow: v(-30, 104, -6),
            leftWrist: v(15, 90, 5),
            rightWrist: v(-15, 90, 5),
            leftHand: v(10, 86, 8),
            rightHand: v(-10, 86, 8),
          },
          [0, 0.05, 1],
          { leftPalm: 'open', rightPalm: 'open' }
        ),
        caption: 'Đứng cao — hít sâu, thở sạch khí',
        durationSec: 2.4,
      },
      {
        pose: standing(
          {
            head: v(0, 156, 1),
            chest: v(0, 128, -1),
            pelvis: v(0, 91, -1),
            leftElbow: v(30, 104, -6),
            rightElbow: v(-30, 104, -6),
            leftWrist: v(15, 90, 5),
            rightWrist: v(-15, 90, 5),
            leftHand: v(10, 86, 8),
            rightHand: v(-10, 86, 8),
          },
          [0, 0.05, 1],
          { leftPalm: 'open', rightPalm: 'open' }
        ),
        caption: 'Rút rốn sâu vào trong — hướng lên dưới sườn',
        durationSec: 2.8,
      },
    ],
    camera: { yaw: 22, pitch: 6, zoom: 0.86 },
    zones: ['core', 'upperAbs', 'lowerAbs'],
    arrows: [
      { joint: 'pelvis', delta: [0, 3, -12], label: 'RÚT RỐN', tone: 'rose' },
    ],
    props: ['floor'],
  },

  'rkc-plank': {
    key: 'rkc-plank',
    frames: [
      {
        pose: poseFromHelper(
          {
            head: v(0, 28, -64),
            neck: v(0, 27, -52),
            chest: v(0, 23, -28),
            pelvis: v(0, 19, 8),
            leftShoulder: v(17, 25, -42),
            rightShoulder: v(-17, 25, -42),
            leftElbow: v(20, 4, -44),
            rightElbow: v(-20, 4, -44),
            leftWrist: v(20, 4, -66),
            rightWrist: v(-20, 4, -66),
            leftHand: v(20, 4, -74),
            rightHand: v(-20, 4, -74),
            leftHip: v(9, 19, 8),
            rightHip: v(-9, 19, 8),
            leftKnee: v(10, 14, 42),
            rightKnee: v(-10, 14, 42),
            leftAnkle: v(10, 12, 72),
            rightAnkle: v(-10, 12, 72),
            leftToe: v(10, 2, 76),
            rightToe: v(-10, 2, 76),
          } as PoseJoints,
          [0, -0.78, -0.62],
          {},
          { leftPalm: 'fist', rightPalm: 'fist', leftFoot: 'toes-tucked', rightFoot: 'toes-tucked' }
        ),
        caption: 'Cẳng tay trên sàn — cùi chỏ trước vai 3 cm, tay nắm',
        durationSec: 2.0,
      },
      {
        pose: poseFromHelper(
          {
            head: v(0, 27, -63),
            neck: v(0, 26, -51),
            chest: v(0, 22, -27),
            pelvis: v(0, 21, 6),
            leftShoulder: v(17, 24, -41),
            rightShoulder: v(-17, 24, -41),
            leftElbow: v(20, 4, -44),
            rightElbow: v(-20, 4, -44),
            leftWrist: v(20, 4, -66),
            rightWrist: v(-20, 4, -66),
            leftHand: v(20, 4, -74),
            rightHand: v(-20, 4, -74),
            leftHip: v(9, 21, 6),
            rightHip: v(-9, 21, 6),
            leftKnee: v(10, 14, 42),
            rightKnee: v(-10, 14, 42),
            leftAnkle: v(10, 12, 72),
            rightAnkle: v(-10, 12, 72),
            leftToe: v(10, 2, 76),
            rightToe: v(-10, 2, 76),
          } as PoseJoints,
          [0, -0.78, -0.62],
          {},
          { leftPalm: 'fist', rightPalm: 'fist', leftFoot: 'toes-tucked', rightFoot: 'toes-tucked' }
        ),
        caption: 'Siết bụng – mông – đùi tối đa, kéo cùi chỏ & mũi chân đối kháng',
        durationSec: 2.4,
      },
    ],
    camera: { yaw: 62, pitch: 10, zoom: 0.92 },
    zones: ['core', 'upperAbs', 'glutes', 'quads', 'shoulders'],
    arrows: [
      { joint: 'pelvis', delta: [0, 0, 12], label: 'KÉO ĐỐI KHÁNG', tone: 'amber' },
    ],
    props: ['floor'],
  },

  'leg-hold-45': {
    key: 'leg-hold-45',
    frames: [
      {
        pose: supine(
          {
            head: v(0, 20, -43),
            neck: v(0, 16, -32),
            chest: v(0, 14, -18),
            leftShoulder: v(17, 14, -21),
            rightShoulder: v(-17, 14, -21),
            leftElbow: v(21, 7, 4),
            rightElbow: v(-21, 7, 4),
            ...supineLegsAtAngle(45),
          },
          [0, 0.55, 0.83],
          { leftPalm: 'floor-flat', rightPalm: 'floor-flat', leftFoot: 'pointed', rightFoot: 'pointed' }
        ),
        caption: 'Nằm ngửa — thắt lưng ép sàn, chân thẳng nâng 45°',
        durationSec: 2.2,
      },
      {
        pose: supine(
          {
            head: v(0, 25, -42),
            neck: v(0, 20, -31),
            chest: v(0, 17, -18),
            leftShoulder: v(17, 16, -21),
            rightShoulder: v(-17, 16, -21),
            leftElbow: v(21, 7, 4),
            rightElbow: v(-21, 7, 4),
            ...supineLegsAtAngle(45),
          },
          [0, 0.5, 0.86],
          { leftPalm: 'floor-flat', rightPalm: 'floor-flat', leftFoot: 'pointed', rightFoot: 'pointed' }
        ),
        caption: 'Hơi nhấc đầu – vai, siết bụng dưới, thắt lưng không hở sàn',
        durationSec: 2.4,
      },
    ],
    camera: { yaw: 60, pitch: 14, zoom: 0.95 },
    zones: ['lowerAbs', 'core', 'quads'],
    props: ['floor'],
  },

  'facial-morning-combo': {
    key: 'facial-morning-combo',
    frames: [
      {
        pose: standing(
          {
            head: v(-6, 154, 1),
            neck: v(0, 140, 0),
            leftShoulder: v(17, 125, 0),
            leftElbow: v(21, 99, 0),
            leftWrist: v(22, 73, 2),
            leftHand: v(22, 66, 3),
            rightShoulder: v(-17, 128, 0),
            rightElbow: v(-32, 151, 3),
            rightWrist: v(-7, 168, 3),
            rightHand: v(5, 164, 2),
          },
          [0, 0.05, 1],
          { leftPalm: 'open', rightPalm: 'open', mouthState: 'open-2mm' }
        ),
        caption: 'Hiệp 1: Nghiêng đầu nhẹ — giãn cổ SCM, hạ vai thả lỏng',
        durationSec: 2.2,
      },
      {
        pose: standing(
          {
            leftShoulder: v(17, 126, 0),
            leftElbow: v(30, 114, 17),
            leftWrist: v(15, 134, 12),
            leftHand: v(9, 146, 6),
            rightShoulder: v(-17, 126, 0),
            rightElbow: v(-30, 114, 17),
            rightWrist: v(-15, 134, 12),
            rightHand: v(-9, 146, 6),
          },
          [0, 0.02, 1],
          { leftPalm: 'open', rightPalm: 'open', mouthState: 'open-2mm' }
        ),
        caption: 'Hiệp 2: Hai đầu ngón tay day chậm cơ cắn — hàm hở nhẹ 2 mm',
        durationSec: 2.2,
      },
      {
        pose: standing(
          {
            leftShoulder: v(17, 126, 0),
            leftElbow: v(32, 135, 17),
            leftWrist: v(16, 153, 12),
            leftHand: v(10, 158, 5),
            rightShoulder: v(-17, 126, 0),
            rightElbow: v(-32, 120, 18),
            rightWrist: v(-16, 140, 13),
            rightHand: v(-9, 150, 7),
          },
          [0, 0.02, 1],
          { leftPalm: 'open', rightPalm: 'open', mouthState: 'open-2mm' }
        ),
        caption: 'Hiệp 3–4: Day thái dương & nâng nhẹ gò má bên yếu — không nheo mắt',
        durationSec: 2.2,
      },
    ],
    camera: { yaw: 12, pitch: 4, zoom: 1.72, focus: 'neck' },
    zones: ['scm', 'neck', 'jaw', 'temple', 'cheeks'],
  },

  'temporalis-balance': {
    key: 'temporalis-balance',
    frames: [
      {
        pose: standing(
          {
            leftElbow: v(33, 129, 18),
            leftWrist: v(18, 151, 10),
            leftHand: v(11, 158, 3),
            rightElbow: v(-33, 129, 18),
            rightWrist: v(-18, 151, 10),
            rightHand: v(-11, 158, 3),
          },
          [0, 0.02, 1],
          { leftPalm: 'cupped', rightPalm: 'cupped', eyesClosed: true, mouthState: 'open-2mm' }
        ),
        caption: 'Áp nhẹ lòng bàn tay ấm lên hai bên thái dương',
        durationSec: 2.2,
      },
      {
        pose: standing(
          {
            head: v(0, 155, 3),
            leftElbow: v(34, 130, 19),
            leftWrist: v(19, 152, 11),
            leftHand: v(11, 160, 4),
            rightElbow: v(-34, 130, 19),
            rightWrist: v(-19, 152, 11),
            rightHand: v(-11, 160, 4),
          },
          [0, 0.03, 1],
          { leftPalm: 'open', rightPalm: 'open', eyesClosed: true, mouthState: 'open-2mm' }
        ),
        caption: 'Day tròn chậm 20–30% lực — hàm hơi tách, không cắn răng',
        durationSec: 2.2,
      },
    ],
    camera: { yaw: 16, pitch: 4, zoom: 1.82, focus: 'neck' },
    zones: ['temple', 'jaw', 'cheeks'],
  },

  'chin-tuck-wall': {
    key: 'chin-tuck-wall',
    frames: [
      {
        pose: standing(
          {
            head: v(0, 153, -8),
            neck: v(0, 140, -20),
            chest: v(0, 125, -22),
            pelvis: v(0, 90, -22),
            leftShoulder: v(17, 127, -22),
            rightShoulder: v(-17, 127, -22),
            leftElbow: v(20, 100, -21),
            rightElbow: v(-20, 100, -21),
            leftWrist: v(21, 74, -19),
            rightWrist: v(-21, 74, -19),
            leftHand: v(21, 67, -18),
            rightHand: v(-21, 67, -18),
            leftHip: v(9, 90, -22),
            rightHip: v(-9, 90, -22),
            leftKnee: v(10, 48, -21),
            rightKnee: v(-10, 48, -21),
            leftAnkle: v(10, 8, -21),
            rightAnkle: v(-10, 8, -21),
            leftToe: v(10, 2, -7),
            rightToe: v(-10, 2, -7),
          },
          [0, 0, 1]
        ),
        caption: 'Tựa lưng – vai – ót vào tường, gót cách tường 5–10 cm',
        durationSec: 2.0,
      },
      {
        pose: standing(
          {
            head: v(0, 156, -22),
            neck: v(0, 141, -22),
            chest: v(0, 125, -22),
            pelvis: v(0, 90, -22),
            leftShoulder: v(17, 125, -22),
            rightShoulder: v(-17, 125, -22),
            leftElbow: v(20, 99, -21),
            rightElbow: v(-20, 99, -21),
            leftWrist: v(21, 74, -19),
            rightWrist: v(-21, 74, -19),
            leftHand: v(21, 67, -18),
            rightHand: v(-21, 67, -18),
            leftHip: v(9, 90, -22),
            rightHip: v(-9, 90, -22),
            leftKnee: v(10, 48, -21),
            rightKnee: v(-10, 48, -21),
            leftAnkle: v(10, 8, -21),
            rightAnkle: v(-10, 8, -21),
            leftToe: v(10, 2, -7),
            rightToe: v(-10, 2, -7),
          },
          [0, 0, 1]
        ),
        caption: 'Trượt cằm lùi thẳng ra sau — đỉnh đầu vươn cao, vai hạ',
        durationSec: 2.4,
      },
    ],
    camera: { yaw: 68, pitch: 4, zoom: 1.0 },
    zones: ['neck', 'scm', 'upperBack'],
    arrows: [{ joint: 'head', delta: [0, 2, -12], label: 'CẰM LÙI SAU', tone: 'amber' }],
    props: ['floor', 'wall'],
    wallZ: -33,
  },

  'wall-angel': {
    key: 'wall-angel',
    frames: [
      {
        pose: standing(
          {
            chest: v(0, 125, -26),
            neck: v(0, 140, -26),
            head: v(0, 155, -26),
            pelvis: v(0, 90, -26),
            leftShoulder: v(17, 126, -28),
            rightShoulder: v(-17, 126, -28),
            leftElbow: v(35, 108, -31),
            rightElbow: v(-35, 108, -31),
            leftWrist: v(33, 133, -31),
            rightWrist: v(-33, 133, -31),
            leftHand: v(31, 141, -31),
            rightHand: v(-31, 141, -31),
            leftHip: v(9, 90, -26),
            rightHip: v(-9, 90, -26),
            leftKnee: v(10, 48, -19),
            rightKnee: v(-10, 48, -19),
            leftAnkle: v(10, 8, -20),
            rightAnkle: v(-10, 8, -20),
            leftToe: v(10, 2, -6),
            rightToe: v(-10, 2, -6),
          },
          [0, 0, 1],
          { leftPalm: 'open', rightPalm: 'open' }
        ),
        caption: 'Chữ W: khuỷu gập, mu bàn tay & cẳng tay áp tường',
        durationSec: 2.2,
      },
      {
        pose: standing(
          {
            chest: v(0, 125, -26),
            neck: v(0, 140, -26),
            head: v(0, 155, -26),
            pelvis: v(0, 90, -26),
            leftShoulder: v(17, 126, -28),
            rightShoulder: v(-17, 126, -28),
            leftElbow: v(28, 150, -31),
            rightElbow: v(-28, 150, -31),
            leftWrist: v(36, 173, -31),
            rightWrist: v(-36, 173, -31),
            leftHand: v(39, 180, -31),
            rightHand: v(-39, 180, -31),
            leftHip: v(9, 90, -26),
            rightHip: v(-9, 90, -26),
            leftKnee: v(10, 48, -19),
            rightKnee: v(-10, 48, -19),
            leftAnkle: v(10, 8, -20),
            rightAnkle: v(-10, 8, -20),
            leftToe: v(10, 2, -6),
            rightToe: v(-10, 2, -6),
          },
          [0, 0, 1],
          { leftPalm: 'open', rightPalm: 'open' }
        ),
        caption: 'Trượt chậm lên chữ Y trong 3 giây — sườn không bật, vai hạ',
        durationSec: 2.2,
      },
    ],
    camera: { yaw: 24, pitch: 4, zoom: 0.92 },
    zones: ['shoulders', 'upperBack', 'chest'],
    props: ['floor', 'wall'],
    wallZ: -33,
  },

  'eye-relax-reset': {
    key: 'eye-relax-reset',
    frames: [
      {
        pose: standing(
          {
            leftElbow: v(24, 124, 24),
            leftWrist: v(11, 146, 19),
            leftHand: v(5, 156, 13),
            rightElbow: v(-24, 124, 24),
            rightWrist: v(-11, 146, 19),
            rightHand: v(-5, 156, 13),
          },
          [0, 0.03, 1],
          { leftPalm: 'cupped', rightPalm: 'cupped', eyesClosed: true }
        ),
        caption: 'Úp hờ lòng bàn tay ấm lên hốc mắt — không đè nhãn cầu',
        durationSec: 2.4,
      },
      {
        pose: standing(
          {
            leftElbow: v(22, 102, 4),
            leftWrist: v(22, 76, 6),
            leftHand: v(22, 68, 7),
            rightElbow: v(-22, 102, 4),
            rightWrist: v(-22, 76, 6),
            rightHand: v(-22, 68, 7),
          },
          [0, 0.08, 1],
          { leftPalm: 'open', rightPalm: 'open', eyesClosed: false }
        ),
        caption: 'Mở mắt nhìn xa 6 m — thả lỏng vai, chớp mắt chậm',
        durationSec: 2.2,
      },
    ],
    camera: { yaw: 14, pitch: 4, zoom: 1.75, focus: 'neck' },
    zones: ['eyes', 'cheeks'],
  },

  'nasal-lip-posture': {
    key: 'nasal-lip-posture',
    frames: [
      {
        pose: standing(
          {
            head: v(0, 156, 1),
            chest: v(0, 125, 0),
            leftElbow: v(22, 100, -1),
            rightElbow: v(-22, 100, -1),
            leftWrist: v(16, 78, 7),
            rightWrist: v(-16, 78, 7),
            leftHand: v(14, 72, 10),
            rightHand: v(-14, 72, 10),
          },
          [0, 0.02, 1],
          { mouthState: 'lips-sealed' }
        ),
        caption: 'Môi khép nhẹ — răng tách 1–2 mm, cả lưỡi áp vòm miệng',
        durationSec: 2.4,
      },
      {
        pose: standing(
          {
            head: v(0, 156, 1),
            chest: v(0, 127, 1),
            leftShoulder: v(17, 128, 0),
            rightShoulder: v(-17, 128, 0),
            leftElbow: v(22, 101, -1),
            rightElbow: v(-22, 101, -1),
            leftWrist: v(16, 79, 7),
            rightWrist: v(-16, 79, 7),
            leftHand: v(14, 73, 10),
            rightHand: v(-14, 73, 10),
          },
          [0, 0.02, 1],
          { mouthState: 'lips-sealed' }
        ),
        caption: 'Hít mũi 4 giây — thở ra 6 giây, mũi thông và không cắn răng',
        durationSec: 2.4,
      },
    ],
    camera: { yaw: 16, pitch: 3, zoom: 1.55, focus: 'neck' },
    zones: ['jaw', 'cheeks', 'neck', 'core'],
  },

  'tempo-pushup': {
    key: 'tempo-pushup',
    frames: [
      {
        pose: pushupPose('high'),
        caption: 'Tư thế đầu: tay rộng hơn vai, thân thẳng từ đầu tới gót',
        durationSec: 1.4,
      },
      {
        pose: pushupPose('mid'),
        caption: 'Hạ chậm 3 giây — khuỷu tay chếch 45°',
        durationSec: 1.2,
      },
      {
        pose: pushupPose('bottom'),
        caption: 'Cách sàn 3 cm — dừng cứng 2 giây rồi đẩy nhanh lên',
        durationSec: 1.2,
      },
    ],
    camera: { yaw: 58, pitch: 10, zoom: 0.92 },
    zones: ['chest', 'triceps', 'frontDelts', 'core'],
    track: { joint: 'chest', label: 'HẠ 3s · DỪNG 2s · ĐẨY NHANH' },
    props: ['floor'],
  },

  'bottom-pushup-hold': {
    key: 'bottom-pushup-hold',
    frames: [
      {
        pose: pushupPose('bottom'),
        caption: 'Hạ ngực cách sàn 3 cm — khuỷu chếch 45°, bụng & mông siết',
        durationSec: 2.2,
      },
      {
        pose: poseFromHelper(
          {
            ...pushupPose('bottom').joints,
            chest: v(0, 18.5, -36),
            pelvis: v(0, 17.5, 0),
            leftShoulder: v(17, 21.5, -41),
            rightShoulder: v(-17, 21.5, -41),
            leftElbow: v(28, 17.5, -18),
            rightElbow: v(-28, 17.5, -18),
          } as PoseJoints,
          [0, -0.78, -0.63],
          {},
          { leftPalm: 'floor-flat', rightPalm: 'floor-flat', leftFoot: 'toes-tucked', rightFoot: 'toes-tucked' }
        ),
        caption: 'Ép mạnh hai lòng bàn tay vào nhau — giữ đúng 3 cm, thở đều',
        durationSec: 2.4,
      },
    ],
    camera: { yaw: 55, pitch: 10, zoom: 0.94 },
    zones: ['chest', 'triceps', 'frontDelts', 'core'],
    arrows: [
      { joint: 'leftHand', delta: [-8, 0, 0], label: 'ÉP VÀO', tone: 'amber' },
      { joint: 'rightHand', delta: [8, 0, 0], tone: 'amber' },
    ],
    props: ['floor'],
  },

  'isometric-prayer-press': {
    key: 'isometric-prayer-press',
    frames: [
      {
        pose: standing(
          {
            leftElbow: v(29, 111, 5),
            rightElbow: v(-29, 111, 5),
            leftWrist: v(2, 112, 15),
            rightWrist: v(-2, 112, 15),
            leftHand: v(1, 119, 18),
            rightHand: v(-1, 119, 18),
          },
          [0, 0.04, 1],
          { leftPalm: 'prayer', rightPalm: 'prayer', leftFoot: 'flat-floor', rightFoot: 'flat-floor' }
        ),
        caption: 'Chắp tay giữa ngực — cẳng tay song song sàn, vai hạ',
        durationSec: 2.0,
      },
      {
        pose: standing(
          {
            chest: v(0, 127, 1),
            leftShoulder: v(17, 127, -1),
            rightShoulder: v(-17, 127, -1),
            leftElbow: v(30, 111, 4),
            rightElbow: v(-30, 111, 4),
            leftWrist: v(1.5, 112, 15),
            rightWrist: v(-1.5, 112, 15),
            leftHand: v(0.8, 119, 18),
            rightHand: v(-0.8, 119, 18),
          },
          [0, 0.04, 1],
          { leftPalm: 'prayer', rightPalm: 'prayer', leftFoot: 'flat-floor', rightFoot: 'flat-floor' }
        ),
        caption: 'Ép gốc lòng bàn tay 100% — mở ngực, thở đều qua miệng',
        durationSec: 2.4,
      },
    ],
    camera: { yaw: 24, pitch: 6, zoom: 1.24, focus: 'chest' },
    zones: ['chest', 'frontDelts', 'triceps'],
    arrows: [
      { joint: 'leftHand', delta: [-7, 0, 0], label: 'ÉP 100%', tone: 'amber' },
      { joint: 'rightHand', delta: [7, 0, 0], tone: 'amber' },
    ],
  },

  'towel-sliding-row': {
    key: 'towel-sliding-row',
    frames: [
      {
        pose: prone(
          {
            head: v(0, 16, -44),
            neck: v(0, 14, -32),
            chest: v(0, 13, -18),
            leftShoulder: v(17, 13, -22),
            rightShoulder: v(-17, 13, -22),
            leftElbow: v(20, 7, -45),
            rightElbow: v(-20, 7, -45),
            leftWrist: v(19, 3.5, -67),
            rightWrist: v(-19, 3.5, -67),
            leftHand: v(18, 3, -75),
            rightHand: v(-18, 3, -75),
          },
          [0, -0.92, -0.38],
          { leftPalm: 'floor-flat', rightPalm: 'floor-flat', leftFoot: 'pointed', rightFoot: 'pointed' }
        ),
        caption: 'Nằm sấp — khăn rộng dưới hai lòng bàn tay, tay duỗi dài quá đầu',
        durationSec: 2.2,
      },
      {
        pose: prone(
          {
            head: v(0, 26, -43),
            neck: v(0, 23, -31),
            chest: v(0, 20, -18),
            leftShoulder: v(17, 20, -22),
            rightShoulder: v(-17, 20, -22),
            leftElbow: v(25, 16, -3),
            rightElbow: v(-25, 16, -3),
            leftWrist: v(17, 4, 11),
            rightWrist: v(-17, 4, 11),
            leftHand: v(15, 3, 18),
            rightHand: v(-15, 3, 18),
          },
          [0, -0.78, -0.62],
          { leftPalm: 'floor-flat', rightPalm: 'floor-flat', leftFoot: 'pointed', rightFoot: 'pointed' }
        ),
        caption: 'Kéo khăn trượt về eo — nhấc ngực, gập khuỷu sát thân ép bả vai',
        durationSec: 2.4,
      },
    ],
    camera: { yaw: 58, pitch: 22, zoom: 0.92 },
    zones: ['lats', 'upperBack', 'rearDelts', 'biceps'],
    track: { joint: 'leftHand', label: 'KÉO VỀ EO · SIẾT XÔ 1s' },
    props: ['floor', 'towel'],
  },

  'supine-floor-elbow-press': {
    key: 'supine-floor-elbow-press',
    frames: [
      {
        pose: supine(
          {
            leftHip: v(9, 10, 12),
            rightHip: v(-9, 10, 12),
            leftKnee: v(12, 44, 30),
            rightKnee: v(-12, 44, 30),
            leftAnkle: v(12, 8, 52),
            rightAnkle: v(-12, 8, 52),
            leftToe: v(12, 2, 64),
            rightToe: v(-12, 2, 64),
            leftShoulder: v(17, 11, -22),
            rightShoulder: v(-17, 11, -22),
            leftElbow: v(38, 4, -20),
            rightElbow: v(-38, 4, -20),
            leftWrist: v(35, 28, -18),
            rightWrist: v(-35, 28, -18),
            leftHand: v(34, 35, -17),
            rightHand: v(-34, 35, -17),
          },
          [0, 1, 0],
          { leftPalm: 'fist', rightPalm: 'fist', leftFoot: 'flat-floor', rightFoot: 'flat-floor' }
        ),
        caption: 'Nằm ngửa — cùi chỏ mở 45°, bàn tay nắm hờ hướng lên trần',
        durationSec: 2.0,
      },
      {
        pose: supine(
          {
            chest: v(0, 23, -18),
            neck: v(0, 17, -33),
            head: v(0, 13, -44),
            leftHip: v(9, 10, 12),
            rightHip: v(-9, 10, 12),
            leftKnee: v(12, 44, 30),
            rightKnee: v(-12, 44, 30),
            leftAnkle: v(12, 8, 52),
            rightAnkle: v(-12, 8, 52),
            leftToe: v(12, 2, 64),
            rightToe: v(-12, 2, 64),
            leftShoulder: v(17, 22, -22),
            rightShoulder: v(-17, 22, -22),
            leftElbow: v(36, 4, -20),
            rightElbow: v(-36, 4, -20),
            leftWrist: v(34, 30, -18),
            rightWrist: v(-34, 30, -18),
            leftHand: v(33, 37, -17),
            rightHand: v(-33, 37, -17),
          },
          [0, 1, 0],
          { leftPalm: 'fist', rightPalm: 'fist', leftFoot: 'flat-floor', rightFoot: 'flat-floor' }
        ),
        caption: 'Ấn cùi chỏ xuống sàn — nâng lưng trên & bả vai, ép 2 xương bả vai vào nhau',
        durationSec: 2.4,
      },
    ],
    camera: { yaw: 52, pitch: 18, zoom: 0.9 },
    zones: ['upperBack', 'lats', 'rearDelts', 'triceps'],
    track: { joint: 'chest', label: 'NÂNG LƯNG TRÊN' },
    props: ['floor'],
  },

  'self-resisted-bicep-curl': {
    key: 'self-resisted-bicep-curl',
    frames: [
      {
        pose: standing(
          {
            leftElbow: v(20, 100, 2),
            leftWrist: v(14, 105, 24),
            leftHand: v(11, 107, 30),
            rightElbow: v(-5, 111, 11),
            rightWrist: v(12, 110, 23),
            rightHand: v(17, 108, 25),
          },
          [0, 0.04, 1],
          { leftPalm: 'supinated', rightPalm: 'pronated' }
        ),
        caption: 'Tay tập gập 90° sát sườn, lòng bàn tay ngửa — tay kia úp lên cổ tay',
        durationSec: 2.2,
      },
      {
        pose: standing(
          {
            chest: v(0, 126, 0),
            leftElbow: v(20, 99, 2),
            leftWrist: v(14, 107, 25),
            leftHand: v(11, 110, 31),
            rightElbow: v(-5, 111, 11),
            rightWrist: v(12, 111, 24),
            rightHand: v(17, 109, 26),
          },
          [0, 0.04, 1],
          { leftPalm: 'supinated', rightPalm: 'pronated' }
        ),
        caption: 'Gồng kéo lên 100% — tay kia đè cứng xuống, cùi chỏ không lao trước',
        durationSec: 2.3,
      },
    ],
    camera: { yaw: 26, pitch: 6, zoom: 1.45, focus: 'chest' },
    zones: ['biceps', 'forearms'],
    arrows: [
      { joint: 'leftHand', delta: [0, 8, 0], label: 'KÉO LÊN 100%', tone: 'amber' },
      { joint: 'rightHand', delta: [0, -7, 0], label: 'ĐÈ XUỐNG', tone: 'rose' },
    ],
    sideSensitive: true,
  },

  'hollow-body-hold': {
    key: 'hollow-body-hold',
    frames: [
      {
        pose: supine(
          {
            head: v(0, 26, -45),
            neck: v(0, 22, -32),
            chest: v(0, 19, -18),
            leftShoulder: v(17, 18, -21),
            rightShoulder: v(-17, 18, -21),
            leftElbow: v(18, 31, -42),
            rightElbow: v(-18, 31, -42),
            leftWrist: v(18, 42, -63),
            rightWrist: v(-18, 42, -63),
            leftHand: v(18, 47, -70),
            rightHand: v(-18, 47, -70),
            ...supineLegsAtAngle(38),
          },
          [0, 0.65, 0.76],
          { leftPalm: 'neutral', rightPalm: 'neutral', leftFoot: 'pointed', rightFoot: 'pointed' }
        ),
        caption: 'Nhấc đầu – vai – tay qua đầu – chân tạo dáng chuối, thắt lưng dán sàn',
        durationSec: 2.2,
      },
      {
        pose: supine(
          {
            head: v(0, 25, -45),
            neck: v(0, 22, -32),
            chest: v(0, 19, -18),
            leftShoulder: v(17, 18, -21),
            rightShoulder: v(-17, 18, -21),
            leftElbow: v(18, 31, -42),
            rightElbow: v(-18, 31, -42),
            leftWrist: v(18, 42, -63),
            rightWrist: v(-18, 42, -63),
            leftHand: v(18, 47, -70),
            rightHand: v(-18, 47, -70),
            ...supineLegsAtAngle(24),
          },
          [0, 0.65, 0.76],
          { leftPalm: 'neutral', rightPalm: 'neutral', leftFoot: 'pointed', rightFoot: 'pointed' }
        ),
        caption: 'Hạ chân thấp vừa sức — bụng siết liên tục, không võng lưng',
        durationSec: 2.4,
      },
    ],
    camera: { yaw: 58, pitch: 16, zoom: 0.86 },
    zones: ['core', 'upperAbs', 'lowerAbs', 'quads'],
    track: { joint: 'leftAnkle', label: 'HẠ THẤP VỪA SỨC' },
    props: ['floor'],
  },

  'kegel-hold': {
    key: 'kegel-hold',
    frames: [
      {
        pose: supine(
          {
            leftHip: v(9, 10, 12),
            rightHip: v(-9, 10, 12),
            leftKnee: v(12, 44, 30),
            rightKnee: v(-12, 44, 30),
            leftAnkle: v(12, 8, 52),
            rightAnkle: v(-12, 8, 52),
            leftToe: v(12, 2, 64),
            rightToe: v(-12, 2, 64),
          },
          [0, 1, 0],
          { leftPalm: 'floor-flat', rightPalm: 'floor-flat', leftFoot: 'flat-floor', rightFoot: 'flat-floor' }
        ),
        caption: 'Nằm ngửa co gối — mông, đùi, bụng mềm hoàn toàn',
        durationSec: 2.0,
      },
      {
        pose: supine(
          {
            pelvis: v(0, 12, 10),
            leftHip: v(9, 12, 10),
            rightHip: v(-9, 12, 10),
            leftKnee: v(12, 44, 28),
            rightKnee: v(-12, 44, 28),
            leftAnkle: v(12, 8, 52),
            rightAnkle: v(-12, 8, 52),
            leftToe: v(12, 2, 64),
            rightToe: v(-12, 2, 64),
          },
          [0, 1, 0],
          { leftPalm: 'floor-flat', rightPalm: 'floor-flat', leftFoot: 'flat-floor', rightFoot: 'flat-floor' }
        ),
        caption: 'Co cơ sàn chậu như nín tiểu – nín trung tiện, kéo nhẹ lên rốn, vẫn thở đều',
        durationSec: 2.4,
      },
    ],
    camera: { yaw: 56, pitch: 18, zoom: 0.9 },
    zones: ['pelvic', 'lowerAbs'],
    arrows: [{ joint: 'pelvis', delta: [0, 9, 0], label: 'CO & KÉO LÊN RỐN', tone: 'emerald' }],
    props: ['floor'],
  },

  'reverse-kegel-breathing': {
    key: 'reverse-kegel-breathing',
    frames: [
      {
        pose: supine(
          {
            chest: v(0, 12, -18),
            leftHip: v(9, 10, 12),
            rightHip: v(-9, 10, 12),
            leftKnee: v(12, 44, 30),
            rightKnee: v(-12, 44, 30),
            leftAnkle: v(12, 8, 52),
            rightAnkle: v(-12, 8, 52),
            leftToe: v(12, 2, 64),
            rightToe: v(-12, 2, 64),
            rightShoulder: v(-17, 11, -22),
            rightElbow: v(-28, 4, -4),
            rightWrist: v(-11, 16, 8),
            rightHand: v(-3, 16, 10),
          },
          [0, 1, 0],
          { leftPalm: 'floor-flat', rightPalm: 'pronated', leftFoot: 'flat-floor', rightFoot: 'flat-floor' }
        ),
        caption: 'Hít mũi 4 giây — bụng dưới phồng, cơ sàn chậu giãn nhẹ',
        durationSec: 2.2,
      },
      {
        pose: supine(
          {
            chest: v(0, 11, -18),
            leftHip: v(9, 10, 12),
            rightHip: v(-9, 10, 12),
            leftKnee: v(12, 44, 30),
            rightKnee: v(-12, 44, 30),
            leftAnkle: v(12, 8, 52),
            rightAnkle: v(-12, 8, 52),
            leftToe: v(12, 2, 64),
            rightToe: v(-12, 2, 64),
            rightShoulder: v(-17, 11, -22),
            rightElbow: v(-28, 4, -4),
            rightWrist: v(-11, 12, 8),
            rightHand: v(-3, 12, 10),
          },
          [0, 1, 0],
          { leftPalm: 'floor-flat', rightPalm: 'pronated', leftFoot: 'flat-floor', rightFoot: 'flat-floor' }
        ),
        caption: 'Thở miệng 6 giây như thổi nến — bụng xẹp, sàn chậu hạ nhẹ',
        durationSec: 2.4,
      },
    ],
    camera: { yaw: 55, pitch: 20, zoom: 0.92 },
    zones: ['core', 'pelvic'],
    track: { joint: 'rightHand', label: 'BỤNG PHỒNG · XẸP' },
    props: ['floor'],
  },

  'pseudo-planche-lean': {
    key: 'pseudo-planche-lean',
    frames: [
      {
        pose: poseFromHelper(
          {
            head: v(0, 44, -64),
            neck: v(0, 42, -52),
            chest: v(0, 36, -35),
            pelvis: v(0, 25, 2),
            leftShoulder: v(17, 40, -44),
            rightShoulder: v(-17, 40, -44),
            leftElbow: v(19.5, 21.5, -37),
            rightElbow: v(-19.5, 21.5, -37),
            leftWrist: v(22, 3, -30),
            rightWrist: v(-22, 3, -30),
            leftHand: v(29, 2.5, -24),
            rightHand: v(-29, 2.5, -24),
            leftHip: v(9, 25, 2),
            rightHip: v(-9, 25, 2),
            leftKnee: v(10, 17, 39),
            rightKnee: v(-10, 17, 39),
            leftAnkle: v(10, 12, 72),
            rightAnkle: v(-10, 12, 72),
            leftToe: v(10, 2, 76),
            rightToe: v(-10, 2, 76),
          } as PoseJoints,
          [0, -0.78, -0.62],
          {},
          { leftPalm: 'floor-flat', rightPalm: 'floor-flat', leftFoot: 'toes-tucked', rightFoot: 'toes-tucked' }
        ),
        caption: 'Chống tay rộng bằng vai — ngón xoay chếch 45°, khuỷu khóa thẳng',
        durationSec: 2.0,
      },
      {
        pose: poseFromHelper(
          {
            head: v(0, 44, -71),
            neck: v(0, 42, -59),
            chest: v(0, 36, -41),
            pelvis: v(0, 25, -3),
            leftShoulder: v(17, 40, -51),
            rightShoulder: v(-17, 40, -51),
            leftElbow: v(19.5, 21.5, -40.5),
            rightElbow: v(-19.5, 21.5, -40.5),
            leftWrist: v(22, 3, -30),
            rightWrist: v(-22, 3, -30),
            leftHand: v(29, 2.5, -24),
            rightHand: v(-29, 2.5, -24),
            leftHip: v(9, 25, -3),
            rightHip: v(-9, 25, -3),
            leftKnee: v(10, 17, 35),
            rightKnee: v(-10, 17, 35),
            leftAnkle: v(10, 12, 69),
            rightAnkle: v(-10, 12, 69),
            leftToe: v(10, 2, 73),
            rightToe: v(-10, 2, 73),
          } as PoseJoints,
          [0, -0.78, -0.62],
          {},
          { leftPalm: 'floor-flat', rightPalm: 'floor-flat', leftFoot: 'toes-tucked', rightFoot: 'toes-tucked' }
        ),
        caption: 'Đẩy vai tròn nhẹ về trước — đổ vai vượt đường cổ tay, siết mông & bụng',
        durationSec: 2.4,
      },
    ],
    camera: { yaw: 62, pitch: 12, zoom: 0.9 },
    zones: ['frontDelts', 'chest', 'core', 'shoulders'],
    track: { joint: 'leftShoulder', label: 'ĐỔ VAI VỀ TRƯỚC' },
    props: ['floor'],
  },

  'pike-isometric-hold': {
    key: 'pike-isometric-hold',
    frames: [
      {
        pose: poseFromHelper(
          {
            head: v(0, 38, -44),
            neck: v(0, 46, -31),
            chest: v(0, 54, -15),
            pelvis: v(0, 78, 6),
            leftShoulder: v(16, 48, -22),
            rightShoulder: v(-16, 48, -22),
            leftElbow: v(20, 26, -30),
            rightElbow: v(-20, 26, -30),
            leftWrist: v(16, 3, -34),
            rightWrist: v(-16, 3, -34),
            leftHand: v(16, 2.5, -43),
            rightHand: v(-16, 2.5, -43),
            leftHip: v(9, 78, 6),
            rightHip: v(-9, 78, 6),
            leftKnee: v(10, 44, 28),
            rightKnee: v(-10, 44, 28),
            leftAnkle: v(10, 12, 50),
            rightAnkle: v(-10, 12, 50),
            leftToe: v(10, 2, 54),
            rightToe: v(-10, 2, 54),
          } as PoseJoints,
          [0, -0.72, 0.69],
          {},
          { leftPalm: 'floor-flat', rightPalm: 'floor-flat', leftFoot: 'toes-tucked', rightFoot: 'toes-tucked' }
        ),
        caption: 'Hông cao chữ V ngược — kiễng gót, tay rộng bằng vai, cổ dài',
        durationSec: 2.0,
      },
      {
        pose: poseFromHelper(
          {
            head: v(0, 31, -44),
            neck: v(0, 42, -31),
            chest: v(0, 52, -15),
            pelvis: v(0, 79, 6),
            leftShoulder: v(16, 44, -22),
            rightShoulder: v(-16, 44, -22),
            leftElbow: v(23, 23, -30),
            rightElbow: v(-23, 23, -30),
            leftWrist: v(16, 3, -34),
            rightWrist: v(-16, 3, -34),
            leftHand: v(16, 2.5, -43),
            rightHand: v(-16, 2.5, -43),
            leftHip: v(9, 79, 6),
            rightHip: v(-9, 79, 6),
            leftKnee: v(10, 44, 28),
            rightKnee: v(-10, 44, 28),
            leftAnkle: v(10, 12, 50),
            rightAnkle: v(-10, 12, 50),
            leftToe: v(10, 2, 54),
            rightToe: v(-10, 2, 54),
          } as PoseJoints,
          [0, -0.78, 0.62],
          {},
          { leftPalm: 'floor-flat', rightPalm: 'floor-flat', leftFoot: 'toes-tucked', rightFoot: 'toes-tucked' }
        ),
        caption: 'Gập nhẹ khuỷu 20–30° — hạ đỉnh đầu gần sàn, dồn lực xuống vai',
        durationSec: 2.4,
      },
    ],
    camera: { yaw: 58, pitch: 8, zoom: 0.94 },
    zones: ['shoulders', 'triceps', 'frontDelts', 'upperBack'],
    track: { joint: 'head', label: 'HẠ ĐỈNH ĐẦU GẦN SÀN' },
    props: ['floor'],
  },

  'self-resisted-lateral-raise': {
    key: 'self-resisted-lateral-raise',
    frames: [
      {
        pose: standing(
          {
            leftShoulder: v(17, 127, 0),
            leftElbow: v(42, 126, 6),
            leftWrist: v(42, 150, 6),
            leftHand: v(42, 157, 6),
            rightShoulder: v(-14, 127, 6),
            rightElbow: v(11, 114, 14),
            rightWrist: v(35, 130, 10),
            rightHand: v(42, 131, 8),
          },
          [0, 0.04, 1],
          { leftPalm: 'fist', rightPalm: 'pronated', leftFoot: 'flat-floor', rightFoot: 'flat-floor' }
        ),
        caption: 'Tay tập gập 90° — cánh tay trên ngang vai, tay kia đè lên khuỷu',
        durationSec: 2.0,
      },
      {
        pose: standing(
          {
            leftShoulder: v(17, 128, 0),
            leftElbow: v(42, 128, 6),
            leftWrist: v(43, 152, 6),
            leftHand: v(43, 159, 6),
            rightShoulder: v(-14, 128, 6),
            rightElbow: v(11, 115, 14),
            rightWrist: v(35, 131, 10),
            rightHand: v(42, 132, 8),
          },
          [0, 0.04, 1],
          { leftPalm: 'fist', rightPalm: 'pronated', leftFoot: 'flat-floor', rightFoot: 'flat-floor' }
        ),
        caption: 'Đẩy ngang lên 100% — tay kia giữ đối trọng xuống, vai không nhún',
        durationSec: 2.3,
      },
    ],
    camera: { yaw: 18, pitch: 6, zoom: 1.12, focus: 'chest' },
    zones: ['shoulders', 'frontDelts'],
    arrows: [
      { joint: 'leftElbow', delta: [0, 9, 0], label: 'ĐẨY NGANG 100%', tone: 'amber' },
      { joint: 'rightHand', delta: [0, -7, 0], label: 'ĐÈ XUỐNG', tone: 'rose' },
    ],
    sideSensitive: true,
  },

  'prone-ytw-hold': {
    key: 'prone-ytw-hold',
    frames: [
      {
        pose: prone(
          {
            head: v(0, 24, -46),
            neck: v(0, 20, -33),
            chest: v(0, 18, -18),
            leftShoulder: v(17, 17, -22),
            rightShoulder: v(-17, 17, -22),
            leftElbow: v(26, 26, -44),
            rightElbow: v(-26, 26, -44),
            leftWrist: v(32, 34, -66),
            rightWrist: v(-32, 34, -66),
            leftHand: v(34, 37, -73),
            rightHand: v(-34, 37, -73),
          },
          [0, -0.95, 0.3],
          { leftPalm: 'neutral', rightPalm: 'neutral', leftFoot: 'pointed', rightFoot: 'pointed' }
        ),
        caption: 'Chữ Y: tay chếch lên quá đầu, ngón cái hướng trần, nhấc ngực nhẹ',
        durationSec: 2.2,
      },
      {
        pose: prone(
          {
            head: v(0, 24, -46),
            neck: v(0, 20, -33),
            chest: v(0, 18, -18),
            leftShoulder: v(17, 17, -22),
            rightShoulder: v(-17, 17, -22),
            leftElbow: v(45, 22, -22),
            rightElbow: v(-45, 22, -22),
            leftWrist: v(72, 26, -22),
            rightWrist: v(-72, 26, -22),
            leftHand: v(79, 27, -22),
            rightHand: v(-79, 27, -22),
          },
          [0, -0.95, 0.3],
          { leftPalm: 'neutral', rightPalm: 'neutral', leftFoot: 'pointed', rightFoot: 'pointed' }
        ),
        caption: 'Chữ T: dang ngang ngang vai, ép 2 bả vai vào nhau',
        durationSec: 2.2,
      },
      {
        pose: prone(
          {
            head: v(0, 24, -46),
            neck: v(0, 20, -33),
            chest: v(0, 18, -18),
            leftShoulder: v(17, 17, -22),
            rightShoulder: v(-17, 17, -22),
            leftElbow: v(29, 20, -2),
            rightElbow: v(-29, 20, -2),
            leftWrist: v(40, 23, -24),
            rightWrist: v(-40, 23, -24),
            leftHand: v(43, 24, -32),
            rightHand: v(-43, 24, -32),
          },
          [0, -0.95, 0.3],
          { leftPalm: 'neutral', rightPalm: 'neutral', leftFoot: 'pointed', rightFoot: 'pointed' }
        ),
        caption: 'Chữ W: khuỷu kéo về sát thân, cẳng tay song song sàn, ép mạnh bả vai',
        durationSec: 2.2,
      },
    ],
    camera: { yaw: 32, pitch: 38, zoom: 0.92 },
    zones: ['upperBack', 'rearDelts', 'lats'],
    props: ['floor'],
  },

  'self-resisted-hammer-hold': {
    key: 'self-resisted-hammer-hold',
    frames: [
      {
        pose: standing(
          {
            leftElbow: v(20, 99, 2),
            leftWrist: v(20, 101, 26),
            leftHand: v(20, 102, 33),
            rightShoulder: v(-15, 127, 4),
            rightElbow: v(-6, 108, 12),
            rightWrist: v(14, 106, 25),
            rightHand: v(20, 105, 27),
          },
          [0, 0.04, 1],
          { leftPalm: 'fist', rightPalm: 'pronated', leftFoot: 'flat-floor', rightFoot: 'flat-floor' }
        ),
        caption: 'Khuỷu 90° sát sườn — nắm kiểu búa ngón cái hướng lên, cổ tay thẳng',
        durationSec: 2.0,
      },
      {
        pose: standing(
          {
            chest: v(0, 126, 0),
            leftElbow: v(20, 99, 2),
            leftWrist: v(20, 103, 26),
            leftHand: v(20, 104, 33),
            rightShoulder: v(-15, 127, 4),
            rightElbow: v(-6, 108, 12),
            rightWrist: v(14, 107, 25),
            rightHand: v(20, 106, 27),
          },
          [0, 0.04, 1],
          { leftPalm: 'fist', rightPalm: 'pronated', leftFoot: 'flat-floor', rightFoot: 'flat-floor' }
        ),
        caption: 'Kéo lên 100% kiểu nâng búa — tay kia đè cứng cổ tay, thân đứng yên',
        durationSec: 2.3,
      },
    ],
    camera: { yaw: 28, pitch: 6, zoom: 1.24, focus: 'chest' },
    zones: ['biceps', 'forearms'],
    arrows: [
      { joint: 'leftHand', delta: [0, 8, 0], label: 'KÉO LÊN 100%', tone: 'amber' },
      { joint: 'rightHand', delta: [0, -7, 0], label: 'ĐÈ XUỐNG', tone: 'rose' },
    ],
    sideSensitive: true,
  },

  'v-sit-isometric-hold': {
    key: 'v-sit-isometric-hold',
    frames: [
      {
        pose: poseFromHelper(
          {
            head: v(0, 59, -47),
            neck: v(0, 48, -36),
            chest: v(0, 36, -24),
            pelvis: v(0, 12, 0),
            leftShoulder: v(17, 36, -24),
            rightShoulder: v(-17, 36, -24),
            leftElbow: v(17, 36, 4),
            rightElbow: v(-17, 36, 4),
            leftWrist: v(17, 36, 31),
            rightWrist: v(-17, 36, 31),
            leftHand: v(17, 36, 39),
            rightHand: v(-17, 36, 39),
            leftHip: v(9, 12, 2),
            rightHip: v(-9, 12, 2),
            leftKnee: v(10, 42, 32),
            rightKnee: v(-10, 42, 32),
            leftAnkle: v(10, 70, 61),
            rightAnkle: v(-10, 70, 61),
            leftToe: v(10, 80, 71),
            rightToe: v(-10, 80, 71),
          } as PoseJoints,
          [0, 0.45, 0.9],
          {},
          { leftPalm: 'neutral', rightPalm: 'neutral', leftFoot: 'pointed', rightFoot: 'pointed' }
        ),
        caption: 'Ngả thân 45° — chân thẳng nâng tạo chữ V, lưng thẳng không gù',
        durationSec: 2.0,
      },
      {
        pose: poseFromHelper(
          {
            head: v(0, 61, -45),
            neck: v(0, 50, -35),
            chest: v(0, 38, -23),
            pelvis: v(0, 12, 0),
            leftShoulder: v(17, 38, -23),
            rightShoulder: v(-17, 38, -23),
            leftElbow: v(17, 38, 5),
            rightElbow: v(-17, 38, 5),
            leftWrist: v(17, 38, 32),
            rightWrist: v(-17, 38, 32),
            leftHand: v(17, 38, 40),
            rightHand: v(-17, 38, 40),
            leftHip: v(9, 12, 2),
            rightHip: v(-9, 12, 2),
            leftKnee: v(10, 44, 32),
            rightKnee: v(-10, 44, 32),
            leftAnkle: v(10, 73, 61),
            rightAnkle: v(-10, 73, 61),
            leftToe: v(10, 83, 71),
            rightToe: v(-10, 83, 71),
          } as PoseJoints,
          [0, 0.45, 0.9],
          {},
          { leftPalm: 'neutral', rightPalm: 'neutral', leftFoot: 'pointed', rightFoot: 'pointed' }
        ),
        caption: 'Tay duỗi song song sàn — siết 6 múi, giữ thăng bằng trên xương cụt',
        durationSec: 2.4,
      },
    ],
    camera: { yaw: 65, pitch: 8, zoom: 0.92 },
    zones: ['core', 'upperAbs', 'lowerAbs', 'obliques'],
    props: ['floor'],
  },

  'side-plank-hold': {
    key: 'side-plank-hold',
    frames: [
      {
        pose: poseFromHelper(
          {
            head: v(0, 47, -50),
            neck: v(0, 43, -38),
            chest: v(0, 37, -26),
            pelvis: v(0, 24, 10),
            leftShoulder: v(2, 29, -32),
            rightShoulder: v(2, 47, -32),
            leftElbow: v(2, 4, -32),
            leftWrist: v(27, 3, -32),
            leftHand: v(35, 3, -32),
            rightElbow: v(4, 73, -32),
            rightWrist: v(6, 98, -32),
            rightHand: v(6, 105, -32),
            leftHip: v(1, 20, 10),
            rightHip: v(1, 28, 10),
            leftKnee: v(1, 16, 51),
            rightKnee: v(3, 24, 51),
            leftAnkle: v(1, 10, 90),
            rightAnkle: v(3, 18, 90),
            leftToe: v(10, 8, 94),
            rightToe: v(12, 16, 94),
          } as PoseJoints,
          [1, 0.05, 0.05],
          {},
          { leftPalm: 'floor-flat', rightPalm: 'open', leftFoot: 'side-edge', rightFoot: 'side-edge' }
        ),
        caption: 'Tựa cẳng tay vuông góc thân — khuỷu dưới vai, hai chân chồng nhau, đầu thẳng',
        durationSec: 2.0,
      },
      {
        pose: poseFromHelper(
          {
            head: v(0, 52, -50),
            neck: v(0, 48, -38),
            chest: v(0, 42, -26),
            pelvis: v(0, 31, 10),
            leftShoulder: v(2, 34, -32),
            rightShoulder: v(2, 52, -32),
            leftElbow: v(2, 4, -32),
            leftWrist: v(27, 3, -32),
            leftHand: v(35, 3, -32),
            rightElbow: v(4, 78, -32),
            rightWrist: v(6, 103, -32),
            rightHand: v(6, 110, -32),
            leftHip: v(1, 27, 10),
            rightHip: v(1, 35, 10),
            leftKnee: v(1, 20, 51),
            rightKnee: v(3, 28, 51),
            leftAnkle: v(1, 12, 90),
            rightAnkle: v(3, 20, 90),
            leftToe: v(10, 10, 94),
            rightToe: v(12, 18, 94),
          } as PoseJoints,
          [1, 0.05, 0.05],
          {},
          { leftPalm: 'floor-flat', rightPalm: 'open', leftFoot: 'side-edge', rightFoot: 'side-edge' }
        ),
        caption: 'Nâng hông cao — đầu, vai, hông, chân thẳng hàng; kéo rốn vào, thở đều',
        durationSec: 2.4,
      },
    ],
    camera: { yaw: 42, pitch: 14, zoom: 0.9 },
    zones: ['obliques', 'core', 'shoulders'],
    track: { joint: 'pelvis', label: 'NÂNG HÔNG CAO' },
    props: ['floor'],
    sideSensitive: true,
  },

  'single-leg-glute-bridge': {
    key: 'single-leg-glute-bridge',
    frames: [
      {
        pose: supine(
          {
            pelvis: v(0, 12, 12),
            leftHip: v(9, 12, 12),
            rightHip: v(-9, 12, 12),
            leftKnee: v(12, 45, 24),
            leftAnkle: v(12, 8, 44),
            leftToe: v(12, 2, 56),
            ...singleLeg(45),
          },
          [0, 1, 0],
          { leftPalm: 'floor-flat', rightPalm: 'floor-flat', leftFoot: 'flat-floor', rightFoot: 'pointed' }
        ),
        caption: 'Nằm ngửa — chân trụ đạp phẳng, chân kia duỗi trên không, tay dọc thân',
        durationSec: 2.0,
      },
      {
        pose: supine(
          {
            pelvis: v(0, 28, 7),
            leftHip: v(9, 28, 7),
            rightHip: v(-9, 28, 7),
            leftKnee: v(12, 49, 43),
            leftAnkle: v(12, 8, 44),
            leftToe: v(12, 2, 56),
            rightKnee: v(-10, 60, 34),
            rightAnkle: v(-10, 91, 57),
            rightToe: v(-10, 102, 65),
          },
          [0, 1, 0],
          { leftPalm: 'floor-flat', rightPalm: 'floor-flat', leftFoot: 'flat-floor', rightFoot: 'pointed' }
        ),
        caption: 'Siết mông đạp gót — vai, hông, gối thẳng hàng, giữ 2 giây, hông không xoay',
        durationSec: 2.4,
      },
    ],
    camera: { yaw: 58, pitch: 14, zoom: 0.9 },
    zones: ['glutes', 'hamstrings', 'core'],
    track: { joint: 'pelvis', label: 'ĐẨY HÔNG LÊN' },
    props: ['floor'],
    sideSensitive: true,
  },

  'wall-sit-hold': {
    key: 'wall-sit-hold',
    frames: [
      {
        pose: standing(
          {
            head: v(0, 122, -22),
            neck: v(0, 107, -24),
            chest: v(0, 93, -24),
            pelvis: v(0, 58, -24),
            leftShoulder: v(17, 95, -24),
            rightShoulder: v(-17, 95, -24),
            leftElbow: v(21, 68, -21),
            rightElbow: v(-21, 68, -21),
            leftWrist: v(22, 44, -17),
            rightWrist: v(-22, 44, -17),
            leftHand: v(22, 37, -16),
            rightHand: v(-22, 37, -16),
            leftHip: v(9, 58, -24),
            rightHip: v(-9, 58, -24),
            leftKnee: v(11, 58, 18),
            rightKnee: v(-11, 58, 18),
            leftAnkle: v(11, 10, 18),
            rightAnkle: v(-11, 10, 18),
            leftToe: v(11, 2, 32),
            rightToe: v(-11, 2, 32),
          },
          [0, 0, 1],
          { leftPalm: 'open', rightPalm: 'open', leftFoot: 'flat-floor', rightFoot: 'flat-floor' }
        ),
        caption: 'Lưng, bả vai, xương cùng áp tường — gối 90° trên mũi chân',
        durationSec: 2.2,
      },
      {
        pose: standing(
          {
            head: v(0, 122, -22),
            neck: v(0, 107, -24),
            chest: v(0, 94, -24),
            pelvis: v(0, 58, -24),
            leftShoulder: v(17, 96, -24),
            rightShoulder: v(-17, 96, -24),
            leftElbow: v(21, 69, -21),
            rightElbow: v(-21, 69, -21),
            leftWrist: v(22, 45, -17),
            rightWrist: v(-22, 45, -17),
            leftHand: v(22, 38, -16),
            rightHand: v(-22, 38, -16),
            leftHip: v(9, 58, -24),
            rightHip: v(-9, 58, -24),
            leftKnee: v(11, 58, 18),
            rightKnee: v(-11, 58, 18),
            leftAnkle: v(11, 10, 18),
            rightAnkle: v(-11, 10, 18),
            leftToe: v(11, 2, 32),
            rightToe: v(-11, 2, 32),
          },
          [0, 0, 1],
          { leftPalm: 'open', rightPalm: 'open', leftFoot: 'flat-floor', rightFoot: 'flat-floor' }
        ),
        caption: 'Đùi song song sàn — dồn lực qua gót, tay không chống gối, thở đều',
        durationSec: 2.4,
      },
    ],
    camera: { yaw: 60, pitch: 8, zoom: 0.84 },
    zones: ['quads', 'glutes', 'core'],
    props: ['floor', 'wall'],
    wallZ: -34,
  },

  'hip-flexor-stretch': {
    key: 'hip-flexor-stretch',
    frames: [
      {
        pose: poseFromHelper(
          {
            head: v(0, 112, 0),
            neck: v(0, 98, 0),
            chest: v(0, 84, 0),
            pelvis: v(0, 50, 0),
            leftShoulder: v(17, 86, 0),
            rightShoulder: v(-17, 86, 0),
            leftElbow: v(18, 62, 14),
            rightElbow: v(-18, 62, 14),
            leftWrist: v(12, 51, 34),
            rightWrist: v(-12, 51, 34),
            leftHand: v(11, 49, 42),
            rightHand: v(-11, 49, 42),
            leftHip: v(9, 50, 0),
            leftKnee: v(10, 10, -10),
            leftAnkle: v(10, 6, -49),
            leftToe: v(10, 2, -60),
            rightHip: v(-9, 50, 2),
            rightKnee: v(-11, 48, 44),
            rightAnkle: v(-11, 8, 44),
            rightToe: v(-11, 2, 58),
          } as PoseJoints,
          [0, 0, 1],
          {},
          { leftPalm: 'pronated', rightPalm: 'pronated', leftFoot: 'pointed', rightFoot: 'flat-floor' }
        ),
        caption: 'Quỳ gối sau trên đệm — gối trước 90°, thân thẳng, tay đặt lên đùi trước',
        durationSec: 2.0,
      },
      {
        pose: poseFromHelper(
          {
            head: v(0, 111, 8),
            neck: v(0, 97, 8),
            chest: v(0, 83, 8),
            pelvis: v(0, 49, 8),
            leftShoulder: v(17, 85, 8),
            rightShoulder: v(-17, 85, 8),
            leftElbow: v(18, 61, 22),
            rightElbow: v(-18, 61, 22),
            leftWrist: v(12, 50, 40),
            rightWrist: v(-12, 50, 40),
            leftHand: v(11, 48, 48),
            rightHand: v(-11, 48, 48),
            leftHip: v(9, 49, 8),
            leftKnee: v(10, 10, -10),
            leftAnkle: v(10, 6, -49),
            leftToe: v(10, 2, -60),
            rightHip: v(-9, 49, 10),
            rightKnee: v(-11, 48, 44),
            rightAnkle: v(-11, 8, 44),
            rightToe: v(-11, 2, 58),
          } as PoseJoints,
          [0, 0, 1],
          {},
          { leftPalm: 'pronated', rightPalm: 'pronated', leftFoot: 'pointed', rightFoot: 'flat-floor' }
        ),
        caption: 'Siết mông bên gối quỳ, cuộn xương chậu rồi đưa hông nhẹ về trước — không ưỡn lưng',
        durationSec: 2.4,
      },
    ],
    camera: { yaw: 65, pitch: 8, zoom: 0.9 },
    zones: ['quads', 'core'],
    track: { joint: 'pelvis', label: 'ĐƯA HÔNG NHẸ VỀ TRƯỚC' },
    props: ['floor'],
    sideSensitive: true,
  },

  'dead-bug-control': {
    key: 'dead-bug-control',
    frames: [
      {
        pose: supine(
          {
            leftShoulder: v(17, 10, -22),
            leftElbow: v(17, 36, -22),
            leftWrist: v(17, 62, -22),
            leftHand: v(17, 69, -22),
            rightShoulder: v(-17, 10, -22),
            rightElbow: v(-17, 12, -48),
            rightWrist: v(-17, 12, -74),
            rightHand: v(-17, 12, -81),
            leftHip: v(9, 10, 12),
            leftKnee: v(10, 15, 54),
            leftAnkle: v(10, 19, 94),
            leftToe: v(10, 31, 96),
            rightHip: v(-9, 10, 12),
            rightKnee: v(-10, 52, 12),
            rightAnkle: v(-10, 52, 52),
            rightToe: v(-10, 64, 52),
          },
          [0, 1, 0],
          { leftPalm: 'neutral', rightPalm: 'neutral', leftFoot: 'dorsiflexed', rightFoot: 'dorsiflexed' }
        ),
        caption: 'Tay phải hạ ra sau đầu — chân trái duỗi thấp cách sàn, chân phải gập 90°',
        durationSec: 2.4,
      },
      {
        pose: mirrorPose(
          supine(
            {
              leftShoulder: v(17, 10, -22),
              leftElbow: v(17, 36, -22),
              leftWrist: v(17, 62, -22),
              leftHand: v(17, 69, -22),
              rightShoulder: v(-17, 10, -22),
              rightElbow: v(-17, 12, -48),
              rightWrist: v(-17, 12, -74),
              rightHand: v(-17, 12, -81),
              leftHip: v(9, 10, 12),
              leftKnee: v(10, 15, 54),
              leftAnkle: v(10, 19, 94),
              leftToe: v(10, 31, 96),
              rightHip: v(-9, 10, 12),
              rightKnee: v(-10, 52, 12),
              rightAnkle: v(-10, 52, 52),
              rightToe: v(-10, 64, 52),
            },
            [0, 1, 0],
            { leftPalm: 'neutral', rightPalm: 'neutral', leftFoot: 'dorsiflexed', rightFoot: 'dorsiflexed' }
          )
        ),
        caption: 'Đổi bên: tay trái ra sau — chân phải duỗi thấp, bụng vẫn siết chắc',
        durationSec: 2.4,
      },
    ],
    camera: { yaw: 54, pitch: 16, zoom: 0.84 },
    zones: ['core', 'upperAbs', 'lowerAbs', 'obliques'],
    props: ['floor'],
  },

  'slow-pause-mountain-climber': {
    key: 'slow-pause-mountain-climber',
    frames: [
      {
        pose: poseFromHelper(
          {
            ...pushupPose('high').joints,
            rightHip: v(-9, 27, 8),
            rightKnee: v(-10, 36, -32),
            rightAnkle: v(-10, 12, -16),
            rightToe: v(-10, 4, -22),
          } as PoseJoints,
          [0, -0.8, -0.6],
          {},
          { leftPalm: 'floor-flat', rightPalm: 'floor-flat', leftFoot: 'toes-tucked', rightFoot: 'pointed' }
        ),
        caption: 'Plank cao — kéo chậm gối phải lên sát ngực/cùi chỏ, thở ra mạnh',
        durationSec: 1.8,
      },
      {
        pose: pushupPose('high'),
        caption: 'Dừng cứng 3 giây ở đỉnh — hông giữ yên, không nhấp nhô',
        durationSec: 2.2,
      },
      {
        pose: poseFromHelper(
          {
            ...pushupPose('high').joints,
            leftHip: v(9, 27, 8),
            leftKnee: v(10, 36, -32),
            leftAnkle: v(10, 12, -16),
            leftToe: v(10, 4, -22),
          } as PoseJoints,
          [0, -0.8, -0.6],
          {},
          { leftPalm: 'floor-flat', rightPalm: 'floor-flat', leftFoot: 'pointed', rightFoot: 'toes-tucked' }
        ),
        caption: 'Trả chân chậm rồi đổi gối trái lên — thân vẫn thẳng, không bật nhảy',
        durationSec: 1.8,
      },
    ],
    camera: { yaw: 62, pitch: 10, zoom: 0.9 },
    zones: ['core', 'lowerAbs', 'shoulders', 'frontDelts'],
    props: ['floor'],
  },

  'mid-range-pushup-hold': {
    key: 'mid-range-pushup-hold',
    frames: [
      {
        pose: pushupPose('mid'),
        caption: 'Hạ nửa chặng — khuỷu tay gập đúng 90°, chếch 45° so với thân',
        durationSec: 2.0,
      },
      {
        pose: poseFromHelper(
          {
            ...pushupPose('mid').joints,
            chest: v(0, 26, -36),
            leftElbow: v(26, 21, -22),
            rightElbow: v(-26, 21, -22),
            leftWrist: v(21, 3, -38),
            rightWrist: v(-21, 3, -38),
          } as PoseJoints,
          [0, -0.8, -0.6],
          {},
          { leftPalm: 'floor-flat', rightPalm: 'floor-flat', leftFoot: 'toes-tucked', rightFoot: 'toes-tucked' }
        ),
        caption: 'Giữ thân thẳng như tấm ván — ấn lòng bàn tay, siết ngực & tay sau',
        durationSec: 2.4,
      },
    ],
    camera: { yaw: 58, pitch: 10, zoom: 0.92 },
    zones: ['chest', 'triceps', 'frontDelts', 'core'],
    props: ['floor'],
  },

  'self-resisted-bicep-tricep-superset': {
    key: 'self-resisted-bicep-tricep-superset',
    frames: [
      {
        pose: standing(
          {
            leftElbow: v(20, 99, 2),
            leftWrist: v(20, 102, 24),
            leftHand: v(20, 104, 31),
            rightShoulder: v(-17, 127, 0),
            rightElbow: v(-8, 104, 12),
            rightWrist: v(15, 108, 22),
            rightHand: v(20, 108, 25),
          },
          [0, 0.04, 1],
          { leftPalm: 'supinated', rightPalm: 'pronated', leftFoot: 'flat-floor', rightFoot: 'flat-floor' }
        ),
        caption: 'Nửa đầu — tay tập kéo lên 100%, tay kia đè trên cổ tay (bắp tay trước)',
        durationSec: 2.2,
      },
      {
        pose: standing(
          {
            leftElbow: v(20, 99, 2),
            leftWrist: v(20, 97, 25),
            leftHand: v(20, 95, 32),
            rightShoulder: v(-17, 125, 0),
            rightElbow: v(-8, 102, 12),
            rightWrist: v(15, 93, 23),
            rightHand: v(20, 92, 27),
          },
          [0, 0.04, 1],
          { leftPalm: 'pronated', rightPalm: 'supinated', leftFoot: 'flat-floor', rightFoot: 'flat-floor' }
        ),
        caption: 'Nửa sau — tay kia đỡ dưới cổ tay, tay tập đẩy mạnh xuống 100% (tay sau)',
        durationSec: 2.2,
      },
    ],
    camera: { yaw: 24, pitch: 6, zoom: 1.24, focus: 'chest' },
    zones: ['biceps', 'triceps', 'forearms'],
    sideSensitive: true,
  },

  'reverse-plank-hold': {
    key: 'reverse-plank-hold',
    frames: [
      {
        pose: poseFromHelper(
          {
            head: v(0, 56, -36),
            neck: v(0, 51, -23),
            chest: v(0, 46, -12),
            pelvis: v(0, 33, 12),
            leftShoulder: v(17, 52, -28),
            rightShoulder: v(-17, 52, -28),
            leftElbow: v(18.5, 27.5, -27),
            rightElbow: v(-18.5, 27.5, -27),
            leftWrist: v(20, 3, -26),
            rightWrist: v(-20, 3, -26),
            leftHand: v(20, 2.5, -17),
            rightHand: v(-20, 2.5, -17),
            leftHip: v(9, 33, 12),
            rightHip: v(-9, 33, 12),
            leftKnee: v(10, 21, 48),
            rightKnee: v(-10, 21, 48),
            leftAnkle: v(10, 9, 84),
            rightAnkle: v(-10, 9, 84),
            leftToe: v(10, 22, 86),
            rightToe: v(-10, 22, 86),
          } as PoseJoints,
          [0, 0.45, 0.89],
          {},
          { leftPalm: 'floor-flat', rightPalm: 'floor-flat', leftFoot: 'dorsiflexed', rightFoot: 'dorsiflexed' }
        ),
        caption: 'Ngồi duỗi chân — tay đặt sau hông, ngón hướng về chân, khuỷu khóa',
        durationSec: 2.0,
      },
      {
        pose: poseFromHelper(
          {
            head: v(0, 57, -36),
            neck: v(0, 52, -23),
            chest: v(0, 48, -12),
            pelvis: v(0, 38, 12),
            leftShoulder: v(17, 53, -28),
            rightShoulder: v(-17, 53, -28),
            leftElbow: v(18.5, 28, -27),
            rightElbow: v(-18.5, 28, -27),
            leftWrist: v(20, 3, -26),
            rightWrist: v(-20, 3, -26),
            leftHand: v(20, 2.5, -17),
            rightHand: v(-20, 2.5, -17),
            leftHip: v(9, 38, 12),
            rightHip: v(-9, 38, 12),
            leftKnee: v(10, 23, 48),
            rightKnee: v(-10, 23, 48),
            leftAnkle: v(10, 9, 84),
            rightAnkle: v(-10, 9, 84),
            leftToe: v(10, 22, 86),
            rightToe: v(-10, 22, 86),
          } as PoseJoints,
          [0, 0.45, 0.89],
          {},
          { leftPalm: 'floor-flat', rightPalm: 'floor-flat', leftFoot: 'dorsiflexed', rightFoot: 'dorsiflexed' }
        ),
        caption: 'Đẩy gót & lòng bàn tay — hông cao, vai–hông–mắt cá thẳng hàng, siết mông',
        durationSec: 2.4,
      },
    ],
    camera: { yaw: 60, pitch: 10, zoom: 0.9 },
    zones: ['glutes', 'hamstrings', 'core', 'shoulders'],
    track: { joint: 'pelvis', label: 'ĐẨY HÔNG CAO' },
    props: ['floor'],
  },

  'leg-hold-flutter-pulse': {
    key: 'leg-hold-flutter-pulse',
    frames: [
      {
        pose: supine(
          {
            head: v(0, 23, -42),
            neck: v(0, 19, -31),
            chest: v(0, 16, -18),
            leftShoulder: v(17, 15, -21),
            rightShoulder: v(-17, 15, -21),
            leftElbow: v(21, 7, 4),
            rightElbow: v(-21, 7, 4),
            leftKnee: v(10, 42.2, 39),
            leftAnkle: v(10, 72.8, 64.7),
            leftToe: v(10, 82.8, 73.1),
            rightKnee: v(-10, 37, 44.2),
            rightAnkle: v(-10, 62.7, 74.8),
            rightToe: v(-10, 71.1, 85.2),
          },
          [0, 0.5, 0.86],
          { leftPalm: 'floor-flat', rightPalm: 'floor-flat', leftFoot: 'pointed', rightFoot: 'pointed' }
        ),
        caption: 'Chân trái nâng nhẹ 50° — chân phải thấp hơn 40°, thắt lưng dán sàn',
        durationSec: 1.8,
      },
      {
        pose: supine(
          {
            head: v(0, 23, -42),
            neck: v(0, 19, -31),
            chest: v(0, 16, -18),
            leftShoulder: v(17, 15, -21),
            rightShoulder: v(-17, 15, -21),
            leftElbow: v(21, 7, 4),
            rightElbow: v(-21, 7, 4),
            leftKnee: v(10, 37, 44.2),
            leftAnkle: v(10, 62.7, 74.8),
            leftToe: v(10, 71.1, 85.2),
            rightKnee: v(-10, 42.2, 39),
            rightAnkle: v(-10, 72.8, 64.7),
            rightToe: v(-10, 82.8, 73.1),
          },
          [0, 0.5, 0.86],
          { leftPalm: 'floor-flat', rightPalm: 'floor-flat', leftFoot: 'pointed', rightFoot: 'pointed' }
        ),
        caption: 'Đổi nhịp thật nhỏ 5–10 cm — bụng dưới siết liên tục, không vung chân',
        durationSec: 1.8,
      },
    ],
    camera: { yaw: 60, pitch: 14, zoom: 0.88 },
    zones: ['lowerAbs', 'core', 'quads'],
    props: ['floor'],
  },

  'split-squat': {
    key: 'split-squat',
    frames: [
      {
        pose: standing(
          {
            head: v(0, 142, -2),
            neck: v(0, 128, -2),
            chest: v(0, 114, -2),
            pelvis: v(0, 78, -2),
            leftShoulder: v(17, 115, -2),
            rightShoulder: v(-17, 115, -2),
            leftElbow: v(33, 94, 4),
            rightElbow: v(-33, 94, 4),
            leftWrist: v(13, 80, 6),
            rightWrist: v(-13, 80, 6),
            leftHand: v(8, 78, 7),
            rightHand: v(-8, 78, 7),
            leftHip: v(9, 78, -2),
            leftKnee: v(11, 44, 22),
            leftAnkle: v(11, 8, 36),
            leftToe: v(11, 2, 50),
            rightHip: v(-9, 78, -2),
            rightKnee: v(-10, 42, -24),
            rightAnkle: v(-11, 12, -44),
            rightToe: v(-11, 2, -40),
          },
          [0, 0.03, 1],
          { leftPalm: 'open', rightPalm: 'open', leftFoot: 'flat-floor', rightFoot: 'toes-tucked' }
        ),
        caption: 'Bước chân trước dài một bước — chân sau kiễng mũi chân, tay lên hông',
        durationSec: 2.0,
      },
      {
        pose: standing(
          {
            head: v(0, 112, -2),
            neck: v(0, 98, -2),
            chest: v(0, 84, -1),
            pelvis: v(0, 48, -2),
            leftShoulder: v(17, 85, -2),
            rightShoulder: v(-17, 85, -2),
            leftElbow: v(33, 64, 4),
            rightElbow: v(-33, 64, 4),
            leftWrist: v(13, 50, 6),
            rightWrist: v(-13, 50, 6),
            leftHand: v(8, 48, 7),
            rightHand: v(-8, 48, 7),
            leftHip: v(9, 48, -2),
            leftKnee: v(11, 48, 38),
            leftAnkle: v(11, 8, 36),
            leftToe: v(11, 2, 50),
            rightHip: v(-9, 48, -2),
            rightKnee: v(-10, 8, -2),
            rightAnkle: v(-11, 12, -44),
            rightToe: v(-11, 2, -40),
          },
          [0, 0.03, 1],
          { leftPalm: 'open', rightPalm: 'open', leftFoot: 'flat-floor', rightFoot: 'toes-tucked' }
        ),
        caption: 'Hạ chậm 3 giây — gối trước 90° hướng theo mũi chân, gối sau gần sàn; đạp gót lên',
        durationSec: 2.4,
      },
    ],
    camera: { yaw: 62, pitch: 8, zoom: 0.88 },
    zones: ['quads', 'glutes', 'core'],
    track: { joint: 'pelvis', label: 'HẠ 3s — ĐẨY QUA GÓT' },
    props: ['floor'],
    sideSensitive: true,
  },

  'glute-bridge-hold': {
    key: 'glute-bridge-hold',
    frames: [
      {
        pose: supine(
          {
            pelvis: v(0, 28, 7),
            leftHip: v(9, 28, 7),
            rightHip: v(-9, 28, 7),
            leftKnee: v(12, 49, 43),
            rightKnee: v(-12, 49, 43),
            leftAnkle: v(12, 8, 46),
            rightAnkle: v(-12, 8, 46),
            leftToe: v(12, 2, 58),
            rightToe: v(-12, 2, 58),
          },
          [0, 1, 0],
          { leftPalm: 'floor-flat', rightPalm: 'floor-flat', leftFoot: 'flat-floor', rightFoot: 'flat-floor' }
        ),
        caption: 'Đạp gót — siết mông nâng hông, vai–hông–gối thẳng hàng',
        durationSec: 2.2,
      },
      {
        pose: supine(
          {
            pelvis: v(0, 29.5, 7),
            leftHip: v(9, 29.5, 7),
            rightHip: v(-9, 29.5, 7),
            leftKnee: v(12, 50, 43.5),
            rightKnee: v(-12, 50, 43.5),
            leftAnkle: v(12, 8, 46),
            rightAnkle: v(-12, 8, 46),
            leftToe: v(12, 2, 58),
            rightToe: v(-12, 2, 58),
          },
          [0, 1, 0],
          { leftPalm: 'floor-flat', rightPalm: 'floor-flat', leftFoot: 'flat-floor', rightFoot: 'flat-floor' }
        ),
        caption: 'Giữ yên 25 giây — bụng dưới cuộn nhẹ, không ưỡn lưng, thở đều',
        durationSec: 2.4,
      },
    ],
    camera: { yaw: 58, pitch: 14, zoom: 0.92 },
    zones: ['glutes', 'hamstrings', 'core'],
    props: ['floor'],
  },

  'facial-evening-tmj': {
    key: 'facial-evening-tmj',
    frames: [
      {
        pose: standing(
          {
            leftElbow: v(30, 114, 17),
            leftWrist: v(15, 134, 12),
            leftHand: v(9, 146, 6),
            rightElbow: v(-30, 114, 17),
            rightWrist: v(-15, 134, 12),
            rightHand: v(-9, 146, 6),
          },
          [0, 0.02, 1],
          { leftPalm: 'open', rightPalm: 'open', mouthState: 'open-2mm' }
        ),
        caption: 'Hiệp 1: Day chậm cơ cắn từ gò má xuống góc hàm — bên căng lâu hơn',
        durationSec: 2.2,
      },
      {
        pose: standing(
          {
            leftElbow: v(33, 129, 18),
            leftWrist: v(18, 151, 10),
            leftHand: v(11, 158, 3),
            rightElbow: v(-33, 129, 18),
            rightWrist: v(-18, 151, 10),
            rightHand: v(-11, 158, 3),
          },
          [0, 0.02, 1],
          { leftPalm: 'open', rightPalm: 'open', eyesClosed: true, mouthState: 'open-2mm' }
        ),
        caption: 'Hiệp 2: Day tròn nhỏ vùng thái dương trên tai — thả lỏng hàm',
        durationSec: 2.2,
      },
      {
        pose: standing(
          {
            head: v(0, 155.5, 0),
            neck: v(0, 140, -1),
            leftShoulder: v(17, 126, -1),
            rightShoulder: v(-17, 126, -1),
          },
          [0, 0.03, 1],
          { mouthState: 'lips-sealed' }
        ),
        caption: 'Hiệp 3: Chin tuck nhẹ — hàm hở 2 mm, lưỡi áp vòm miệng, thở ra dài',
        durationSec: 2.2,
      },
    ],
    camera: { yaw: 14, pitch: 3, zoom: 1.72, focus: 'neck' },
    zones: ['jaw', 'temple', 'neck', 'cheeks'],
  },

  'doorway-chest-stretch': {
    key: 'doorway-chest-stretch',
    frames: [
      {
        pose: standing(
          {
            leftElbow: v(42, 125, 8),
            leftWrist: v(42, 151, 8),
            leftHand: v(42, 158, 8),
            rightElbow: v(-30, 100, 4),
            rightWrist: v(-14, 88, 6),
            rightHand: v(-9, 87, 7),
          },
          [0, 0.02, 1],
          { leftPalm: 'open', rightPalm: 'open', leftFoot: 'flat-floor', rightFoot: 'flat-floor' }
        ),
        caption: 'Cẳng tay lên khung cửa ngang vai — khuỷu 90°, vai hạ khỏi tai',
        durationSec: 2.0,
      },
      {
        pose: standing(
          {
            head: v(0, 151, 16),
            neck: v(0, 136, 15),
            chest: v(0, 121, 14),
            pelvis: v(0, 88, 12),
            leftShoulder: v(17, 123, 12),
            leftElbow: v(42, 125, 8),
            leftWrist: v(42, 151, 8),
            leftHand: v(42, 158, 8),
            rightShoulder: v(-17, 122, 14),
            rightElbow: v(-30, 97, 16),
            rightWrist: v(-14, 85, 18),
            rightHand: v(-9, 84, 19),
            leftHip: v(9, 88, 12),
            leftKnee: v(11, 48, 30),
            leftAnkle: v(11, 8, 28),
            leftToe: v(11, 2, 42),
            rightHip: v(-9, 88, 10),
            rightKnee: v(-10, 48, -6),
            rightAnkle: v(-10, 10, -14),
            rightToe: v(-10, 2, -2),
          },
          [-0.22, 0.02, 0.97],
          { leftPalm: 'open', rightPalm: 'open', leftFoot: 'flat-floor', rightFoot: 'flat-floor' }
        ),
        caption: 'Bước một chân qua ngưỡng — đổ nhẹ thân mở ngực tới ngưỡng căng dễ chịu',
        durationSec: 2.4,
      },
    ],
    camera: { yaw: 34, pitch: 8, zoom: 0.9 },
    zones: ['chest', 'frontDelts', 'shoulders'],
    track: { joint: 'chest', label: 'XOAY MỞ NGỰC' },
    props: ['floor', 'doorway'],
    sideSensitive: true,
  },

  'facial-deep-combo': {
    key: 'facial-deep-combo',
    frames: [
      {
        pose: standing(
          {
            head: v(-5, 154, 1),
            leftShoulder: v(17, 124, 0),
            leftElbow: v(21, 98, 0),
            leftWrist: v(22, 72, 3),
            leftHand: v(22, 65, 4),
            rightShoulder: v(-17, 127, 0),
            rightElbow: v(-32, 150, 3),
            rightWrist: v(-8, 167, 3),
            rightHand: v(4, 164, 2),
          },
          [0, 0.05, 1],
          { leftPalm: 'open', rightPalm: 'open', mouthState: 'open-2mm' }
        ),
        caption: 'Hiệp 1: Giãn cổ SCM — nghiêng đầu nhẹ, hạ vai bên đối diện',
        durationSec: 2.2,
      },
      {
        pose: standing(
          {
            leftElbow: v(30, 114, 17),
            leftWrist: v(15, 134, 12),
            leftHand: v(9, 146, 6),
            rightElbow: v(-33, 129, 18),
            rightWrist: v(-18, 151, 10),
            rightHand: v(-11, 158, 3),
          },
          [0, 0.02, 1],
          { leftPalm: 'open', rightPalm: 'open', mouthState: 'open-2mm' }
        ),
        caption: 'Hiệp 2: Day cơ cắn & thái dương bên nhai nhiều — hàm hở nhẹ, thở dài',
        durationSec: 2.2,
      },
      {
        pose: standing(
          {
            head: v(0, 155.5, 0),
            neck: v(0, 140, -2),
            chest: v(0, 126, 0),
            leftShoulder: v(17, 126, -4),
            rightShoulder: v(-17, 126, -4),
            leftElbow: v(21, 99, -2),
            rightElbow: v(-21, 99, -2),
            leftWrist: v(22, 72, 0),
            rightWrist: v(-22, 72, 0),
            leftHand: v(22, 64, 1),
            rightHand: v(-22, 64, 1),
          },
          [0, 0.03, 1],
          { mouthState: 'lips-sealed' }
        ),
        caption: 'Hiệp 3: Chin tuck + mở ngực — trượt cằm lùi ngang, ép nhẹ bả vai về sau',
        durationSec: 2.2,
      },
      {
        pose: standing(
          {
            leftElbow: v(24, 124, 24),
            leftWrist: v(11, 146, 19),
            leftHand: v(5, 156, 13),
            rightElbow: v(-24, 124, 24),
            rightWrist: v(-11, 146, 19),
            rightHand: v(-5, 156, 13),
          },
          [0, 0.03, 1],
          { leftPalm: 'cupped', rightPalm: 'cupped', eyesClosed: true, mouthState: 'lips-sealed' }
        ),
        caption: 'Hiệp 4–5: Úp lòng bàn tay ấm lên mắt, thở mũi, khép môi — lưỡi vòm miệng',
        durationSec: 2.2,
      },
    ],
    camera: { yaw: 12, pitch: 3, zoom: 1.68, focus: 'neck' },
    zones: ['scm', 'neck', 'jaw', 'temple', 'cheeks', 'eyes'],
  },

  'full-body-decompression-stretch': {
    key: 'full-body-decompression-stretch',
    frames: [
      {
        pose: poseFromHelper(
          {
            // Child Pose: knees tucked forward under torso, shins trailing back to heels, pelvis resting over heels.
            head: v(0, 12, -48),
            neck: v(0, 15, -35),
            chest: v(0, 19, -20),
            pelvis: v(0, 24, 14),
            leftShoulder: v(16, 18, -26),
            rightShoulder: v(-16, 18, -26),
            leftElbow: v(18, 7, -50),
            rightElbow: v(-18, 7, -50),
            leftWrist: v(18, 3.5, -75),
            rightWrist: v(-18, 3.5, -75),
            leftHand: v(17, 3, -83),
            rightHand: v(-17, 3, -83),
            leftHip: v(9, 23, 14),
            rightHip: v(-9, 23, 14),
            leftKnee: v(13, 7, -18),
            rightKnee: v(-13, 7, -18),
            leftAnkle: v(8, 5, 18),
            rightAnkle: v(-8, 5, 18),
            leftToe: v(5, 2, 28),
            rightToe: v(-5, 2, 28),
          } as PoseJoints,
          [0, -0.95, -0.3],
          {},
          { leftPalm: 'floor-flat', rightPalm: 'floor-flat', leftFoot: 'pointed', rightFoot: 'pointed' }
        ),
        caption: 'Hiệp 1 — Child Pose: hông ngồi về gót, tay duỗi trước, trán & ngực thả lỏng',
        durationSec: 2.6,
      },
      {
        pose: prone(
          {
            // Sphinx/Cobra: looking FORWARD (-Z), elbows under shoulders, chest lifted cleanly.
            head: v(0, 38, -48),
            neck: v(0, 31, -37),
            chest: v(0, 24, -22),
            pelvis: v(0, 10, 12),
            leftShoulder: v(17, 29, -30),
            rightShoulder: v(-17, 29, -30),
            leftElbow: v(19, 4, -31),
            rightElbow: v(-19, 4, -31),
            leftWrist: v(18, 3.5, -56),
            rightWrist: v(-18, 3.5, -56),
            leftHand: v(18, 3, -64),
            rightHand: v(-18, 3, -64),
          },
          [0, 0.16, -0.98],
          { leftPalm: 'floor-flat', rightPalm: 'floor-flat', leftFoot: 'pointed', rightFoot: 'pointed' }
        ),
        caption: 'Hiệp 2 — Sphinx/Cobra: cẳng tay dưới vai, mở ngực nhìn tới trước, hông thả lỏng',
        durationSec: 2.6,
      },
      {
        pose: standing(
          {
            chest: v(0, 126, 2),
            leftShoulder: v(17, 127, -4),
            rightShoulder: v(-17, 127, -4),
            leftElbow: v(14, 102, -13),
            rightElbow: v(-14, 102, -13),
            leftWrist: v(4, 80, -21),
            rightWrist: v(-4, 80, -21),
            leftHand: v(1, 74, -23),
            rightHand: v(-1, 74, -23),
          },
          [0, 0.02, 1],
          { leftPalm: 'fist', rightPalm: 'fist', leftFoot: 'flat-floor', rightFoot: 'flat-floor' }
        ),
        caption: 'Hiệp 3 — Đan tay sau lưng: mở ngực, kéo vai ra sau & xuống, đầu thẳng',
        durationSec: 2.6,
      },
    ],
    camera: { yaw: 56, pitch: 12, zoom: 0.86 },
    zones: ['spine', 'chest', 'lats', 'shoulders'],
    props: ['floor'],
  },
};

/** Fallback used only if a future exercise references an unauthored pose key. */
export function getPoseMotion(poseKey: PoseKey): MotionSpec {
  const authored = motions[poseKey];
  if (authored) return authored;
  return {
    key: poseKey,
    frames: [
      {
        pose: standing(),
        caption: 'Tư thế đứng trung lập — làm theo hướng dẫn từng bước',
        durationSec: 2.4,
      },
    ],
    camera: { yaw: 20, pitch: 6, zoom: 1.05 },
    zones: ['core'],
    props: ['floor'],
  };
}

export const POSE_MOTIONS: Record<PoseKey, MotionSpec> = motions as Record<
  PoseKey,
  MotionSpec
>;
