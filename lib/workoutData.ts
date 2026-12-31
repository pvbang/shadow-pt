import type { DayPlan, ExerciseItem, HabitDefinition, BodyMetricEntry } from './types';

export const DAILY_HABITS: HabitDefinition[] = [
  {
    id: 'water_morning',
    title: 'Uống 300ml nước ấm trước tập sáng',
    detail: 'Kích hoạt nhu động ruột và tăng tỉnh táo trước khi hóp bụng chân không.',
    category: 'Bụng phẳng',
  },
  {
    id: 'fasted_morning',
    title: 'Tập bụng đói buổi sáng',
    detail: 'Giữ dạ dày rỗng hoàn toàn giúp cơ ngang bụng (TVA) rút sâu tối đa.',
    category: 'Bụng phẳng',
  },
  {
    id: 'chew_both_sides',
    title: 'Nhai đều 2 bên hàm',
    detail: 'Phân bổ lực nhai cân bằng, ưu tiên bên má yếu hơn để tránh phì đại lệch cơ cắn.',
    category: 'Lệch mặt',
  },
  {
    id: 'no_chin_rest',
    title: 'Không chống cằm khi ngồi làm việc',
    detail: 'Loại bỏ áp lực xô lệch xương hàm và cơ má trong nhiều giờ liền.',
    category: 'Lệch mặt',
  },
  {
    id: 'sleep_back',
    title: 'Nằm ngửa khi ngủ',
    detail: 'Không đè một bên mặt xuống gối suốt 7-8 tiếng giúp đường viền hàm cân đối.',
    category: 'Lệch mặt',
  },
  {
    id: 'no_liquid_sugar',
    title: 'Cắt đường lỏng / nước ngọt',
    detail: 'Tránh trà sữa, nước ngọt, nước đóng chai để giảm tích mỡ nội tạng và giữ bụng phẳng.',
    category: 'Dinh dưỡng',
  },
  {
    id: 'walk_after_meal',
    title: 'Đi bộ 10 phút sau bữa ăn',
    detail: 'Giảm đường huyết sau ăn, hỗ trợ tiêu hóa và cộng thêm vận động nền (NEAT) đốt mỡ bụng.',
    category: 'Vận động',
  },
  {
    id: 'sleep_7h',
    title: 'Ngủ đủ 7–8 tiếng',
    detail: 'Thiếu ngủ làm cortisol và cơn thèm ăn tăng, khiến mỡ bụng khó giảm và cơ chậm hồi phục.',
    category: 'Phục hồi',
  },
];

// No fake body measurements: the user starts logging real waist/weight data from day 1.
export const DEFAULT_SEED_METRICS: BodyMetricEntry[] = [];

export const MORNING_WARMUP = [
  'Xoay cổ chậm 5 vòng mỗi bên, xoay vai 10 vòng ra sau (30 giây).',
  'Hít thở bụng 5 nhịp: hít mũi 4 giây phình bụng, thở miệng 6 giây xẹp bụng.',
  'Đứng nâng gối nhẹ tại chỗ 20 giây + vươn vai lên trần 10 giây.',
];

export const MORNING_COOLDOWN = [
  'Thở 4-6 năm nhịp để hạ nhịp tim và kích hoạt hệ thần kinh phó giao cảm.',
  'Vươn vai lên trần, xoay nhẹ cổ sang 2 bên, uống 200-300ml nước lọc.',
];

export const EVENING_WARMUP = [
  'Xoay cổ – vai – cổ tay – cổ chân 30 giây mỗi khớp.',
  'Cat-Cow (vòm lưng – ưỡn lưng) 8 nhịp chậm trên thảm.',
  'Squat không tạ 10 nhịp + hít thở bụng sâu 5 nhịp.',
];

export const EVENING_COOLDOWN = [
  'Thở 4-6 năm nhịp, thả lỏng vai và hàm (răng không cắn chặt).',
  'Giãn ngực, lưng và cơ chân 30 giây mỗi vùng; uống nước.',
];

export const WARMUP_COOLDOWN_SECONDS: Record<'morning' | 'evening', number> = {
  morning: 150, // ~90s warm-up + ~60s cool-down
  evening: 240, // ~120s warm-up + ~120s cool-down
};

