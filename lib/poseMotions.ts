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

/** High-plank / push-up pose generator with consistent straight-body geometry. */
function pushupPose(level: 'high' | 'mid' | 'bottom'): Pose3D {
  const yShift = level === 'high' ? 0 : level === 'mid' ? 12 : 24;
  const base = {
    head: v(0, 47 - yShift * 0.85, -66 - (level === 'high' ? 0 : 5)),
    neck: v(0, 45 - yShift * 0.9, -53 - (level === 'high' ? 0 : 4)),
    chest: v(0, 40 - yShift, -30 + (level === 'high' ? 0 : 4)),
    pelvis: v(0, 27 - yShift * 0.6, 8),
    leftShoulder: v(17, 44 - yShift, -42 - (level === 'high' ? 0 : 4)),
    rightShoulder: v(-17, 44 - yShift, -42 - (level === 'high' ? 0 : 4)),
    leftWrist: v(20, 3, -30),
    rightWrist: v(-20, 3, -30),
    leftHand: v(20, 2, -38),
    rightHand: v(-20, 2, -38),
    leftHip: v(9, 27 - yShift * 0.55, 8),
    rightHip: v(-9, 27 - yShift * 0.55, 8),
    leftKnee: v(10, 15 - yShift * 0.32, 42),
    rightKnee: v(-10, 15 - yShift * 0.32, 42),
    leftAnkle: v(10, 8 - yShift * 0.12, 70),
    rightAnkle: v(-10, 8 - yShift * 0.12, 70),
    leftToe: v(10, 1, 82),
    rightToe: v(-10, 1, 82),
  };
  if (level === 'high') {
    return poseFromHelper(base as PoseJoints, [0, -0.82, -0.57], {
      leftElbow: v(18.5, 24, -36),
      rightElbow: v(-18.5, 24, -36),
    });
  }
  if (level === 'mid') {
    return poseFromHelper(base as PoseJoints, [0, -0.8, -0.6], {
      leftElbow: v(31, 23, -37),
      rightElbow: v(-31, 23, -37),
    });
  }
  return poseFromHelper(base as PoseJoints, [0, -0.78, -0.63], {
    leftElbow: v(38, 16, -38),
    rightElbow: v(-38, 16, -38),
  });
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
            leftElbow: v(28, 102, -2),
            rightElbow: v(-28, 102, -2),
            leftWrist: v(15, 94, 4),
            rightWrist: v(-15, 94, 4),
            leftHand: v(10, 92, 7),
            rightHand: v(-10, 92, 7),
          },
          [0, 0.05, 1]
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
            leftElbow: v(28, 102, -2),
            rightElbow: v(-28, 102, -2),
            leftWrist: v(15, 94, 4),
            rightWrist: v(-15, 94, 4),
            leftHand: v(10, 92, 7),
            rightHand: v(-10, 92, 7),
          },
          [0, 0.05, 1]
        ),
        caption: 'Rút rốn sâu vào trong — hướng lên dưới sườn',
        durationSec: 2.8,
      },
    ],
    camera: { yaw: 22, pitch: 6, zoom: 1.08 },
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
            leftKnee: v(10, 12, 42),
            rightKnee: v(-10, 12, 42),
            leftAnkle: v(10, 7, 70),
            rightAnkle: v(-10, 7, 70),
            leftToe: v(10, 1, 82),
            rightToe: v(-10, 1, 82),
          } as PoseJoints,
          [0, -0.78, -0.62]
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
            leftKnee: v(10, 12, 42),
            rightKnee: v(-10, 12, 42),
            leftAnkle: v(10, 7, 70),
            rightAnkle: v(-10, 7, 70),
            leftToe: v(10, 1, 82),
            rightToe: v(-10, 1, 82),
          } as PoseJoints,
          [0, -0.78, -0.62]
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
          [0, 0.55, 0.83]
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
          [0, 0.5, 0.86]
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
            head: v(-6, 154, 0),
            neck: v(0, 140, 0),
            leftShoulder: v(17, 125, 0),
            leftElbow: v(20, 99, 0),
            leftWrist: v(21, 73, 3),
            leftHand: v(21, 66, 4),
            rightShoulder: v(-17, 128, 0),
            rightElbow: v(-30, 149, -3),
            rightWrist: v(-4, 171, -3),
            rightHand: v(10, 166, -2),
          },
          [0, 0.05, 1]
        ),
        caption: 'Hiệp 1: Nghiêng đầu nhẹ — giãn cổ SCM, hạ vai thả lỏng',
        durationSec: 2.2,
      },
      {
        pose: standing(
          {
            leftShoulder: v(17, 126, 0),
            leftElbow: v(29, 114, 2),
            leftWrist: v(20, 135, 4),
            leftHand: v(10, 143, 3),
            rightShoulder: v(-17, 126, 0),
            rightElbow: v(-29, 114, 2),
            rightWrist: v(-20, 135, 4),
            rightHand: v(-10, 143, 3),
          },
          [0, 0.02, 1]
        ),
        caption: 'Hiệp 2: Hai đầu ngón tay day chậm cơ cắn — hàm hở nhẹ',
        durationSec: 2.2,
      },
      {
        pose: standing(
          {
            leftShoulder: v(17, 126, 0),
            leftElbow: v(30, 154, -2),
            leftWrist: v(20, 160, 1),
            leftHand: v(11, 158, 3),
            rightShoulder: v(-17, 126, 0),
            rightElbow: v(-30, 138, 2),
            rightWrist: v(-20, 133, 5),
            rightHand: v(-11, 127, 5),
          },
          [0, 0.02, 1]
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
            leftElbow: v(32, 133, -2),
            leftWrist: v(25, 158, 0),
            leftHand: v(11, 159, -1),
            rightElbow: v(-32, 133, -2),
            rightWrist: v(-25, 158, 0),
            rightHand: v(-11, 159, -1),
          },
          [0, 0.02, 1]
        ),
        caption: 'Áp nhẹ lòng bàn tay ấm lên hai bên thái dương',
        durationSec: 2.2,
      },
      {
        pose: standing(
          {
            head: v(0, 155, 3),
            leftElbow: v(33, 132, -1),
            leftWrist: v(26, 158, 1),
            leftHand: v(13, 161, 0),
            rightElbow: v(-33, 132, -1),
            rightWrist: v(-26, 158, 1),
            rightHand: v(-13, 161, 0),
          },
          [0, 0.03, 1]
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
            chest: v(0, 125, -22),
            neck: v(0, 140, -22),
            head: v(0, 155, -22),
            pelvis: v(0, 90, -22),
            leftShoulder: v(17, 126, -22),
            rightShoulder: v(-17, 126, -22),
            leftElbow: v(30, 108, -30),
            rightElbow: v(-30, 108, -30),
            leftWrist: v(24, 132, -30),
            rightWrist: v(-24, 132, -30),
            leftHand: v(17, 140, -30),
            rightHand: v(-17, 140, -30),
            leftHip: v(9, 90, -22),
            rightHip: v(-9, 90, -22),
            leftKnee: v(10, 48, -20),
            rightKnee: v(-10, 48, -20),
            leftAnkle: v(10, 8, -20),
            rightAnkle: v(-10, 8, -20),
            leftToe: v(10, 2, -6),
            rightToe: v(-10, 2, -6),
          },
          [0, 0, 1]
        ),
        caption: 'Chữ W: khuỷu gập, mu bàn tay & cẳng tay áp tường',
        durationSec: 2.2,
      },
      {
        pose: standing(
          {
            chest: v(0, 125, -22),
            neck: v(0, 140, -22),
            head: v(0, 155, -22),
            pelvis: v(0, 90, -22),
            leftShoulder: v(17, 126, -22),
            rightShoulder: v(-17, 126, -22),
            leftElbow: v(27, 151, -30),
            rightElbow: v(-27, 151, -30),
            leftWrist: v(35, 172, -30),
            rightWrist: v(-35, 172, -30),
            leftHand: v(39, 179, -30),
            rightHand: v(-39, 179, -30),
            leftHip: v(9, 90, -22),
            rightHip: v(-9, 90, -22),
            leftKnee: v(10, 48, -20),
            rightKnee: v(-10, 48, -20),
            leftAnkle: v(10, 8, -20),
            rightAnkle: v(-10, 8, -20),
            leftToe: v(10, 2, -6),
            rightToe: v(-10, 2, -6),
          },
          [0, 0, 1]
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
            leftElbow: v(27, 122, 2),
            leftWrist: v(19, 151, 5),
            leftHand: v(7, 157, 7),
            rightElbow: v(-27, 122, 2),
            rightWrist: v(-19, 151, 5),
            rightHand: v(-7, 157, 7),
          },
          [0, 0.03, 1]
        ),
        caption: 'Úp hờ lòng bàn tay ấm lên hốc mắt — không đè nhãn cầu',
        durationSec: 2.4,
      },
      {
        pose: standing({}, [0, 0.08, 1]),
        caption: 'Mở mắt nhìn xa 6 m — thả lỏng vai, chớp mắt chậm',
        durationSec: 2.2,
      },
    ],
    camera: { yaw: 8, pitch: 2, zoom: 1.85, focus: 'neck' },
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
            leftElbow: v(23, 99, 0),
            rightElbow: v(-23, 99, 0),
            leftWrist: v(17, 88, 6),
            rightWrist: v(-17, 88, 6),
            leftHand: v(14, 84, 8),
            rightHand: v(-14, 84, 8),
          },
          [0, 0.02, 1]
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
            leftElbow: v(23, 100, 0),
            rightElbow: v(-23, 100, 0),
            leftWrist: v(17, 89, 6),
            rightWrist: v(-17, 89, 6),
            leftHand: v(14, 85, 8),
            rightHand: v(-14, 85, 8),
          },
          [0, 0.02, 1]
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
            chest: v(0, 12, -26),
            pelvis: v(0, 15, 8),
            leftShoulder: v(17, 19, -48),
            rightShoulder: v(-17, 19, -48),
            leftElbow: v(39, 15, -38),
            rightElbow: v(-39, 15, -38),
          } as PoseJoints,
          [0, -0.78, -0.63]
        ),
        caption: 'Ép mạnh hai lòng bàn tay vào nhau — giữ đúng 3 cm, thở đều',
        durationSec: 2.4,
      },
    ],
    camera: { yaw: 55, pitch: 8, zoom: 0.94 },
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
            leftElbow: v(26, 111, 4),
            rightElbow: v(-26, 111, 4),
            leftWrist: v(2, 115, 14),
            rightWrist: v(-2, 115, 14),
            leftHand: v(1, 122, 17),
            rightHand: v(-1, 122, 17),
          },
          [0, 0.04, 1]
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
            leftElbow: v(27, 110, 3),
            rightElbow: v(-27, 110, 3),
            leftWrist: v(1, 115, 14),
            rightWrist: v(-1, 115, 14),
            leftHand: v(0.5, 122, 17),
            rightHand: v(-0.5, 122, 17),
          },
          [0, 0.04, 1]
        ),
        caption: 'Ép gốc lòng bàn tay 100% — mở ngực, thở đều qua miệng',
        durationSec: 2.4,
      },
    ],
    camera: { yaw: 24, pitch: 6, zoom: 1.45, focus: 'chest' },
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
            leftShoulder: v(17, 11, -22),
            rightShoulder: v(-17, 11, -22),
            leftElbow: v(19, 8, -46),
            rightElbow: v(-19, 8, -46),
            leftWrist: v(18, 6, -68),
            rightWrist: v(-18, 6, -68),
            leftHand: v(16, 5, -76),
            rightHand: v(-16, 5, -76),
          },
          [0, -1, 0]
        ),
        caption: 'Nằm sấp/quỳ gối — khăn dưới 2 lòng bàn tay, tay duỗi quá đầu',
        durationSec: 2.2,
      },
      {
        pose: prone(
          {
            head: v(0, 13, -44),
            neck: v(0, 12, -32),
            chest: v(0, 12, -18),
            leftShoulder: v(17, 12, -22),
            rightShoulder: v(-17, 12, -22),
            leftElbow: v(23, 12, -4),
            rightElbow: v(-23, 12, -4),
            leftWrist: v(14, 6, 12),
            rightWrist: v(-14, 6, 12),
            leftHand: v(8, 5, 17),
            rightHand: v(-8, 5, 17),
          },
          [0, -1, 0]
        ),
        caption: 'Kéo khăn về eo — gập khuỷu sát thân, ép bả vai xuống & vào nhau',
        durationSec: 2.4,
      },
    ],
    camera: { yaw: 64, pitch: 22, zoom: 0.94 },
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
            leftWrist: v(31, 26, -16),
            rightWrist: v(-31, 26, -16),
            leftHand: v(27, 33, -14),
            rightHand: v(-27, 33, -14),
          },
          [0, 1, 0]
        ),
        caption: 'Nằm ngửa — cùi chỏ mở 45°, bàn tay nắm hờ hướng lên trần',
        durationSec: 2.0,
      },
      {
        pose: supine(
          {
            chest: v(0, 19, -18),
            neck: v(0, 15, -33),
            head: v(0, 12, -44),
            leftHip: v(9, 10, 12),
            rightHip: v(-9, 10, 12),
            leftKnee: v(12, 44, 30),
            rightKnee: v(-12, 44, 30),
            leftAnkle: v(12, 8, 52),
            rightAnkle: v(-12, 8, 52),
            leftToe: v(12, 2, 64),
            rightToe: v(-12, 2, 64),
            leftShoulder: v(17, 19, -22),
            rightShoulder: v(-17, 19, -22),
            leftElbow: v(35, 4, -20),
            rightElbow: v(-35, 4, -20),
            leftWrist: v(29, 31, -16),
            rightWrist: v(-29, 31, -16),
            leftHand: v(25, 37, -14),
            rightHand: v(-25, 37, -14),
          },
          [0, 1, 0]
        ),
        caption: 'Ấn cùi chỏ xuống sàn — nâng lưng trên & bả vai, ép 2 xương bả vai vào nhau',
        durationSec: 2.4,
      },
    ],
    camera: { yaw: 52, pitch: 18, zoom: 1.18 },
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
            leftWrist: v(14, 105, 21),
            leftHand: v(11, 107, 27),
            rightElbow: v(-5, 111, 11),
            rightWrist: v(12, 110, 20),
            rightHand: v(17, 108, 22),
          },
          [0, 0.04, 1]
        ),
        caption: 'Tay tập gập 90° sát sườn, lòng bàn tay ngửa — tay kia úp lên cổ tay',
        durationSec: 2.2,
      },
      {
        pose: standing(
          {
            chest: v(0, 126, 0),
            leftElbow: v(20, 99, 2),
            leftWrist: v(14, 107, 22),
            leftHand: v(11, 110, 28),
            rightElbow: v(-5, 111, 11),
            rightWrist: v(12, 111, 21),
            rightHand: v(17, 109, 23),
          },
          [0, 0.04, 1]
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
          [0, 0.65, 0.76]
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
          [0, 0.65, 0.76]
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
          [0, 1, 0]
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
          [0, 1, 0]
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
          [0, 1, 0]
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
          [0, 1, 0]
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
            head: v(0, 44, -66),
            neck: v(0, 42, -57),
            chest: v(0, 33, -28),
            pelvis: v(0, 24, 8),
            leftShoulder: v(17, 40, -48),
            rightShoulder: v(-17, 40, -48),
            leftElbow: v(19.5, 21.5, -39),
            rightElbow: v(-19.5, 21.5, -39),
            leftWrist: v(22, 3, -30),
            rightWrist: v(-22, 3, -30),
            leftHand: v(30, 2, -24),
            rightHand: v(-30, 2, -24),
            leftHip: v(9, 24, 8),
            rightHip: v(-9, 24, 8),
            leftKnee: v(10, 14, 42),
            rightKnee: v(-10, 14, 42),
            leftAnkle: v(10, 8, 70),
            rightAnkle: v(-10, 8, 70),
            leftToe: v(10, 1, 82),
            rightToe: v(-10, 1, 82),
          } as PoseJoints,
          [0, -0.78, -0.62]
        ),
        caption: 'Chống tay rộng bằng vai — ngón xoay chếch 45°, khuỷu khóa thẳng',
        durationSec: 2.0,
      },
      {
        pose: poseFromHelper(
          {
            head: v(0, 44, -72),
            neck: v(0, 42, -63),
            chest: v(0, 33, -32),
            pelvis: v(0, 25, 8),
            leftShoulder: v(17, 40, -54),
            rightShoulder: v(-17, 40, -54),
            leftElbow: v(19.5, 21.5, -42),
            rightElbow: v(-19.5, 21.5, -42),
            leftWrist: v(22, 3, -30),
            rightWrist: v(-22, 3, -30),
            leftHand: v(30, 2, -24),
            rightHand: v(-30, 2, -24),
            leftHip: v(9, 25, 8),
            rightHip: v(-9, 25, 8),
            leftKnee: v(10, 14, 42),
            rightKnee: v(-10, 14, 42),
            leftAnkle: v(10, 8, 70),
            rightAnkle: v(-10, 8, 70),
            leftToe: v(10, 1, 82),
            rightToe: v(-10, 1, 82),
          } as PoseJoints,
          [0, -0.78, -0.62]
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
            leftHand: v(16, 2, -42),
            rightHand: v(-16, 2, -42),
            leftHip: v(9, 78, 6),
            rightHip: v(-9, 78, 6),
            leftKnee: v(10, 44, 28),
            rightKnee: v(-10, 44, 28),
            leftAnkle: v(10, 8, 50),
            rightAnkle: v(-10, 8, 50),
            leftToe: v(10, 1, 62),
            rightToe: v(-10, 1, 62),
          } as PoseJoints,
          [0, -0.72, 0.69]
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
            leftHand: v(16, 2, -42),
            rightHand: v(-16, 2, -42),
            leftHip: v(9, 79, 6),
            rightHip: v(-9, 79, 6),
            leftKnee: v(10, 44, 28),
            rightKnee: v(-10, 44, 28),
            leftAnkle: v(10, 8, 50),
            rightAnkle: v(-10, 8, 50),
            leftToe: v(10, 1, 62),
            rightToe: v(-10, 1, 62),
          } as PoseJoints,
          [0, -0.78, 0.62]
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
            leftElbow: v(44, 126, 8),
            leftWrist: v(44, 153, 8),
            leftHand: v(44, 160, 8),
            rightShoulder: v(-8, 127, 10),
            rightElbow: v(15, 112, 12),
            rightWrist: v(36, 130, 12),
            rightHand: v(41, 133, 11),
          },
          [0, 0.04, 1]
        ),
        caption: 'Tay tập gập 90° — cánh tay trên ngang vai, tay kia đè lên khuỷu',
        durationSec: 2.0,
      },
      {
        pose: standing(
          {
            leftShoulder: v(17, 128, 0),
            leftElbow: v(44, 128, 8),
            leftWrist: v(45, 156, 8),
            leftHand: v(45, 163, 8),
            rightShoulder: v(-8, 128, 10),
            rightElbow: v(15, 113, 12),
            rightWrist: v(36, 130, 12),
            rightHand: v(41, 132, 11),
          },
          [0, 0.04, 1]
        ),
        caption: 'Đẩy ngang lên 100% — tay kia giữ đối trọng xuống, vai không nhún',
        durationSec: 2.3,
      },
    ],
    camera: { yaw: 20, pitch: 6, zoom: 1.42, focus: 'chest' },
    zones: ['shoulders', 'frontDelts'],
    arrows: [
      { joint: 'leftHand', delta: [0, 9, 0], label: 'ĐẨY NGANG 100%', tone: 'amber' },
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
            leftElbow: v(24, 30, -44),
            rightElbow: v(-24, 30, -44),
            leftWrist: v(28, 43, -64),
            rightWrist: v(-28, 43, -64),
            leftHand: v(29, 49, -70),
            rightHand: v(-29, 49, -70),
          },
          [0, -0.95, 0.3]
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
            leftElbow: v(45, 20, -22),
            rightElbow: v(-45, 20, -22),
            leftWrist: v(72, 23, -22),
            rightWrist: v(-72, 23, -22),
            leftHand: v(79, 24, -22),
            rightHand: v(-79, 24, -22),
          },
          [0, -0.95, 0.3]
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
            leftElbow: v(24, 8, 4),
            rightElbow: v(-24, 8, 4),
            leftWrist: v(16, 33, 0),
            rightWrist: v(-16, 33, 0),
            leftHand: v(14, 40, 1),
            rightHand: v(-14, 40, 1),
          },
          [0, -0.95, 0.3]
        ),
        caption: 'Chữ W: khuỷu kéo về sát thân, ép mạnh bả vai — tay không chạm sàn',
        durationSec: 2.2,
      },
    ],
    camera: { yaw: 34, pitch: 26, zoom: 0.98 },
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
            leftWrist: v(20, 125, 4),
            leftHand: v(20, 132, 4),
            rightShoulder: v(-15, 127, 4),
            rightElbow: v(-7, 105, 12),
            rightWrist: v(9, 124, 8),
            rightHand: v(18, 129, 5),
          },
          [0, 0.04, 1]
        ),
        caption: 'Khuỷu 90° sát sườn — nắm kiểu búa ngón cái hướng lên, cổ tay thẳng',
        durationSec: 2.0,
      },
      {
        pose: standing(
          {
            chest: v(0, 126, 0),
            leftElbow: v(20, 99, 2),
            leftWrist: v(20, 127, 4),
            leftHand: v(20, 134, 4),
            rightShoulder: v(-15, 127, 4),
            rightElbow: v(-7, 105, 12),
            rightWrist: v(9, 125, 8),
            rightHand: v(18, 130, 5),
          },
          [0, 0.04, 1]
        ),
        caption: 'Kéo lên 100% kiểu nâng búa — tay kia đè cứng cổ tay, thân đứng yên',
        durationSec: 2.3,
      },
    ],
    camera: { yaw: 22, pitch: 6, zoom: 1.42, focus: 'chest' },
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
            leftHand: v(17, 36, 38),
            rightHand: v(-17, 36, 38),
            leftHip: v(9, 12, 2),
            rightHip: v(-9, 12, 2),
            leftKnee: v(10, 42, 32),
            rightKnee: v(-10, 42, 32),
            leftAnkle: v(10, 70, 61),
            rightAnkle: v(-10, 70, 61),
            leftToe: v(10, 80, 71),
            rightToe: v(-10, 80, 71),
          } as PoseJoints,
          [0, 0.45, 0.9]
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
            leftHand: v(17, 38, 39),
            rightHand: v(-17, 38, 39),
            leftHip: v(9, 12, 2),
            rightHip: v(-9, 12, 2),
            leftKnee: v(10, 44, 32),
            rightKnee: v(-10, 44, 32),
            leftAnkle: v(10, 73, 61),
            rightAnkle: v(-10, 73, 61),
            leftToe: v(10, 83, 71),
            rightToe: v(-10, 83, 71),
          } as PoseJoints,
          [0, 0.45, 0.9]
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
            pelvis: v(0, 24, 12),
            leftShoulder: v(4, 29, -34),
            rightShoulder: v(4, 47, -34),
            leftElbow: v(8, 4, -32),
            leftWrist: v(8, 3, -56),
            leftHand: v(8, 3, -64),
            rightElbow: v(10, 71, -32),
            rightWrist: v(16, 95, -30),
            rightHand: v(18, 102, -30),
            leftHip: v(2, 21, 12),
            rightHip: v(2, 29, 12),
            leftKnee: v(2, 18, 53),
            rightKnee: v(4, 26, 53),
            leftAnkle: v(2, 14, 92),
            rightAnkle: v(4, 22, 92),
            leftToe: v(8, 12, 103),
            rightToe: v(10, 20, 103),
          } as PoseJoints,
          [1, 0.05, 0.1]
        ),
        caption: 'Tựa cẳng tay — khuỷu ngay dưới vai, hai chân chồng nhau, đầu thẳng',
        durationSec: 2.0,
      },
      {
        pose: poseFromHelper(
          {
            head: v(0, 52, -50),
            neck: v(0, 48, -38),
            chest: v(0, 42, -26),
            pelvis: v(0, 31, 12),
            leftShoulder: v(4, 34, -34),
            rightShoulder: v(4, 52, -34),
            leftElbow: v(8, 4, -32),
            leftWrist: v(8, 3, -56),
            leftHand: v(8, 3, -64),
            rightElbow: v(10, 76, -32),
            rightWrist: v(16, 100, -30),
            rightHand: v(18, 107, -30),
            leftHip: v(2, 27, 12),
            rightHip: v(2, 35, 12),
            leftKnee: v(2, 23, 53),
            rightKnee: v(4, 31, 53),
            leftAnkle: v(2, 19, 92),
            rightAnkle: v(4, 27, 92),
            leftToe: v(8, 17, 103),
            rightToe: v(10, 25, 103),
          } as PoseJoints,
          [1, 0.05, 0.1]
        ),
        caption: 'Nâng hông cao — đầu, vai, hông, chân thẳng hàng; kéo rốn vào, thở đều',
        durationSec: 2.4,
      },
    ],
    camera: { yaw: 40, pitch: 12, zoom: 0.9 },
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
          [0, 1, 0]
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
          [0, 1, 0]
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
          [0, 0, 1]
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
          [0, 0, 1]
        ),
        caption: 'Đùi song song sàn — dồn lực qua gót, tay không chống gối, thở đều',
        durationSec: 2.4,
      },
    ],
    camera: { yaw: 64, pitch: 6, zoom: 0.94 },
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
            leftWrist: v(12, 50, 34),
            rightWrist: v(-12, 50, 34),
            leftHand: v(11, 48, 41),
            rightHand: v(-11, 48, 41),
            leftHip: v(9, 50, 0),
            leftKnee: v(10, 10, -10),
            leftAnkle: v(10, 6, -49),
            leftToe: v(10, 1, -58),
            rightHip: v(-9, 50, 2),
            rightKnee: v(-11, 48, 44),
            rightAnkle: v(-11, 8, 44),
            rightToe: v(-11, 2, 58),
          } as PoseJoints,
          [0, 0, 1]
        ),
        caption: 'Quỳ gối sau trên đệm — gối trước 90°, thân thẳng, tay đặt lên đùi trước',
        durationSec: 2.0,
      },
      {
        pose: poseFromHelper(
          {
            head: v(0, 111, 6),
            neck: v(0, 97, 6),
            chest: v(0, 83, 6),
            pelvis: v(0, 49, 6),
            leftShoulder: v(17, 85, 6),
            rightShoulder: v(-17, 85, 6),
            leftElbow: v(18, 61, 20),
            rightElbow: v(-18, 61, 20),
            leftWrist: v(12, 49, 40),
            rightWrist: v(-12, 49, 40),
            leftHand: v(11, 47, 47),
            rightHand: v(-11, 47, 47),
            leftHip: v(9, 49, 6),
            leftKnee: v(10, 10, -10),
            leftAnkle: v(10, 6, -49),
            leftToe: v(10, 1, -58),
            rightHip: v(-9, 49, 8),
            rightKnee: v(-11, 48, 44),
            rightAnkle: v(-11, 8, 44),
            rightToe: v(-11, 2, 58),
          } as PoseJoints,
          [0, 0, 1]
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
            rightElbow: v(-17, 4, -48),
            rightWrist: v(-17, 4, -74),
            rightHand: v(-17, 4, -81),
            leftHip: v(9, 10, 12),
            leftKnee: v(10, 13, 54),
            leftAnkle: v(10, 16, 94),
            leftToe: v(10, 24, 102),
            rightHip: v(-9, 10, 12),
            rightKnee: v(-10, 52, 12),
            rightAnkle: v(-10, 52, 52),
            rightToe: v(-10, 58, 58),
          },
          [0, 1, 0]
        ),
        caption: 'Tay phải hạ ra sau đầu — chân trái duỗi thấp, thắt lưng dán sàn',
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
              rightElbow: v(-17, 4, -48),
              rightWrist: v(-17, 4, -74),
              rightHand: v(-17, 4, -81),
              leftHip: v(9, 10, 12),
              leftKnee: v(10, 13, 54),
              leftAnkle: v(10, 16, 94),
              leftToe: v(10, 24, 102),
              rightHip: v(-9, 10, 12),
              rightKnee: v(-10, 52, 12),
              rightAnkle: v(-10, 52, 52),
              rightToe: v(-10, 58, 58),
            },
            [0, 1, 0]
          )
        ),
        caption: 'Đổi bên: tay trái ra sau — chân phải duỗi thấp, bụng vẫn siết chắc',
        durationSec: 2.4,
      },
    ],
    camera: { yaw: 54, pitch: 16, zoom: 0.82 },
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
            rightAnkle: v(-10, 10, -16),
            rightToe: v(-10, 2, -26),
          } as PoseJoints,
          [0, -0.8, -0.6]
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
            leftAnkle: v(10, 10, -16),
            leftToe: v(10, 2, -26),
          } as PoseJoints,
          [0, -0.8, -0.6]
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
            chest: v(0, 26, -26),
            leftElbow: v(32.5, 22, -37),
            rightElbow: v(-32.5, 22, -37),
            leftWrist: v(21, 3, -30),
            rightWrist: v(-21, 3, -30),
          } as PoseJoints,
          [0, -0.8, -0.6]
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
            leftHand: v(20, 105, 31),
            rightShoulder: v(-17, 127, 0),
            rightElbow: v(-8, 104, 12),
            rightWrist: v(16, 108, 22),
            rightHand: v(19, 110, 24),
          },
          [0, 0.04, 1]
        ),
        caption: 'Nửa đầu — tay tập kéo lên 100%, tay kia đè trên cổ tay (bắp tay trước)',
        durationSec: 2.2,
      },
      {
        pose: standing(
          {
            leftElbow: v(20, 99, 2),
            leftWrist: v(20, 97, 25),
            leftHand: v(20, 94, 32),
            rightShoulder: v(-17, 125, 0),
            rightElbow: v(-8, 102, 12),
            rightWrist: v(16, 93, 23),
            rightHand: v(20, 91, 28),
          },
          [0, 0.04, 1]
        ),
        caption: 'Nửa sau — tay kia đỡ dưới cổ tay, tay tập đẩy mạnh xuống 100% (tay sau)',
        durationSec: 2.2,
      },
    ],
    camera: { yaw: 24, pitch: 6, zoom: 1.42, focus: 'chest' },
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
            leftHand: v(20, 2, -18),
            rightHand: v(-20, 2, -18),
            leftHip: v(9, 33, 12),
            rightHip: v(-9, 33, 12),
            leftKnee: v(10, 21, 48),
            rightKnee: v(-10, 21, 48),
            leftAnkle: v(10, 9, 84),
            rightAnkle: v(-10, 9, 84),
            leftToe: v(10, 24, 88),
            rightToe: v(-10, 24, 88),
          } as PoseJoints,
          [0, 0.45, 0.89]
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
            leftHand: v(20, 2, -18),
            rightHand: v(-20, 2, -18),
            leftHip: v(9, 38, 12),
            rightHip: v(-9, 38, 12),
            leftKnee: v(10, 23, 48),
            rightKnee: v(-10, 23, 48),
            leftAnkle: v(10, 9, 84),
            rightAnkle: v(-10, 9, 84),
            leftToe: v(10, 24, 88),
            rightToe: v(-10, 24, 88),
          } as PoseJoints,
          [0, 0.45, 0.89]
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
          [0, 0.5, 0.86]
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
          [0, 0.5, 0.86]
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
            rightAnkle: v(-11, 10, -44),
            rightToe: v(-11, 2, -52),
          },
          [0, 0.03, 1]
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
            leftKnee: v(11, 48, 40),
            leftAnkle: v(11, 8, 36),
            leftToe: v(11, 2, 50),
            rightHip: v(-9, 48, -2),
            rightKnee: v(-10, 6, -2),
            rightAnkle: v(-11, 10, -44),
            rightToe: v(-11, 2, -52),
          },
          [0, 0.03, 1]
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
          [0, 1, 0]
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
          [0, 1, 0]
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
            leftElbow: v(30, 113, 2),
            leftWrist: v(22, 132, 4),
            leftHand: v(11, 142, 3),
            rightElbow: v(-30, 113, 2),
            rightWrist: v(-22, 132, 4),
            rightHand: v(-11, 142, 3),
          },
          [0, 0.02, 1]
        ),
        caption: 'Hiệp 1: Day chậm cơ cắn từ gò má xuống góc hàm — bên căng lâu hơn',
        durationSec: 2.2,
      },
      {
        pose: standing(
          {
            leftElbow: v(33, 133, -2),
            leftWrist: v(26, 157, 1),
            leftHand: v(12, 160, 0),
            rightElbow: v(-33, 133, -2),
            rightWrist: v(-26, 157, 1),
            rightHand: v(-12, 160, 0),
          },
          [0, 0.02, 1]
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
          [0, 0.03, 1]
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
            leftElbow: v(43, 124, 2),
            leftWrist: v(43, 151, 2),
            leftHand: v(43, 158, 2),
            rightElbow: v(-33, 100, 4),
            rightWrist: v(-13, 88, 6),
            rightHand: v(-8, 87, 7),
          },
          [0, 0.02, 1]
        ),
        caption: 'Cẳng tay lên khung cửa ngang vai — khuỷu 90°, vai hạ khỏi tai',
        durationSec: 2.0,
      },
      {
        pose: standing(
          {
            head: v(0, 152, 8),
            neck: v(0, 137, 7),
            chest: v(0, 122, 7),
            pelvis: v(0, 88, 5),
            leftShoulder: v(17, 124, 5),
            leftElbow: v(42, 124, 2),
            leftWrist: v(43, 151, 2),
            leftHand: v(43, 158, 2),
            rightShoulder: v(-17, 123, 7),
            rightElbow: v(-33, 98, 9),
            rightWrist: v(-13, 86, 11),
            rightHand: v(-8, 85, 12),
            leftHip: v(9, 88, 7),
            leftKnee: v(11, 48, 24),
            leftAnkle: v(11, 8, 22),
            leftToe: v(11, 2, 36),
            rightHip: v(-9, 88, 3),
            rightKnee: v(-10, 48, -6),
            rightAnkle: v(-10, 10, -12),
            rightToe: v(-10, 2, 0),
          },
          [0, 0.02, 1]
        ),
        caption: 'Bước một chân qua ngưỡng — xoay nhẹ thân, mở ngực tới ngưỡng căng dễ chịu',
        durationSec: 2.4,
      },
    ],
    camera: { yaw: 30, pitch: 6, zoom: 0.94 },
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
            head: v(-5, 154, -1),
            leftShoulder: v(17, 124, 0),
            leftElbow: v(21, 98, 0),
            leftWrist: v(22, 72, 3),
            leftHand: v(22, 65, 4),
            rightShoulder: v(-17, 124, 0),
            rightElbow: v(-32, 150, -2),
            rightWrist: v(2, 173, -2),
            rightHand: v(14, 168, -1),
          },
          [0, 0.05, 1]
        ),
        caption: 'Hiệp 1: Giãn cổ SCM — nghiêng đầu nhẹ, hạ vai bên đối diện',
        durationSec: 2.2,
      },
      {
        pose: standing(
          {
            leftElbow: v(30, 114, 2),
            leftWrist: v(21, 134, 4),
            leftHand: v(10, 143, 3),
            rightElbow: v(-33, 132, -1),
            rightWrist: v(-25, 156, 1),
            rightHand: v(-12, 159, 0),
          },
          [0, 0.02, 1]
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
          [0, 0.03, 1]
        ),
        caption: 'Hiệp 3: Chin tuck + mở ngực — trượt cằm lùi ngang, ép nhẹ bả vai về sau',
        durationSec: 2.2,
      },
      {
        pose: standing(
          {
            leftElbow: v(27, 122, 2),
            leftWrist: v(19, 151, 5),
            leftHand: v(7, 157, 7),
            rightElbow: v(-27, 122, 2),
            rightWrist: v(-19, 151, 5),
            rightHand: v(-7, 157, 7),
          },
          [0, 0.03, 1]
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
            head: v(0, 11, -51),
            neck: v(0, 13, -39),
            chest: v(0, 16, -28),
            pelvis: v(0, 26, 4),
            leftShoulder: v(17, 14, -32),
            rightShoulder: v(-17, 14, -32),
            leftElbow: v(18, 6, -56),
            rightElbow: v(-18, 6, -56),
            leftWrist: v(18, 5, -82),
            rightWrist: v(-18, 5, -82),
            leftHand: v(16, 4, -90),
            rightHand: v(-16, 4, -90),
            leftHip: v(9, 26, 4),
            rightHip: v(-9, 26, 4),
            leftKnee: v(12, 8, 38),
            rightKnee: v(-12, 8, 38),
            leftAnkle: v(12, 4, 0),
            rightAnkle: v(-12, 4, 0),
            leftToe: v(12, 2, -8),
            rightToe: v(-12, 2, -8),
          } as PoseJoints,
          [0, -0.95, -0.3]
        ),
        caption: 'Hiệp 1 — Child Pose: hông về gót, tay duỗi trước, trán & ngực thả lỏng',
        durationSec: 2.6,
      },
      {
        pose: prone(
          {
            head: v(0, 34, -48),
            neck: v(0, 29, -36),
            chest: v(0, 25, -15),
            leftShoulder: v(17, 30, -28),
            rightShoulder: v(-17, 30, -28),
            leftElbow: v(20, 4, -30),
            rightElbow: v(-20, 4, -30),
            leftWrist: v(18, 4, -56),
            rightWrist: v(-18, 4, -56),
            leftHand: v(18, 3, -64),
            rightHand: v(-18, 3, -64),
          },
          [0, 0.12, 0.99]
        ),
        caption: 'Hiệp 2 — Sphinx/Cobra: cẳng tay dưới vai, mở ngực, hông & chân thả lỏng',
        durationSec: 2.6,
      },
      {
        pose: standing(
          {
            chest: v(0, 126, 0),
            leftShoulder: v(17, 127, -4),
            rightShoulder: v(-17, 127, -4),
            leftElbow: v(32, 106, -8),
            rightElbow: v(-32, 106, -8),
            leftWrist: v(8, 103, -14),
            rightWrist: v(-8, 103, -14),
            leftHand: v(2, 108, -16),
            rightHand: v(-2, 108, -16),
          },
          [0, 0.02, 1]
        ),
        caption: 'Hiệp 3 — Đan tay sau lưng: mở ngực, kéo vai ra sau & xuống, đầu thẳng',
        durationSec: 2.6,
      },
    ],
    camera: { yaw: 54, pitch: 10, zoom: 0.95 },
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