// Master Exercise Library (canonical IDs so custom YouTube URLs persist across days)
const EX = {
  stomachVacuum: (sets = 4, holdSeconds = 25, suffix = ''): ExerciseItem => ({
    id: 'stomach-vacuum',
    nameVi: suffix ? `Hóp bụng chân không (${suffix})` : 'Hóp bụng chân không',
    nameEn: 'Stomach Vacuum',
    muscleGroup: 'Cơ lõi sâu (Transverse Abdominis)',
    priority: 1,
    priorityLabel: 'Ưu tiên 1 · Phẳng bụng',
    method: 'yielding',
    holdSeconds,
    sets,
    restSeconds: 20,
    hackCue:
      'Thở cạn sạch từng giọt khí ra ngoài rồi rút rốn áp sát về phía cột sống và hơi kéo lên dưới khung sườn.',
    mistakes: [
      'Nín thở khi vẫn còn khí trong phổi làm bụng chỉ gồng cứng chứ không rút gọn vào trong.',
      'Gù vai hoặc rụt cổ theo phản xạ thay vì giữ lưng thẳng thả lỏng.',
    ],
    steps: [
      'Đứng thẳng hoặc chống tay lên bàn/gối (tư thế 4 điểm cho người mới).',
      'Hít sâu bằng mũi, sau đó thở mạnh sạch hoàn toàn khí ra bằng miệng.',
      'Khóa hơi và kéo rốn rút sâu hết cỡ về phía xương sống như đang mặc quần chật.',
      'Giữ căng tĩnh trong suốt thời gian đếm, thả lỏng từ từ rồi hít thở bình thường khi nghỉ.',
    ],
    poseKey: 'stomach-vacuum',
    youtubeQueryEn: 'stomach vacuum exercise proper form tutorial',
    youtubeQueryVi: 'hướng dẫn tập stomach vacuum hóp bụng chân không chuẩn',
    defaultVideoId: 'j9wLVOBpNjc',
    videoTitle: 'Fraser Wilson — How To Stomach Vacuum',
    benefit:
      'Huấn luyện trực tiếp cơ ngang bụng (TVA) — lớp cơ nịt bụng bên trong giúp thành bụng phẳng và gọn hơn khi thả lỏng.',
    breathingCue: 'Thở ra kiệt khí trước khi hóp; giữ hơi rỗng, không nín khi phổi còn căng.',
  }),

  rkcPlank: (sets = 3, holdSeconds = 25, isMaxHold = false): ExerciseItem => ({
    id: isMaxHold ? 'rkc-plank-max' : 'rkc-plank',
    nameVi: isMaxHold
      ? 'Plank siết cực đại (Kiểm tra kỷ lục cá nhân)'
      : 'Plank siết cực đại',
    nameEn: isMaxHold ? 'RKC Plank — Max Hold Test' : 'RKC Plank',
    muscleGroup: 'Toàn bộ cơ lõi, bụng dưới & mông',
    priority: 1,
    priorityLabel: 'Ưu tiên 1 · Phẳng bụng & EPOC',
    method: 'overcoming',
    holdSeconds,
    sets,
    restSeconds: isMaxHold ? 60 : 30,
    isMaxHold,
    hackCue:
      'Chủ động kéo cùi chỏ về phía mũi chân và kéo mũi chân về phía cùi chỏ (không dịch chuyển thật) đồng thời siết cứng mông 100%.',
    mistakes: [
      'Thả lỏng mông làm võng thắt lưng khiến áp lực dồn vào cột sống.',
      'Giữ hời hợt như plank thường — RKC đúng kỹ thuật phải run cơ lõi ngay giây thứ 10.',
    ],
    steps: [
      'Chống cẳng tay xuống sàn, nắm chặt 2 bàn tay (không đan tay vào nhau), cùi chỏ đặt hơi trước vai 3cm.',
      'Cuộn xương chậu ra sau (posterior pelvic tilt), siết cứng cơ đùi trước và cơ mông hết lực.',
      'Tạo lực kéo tưởng tượng giữa cùi chỏ và mũi chân để nén toàn bộ thành bụng.',
      'Thở ngắn nông có kiểm soát (thở rít qua kẽ răng) trong khi vẫn duy trì độ gồng cực đại.',
    ],
    poseKey: 'rkc-plank',
    youtubeQueryEn: 'RKC plank technique proper form hardstyle',
    youtubeQueryVi: 'hướng dẫn tập RKC plank siết bụng cực đại',
    defaultVideoId: 'w_KhpjMWVNM',
    videoTitle: 'Zack Henderson — The RKC Plank ("Hardstyle")',
    benefit:
      'Gồng tối đa toàn bộ cơ lõi tạo căng cơ cao khiến cơ thể đốt năng lượng thêm sau tập (EPOC) và tăng độ chắc thành bụng.',
    breathingCue: 'Thở ngắn qua kẽ răng, giữ bụng vẫn siết cứng — tuyệt đối không nín thở lâu.',
  }),

  legHold45: (sets = 3, holdSeconds = 30): ExerciseItem => ({
    id: 'leg-hold-45',
    nameVi: 'Nằm giữ 2 chân góc 45 độ',
    nameEn: '45-Degree Leg Hold',
    muscleGroup: 'Bụng dưới & cơ gập hông',
    priority: 1,
    priorityLabel: 'Ưu tiên 1 · Siết bụng dưới',
    method: 'yielding',
    holdSeconds,
    sets,
    restSeconds: 25,
    hackCue:
      'Ép chặt thắt lưng dính bệt xuống mặt sàn đến mức không thể luồn tờ giấy qua, duỗi thẳng mũi chân và khóa gối.',
    mistakes: [
      'Để hở khe dưới thắt lưng (võng lưng) gây đau lưng dưới và mất lực vào bụng.',
      'Đưa chân quá cao (trên 60 độ) khiến bụng dưới không còn chịu tải thực sự.',
    ],
    steps: [
      'Nằm ngửa trên sàn, 2 tay duỗi dọc thân người hoặc đặt nhẹ dưới mép mông để giữ ổn định.',
      'Hơi nhấc đầu và bả vai lên khỏi sàn, mắt nhìn về mũi chân để cuộn xương chậu.',
      'Nâng 2 chân duỗi thẳng khép sát nhau lên góc khoảng 45 độ (hạ thấp hơn nếu muốn nặng hơn).',
      'Giữ cứng bụng dưới, thở đều và tuyệt đối không để lưng dưới nhấc khỏi sàn.',
    ],
    poseKey: 'leg-hold-45',
    youtubeQueryEn: 'hollow leg hold 45 degree lower abs isometric',
    youtubeQueryVi: 'bài tập nằm giữ chân 45 độ siết bụng dưới không võng lưng',
    defaultVideoId: 'fqzMd87uNTI',
    videoTitle: 'Bobby Maximus — Leg Raise Hold (How To)',
    benefit:
      'Tạo căng liên tục cho bụng dưới và cơ gập hông ở góc 45° — vùng mỡ bụng dưới cứng đầu nhất — mà không cần gập bụng ồn ào.',
    breathingCue: 'Thở đều, thở ra nhẹ khi bụng căng nhất; không nín thở.',
  }),

  facialMorningCombo: (): ExerciseItem => ({
    id: 'facial-morning-combo',
    nameVi: 'Combo Cân Bằng Lệch Mặt Sáng',
    nameEn: 'Morning Facial Symmetry Protocol (SCM + Chin Tucks + Masseter + Cheek Lifter)',
    muscleGroup: 'Cơ cổ SCM, cơ cắn (Masseter), cơ má & trục cổ',
    priority: 3,
    priorityLabel: 'Ưu tiên 3 · Cải thiện lệch mặt',
    method: 'facial',
    holdSeconds: 75,
    sets: 4,
    restSeconds: 10,
    isFacial: true,
    facialVariant: 'morning',
    hackCue:
      'Giữ toàn bộ mặt lưỡi áp sát vòm miệng trên (không đẩy vào răng cửa), thả lỏng hoàn toàn khớp hàm khi giãn cổ và nhả cơ cắn.',
    mistakes: [
      'Ấn quá mạnh vào khớp thái dương hàm gây đau nhức thay vì day tròn sâu chậm.',
      'Nhăn trán hoặc nheo mắt khi nâng cơ má làm tạo nếp nhăn thừa.',
    ],
    steps: [
      'Hiệp 1 (SCM Neck Stretch): Nghiêng đầu và xoay nhẹ cằm lên trên để kéo giãn cơ ức-đòn-chũm bên căng 40s, bên còn lại 30s.',
      'Hiệp 2 (Chin Tucks): Đứng tựa lưng vào tường, trượt ngang cằm lùi về sau tạo nọng nhẹ để chỉnh thẳng trục đốt sống cổ.',
      'Hiệp 3 (Masseter Release): Dùng 2 đốt ngón tay ấn xoay tròn chậm vùng cơ cắn gần góc hàm bên to/căng kết hợp há miệng nhẹ.',
      'Hiệp 4 (Cheek Lifter & Tongue Posture): Nâng nhẹ gò má bên yếu hơn giữ tĩnh 5s/nhịp, đặt toàn bộ lưỡi lên vòm miệng.',
    ],
    poseKey: 'facial-combo',
    youtubeQueryEn: 'fix facial asymmetry SCM stretch chin tucks masseter release',
    youtubeQueryVi: 'bài tập cải thiện lệch mặt giãn cơ cổ nhả cơ cắn chin tucks',
    defaultVideoId: 'oJIk2PyukjY',
    videoTitle: 'HisDream — The Ultimate All-in-One Face Fix Routine (5 phút)',
    benefit:
      'Nhả cơ cổ – cơ cắn đang co kéo lệch và kích hoạt bên má yếu hơn, kết hợp tư thế lưỡi chuẩn để đường viền hàm cân hơn theo thời gian.',
    breathingCue: 'Thở ra dài 6 giây mỗi lần giãn cơ cổ; khi day cơ cắn giữ hàm hơi mở và thở đều.',
  }),

  facialEveningTmj: (): ExerciseItem => ({
    id: 'facial-evening-tmj',
    nameVi: 'Thả lỏng cơ hàm & Lệch mặt buổi tối',
    nameEn: 'Evening TMJ Relaxation & Facial Reset',
    muscleGroup: 'Cơ cắn (Masseter), cơ thái dương & khớp hàm',
    priority: 3,
    priorityLabel: 'Ưu tiên 3 · Cải thiện lệch mặt',
    method: 'facial',
    holdSeconds: 60,
    sets: 3,
    restSeconds: 10,
    isFacial: true,
    facialVariant: 'evening',
    hackCue:
      'Để hàm trên và hàm dưới tách nhẹ 2mm (không cắn chặt răng), thở ra dài 6 giây để hệ thần kinh xả toàn bộ căng cơ hàm trước khi ngủ.',
    mistakes: [
      'Day quá nhanh và hời hợt trên bề mặt da mà không chạm tới bó cơ cắn bên dưới.',
      'Cúi đầu nhìn điện thoại ngay sau khi giãn cơ cổ làm mất tác dụng chỉnh trục.',
    ],
    steps: [
      'Hiệp 1: Massage chậm cơ cắn từ xương gò má vuốt xuống góc hàm, tập trung lâu hơn ở bên hàm căng.',
      'Hiệp 2: Xoa dịu cơ thái dương (vùng trên tai) bằng đầu ngón tay theo vòng tròn nhỏ để giảm nghiến răng khi ngủ.',
      'Hiệp 3: Giữ 3 nhịp Chin Tuck nhẹ trên giường, đặt lưỡi lên vòm miệng và chốt tư thế nằm ngửa.',
    ],
    poseKey: 'tmj-relax',
    youtubeQueryEn: 'TMJ masseter release relaxation massage before sleep',
    youtubeQueryVi: 'massage nhả cơ cắn giảm lệch mặt thư giãn khớp hàm trước khi ngủ',
    defaultVideoId: 'glACOuj9voA',
    videoTitle: 'Massage Sloth — Myofascial release for TMJ / jaw pain',
    benefit:
      'Giảm căng cơ cắn – cơ thái dương tích tụ sau cả ngày làm việc, hạn chế nghiến răng ban đêm và giúp mặt thư giãn đều hai bên khi ngủ.',
    breathingCue: 'Mỗi lượt miết thở ra thật dài bằng miệng, thả lỏng quai hàm.',
  }),

  facialDeepCombo: (): ExerciseItem => ({
    id: 'facial-deep-combo',
    nameVi: 'Combo Cải thiện lệch mặt chuyên sâu',
    nameEn: 'Deep Facial Symmetry & Posture Alignment',
    muscleGroup: 'Cơ cổ SCM, cơ cắn, cơ nâng má & tư thế lưỡi',
    priority: 3,
    priorityLabel: 'Ưu tiên 3 · Cải thiện lệch mặt',
    method: 'facial',
    holdSeconds: 60,
    sets: 5,
    restSeconds: 15,
    isFacial: true,
    facialVariant: 'deep',
    hackCue:
      'Soi gương giữ hai vai ngang bằng tuyệt đối khi tập — lệch vai và lệch cổ chính là gốc rễ khiến khuôn mặt mất cân xứng.',
    mistakes: [
      'Tập đối xứng hời hợt mà không dành thời gian gấp đôi cho việc nhả bên cứng và kích hoạt bên yếu.',
      'Gồng cổ trước khi thực hiện Chin Tucks thay vì kéo dài gáy lên trần.',
    ],
    steps: [
      'Hiệp 1-2: Kéo giãn sâu cơ cổ SCM và cơ thang trên (ưu tiên bên cổ nghiêng/cứng hơn).',
      'Hiệp 3: Nhả sâu cơ cắn (Masseter Release) bằng lực ngón cái từ ngoài má hoặc đốt ngón tay.',
      'Hiệp 4: Giữ tĩnh Chin Tuck áp gáy sát tường kết hợp xoay nhẹ bả vai ra sau.',
      'Hiệp 5: Kích hoạt nâng cơ má tập trung bên mặt yếu hơn và kiểm tra đặt lưỡi chuẩn.',
    ],
    poseKey: 'facial-combo',
    youtubeQueryEn: 'deep facial asymmetry correction routine neck posture masseter',
    youtubeQueryVi: 'lộ trình tập cải thiện lệch mặt chuyên sâu tại nhà',
    defaultVideoId: 'NFSXQtDF5tE',
    videoTitle: 'Oscar Patel — I Spent 175 Days Fixing My Asymmetry (4-Step Guide)',
    benefit:
      'Buổi tổng hợp cuối tuần xử lý đồng thời trục cổ, cơ cắn và cơ má — 3 yếu tố hay gây lệch mặt nhất.',
    breathingCue: 'Thở sâu bằng mũi, thở ra dài khi giãn; tránh nghiến răng trong suốt bài.',
  }),

  bottomPushup: (sets = 4, holdSeconds = 25): ExerciseItem => ({
    id: 'bottom-pushup-hold',
    nameVi: 'Giữ chống đẩy cách sàn 3cm',
    nameEn: 'Bottom Push-Up Isometric Hold',
    muscleGroup: 'Ngực (Chest), Vai trước & Tay sau',
    priority: 2,
    priorityLabel: 'Ưu tiên 2 · Thân trên rõ nét',
    method: 'yielding',
    holdSeconds,
    sets,
    restSeconds: 40,
    hackCue:
      'Giữ ngực cách mặt sàn đúng 3cm đồng thời ép 2 lòng bàn tay như muốn kéo tụ lại vào giữa sàn để cơ ngực cháy rực.',
    mistakes: [
      'Banh khuỷu tay vuông góc 90 độ gây đau khớp vai — hãy khép khuỷu tay góc 45 độ.',
      'Để hông xệ xuống chạm sàn hoặc đẩy mông quá cao làm giảm tải lên cơ ngực.',
    ],
    steps: [
      'Vào tư thế chống đẩy chuẩn, hai tay rộng hơn vai một chút, thân người thành đường thẳng cứng.',
      'Hạ người chậm trong 3 giây cho đến khi ngực chỉ cách sàn khoảng 3cm (không chạm sàn).',
      'Giữ yên vị trí thấp nhất, chủ động nén ngực vào trong và siết bụng cứng.',
      'Khi hết giờ, đẩy nhẹ hoặc hạ gối nghỉ hết 40 giây trước hiệp kế tiếp.',
    ],
    poseKey: 'bottom-pushup',
    youtubeQueryEn: 'bottom push up isometric hold chest tension calisthenics',
    youtubeQueryVi: 'hướng dẫn giữ chống đẩy tĩnh sát sàn isometric push up',
    defaultVideoId: '3xH7iY0-xmc',
    videoTitle: 'Beautiful Strength Fitness — An Effective Isometric Push-Up for Building Your Chest',
    benefit:
      'Giữ ngực ở vùng căng dài nhất (bottom range) với thời gian dưới tải cao tạo kích thích tăng cơ ngực, vai trước và tay sau mà không cần tạ.',
    breathingCue: 'Thở đều từng nhịp ngắn, giữ bụng siết cứng để bảo vệ thắt lưng.',
  }),

  prayerPress: (sets = 3, holdSeconds = 20): ExerciseItem => ({
    id: 'isometric-prayer-press',
    nameVi: 'Ép lòng bàn tay gồng ngực tối đa',
    nameEn: 'Isometric Prayer Press',
    muscleGroup: 'Ngực giữa & Ngực trong (Inner Chest)',
    priority: 2,
    priorityLabel: 'Ưu tiên 2 · Thân trên rõ nét',
    method: 'overcoming',
    holdSeconds,
    sets,
    restSeconds: 30,
    hackCue:
      'Hạ thấp vai tránh nhún cổ, ép chặt gốc hai lòng bàn tay vào nhau bằng 100% sức lực như muốn nghiền nát một quả óc chó giữa ngực.',
    mistakes: [
      'Nhún vai lên sát tai làm lực ăn hết vào cơ cầu vai thay vì cơ ngực.',
      'Ép bằng các đầu ngón tay thay vì phần gốc lòng bàn tay.',
    ],
    steps: [
      'Đứng thẳng hoặc quỳ gối, chắp 2 lòng bàn tay trước giữa ngực, cẳng tay song song mặt sàn.',
      'Hạ bả vai xuống, hơi ưỡn nhẹ lồng ngực để mở đường sợi cơ ngực.',
      'Tăng lực ép hai bàn tay vào nhau từ 50% lên 100% sức tối đa trong 2 giây đầu.',
      'Duy trì lực ép kịch trần kèm thở đều ngắn trong suốt 20 giây.',
    ],
    poseKey: 'prayer-press',
    youtubeQueryEn: 'isometric prayer press chest squeeze workout no equipment',
    youtubeQueryVi: 'bài tập ép lòng bàn tay gồng cơ ngực isometric prayer press',
    defaultVideoId: '3MR2QWZU9Ao',
    videoTitle: 'Pearman Fitness — How to Pump Up The Chest: Isometric Chest Exercises',
    benefit:
      'Tạo lực kháng đối kháng tối đa ngay giữa ngực mà không cần dụng cụ — bơm máu và kích thích ngực giữa rất nhanh.',
    breathingCue: 'Thở ra đều qua miệng khi đang ép 100%, không nín thở lâu.',
  }),

  supineElbowPress: (sets = 4, holdSeconds = 25): ExerciseItem => ({
    id: 'supine-floor-elbow-press',
    nameVi: 'Nằm ngửa ấn cùi chỏ nâng lưng',
    nameEn: 'Supine Floor Elbow Press / Back Widow Hold',
    muscleGroup: 'Lưng trên, Xô & Vai sau (Upper Back)',
    priority: 2,
    priorityLabel: 'Ưu tiên 2 · Thân trên rõ nét',
    method: 'overcoming',
    holdSeconds,
    sets,
    restSeconds: 35,
    hackCue:
      'Đâm mạnh 2 cùi chỏ thẳng xuống mặt sàn và kẹp chặt hai xương bả vai vào nhau như đang kẹp một cây bút ở giữa lưng.',
    mistakes: [
      'Dùng lực bụng gập người lên thay vì dùng cùi chỏ đẩy lồng ngực lên trần.',
      'Ngửa cổ quá mức hoặc ấn đầu xuống sàn gây căng gáy.',
    ],
    steps: [
      'Nằm ngửa trên thảm/sàn, co nhẹ đầu gối, đặt 2 cùi chỏ sang ngang góc 45 độ so với thân.',
      'Nắm hờ bàn tay hướng lên trần, ấn mạnh 2 cùi chỏ xuống sàn để nhấc phần lưng trên và bả vai khỏi sàn.',
      'Ép chặt hai bả vai sát vào cột sống, giữ ngực mở cao ở điểm đỉnh.',
      'Duy trì lực ấn cùi chỏ liên tục vào sàn trong suốt thời gian giữ.',
    ],
    poseKey: 'supine-elbow-press',
    youtubeQueryEn: 'back widow exercise supine floor elbow press isometric back',
    youtubeQueryVi: 'bài tập lưng tại nhà không dụng cụ back widow ấn cùi chỏ xuống sàn',
    defaultVideoId: 'ep6MsYPCKuc',
    videoTitle: 'Brian Moyle Fitness — How to do the Back Widow',
    benefit:
      'Không cần xà đơn vẫn dựng dày lưng trên, xô và vai sau — giúp thân trên có chiều rộng chữ V và tư thế đỡ gù.',
    breathingCue: 'Thở ra khi ấn cùi chỏ nâng ngực, hít vào nhẹ khi giữ ổn định.',
  }),

  selfResistedBicep: (sets = 3, holdSeconds = 15): ExerciseItem => ({
    id: 'self-resisted-bicep-curl',
    nameVi: 'Tự kháng lực gồng bắp tay góc 90 độ',
    nameEn: 'Self-Resisted Isometric Bicep Curl',
    muscleGroup: 'Bắp tay trước (Biceps)',
    priority: 2,
    priorityLabel: 'Ưu tiên 2 · Bắp tay không tạ',
    method: 'overcoming',
    holdSeconds,
    sets,
    restSeconds: 20,
    perSide: true,
    hackCue:
      'Khóa chặt cùi chỏ tay tập áp sát mạn sườn, xoay ngửa cổ tay hết cỡ rồi gồng kéo lên bằng 100% lực trong khi tay kia đè cứng lại không cho nhúc nhích.',
    mistakes: [
      'Đưa cùi chỏ lao về trước làm cơ vai trước gánh hộ lực của bắp tay.',
      'Chỉ đè hời hợt 40-50% sức — bài tự kháng lực chỉ hiệu quả khi bạn ép thật sự hết lực.',
    ],
    steps: [
      'Đứng thẳng, gập tay tập tạo góc đúng 90 độ, lòng bàn tay ngửa hoàn toàn lên trên.',
      'Đặt lòng bàn tay còn lại úp lên cổ tay (hoặc nắm chặt cổ tay) của tay đang tập.',
      'Tay tập gồng kéo lên hết sức, tay còn lại đè ngược xuống cân bằng lực để giữ đứng yên ở góc 90 độ.',
      'Gồng căng 100% trong 15 giây mỗi tay (luân phiên Tay Trái -> Tay Phải theo hiệu lệnh đồng hồ).',
    ],
    poseKey: 'bicep-self-resist',
    youtubeQueryEn: 'self resisted isometric bicep curl no equipment max tension',
    youtubeQueryVi: 'tập bắp tay trước tại nhà không tạ tự kháng lực isometric bicep',
    defaultVideoId: '3LixnZr0YKo',
    videoTitle: 'Nutracheck — Self resisted Bicep Curls',
    benefit:
      'Tự tạo kháng lực 100% giúp bắp tay trước căng tối đa ở góc 90° — kích thích tăng cơ mà không cần tạ hay dây kháng lực.',
    breathingCue: 'Thở ngắn đều qua miệng, giữ thân người cố định không rung lắc.',
  }),

  hollowBody: (sets = 3, holdSeconds = 30): ExerciseItem => ({
    id: 'hollow-body-hold',
    nameVi: 'Giữ thân hình quả chuối',
    nameEn: 'Hollow Body Hold',
    muscleGroup: 'Bụng trên, Bụng dưới & Cơ lõi sâu',
    priority: 1,
    priorityLabel: 'Ưu tiên 1 · Phẳng bụng & 6 múi',
    method: 'yielding',
    holdSeconds,
    sets,
    restSeconds: 30,
    hackCue:
      'Dán chết toàn bộ thắt lưng xuống sàn, rút rốn sâu vào trong và kéo xương sườn hướng xuống phía xương chậu.',
    mistakes: [
      'Hạ chân quá thấp vượt sức làm thắt lưng bị cong vồng khỏi sàn.',
      'Gồng cổ ngẩng cằm thay vì nhấc hẳn hai bả vai lên bằng lực cơ bụng.',
    ],
    steps: [
      'Nằm ngửa, ép sát thắt lưng xuống sàn bằng cách cuộn xương chậu.',
      'Nhấc vai, đầu và 2 chân duỗi thẳng lên khỏi sàn tạo dáng cong nhẹ hình quả chuối.',
      'Duỗi 2 tay qua đầu (hoặc đặt dọc thân nếu cần giảm nhẹ độ khó để giữ lưng dính sàn).',
      'Khóa chặt cơ bụng, giữ im toàn thân và thở đều đặn.',
    ],
    poseKey: 'hollow-body',
    youtubeQueryEn: 'hollow body hold proper form gymnastics core',
    youtubeQueryVi: 'hướng dẫn tập hollow body hold giữ thân hình quả chuối chuẩn',
    defaultVideoId: 'hf00_b2sRdc',
    videoTitle: "Men's Health — How to Perfect Your Hollow Hold (Form Check)",
    benefit:
      'Khóa toàn bộ cơ bụng trước – bụng dưới trong một đường cong căng liên tục, nền tảng để lộ 6 múi khi mỡ giảm.',
    breathingCue: 'Thở nông đều, giữ bụng vẫn gồng chặt; tránh nín thở.',
  }),

  pseudoPlancheLean: (sets = 4, holdSeconds = 25): ExerciseItem => ({
    id: 'pseudo-planche-lean',
    nameVi: 'Chống tay đổ người về trước siết vai & ngực trên',
    nameEn: 'Pseudo-Planche Lean Hold',
    muscleGroup: 'Vai trước (Front Delts), Ngực trên & Bắp tay',
    priority: 2,
    priorityLabel: 'Ưu tiên 2 · Vai & Thân trên',
    method: 'yielding',
    holdSeconds,
    sets,
    restSeconds: 40,
    hackCue:
      'Khóa thẳng 2 cùi chỏ, đẩy căng bả vai về trước (protraction) và đổ vai vượt qua cổ tay càng xa càng tốt trong giới hạn an toàn.',
    mistakes: [
      'Chùng khuỷu tay hoặc sụp hai bả vai vào nhau khiến mất áp lực vào vai trước.',
      'Xoay mũi bàn tay thẳng về trước gây quá tải cổ tay — hãy xoay mũi tay chếch ra ngoài 45 độ.',
    ],
    steps: [
      'Vào tư thế chống tay thẳng (high plank), xoay mũi bàn tay chếch ra ngoài 45 độ để bảo vệ cổ tay.',
      'Khóa cứng khuỷu tay, đẩy lưng trên hơi gù tròn (mở rộng bả vai) và siết chặt mông.',
      'Kiễng mũi chân đổ toàn bộ trọng tâm vai vượt về phía trước vượt qua đường cổ tay.',
      'Giữ yên điểm đổ mà vai và ngực trên rung căng mạnh nhất.',
    ],
    poseKey: 'pseudo-planche',
    youtubeQueryEn: 'planche lean proper form shoulders calisthenics isometric',
    youtubeQueryVi: 'hướng dẫn tập planche lean đổ người siết vai ngực trên',
    defaultVideoId: 'wKV5zVJTYBo',
    videoTitle: 'Vitality — How To Planche Lean Correctly (Beginner Tutorial)',
    benefit:
      'Dồn gần như toàn bộ trọng lượng cơ thể lên vai trước và ngực trên, giúp vai tròn căng và tạo nền cho các động tác calisthenics nâng cao.',
    breathingCue: 'Thở đều, siết bụng và mông để thân người không võng; dừng lại nếu cổ tay đau nhói.',
  }),

  pikeHold: (sets = 3, holdSeconds = 25): ExerciseItem => ({
    id: 'pike-isometric-hold',
    nameVi: 'Giữ tĩnh chữ V ngược ép vai',
    nameEn: 'Pike Isometric Hold',
    muscleGroup: 'Cơ vai (Shoulders) & Tay sau',
    priority: 2,
    priorityLabel: 'Ưu tiên 2 · Vai rõ nét',
    method: 'yielding',
    holdSeconds,
    sets,
    restSeconds: 35,
    hackCue:
      'Hạ nhẹ đỉnh đầu xuống gần sàn (gập nhẹ khuỷu tay 20-30 độ) và đẩy trọng lượng dồn thẳng xuống trục hai vai.',
    mistakes: [
      'Đứng tay và chân quá xa nhau làm tư thế biến thành plank cao thay vì chữ V ngược.',
      'Ngẩng đầu nhìn tay làm gãy trục cổ — hãy nhìn về phía mũi chân.',
    ],
    steps: [
      'Từ tư thế chống đẩy, đi bộ hai chân tiến sát về phía tay để đẩy hông lên cao thành chữ V ngược.',
      'Kiễng cao gót chân để dồn tối đa trọng lượng cơ thể về phía đôi vai.',
      'Gập khuỷu tay nhẹ đưa trán hạ xuống gần điểm phía trước 2 bàn tay (tạo tam giác đều).',
      'Giữ tĩnh vị trí chịu tải nặng nhất của vai trong 25 giây.',
    ],
    poseKey: 'pike-hold',
    youtubeQueryEn: 'pike push up isometric hold shoulder workout calisthenics',
    youtubeQueryVi: 'hướng dẫn tập pike push up hold ép vai không dụng cụ',
    defaultVideoId: 'lIZ_C4VJnmc',
    videoTitle: 'Chris Calisthenics — How to Master the Pike Pushup (Tutorial + Progressions)',
    benefit:
      'Tập trung tải lên cơ vai giữa – vai trước và tay sau — yếu tố tạo bờ vai rộng, săn chắc mà không cần tạ đẩy vai.',
    breathingCue: 'Thở đều, không nín; nếu cổ vai căng quá hãy nâng đầu về giữa hai tay để giảm tải.',
  }),

  proneYtw: (sets = 3, holdSeconds = 30): ExerciseItem => ({
    id: 'prone-ytw-hold',
    nameVi: 'Nằm sấp giữ tay Y-T-W siết lưng & vai sau',
    nameEn: 'Prone Y-T-W Isometric Hold',
    muscleGroup: 'Lưng giữa, Vai sau (Rear Delts) & Dựng sống',
    priority: 2,
    priorityLabel: 'Ưu tiên 2 · Lưng & Vai sau',
    method: 'yielding',
    holdSeconds,
    sets,
    restSeconds: 30,
    hackCue:
      'Hướng ngón cái lên trần, nhấc ngực rời sàn 5cm và xoay nhẹ vai ra sau; mỗi 10 giây chuyển mượt từ chữ Y -> T -> W mà không hạ tay xuống sàn.',
    mistakes: [
      'Ngẩng đầu nhìn thẳng về trước gây mỏi gáy — hãy giữ mắt nhìn xuống sàn.',
      'Nhún vai lên gần tai thay vì kéo bả vai xuống hướng về túi quần sau.',
    ],
    steps: [
      'Nằm sấp trên sàn, 2 chân duỗi thẳng ép nhẹ mũi chân xuống sàn, siết nhẹ mông.',
      '10 giây đầu: Đưa 2 tay chếch lên thành chữ Y, ngón cái chỉ lên trần, nhấc cao hết cỡ.',
      '10 giây giữa: Kéo 2 tay dang ngang thành chữ T, ép chặt vai sau và lưng giữa.',
      '10 giây cuối: Co khuỷu tay kéo sát thân thành chữ W, vắt kiệt bả vai vào nhau.',
    ],
    poseKey: 'prone-ytw',
    youtubeQueryEn: 'prone Y T W isometric hold upper back rear delts',
    youtubeQueryVi: 'bài tập nằm sấp Y T W siết lưng giữa vai sau tại nhà',
    defaultVideoId: 'QdGTI4Lshg4',
    videoTitle: 'The Active Life — Prone Y T W',
    benefit:
      'Đánh thức nhóm cơ lưng giữa và vai sau thường bị bỏ quên, kéo vai về sau – mở ngực và giảm gù lưng do ngồi nhiều.',
    breathingCue: 'Thở ra khi nhấc tay lên, hít vào khi chuyển dáng tay; giữ cổ dài thả lỏng.',
  }),

  selfResistedHammer: (sets = 3, holdSeconds = 15): ExerciseItem => ({
    id: 'self-resisted-hammer-hold',
    nameVi: 'Tự kháng lực tay cẳng tay & bắp tay kiểu búa',
    nameEn: 'Towel-less Self-Resisted Hammer Hold',
    muscleGroup: 'Cơ cánh tay quay (Brachialis), Cẳng tay & Bắp tay',
    priority: 2,
    priorityLabel: 'Ưu tiên 2 · Bắp tay dày hơn',
    method: 'overcoming',
    holdSeconds,
    sets,
    restSeconds: 20,
    perSide: true,
    hackCue:
      'Giữ nắm đấm dựng dọc kiểu cầm búa (ngón cái hướng lên trên), kéo mạnh lên 100% trong khi bàn tay kia khóa chặt cạnh trên của nắm đấm.',
    mistakes: [
      'Bẻ gập cổ tay làm mất lực truyền vào cơ cẳng tay và cơ brachialis.',
      'Nín thở quá lâu gây đỏ mặt — hãy thở ra đều ngắn qua miệng.',
    ],
    steps: [
      'Đứng thẳng, gập khuỷu tay tập góc 90 độ sát sườn, nắm chặt tay sao cho ngón cái hướng lên trên (kiểu búa).',
      'Đặt bàn tay còn lại chụp lên phần nắm đấm và cổ tay trên của tay tập.',
      'Gồng tay tập kéo dựng lên tối đa đồng thời tay trên đè cứng xuống không cho dịch chuyển.',
      'Giữ 100% căng cơ trong 15 giây rồi đổi bên theo hiệu lệnh đồng hồ.',
    ],
    poseKey: 'hammer-self-resist',
    youtubeQueryEn: 'self resisted isometric hammer curl forearms biceps no equipment',
    youtubeQueryVi: 'tập bắp tay cẳng tay không tạ tự kháng lực hammer hold',
    defaultVideoId: 'Pq3AQn3Q4oY',
    videoTitle: 'Tommy P Fitness — Self Resistance Hammer Curl',
    benefit:
      'Góc cầm búa đánh trực diện cơ brachialis nằm dưới bắp tay, giúp cánh tay trông dày và đầy đặn hơn cả khi không có tạ.',
    breathingCue: 'Thở ngắn đều, giữ cổ tay thẳng và thân người không lắc.',
  }),

  vSitHold: (sets = 3, holdSeconds = 25): ExerciseItem => ({
    id: 'v-sit-isometric-hold',
    nameVi: 'Giữ bụng chữ V',
    nameEn: 'V-Sit Isometric Hold',
    muscleGroup: 'Bụng 6 múi (Rectus Abdominis) & Cơ lõi',
    priority: 4,
    priorityLabel: 'Ưu tiên 4 · Bụng 6 múi',
    method: 'yielding',
    holdSeconds,
    sets,
    restSeconds: 30,
    hackCue:
      'Giữ ngực mở thẳng lưng (không còng tròn lưng dưới), rút sâu rốn vào trong và duỗi mũi chân để 6 múi bụng phải gánh toàn bộ trọng lượng.',
    mistakes: [
      'Gù cong lưng dưới quá mức làm lực dồn vào xương cụt gây khó chịu.',
      'Nín thở làm nhanh hụt sức sau 10 giây.',
    ],
    steps: [
      'Ngồi trên sàn, đặt nhẹ tay ra sau hông để lấy thăng bằng ban đầu.',
      'Ngả thân trên ra sau góc 45 độ, đồng thời nâng hai chân khép sát lên tạo hình chữ V.',
      'Khi đã vững, duỗi thẳng 2 tay song song mặt sàn ngang tầm đầu gối.',
      'Siết chặt toàn bộ múi bụng, giữ tư thế thăng bằng tĩnh trong 25 giây.',
    ],
    poseKey: 'v-sit',
    youtubeQueryEn: 'V sit isometric hold abs proper form',
    youtubeQueryVi: 'hướng dẫn tập V-sit giữ bụng chữ V lên 6 múi',
    defaultVideoId: 'aY6MbBH5lw4',
    videoTitle: 'Urbacise — V-sit Hold Exercise (How to Tutorial)',
    benefit:
      'Co toàn bộ cơ bụng ở góc gập sâu — bài bổ trợ trực tiếp cho mục tiêu 6 múi sau khi đã làm phẳng bụng.',
    breathingCue: 'Thở nông đều, giữ bụng gồng; hạ chân cao hơn nếu thấy đau xương cụt.',
  }),

  wallSit: (sets = 2, holdSeconds = 45): ExerciseItem => ({
    id: 'wall-sit-hold',
    nameVi: 'Ngồi dựa tường tĩnh (Chân nhẹ)',
    nameEn: 'Wall Sit Isometric Hold',
    muscleGroup: 'Đùi trước (Quads) & Mông — Tăng trao đổi chất',
    priority: 5,
    priorityLabel: 'Ưu tiên 5 · Chân nhẹ cân bằng',
    method: 'yielding',
    holdSeconds,
    sets,
    restSeconds: 35,
    hackCue:
      'Ép chặt toàn bộ lưng và thắt lưng vào tường, dồn lực qua gót chân (không chống tay lên đùi) để kích hoạt trao đổi chất toàn thân.',
    mistakes: [
      'Đặt 2 tay tì lên đầu gối làm giảm gần một nửa áp lực lên cơ chân.',
      'Để đầu gối chụm vào trong hoặc vượt quá xa mũi chân.',
    ],
    steps: [
      'Đứng quay lưng tựa sát vào bức tường phẳng, 2 bàn chân rộng bằng vai cách tường khoảng 50-60cm.',
      'Trượt lưng xuống tường cho đến khi đùi song song với mặt sàn (góc gối 90 độ).',
      'Thả lỏng 2 tay đặt dọc tường hoặc khoanh trước ngực, ép lưng phẳng vào tường.',
      'Giữ đều nhịp thở sâu và giữ yên suốt 45 giây.',
    ],
    poseKey: 'wall-sit',
    youtubeQueryEn: 'wall sit proper form isometric leg exercise',
    youtubeQueryVi: 'hướng dẫn tập wall sit ngồi dựa tường đúng kỹ thuật',
    defaultVideoId: 'gn1GW7dBoog',
    videoTitle: 'VIGEO — How to do Wall Sits (Beginner-Friendly)',
    benefit:
      'Giữ chân nhẹ nhàng nhưng đủ kích thích cơ đùi lớn — cơ lớn tiêu tốn nhiều năng lượng, hỗ trợ tăng trao đổi chất mà không ồn ào.',
    breathingCue: 'Thở sâu và đều, không nín thở; dừng sớm nếu đau khớp gối.',
  }),

  slowMountainClimber: (sets = 3, holdSeconds = 40): ExerciseItem => ({
    id: 'slow-pause-mountain-climber',
    nameVi: 'Leo núi chậm dừng giữ 3s mỗi nhịp',
    nameEn: 'Slow-Pause Mountain Climber',
    muscleGroup: 'Mỡ bụng dưới, Cơ lõi & Vai giữ ổn định',
    priority: 1,
    priorityLabel: 'Ưu tiên 1 · Đốt mỡ bụng chuyên sâu',
    method: 'yielding',
    holdSeconds,
    sets,
    restSeconds: 30,
    hackCue:
      'Không chạy ồn ào — kéo đầu gối sát chạm cùi chỏ, thở ra mạnh và DỪNG CỨNG 3 giây mỗi nhịp để ép kiệt mỡ bụng dưới.',
    mistakes: [
      'Chạy nhanh bật nhảy làm rung hông và giảm thời gian căng cơ bụng.',
      'Đẩy mông lên cao như chữ V thay vì giữ thân thẳng hàng ngang.',
    ],
    steps: [
      'Vào tư thế chống tay thẳng (high plank), vai nằm ngay trên cổ tay, bụng gồng cứng.',
      'Kéo chậm đầu gối phải lên thật sát phía ngực hoặc cùi chỏ phải.',
      'Dừng bất động 3 giây ở vị trí co gối, thở hắt ra và siết thật chặt bụng dưới.',
      'Đưa chân về chậm rồi đổi sang gối trái, lặp lại liên tục không gây tiếng động trong 40 giây.',
    ],
    poseKey: 'slow-climber',
    youtubeQueryEn: 'slow mountain climbers with pause core burn no noise',
    youtubeQueryVi: 'bài tập leo núi chậm dừng giữ siết bụng dưới không ồn',
    defaultVideoId: '24gpL7t4iPY',
    videoTitle: 'Leap Fitness — How to Do: SLOW MOUNTAIN CLIMBER',
    benefit:
      'Phiên bản chậm có dừng tạo thời gian căng cơ dài gấp nhiều lần chạy nhanh, đánh vào bụng dưới mà không gây tiếng động ồn ào.',
    breathingCue: 'Thở ra mạnh khi kéo gối, hít vào khi trả chân về.',
  }),

  midRangePushup: (sets = 3, holdSeconds = 30): ExerciseItem => ({
    id: 'mid-range-pushup-hold',
    nameVi: 'Giữ chống đẩy giữa chừng',
    nameEn: 'Mid-Range Push-Up Hold',
    muscleGroup: 'Ngực, Vai trước & Tay sau',
    priority: 2,
    priorityLabel: 'Ưu tiên 2 · Full Upper Body Burn',
    method: 'yielding',
    holdSeconds,
    sets,
    restSeconds: 35,
    hackCue:
      'Dừng chính xác ở góc khuỷu tay 90 độ, chủ động vặn nhẹ lòng bàn tay hướng ra ngoài sàn (tạo lực xoắn) để khóa chặt vai và đốt ngực.',
    mistakes: [
      'Hạ mông quá thấp hoặc ngửa đầu nhìn lên trước.',
      'Thả lỏng bụng làm giảm sức mạnh thân trên.',
    ],
    steps: [
      'Vào tư thế chống đẩy chuẩn, siết chặt bụng và mông.',
      'Hạ người xuống nửa chặng đường sao cho cánh tay trên và cẳng tay tạo góc đúng 90 độ.',
      'Giữ toàn thân bất động như một tấm ván thép, dồn cảm nhận vào cơ ngực và tay sau.',
      'Thở đều từng nhịp ngắn trong suốt 30 giây.',
    ],
    poseKey: 'mid-pushup',
    youtubeQueryEn: '90 degree mid range push up isometric hold upper body',
    youtubeQueryVi: 'hướng dẫn giữ chống đẩy góc 90 độ siết ngực tay sau',
    defaultVideoId: 'KHKJ-JOx89Y',
    videoTitle: 'NoLimitSquad — Push-Up Isometric Hold for Chest and Triceps Strength',
    benefit:
      'Vùng giữa chuyển động tạo lực xoắn cực đại cho ngực – tay sau, bổ sung cho vị trí đáy của ngày Ngực – Lưng.',
    breathingCue: 'Thở đều, giữ bụng siết chặt; cảm nhận ngực và tay sau rung căng.',
  }),

  bicepTricepSuperset: (sets = 3, holdSeconds = 20): ExerciseItem => ({
    id: 'self-resisted-bicep-tricep-superset',
    nameVi: 'Tự kháng lực bắp tay trước & sau liên hoàn',
    nameEn: 'Self-Resisted Bicep & Tricep Superset Hold',
    muscleGroup: 'Bắp tay trước (Biceps) & Tay sau (Triceps)',
    priority: 2,
    priorityLabel: 'Ưu tiên 2 · Full Upper Body Burn',
    method: 'overcoming',
    holdSeconds,
    sets,
    restSeconds: 25,
    perSide: true,
    hackCue:
      '10 giây đầu tay tập kéo lên (bắp tay trước) còn tay kia đè xuống; 10 giây sau đổi chiều tay tập đẩy xuống (tay sau) còn tay kia đỡ ngược lên 100% lực!',
    mistakes: [
      'Chuyển pha quá chậm làm mất nhịp căng máu bơm vào toàn bộ cánh tay.',
      'Vung người lấy đà thay vì giữ thân cố định tuyệt đối.',
    ],
    steps: [
      'Gập tay tập góc 90 độ áp sát sườn, tay kia đặt đè lên cổ tay tập.',
      'Nửa đầu thời gian (10s): Tay tập gồng kéo lên tối đa để siết Bắp tay trước (Biceps).',
      'Khi nghe tiếng bíp qua nửa giờ: Lập tức đổi tay kia đỡ dưới cổ tay, tay tập đẩy mạnh xuống 100% để đốt Tay sau (Triceps).',
      'Hoàn thành xong đổi sang tay còn lại.',
    ],
    poseKey: 'bicep-tricep-superset',
    youtubeQueryEn: 'isometric self resisted bicep tricep superset no weights',
    youtubeQueryVi: 'bài tập tự kháng lực bắp tay trước và tay sau không tạ',
    defaultVideoId: 'KiHAYbOyre0',
    videoTitle: 'sportsinjuryclinic.net — Arm and elbow exercises: Isometric triceps',
    benefit:
      'Bơm căng cả mặt trước và sau cánh tay trong một hiệp, cho cánh tay săn chắc và đầy hơn mà không cần bất kỳ dụng cụ nào.',
    breathingCue: 'Thở ra ngắn ở nửa sau mỗi pha, giữ thân người bất động.',
  }),

  reversePlank: (sets = 3, holdSeconds = 30): ExerciseItem => ({
    id: 'reverse-plank-hold',
    nameVi: 'Plank ngược siết lưng dưới, vai sau & mông',
    nameEn: 'Reverse Plank Hold',
    muscleGroup: 'Lưng dưới, Vai sau, Mông & Chuỗi sau',
    priority: 2,
    priorityLabel: 'Ưu tiên 2 · Lưng & Vai sau',
    method: 'yielding',
    holdSeconds,
    sets,
    restSeconds: 30,
    hackCue:
      'Đẩy hông cao thẳng tắp bằng cách siết cứng mông, mở rộng lồng ngực lên trần và ép hai bả vai sát vào nhau.',
    mistakes: [
      'Để hông tụt xuống làm thân gập hình võng mất tác dụng vào chuỗi sau.',
      'Ngửa rơi đầu ra sau quá sâu gây căng cổ — giữ cằm hơi thu nhẹ.',
    ],
    steps: [
      'Ngồi duỗi thẳng 2 chân, đặt 2 bàn tay ra sau hông khoảng 20cm (ngón tay hướng về chân hoặc chếch nhẹ ra ngoài).',
      'Ấn mạnh lòng bàn tay và gót chân xuống sàn, đẩy hông nâng cao đến khi thân từ vai tới mắt cá thẳng một đường.',
      'Ưỡn căng ngực, ép vai sau và siết chặt mông trong suốt thời gian giữ.',
      'Hạ hông nhẹ nhàng xuống sàn khi kết thúc hiệp.',
    ],
    poseKey: 'reverse-plank',
    youtubeQueryEn: 'reverse plank hold proper form posterior chain',
    youtubeQueryVi: 'hướng dẫn tập reverse plank ngược siết lưng vai sau mông',
    defaultVideoId: 'PgezBeNqke0',
    videoTitle: 'Hinge Health — How to Do a Reverse Plank (Physical Therapist Guide)',
    benefit:
      'Kéo giãn và tăng sức mạnh chuỗi sau (mông – lưng dưới – vai sau), cân bằng với các bài gập người phía trước và chống đau lưng.',
    breathingCue: 'Thở đều, giữ hông cao và bụng cuộn nhẹ để bảo vệ lưng dưới.',
  }),

  legHoldFlutter: (sets = 3, holdSeconds = 35): ExerciseItem => ({
    id: 'leg-hold-flutter-pulse',
    nameVi: 'Giữ chân 45 độ kết hợp nhịp chân nhẹ',
    nameEn: '45-Degree Leg Hold + Gentle Flutter Pulse',
    muscleGroup: 'Bụng dưới & Đốt mỡ bụng chuyên sâu',
    priority: 1,
    priorityLabel: 'Ưu tiên 1 · Đốt mỡ bụng chuyên sâu',
    method: 'yielding',
    holdSeconds,
    sets,
    restSeconds: 25,
    hackCue:
      'Biên độ nhịp chân chỉ dao động nhỏ 5-10cm thật chậm rãi trong khi thắt lưng vẫn khóa chết dính chặt xuống mặt sàn.',
    mistakes: [
      'Đá chân vung quá rộng làm bung lưng dưới khỏi sàn.',
      'Co gối khi đá chân khiến lực chuyển sang cơ đùi trước thay vì bụng dưới.',
    ],
    steps: [
      'Nằm ngửa, ép sát thắt lưng xuống sàn, hơi nhấc đầu và vai để cuộn chặt bụng.',
      'Nâng 2 chân duỗi thẳng lên góc 45 độ, khóa đầu gối thẳng.',
      'Giữ tĩnh 5 giây đầu rồi bắt đầu nhịp lên xuống rất nhỏ và chậm như cánh kéo (flutter pulse).',
      'Duy trì sự căng cháy ở bụng dưới suốt 35 giây mà không gây tiếng động.',
    ],
    poseKey: 'leg-flutter',
    youtubeQueryEn: 'flutter kicks slow pulse lower abs flat back',
    youtubeQueryVi: 'bài tập giữ chân 45 độ đá nhịp nhỏ siết bụng dưới',
    defaultVideoId: 'tPmybsDX8ZY',
    videoTitle: 'Benson Specialized Fitness — How To Do Flutter Kicks (The Right Way)',
    benefit:
      'Kết hợp giữ tĩnh và nhịp nhỏ giữ cơ bụng dưới dưới căng liên tục, tăng thời gian cơ chịu tải mà không cần bật nhảy.',
    breathingCue: 'Thở đều, thở ra nhẹ mỗi nhịp đá chân; không nín thở.',
  }),

  kegelHold: (sets = 3, holdSeconds = 10): ExerciseItem => ({
    id: 'kegel-hold',
    nameVi: 'Giữ cơ sàn chậu (Kegel Hold)',
    nameEn: 'Pelvic Floor Kegel Hold',
    muscleGroup: 'Cơ sàn chậu (Pelvic Floor) & Cơ lõi sâu',
    priority: 1,
    priorityLabel: 'Ưu tiên 1 · Core kiểm soát & bền bỉ',
    method: 'pelvic',
    holdSeconds,
    sets,
    restSeconds: 15,
    hackCue:
      'Tưởng tượng đang nín tiểu + nín trung tiện cùng lúc rồi kéo điểm đó lên rốn — chỉ cơ sàn chậu co, mông – đùi – bụng phải mềm.',
    mistakes: [
      'Siết cả mông, đùi hoặc hóp bụng gồng cứng thay vì chỉ cô lập cơ sàn chậu.',
      'Tập bằng cách ngắt dòng tiểu giữa chừng — chỉ dùng để nhận biết cơ, không tập kiểu đó.',
    ],
    steps: [
      'Nằm ngửa co gối hoặc ngồi thẳng lưng, thả lỏng mông và đùi.',
      'Thở ra nhẹ, co cơ sàn chậu như nín tiểu và kéo nhẹ lên phía rốn.',
      'Giữ co 10 giây trong khi vẫn thở đều — không nín thở, không siết mông.',
      'Thả lỏng hoàn toàn 10 giây trước hiệp sau; nếu thấy mỏi thì giảm còn 5 giây.',
    ],
    poseKey: 'kegel-hold',
    youtubeQueryEn: 'kegel exercises for men pelvic floor proper technique',
    youtubeQueryVi: 'bài tập kegel cho nam cơ sàn chậu đúng cách',
    defaultVideoId: 'XWpRg0mgsTI',
    videoTitle: 'Man Flow Yoga — Kegel Exercises For MEN to Last Longer in Bed (Beginners Tutorial)',
    benefit:
      'Tăng sức bền và khả năng kiểm soát phản xạ cơ sàn chậu — nền tảng giúp giữ lâu hơn và trì hoãn cảm giác kích thích.',
    breathingCue: 'Thở đều bằng bụng trong lúc co; khi thả lỏng hít sâu để cơ sàn chậu giãn hết.',
  }),

  reverseKegel: (sets = 2, holdSeconds = 20): ExerciseItem => ({
    id: 'reverse-kegel-breathing',
    nameVi: 'Thả lỏng cơ sàn chậu & Thở 4-6',
    nameEn: 'Reverse Kegel & 4-6 Pelvic Breathing',
    muscleGroup: 'Cơ sàn chậu & Cơ hoành (Diaphragm)',
    priority: 1,
    priorityLabel: 'Ưu tiên 1 · Core kiểm soát & bền bỉ',
    method: 'pelvic',
    holdSeconds,
    sets,
    restSeconds: 10,
    hackCue:
      'Hít 4 giây phình bụng dưới, thở 6 giây như thổi nến ngoài môi và chủ động đẩy nhẹ cơ sàn chậu xuống (như lúc bắt đầu đi tiểu) — không rặn mạnh.',
    mistakes: [
      'Rặn mạnh xuống như khi đi nặng gây tăng áp lực vùng chậu.',
      'Chỉ tập Kegel mà không thả lỏng khiến cơ sàn chậu căng cứng, khó kiểm soát hơn.',
    ],
    steps: [
      'Nằm ngửa co gối hoặc ngồi thoải mái, đặt một tay lên bụng dưới.',
      'Hít mũi chậm 4 giây, để bụng dưới phồng lên và cơ sàn chậu giãn nhẹ.',
      'Thở miệng chậm 6 giây, môi chúm như thổi nến, cảm giác cơ sàn chậu hạ xuống nhẹ nhàng.',
      'Lặp lại nhịp 4-6 liên tục trong suốt thời gian giữ, thả lỏng vai và hàm.',
    ],
    poseKey: 'reverse-kegel',
    youtubeQueryEn: 'reverse kegel breathing exercise pelvic floor relaxation',
    youtubeQueryVi: 'bài tập thả lỏng cơ sàn chậu reverse kegel thở bụng',
    defaultVideoId: 'AMlSMBeMkVk',
    videoTitle: 'Mississauga Pelvic Health — Pelvic Floor Relaxation: Reverse Kegels',
    benefit:
      'Giữ cơ sàn chậu linh hoạt (co được – thả được) và hạ hệ thần kinh giao cảm — giúp kiểm soát hơi thở và giảm căng thẳng khi cần trì hoãn.',
    breathingCue: 'Hít mũi 4 giây – thở miệng 6 giây, bụng dưới phồng xẹp tự nhiên.',
  }),

  gluteBridgeHold: (sets = 3, holdSeconds = 25): ExerciseItem => ({
    id: 'glute-bridge-hold',
    nameVi: 'Cầu mông tĩnh (Glute Bridge Hold)',
    nameEn: 'Glute Bridge Isometric Hold',
    muscleGroup: 'Mông (Glutes), Gân khoeo & Cơ lõi ổn định',
    priority: 1,
    priorityLabel: 'Ưu tiên 1 · Core kiểm soát & bền bỉ',
    method: 'yielding',
    holdSeconds,
    sets,
    restSeconds: 25,
    hackCue:
      'Siết mông như kẹp quả bóng rồi đẩy hông lên đến khi vai – hông – gối thẳng hàng, giữ bụng dưới cuộn nhẹ và không ưỡn lưng.',
    mistakes: [
      'Đẩy hông quá cao làm ưỡn thắt lưng dưới — dừng ở đường thẳng vai – hông – gối.',
      'Dồn lực vào mũi chân làm căng đùi trước thay vì siết mông; dồn trọng lượng qua gót chân.',
    ],
    steps: [
      'Nằm ngửa co gối, bàn chân đặt phẳng cách mông khoảng một bàn chân, hai tay dọc thân.',
      'Siết mông và đẩy gót chân xuống sàn, nâng hông lên đến khi vai – hông – gối thẳng hàng.',
      'Cuộn nhẹ xương chậu ra sau (ép bụng dưới), thở đều và giữ yên 25 giây.',
      'Hạ hông chậm về sàn, thả lỏng trước hiệp kế tiếp.',
    ],
    poseKey: 'glute-bridge',
    youtubeQueryEn: 'glute bridge hold isometric proper form',
    youtubeQueryVi: 'bài tập cầu mông glute bridge đúng kỹ thuật',
    defaultVideoId: 'OUgsJ8-Vi0E',
    videoTitle: 'Airrosti Rehab Centers — How to Perform the Perfect Glute Bridge',
    benefit:
      'Khóa chuỗi sau (mông – gân khoeo – cơ lõi) giúp ổn định khung chậu, hỗ trợ sức bền và khả năng kiểm soát vùng hông khi giữ lâu.',
    breathingCue: 'Thở ra khi nâng hông, giữ nhịp thở bụng đều trong lúc gồng.',
  }),

  fullBodyStretch: (sets = 3, holdSeconds = 45): ExerciseItem => ({
    id: 'full-body-decompression-stretch',
    nameVi: 'Giãn cơ toàn thân & Giải nén cột sống',
    nameEn: 'Full Body Decompression Stretch (Child Pose + Cobra + Chest Opener)',
    muscleGroup: 'Toàn thân, Ngực, Vai & Cột sống',
    priority: 5,
    priorityLabel: 'Phục hồi · Tăng lưu thông cơ',
    method: 'mobility',
    holdSeconds,
    sets,
    restSeconds: 15,
    hackCue:
      'Mỗi lần thở ra sâu 5 giây, chủ động thả chìm trọng lượng cơ thể thêm 1cm để nhả toàn bộ độ căng tích tụ sau 6 ngày gồng tĩnh.',
    mistakes: [
      'Giãn giật cục hoặc ép quá đau gây co rút ngược sợi cơ.',
      'Nín thở khi vào tư thế kéo giãn.',
    ],
    steps: [
      'Hiệp 1 (Child Pose kéo dài vai): Quỳ ngồi lên gót chân, vươn dài 2 tay về trước áp trán xuống sàn giãn toàn bộ xô và vai.',
      'Hiệp 2 (Cobra / Sphinx mở bụng & ngực): Nằm sấp chống cẳng tay nâng nhẹ ngực, kéo giãn thành bụng và ngực trước.',
      'Hiệp 3 (Đan tay sau lưng mở ngực): Ngồi hoặc đứng đan tay sau lưng kéo nhẹ ra sau để mở tròn vai và cổ.',
    ],
    poseKey: 'full-stretch',
    youtubeQueryEn: 'full body static stretching routine recovery calisthenics',
    youtubeQueryVi: 'bài tập giãn cơ toàn thân phục hồi sau tập tại nhà',
    defaultVideoId: 'avgWyexgGFc',
    videoTitle: 'Tone and Tighten — Full Body Stretch For Tight Muscles, Recovery & Mobility',
    benefit:
      'Giảm căng cơ sau 6 ngày gồng tĩnh, tăng biên độ vận động và giúp cơ hồi phục nhanh hơn cho tuần tiếp theo.',
    breathingCue: 'Mỗi tư thế thở ra dài 5–6 giây, thả lỏng hàm và vai.',
  }),
};

const session = (
  type: 'morning' | 'evening',
  title: string,
  durationLabel: string,
  focusTag: string,
  summary: string,
  exercises: ExerciseItem[],
  optionalRest = false
) => ({
  type,
  title,
  timeWindow: type === 'morning' ? '06:00 – 08:00' : '18:00 – 20:00',
  durationLabel,
  focusTag,
  summary,
  warmup: type === 'morning' ? MORNING_WARMUP : EVENING_WARMUP,
  cooldown: type === 'morning' ? MORNING_COOLDOWN : EVENING_COOLDOWN,
  exercises,
  optionalRest,
});

export const WEEKLY_SCHEDULE: DayPlan[] = [
  {
    dayId: 1,
    dayName: 'Thứ 2',
    shortName: 'T2',
    theme: 'Khởi động tuần: Ngực · Lưng · Bắp tay · Bụng phẳng',
    morning: session(
      'morning',
      'Ca Sáng — Bụng Phẳng & Cân Mặt',
      '17 phút',
      'Tập bụng đói · Nhịp chuẩn',
      'Kích hoạt cơ ngang bụng lúc dạ dày rỗng, siết tĩnh RKC đốt EPOC và cân chỉnh trục cổ – hàm đầu tuần.',
      [
        EX.stomachVacuum(4, 25),
        EX.rkcPlank(3, 25),
        EX.legHold45(3, 30),
        EX.facialMorningCombo(),
      ]
    ),
    evening: session(
      'evening',
      'Ca Tối — Ngực, Lưng, Bắp Tay & Bụng',
      '23 phút',
      'Thân trên dày nét · Tự kháng lực',
      'Kết hợp giữ tĩnh sát sàn chịu tải cho ngực, tự kháng lực ép ngực & bắp tay 100% cùng khóa lõi Hollow Body và khối Core Kiểm Soát.',
      [
        EX.bottomPushup(4, 20),
        EX.prayerPress(3, 20),
        EX.supineElbowPress(4, 25),
        EX.selfResistedBicep(3, 15),
        EX.hollowBody(3, 30),
        EX.kegelHold(3, 10),
        EX.reverseKegel(2, 20),
      ]
    ),
  },
  {
    dayId: 2,
    dayName: 'Thứ 3',
    shortName: 'T3',
    theme: 'Vai · Lưng giữa · Bắp tay · Bụng 6 múi · Core kiểm soát · Chân nhẹ',
    morning: session(
      'morning',
      'Ca Sáng — Bụng Phẳng & Cân Mặt',
      '17 phút',
      'Tập bụng đói · Tăng cường cơ lõi',
      'Tăng thêm 5 giây giữ bụng chân không và bụng dưới để tối ưu hiệu quả thu gọn vòng eo.',
      [
        EX.stomachVacuum(4, 25),
        EX.rkcPlank(3, 25),
        EX.legHold45(3, 30),
        EX.facialMorningCombo(),
      ]
    ),
    evening: session(
      'evening',
      'Ca Tối — Vai, Lưng Giữa, 6 Múi & Core Kiểm Soát',
      '27 phút',
      'Khung vai rộng · Cân bằng chân',
      'Đổ người siết vai trước, giữ chữ V ngược, kích hoạt lưng giữa Y-T-W, tự kháng lực kiểu búa, V-Sit và khối cầu mông – Kegel.',
      [
        EX.pseudoPlancheLean(4, 25),
        EX.pikeHold(3, 25),
        EX.proneYtw(3, 30),
        EX.selfResistedHammer(3, 15),
        EX.vSitHold(3, 25),
        EX.gluteBridgeHold(3, 25),
        EX.kegelHold(3, 10),
        EX.wallSit(2, 45),
      ]
    ),
  },
  {
    dayId: 3,
    dayName: 'Thứ 4',
    shortName: 'T4',
    theme: 'Đốt mỡ bụng chuyên sâu · Full Upper Body Burn · Core kiểm soát · Mặt',
    morning: session(
      'morning',
      'Ca Sáng — Bụng Phẳng & Cân Mặt',
      '18 phút',
      'Tập bụng đói · Tăng độ khó giữa tuần',
      'Đẩy nhịp độ RKC Plank lên 30 giây kết hợp giữ chân 45 độ siết kiệt vùng bụng dưới.',
      [
        EX.stomachVacuum(4, 30, 'Tăng cường'),
        EX.rkcPlank(3, 30),
        EX.legHold45(3, 35),
        EX.facialMorningCombo(),
      ]
    ),
    evening: session(
      'evening',
      'Ca Tối — Đốt Mỡ Bụng, Full Thân Trên, Core Kiểm Soát & Nhả Hàm',
      '29 phút',
      'EPOC cực đại · Thả lỏng TMJ',
      'Leo núi chậm dừng 3s đốt mỡ không tiếng động, superset tự kháng lực, khối Kegel – Reverse Kegel – Cầu mông và xả căng khớp hàm buổi tối.',
      [
        EX.slowMountainClimber(3, 40),
        EX.midRangePushup(3, 30),
        EX.bicepTricepSuperset(3, 20),
        EX.reversePlank(3, 30),
        EX.legHoldFlutter(3, 35),
        EX.kegelHold(3, 10),
        EX.reverseKegel(2, 20),
        EX.gluteBridgeHold(3, 25),
        EX.facialEveningTmj(),
      ]
    ),
  },
  {
    dayId: 4,
    dayName: 'Thứ 5',
    shortName: 'T5',
    theme: 'Tái kích hoạt: Ngực · Lưng · Bắp tay · Bụng sâu',
    morning: session(
      'morning',
      'Ca Sáng — Bụng Phẳng & Cân Mặt',
      '17 phút',
      'Tập bụng đói · Nhịp ổn định',
      'Duy trì sự kỷ luật cơ lõi sâu và làm mềm cơ cổ SCM + cơ cắn trước giờ làm việc.',
      [
        EX.stomachVacuum(4, 25),
        EX.rkcPlank(3, 25),
        EX.legHold45(3, 30),
        EX.facialMorningCombo(),
      ]
    ),
    evening: session(
      'evening',
      'Ca Tối — Ngực, Lưng, Bắp Tay & Bụng (Tăng Tải)',
      '24 phút',
      'Tăng 10s chống đẩy sát sàn',
      'Lặp lại nhóm cơ thân trên chính với thời gian giữ chống đẩy sát sàn đẩy lên 30 giây để ép sợi cơ dày hơn, kèm Kegel – thở 4-6.',
      [
        EX.bottomPushup(4, 30),
        EX.prayerPress(3, 20),
        EX.supineElbowPress(4, 25),
        EX.selfResistedBicep(3, 15),
        EX.hollowBody(3, 30),
        EX.kegelHold(3, 10),
        EX.reverseKegel(2, 20),
      ]
    ),
  },
  {
    dayId: 5,
    dayName: 'Thứ 6',
    shortName: 'T6',
    theme: 'Vai · Lưng giữa · Bắp tay · 6 múi · Core kiểm soát · Chân nhẹ',
    morning: session(
      'morning',
      'Ca Sáng — Bụng Phẳng & Cân Mặt',
      '18 phút',
      'Tập bụng đói · Siết sâu cuối tuần',
      'Rút sâu thành bụng kết hợp RKC Plank 30 giây giúp giữ dáng eo gọn xuyên suốt ngày thứ 6.',
      [
        EX.stomachVacuum(4, 30, 'Siết sâu'),
        EX.rkcPlank(3, 30),
        EX.legHold45(3, 30),
        EX.facialMorningCombo(),
      ]
    ),
    evening: session(
      'evening',
      'Ca Tối — Vai, Lưng Giữa, 6 Múi & Core Kiểm Soát',
      '27 phút',
      'Cắt nét vai & cơ bụng chữ V',
      'Hoàn thiện vòng thứ hai của chuỗi Vai – Lưng – Hammer Hold – V-Sit, cầu mông – Kegel và Wall Sit cân bằng trao đổi chất.',
      [
        EX.pseudoPlancheLean(4, 25),
        EX.pikeHold(3, 25),
        EX.proneYtw(3, 30),
        EX.selfResistedHammer(3, 15),
        EX.vSitHold(3, 25),
        EX.gluteBridgeHold(3, 25),
        EX.kegelHold(3, 10),
        EX.wallSit(2, 45),
      ]
    ),
  },
  {
    dayId: 6,
    dayName: 'Thứ 7',
    shortName: 'T7',
    theme: 'Đốt mỡ bụng chuyên sâu · Full Upper Body Burn · Core kiểm soát · Mặt',
    morning: session(
      'morning',
      'Ca Sáng — Bụng Phẳng & Cân Mặt',
      '18 phút',
      'Tập bụng đói · Cường độ cao',
      'Đốt calo đầu ngày cuối tuần với combo Vacuum sâu + RKC + giữ chân 45 độ 35 giây.',
      [
        EX.stomachVacuum(4, 30, 'Cuối tuần'),
        EX.rkcPlank(3, 30),
        EX.legHold45(3, 35),
        EX.facialMorningCombo(),
      ]
    ),
    evening: session(
      'evening',
      'Ca Tối — Đốt Mỡ Bụng, Full Thân Trên, Core Kiểm Soát & Nhả Hàm',
      '29 phút',
      'Tổng lực thân trên · Thả lỏng TMJ',
      'Buổi tổng đốt mỡ bụng và siết nét toàn bộ thân trên, khối core kiểm soát đầy đủ, kết thúc bằng 3 phút thả lỏng khớp hàm TMJ.',
      [
        EX.slowMountainClimber(3, 40),
        EX.midRangePushup(3, 30),
        EX.bicepTricepSuperset(3, 20),
        EX.reversePlank(3, 30),
        EX.legHoldFlutter(3, 35),
        EX.kegelHold(3, 10),
        EX.reverseKegel(2, 20),
        EX.gluteBridgeHold(3, 25),
        EX.facialEveningTmj(),
      ]
    ),
  },
  {
    dayId: 7,
    dayName: 'Chủ Nhật',
    shortName: 'CN',
    theme: 'Phục hồi chủ động · Siết nét · Kiểm tra kỷ lục cá nhân',
    morning: session(
      'morning',
      'Ca Sáng — Vacuum Sâu & Lệch Mặt Chuyên Sâu',
      '14 phút',
      'Phục hồi chủ động · Chỉnh trục mặt',
      'Tập trung hóp bụng chân không sâu kết hợp bài cân bằng lệch mặt chuyên sâu và giữ chân nhẹ để phục hồi.',
      [
        EX.stomachVacuum(4, 30, 'Chuyên sâu'),
        EX.legHold45(2, 30),
        EX.facialDeepCombo(),
      ]
    ),
    evening: session(
      'evening',
      'Ca Tối — Giãn Cơ Toàn Thân & RKC Max Hold Test',
      '19 phút',
      'Kiểm tra kỷ lục · Tái tạo cơ',
      'Thử thách phá kỷ lục cá nhân RKC Plank Max Hold, giãn cơ giải nén toàn thân, Kegel nhẹ và xả căng khớp hàm sẵn sàng cho tuần mới. Đây là buổi phục hồi chủ động — có thể nghỉ hoàn toàn nếu cơ thể mệt.',
      [
        EX.rkcPlank(2, 45, true),
        EX.stomachVacuum(3, 30, 'Siết nét tối'),
        EX.kegelHold(2, 10),
        EX.reverseKegel(2, 20),
        EX.fullBodyStretch(3, 45),
        EX.facialEveningTmj(),
      ],
      true
    ),
  },
];
