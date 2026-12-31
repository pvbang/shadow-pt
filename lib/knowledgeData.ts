import type { KnowledgeArticle, KnowledgeCategory, MealPlanDay } from './types';

export const KNOWLEDGE_CATEGORIES: KnowledgeCategory[] = [
  'Nguyên lý tập',
  'Dinh dưỡng',
  'Vận động hằng ngày',
  'Lệch mặt',
  'Core kiểm soát',
  'Quy tắc lịch & tập bù',
  'Phục hồi & An toàn',
];

export const DAILY_TIPS: string[] = [
  'Giảm mỡ bụng là cuộc chơi của tổng calo cả ngày — bài tập chỉ chiếm ~20%, đĩa ăn và vận động nền chiếm ~80%.',
  'Sáng bụng rỗng là thời điểm vàng để hóp bụng chân không: dạ dày trống giúp rút cơ ngang bụng (TVA) sâu hơn hẳn.',
  'Mỗi hiệp gồng tĩnh hãy gồng tới 90% sức tối đa (RPE 8–9). Gồng hời hợt 50% chỉ tốn thời gian.',
  'Uống đủ 2–2,5 lít nước/ngày. Thiếu nước làm cơ thể giữ muối, bụng trông phình to hơn thực tế.',
  'Sau bữa ăn 10 phút đi bộ nhẹ giúp hạ đường huyết sau ăn và cộng thêm vận động nền (NEAT) đốt mỡ.',
  'Ngủ đủ 7–8 tiếng: thiếu ngủ làm cortisol tăng, cơn thèm đồ ngọt tăng và mỡ bụng cứng đầu hơn.',
  'Đứng lên vươn vai mỗi 45–60 phút khi ngồi học/làm việc — ngồi lâu là kẻ thù thầm lặng của lưng và vòng eo.',
  'Nhai đều hai bên hàm và ưu tiên bên yếu hơn: thói quen nhỏ lặp lại cả ngày mạnh hơn bài tập 5 phút.',
  'Khi tập Kegel, hãy chắc chắn mông, đùi và bụng mềm hoàn toàn — nếu siết cả mông là bạn đang tập sai cơ.',
  'Cơ sàn chậu khỏe phải co được VÀ thả được: đừng bỏ qua Reverse Kegel và thở 4-6 sau mỗi hiệp Kegel.',
  'Không cần tuyệt đối kiêng cơm: chỉ cần giảm phần tinh bột xuống 1/4 đĩa và tăng rau + đạm lên.',
  'Nước ngọt, trà sữa, nước ép đóng chai là "calo lỏng" dễ tích mỡ bụng nhất — cắt chúng trước mọi thứ khác.',
  'Đau cơ (mỏi ê ẩm 1–2 ngày sau tập) là bình thường. Đau nhói ở khớp, tê tay chân là tín hiệu phải dừng ngay.',
  'Đo vòng bụng buổi sáng bụng đói, cùng vị trí ngang rốn mỗi tuần một lần — đừng cân mỗi ngày vì nước làm dao động 1–2kg.',
  'Nếu lỡ một buổi, đừng dồn tập bù gấp đôi. Tập bù trong 48 giờ hoặc bỏ qua theo quy tắc — kiên trì tuần sau mới là chìa khóa.',
];

export const MEAL_PLAN_7_DAYS: MealPlanDay[] = [
  {
    day: 'Thứ 2',
    breakfast: '2 trứng luộc + 1 lát bánh mì nguyên cám + 1 quả chuối nhỏ + trà xanh không đường',
    lunch: 'Ức gà áp chảo 150g + cơm gạo lứt 1 chén nhỏ + rau luộc/rau xào ít dầu',
    dinner: 'Cá basa/cá thu hấp 150g + canh rau cải + 1/2 chén cơm hoặc khoai lang 100g',
    snack: 'Sữa chua Hy Lạp không đường 1 hộp + 10 hạt hạnh nhân',
    note: 'Tập Ca Tối: ăn tối trước 18:00 khoảng 60–90 phút hoặc ăn nhẹ chuối trước tập.',
  },
  {
    day: 'Thứ 3',
    breakfast: 'Yến mạch 40g nấu nước + sữa tươi không đường + hạt chia + vài quả việt quất',
    lunch: 'Thịt bò nạc xào rau củ 130g + cơm trắng 1 chén nhỏ + canh bí',
    dinner: 'Đậu phụ sốt cà chua 200g + rau muống luộc + 1/2 chén cơm',
    snack: '1 quả trứng luộc + dưa chuột',
    note: 'Ưu tiên đạm nạc và rau xanh chiếm nửa đĩa.',
  },
  {
    day: 'Thứ 4',
    breakfast: '2 trứng ốp ít dầu + bánh mì đen 1 lát + cà chua + cà phê đen không đường',
    lunch: 'Ức vịt/cá hồi nướng 130g (hoặc cá nục) + khoai lang 150g + salad rau trộn dầu giấm',
    dinner: 'Canh gà xé rau củ 1 tô lớn + 1/2 chén cơm + rau luộc',
    snack: 'Táo 1 quả + hạt bí ngô 1 nắm nhỏ',
    note: 'Ngày đốt mỡ bụng chuyên sâu: giảm tinh bột bữa tối, tăng rau và đạm.',
  },
  {
    day: 'Thứ 5',
    breakfast: 'Sữa chua không đường + yến mạch 30g + chuối 1 quả + hạt óc chó',
    lunch: 'Thịt gà xé trộn rau + bún gạo 1 bát nhỏ (nước mắm chanh ít đường)',
    dinner: 'Cá thu/cá basa hấp gừng 150g + rau cải xào tỏi + 1/2 chén cơm',
    snack: '1 hộp sữa tươi không đường + 1 quả trứng luộc',
    note: 'Bữa tối nhẹ trước buổi Ca Tối tăng tải.',
  },
  {
    day: 'Thứ 6',
    breakfast: '2 trứng + bánh mì nguyên cám + rau xà lách + cà phê đen',
    lunch: 'Tôm hấp/bỏ lò 150g + cơm gạo lứt 1 chén nhỏ + canh cải',
    dinner: 'Thịt bò nạc áp chảo 120g + rau củ hấp + khoai lang 100g',
    snack: 'Đu đủ 1 miếng nhỏ + sữa chua không đường',
    note: 'Giữ đủ protein ~1,6–2,2 g/kg cân nặng để giữ cơ trong giai đoạn giảm mỡ.',
  },
  {
    day: 'Thứ 7',
    breakfast: 'Bánh cuốn không nhân thịt mỡ (hoặc 2 trứng + rau) + 1 ly sữa đậu nành không đường',
    lunch: 'Cơm gà ít da 150g + rau xanh + canh rau (bỏ bớt cơm nếu ăn ngoài)',
    dinner: 'Lẩu rau củ – nấm – đậu phụ – cá viên ít (hạn chế chấm sa tế nhiều dầu)',
    snack: 'Trái cây ít ngọt (ổi, táo) 1 phần',
    note: 'Cuối tuần: vẫn giữ nguyên tắc 1/2 rau – 1/4 đạm – 1/4 tinh bột.',
  },
  {
    day: 'Chủ Nhật',
    breakfast: 'Yến mạch qua đêm (sữa chua không đường + yến mạch + trái cây)',
    lunch: 'Cá nướng giấy bạc 150g + rau trộn + 1/2 chén cơm',
    dinner: 'Súp đậu lăng hoặc canh rau – trứng + bánh mì nguyên cám 1 lát',
    snack: 'Sữa chua không đường + 10 hạt hạnh nhân',
    note: 'Ngày phục hồi: ăn đủ chất, đủ nước, không để cơn đói kéo dài rồi bù ăn tối.',
  },
];

export const KNOWLEDGE_ARTICLES: KnowledgeArticle[] = [
  {
    id: 'isometric-method',
    category: 'Nguyên lý tập',
    title: 'Vì sao "ít cử động, gồng tĩnh" lại hiệu quả?',
    summary:
      'Hiểu đúng trường phái Isometric & High-Tension: gồng cơ ở cường độ cao mà không cần tạ, không bật nhảy, không gây tiếng ồn.',
    readMinutes: 4,
    quickRules: [
      'Mỗi hiệp gồng 20–40 giây ở mức 80–90% sức tối đa (RPE 8–9).',
      'Thở đều trong suốt hiệp — không nín thở đến đỏ mặt.',
      'Chất lượng gồng > thời gian: lúc bắt đầu run cơ là lúc cơ đang làm việc thật.',
    ],
    sections: [
      {
        heading: 'Có 2 kiểu gồng tĩnh chính',
        bullets: [
          'Yielding Isometric (giữ tĩnh chịu tải): cơ giữ cơ thể chống lại trọng lực – RKC Plank, Hollow Body, giữ chân 45°, Wall Sit, Planche Lean.',
          'Overcoming Isometric (tự kháng lực): cơ tạo lực đẩy/kéo tối đa vào một vật bất động – ép 2 lòng bàn tay (ngực), tự đè tay này bằng tay kia (bắp tay), ấn cùi chỏ xuống sàn (lưng).',
          'Cả hai đều bắt cơ hoạt động ở mức căng cao mà khớp gần như không di chuyển → cực kỳ phù hợp tập tại nhà, không dụng cụ, không ồn.',
        ],
      },
      {
        heading: 'Tại sao nó tạo kích thích mạnh?',
        bullets: [
          'Thời gian cơ chịu tải (time under tension) dài liên tục 20–40 giây tạo căng cơ cơ học và stress chuyển hóa rất cao.',
          'Tự kháng lực 100% huy động gần như toàn bộ đơn vị vận động có sẵn → cơ phải làm việc sát giới hạn chỉ trong 15–25 giây.',
          'Gồng tĩnh cho phép "dừng" đúng ở góc cơ căng nhất (chống đẩy sát sàn, chân góc 45°) mà động tác động bình thường hay vượt qua quá nhanh.',
        ],
      },
      {
        heading: 'Cường độ chuẩn cho người tập tại nhà',
        bullets: [
          'RPE 8–9: cảm giác như còn 1–2 nhịp nữa là bỏ cuộc; với RKC Plank phải run cơ lõi từ giây thứ 10–15.',
          'Thời gian giữ 20–40 giây/hiệp (bài tự kháng lực 10–20 giây). Nghỉ 25–40 giây giữa hiệp để giữ chất lượng.',
          'Tổng 3–4 hiệp/bài. Khi giữ đủ thời gian mà thấy nhẹ (RPE ≤ 6) → tăng tiến +5 giây trong Cài đặt.',
          'Không tập cùng một nhóm cơ quá mạnh hai ngày liên tiếp — lịch tuần đã chia sẵn Ngực–Lưng (T2/T5), Vai–Lưng giữa (T3/T6), Tổng lực (T4/T7).',
        ],
      },
      {
        heading: 'Sự thật cần biết để không thất vọng',
        bullets: [
          '"Gồng tĩnh đốt mỡ" không phải phép màu: mỗi buổi tại nhà đốt khoảng 80–180 kcal. Giảm mỡ bụng đến từ tổng thâm hụt calo cả tuần + vận động nền.',
          'EPOC (đốt calo sau tập) có thật nhưng khiêm tốn — nó giúp 5–10% thêm mà không thay thế được ăn uống.',
          'Không có bài tập nào "đốt mỡ cục bộ" tại bụng. Cơ bụng siết + TVA thu gọn làm bụng phẳng hơn về mặt tư thế, còn mỡ phải giảm toàn thân mới lộ 6 múi.',
          'Đo tiến độ bằng vòng bụng mỗi tuần, ảnh chụp cùng góc sáng, và mức tạ gồng (thời gian giữ / tăng tiến) — đừng chỉ nhìn cân nặng.',
        ],
      },
    ],
  },
  {
    id: 'fat-loss-truth',
    category: 'Nguyên lý tập',
    title: 'Giảm mỡ bụng: điều gì thực sự quyết định?',
    summary:
      'Bụng hơi bép không phải do lười tập bụng — nó là kết quả của calo thừa, ít vận động, ăn nhiều muối/đường và cơ bụng sâu yếu.',
    readMinutes: 4,
    quickRules: [
      'Thâm hụt 300–500 kcal/ngày để giảm 0,3–0,5 kg/tuần mà vẫn giữ cơ.',
      'Bụng phẳng = giảm mỡ tổng + TVA săn + ít đầy hơi (giảm muối, đường lỏng, ăn chậm).',
      'Kiên trì 8–12 tuần mới thấy vòng bụng giảm rõ 3–6 cm.',
    ],
    sections: [
      {
        heading: '3 yếu tố tạo nên vòng bụng',
        bullets: [
          'Mỡ dưới da + mỡ nội tạng: giảm nhờ thâm hụt calo đều đặn, ngủ đủ, giảm rượu bia và đường lỏng, tăng vận động.',
          'Cơ ngang bụng (TVA) nhão + tư thế lưng cong: làm bụng phình ra như "bà bầu nhỏ" dù không mập. Stomach Vacuum và RKC Plank xử lý trực tiếp.',
          'Đầy hơi, giữ nước, táo bón: ăn nhanh, nhiều muối, ít rau, ít nước → bụng căng tròn tạm thời. Uống đủ nước, ăn chậm, tăng rau và chất xơ.',
        ],
      },
      {
        heading: 'Cách tính khẩu phần nhanh, không cần app',
        bullets: [
          'Đạm: 1,6–2,2 g/kg cân nặng/ngày (ví dụ 70kg → 112–154g). Chia đều 3–4 bữa, mỗi bữa ~30–40g.',
          'Tinh bột: chọn loại không tinh luyện (gạo lứt, yến mạch, khoai lang, bánh mì nguyên cám), giảm vào bữa tối nếu ít vận động.',
          'Chất béo: 0,6–0,8 g/kg từ dầu oliu, hạt, cá béo, lòng đỏ trứng — tránh đồ chiên rán, đồ ăn nhanh.',
          'Rau: 300–500g/ngày, chiếm 1/2 đĩa mỗi bữa chính.',
          'Nước: 2–2,5 lít/ngày (nhiều hơn nếu đổ mồ hôi nhiều).',
        ],
      },
      {
        heading: 'Đo lường & kỳ vọng',
        bullets: [
          'Vòng bụng giảm 0,5–1 cm/tuần là tiến độ tốt. Cân nặng có thể đứng yên 1–2 tuần do tăng cơ/nước — đừng hoảng.',
          'Chụp ảnh 3 góc (trước/mặt bên/sau) cùng ánh sáng mỗi 2 tuần, lưu ý nhìn thẳng, không nhét bụng.',
          'Vòng bụng chỉ lộ 6 múi khi tỉ lệ mỡ cơ thể nam khoảng 12–15% (nữ 20–24%). Đây là mục tiêu dài hạn, ưu tiên sau phẳng bụng.',
        ],
      },
    ],
  },
  {
    id: 'nutrition-plate',
    category: 'Dinh dưỡng',
    title: 'Ăn uống tà đạo: đĩa ăn, thời điểm vàng & thực phẩm nên tránh',
    summary:
      'Không cần kiêng khem cực đoan. Chỉ cần nắm 1 đĩa ăn chuẩn, 3 khung giờ ăn và danh sách thứ nên cắt.',
    readMinutes: 5,
    quickRules: [
      '1/2 đĩa rau – 1/4 đạm nạc – 1/4 tinh bột chậm, thêm 1 thìa nhỏ chất béo tốt.',
      'Tập sáng xong ăn sáng giàu đạm trong vòng 60–90 phút.',
      'Cắt đường lỏng trước tiên — hiệu quả giảm mỡ bụng nhanh hơn bất kỳ bài tập nào.',
    ],
    sections: [
      {
        heading: 'Khung giờ ăn khớp với lịch tập',
        bullets: [
          '06:00–08:00 Ca Sáng (bụng rỗng): uống 300ml nước ấm, tập 15–18 phút. Sau tập ăn sáng trong 60–90 phút: 25–35g đạm + tinh bột chậm + rau/trái cây.',
          '12:00–13:00 Bữa trưa: đĩa ăn chuẩn, ăn chậm 15–20 phút, nghỉ 10 phút rồi đi bộ nhẹ.',
          'Bữa chiều 16:00–17:00 (nếu đói): sữa chua không đường / trứng luộc / trái cây ít ngọt. Tránh ăn quá no sát giờ Ca Tối 18:00 — nếu ăn tối trước tập, cách 60–90 phút và giảm dầu mỡ.',
          '18:00–20:00 Ca Tối: nếu tập xong mới ăn, ăn nhẹ nhàng (50–70% lượng bữa tối). Nếu tập muộn sau 19:45, bữa sau tập chỉ nên gồm đạm + rau, hạn chế tinh bột nhiều.',
          'Sau 21:00 không cần ăn khuya; nếu đói cồn cào 1 cốc sữa ấm không đường hoặc 1 hộp sữa chua không đường.',
        ],
      },
      {
        heading: 'Đạm, tinh bột, béo — chọn thực phẩm quen thuộc Việt Nam',
        bullets: [
          'Đạm nạc: ức gà, thịt bò nạc, thịt heo nạc, trứng, cá (basa, thu, nục, hồi), tôm, đậu phụ, sữa chua Hy Lạp, sữa đậu nành không đường.',
          'Tinh bột chậm: gạo lứt/gạo lật, yến mạch, khoai lang, bún gạo, bánh mì nguyên cám, ngô, đậu.',
          'Chất béo tốt: dầu oliu, dầu đậu nành, hạt (hạnh nhân, óc chó, bí), cá béo, bơ.',
          'Rau củ: cải xanh, rau muống, bông cải, dưa chuột, cà chua, nấm, mướp, bí xanh — luộc/hấp/xào ít dầu.',
        ],
      },
      {
        heading: 'Danh sách "cắt trước" để bụng phẳng nhanh',
        bullets: [
          'Đường lỏng: trà sữa, nước ngọt, nước ép đóng chai, cà phê sữa đặc. Đây là nguồn calo rỗng dễ tích mỡ nội tạng nhất.',
          'Đồ chiên rán, đồ ăn nhanh, snack đóng gói, bánh ngọt công nghiệp.',
          'Rượu bia: vừa nhiều calo vừa làm giảm tổng hợp đạm cơ và tăng cảm giác thèm ăn hôm sau.',
          'Ăn quá nhiều muối/bột ngọt và đồ chế biến sẵn: gây giữ nước, bụng phình buổi sáng.',
          'Nói không với "detox nước ép" hay nhịn ăn cực đoan: chỉ làm mất nước và cơ, dễ tăng lại.',
        ],
      },
      {
        heading: 'Quy tắc 80/20 & bữa tiệc',
        bullets: [
          '80% bữa ăn đúng kế hoạch, 20% linh hoạt (1 bữa yêu thích/tuần). Không có thực phẩm nào là "cấm tuyệt đối" — chỉ là phần nhỏ và không lặp mỗi ngày.',
          'Nếu lỡ ăn quá đà ở bữa tiệc: không nhịn ăn ngày hôm sau, chỉ quay lại quy tắc đĩa ăn và đi bộ nhiều hơn 10 phút.',
          'Khi đi ăn ngoài: gọi món luộc/hấp/nướng, xin ít cơm, bỏ nước sốt đặc, gọi thêm rau.',
        ],
      },
    ],
  },
  {
    id: 'daily-movement',
    category: 'Vận động hằng ngày',
    title: 'Cơ thể vận động & cử động cả ngày như thế nào?',
    summary:
      'Buổi tập là viên ngọc, nhưng chiếc hộp chứa nó là 23 giờ còn lại. Đây là cách vận động nền (NEAT) và tư thế đúng mỗi ngày.',
    readMinutes: 4,
    quickRules: [
      'Mục tiêu 7.000–10.000 bước/ngày; ít nhất 1 lần đi bộ 10 phút sau mỗi bữa ăn.',
      'Cứ mỗi 45–60 phút ngồi → đứng dậy 2 phút: vươn vai, xoay hông, đi lấy nước.',
      'Ngồi đúng: tai – vai – hông thẳng hàng, chân chạm đất, màn hình ngang tầm mắt.',
    ],
    sections: [
      {
        heading: 'NEAT — "vũ khí bí mật" đốt mỡ bụng',
        bullets: [
          'NEAT (Non-Exercise Activity Thermogenesis) là năng lượng tiêu hao từ mọi cử động không phải tập: đi bộ, đứng, leo cầu thang, dọn nhà, cử động chân tay.',
          'Người ít vận động có thể đốt ít hơn người vận động nhiều 300–500 kcal/ngày — con số tương đương cả một buổi tập.',
          'Thực tế: đi thang bộ thay thang máy 2–4 tầng, xuống xe buýt sớm 1 trạm, đứng khi nghe điện thoại, đi bộ 10 phút sau bữa ăn.',
        ],
      },
      {
        heading: 'Tư thế ngồi & đứng chỉnh lệch mặt',
        bullets: [
          'Không chống cằm, không đẩy đầu về trước nhìn màn hình — giữ tai trên vai, cằm hơi thu nhẹ.',
          'Không nghiêng đầu một bên khi nghe điện thoại; không kẹp điện thoại giữa vai và tai.',
          'Không cắn chặt răng khi tập trung; để hàm trên – dưới tách nhẹ 2mm, lưỡi áp vòm miệng.',
          'Không ngồi vắt chân quá lâu một bên; không nằm nghiêng đè cùng một bên má mỗi đêm.',
        ],
      },
      {
        heading: 'Cách cử động trong ngày — checklist cử động nhỏ',
        bullets: [
          'Sáng thức dậy: vươn dài toàn thân 10 giây, xoay cổ nhẹ, uống 300ml nước ấm.',
          'Trong giờ làm: mỗi 45–60 phút đứng lên, xoay vai ra sau 10 lần, gập người nhẹ 10 giây, uống nước.',
          'Sau bữa ăn: đi bộ thong thả 10 phút — không cần nhanh, không cầm đồ ăn.',
          'Buổi tối: thở bụng 4-6 năm nhịp trước khi ngủ, thả lỏng cơ hàm, đặt lưỡi đúng vị trí.',
          'Ngủ ngửa (hoặc nghiêng luân phiên nếu không ngửa được), gối thấp vừa cổ.',
        ],
      },
      {
        heading: 'Mức vận động theo tuần',
        bullets: [
          'Mục tiêu tối thiểu: 150 phút vận động cường độ vừa (đi bộ nhanh) hoặc 75 phút mạnh mỗi tuần + 2 buổi tăng cường cơ.',
          'Với kế hoạch này: 2 buổi/tuần Ca Tối cường độ mạnh hơn + đi bộ hằng ngày là đủ đạt chuẩn.',
          'Nếu hôm nào ngồi cả ngày: thêm 20 phút đi bộ nhanh sau tối — dễ thực hiện và giúp ngủ sâu hơn.',
        ],
      },
    ],
  },
  {
    id: 'warmup-cooldown',
    category: 'Vận động hằng ngày',
    title: 'Khởi động & hạ nhiệt 2 phút đúng cách',
    summary:
      'Mỗi buổi tập đã có sẵn khởi động – hạ nhiệt ngắn trong app. Hiểu vì sao cần làm để cơ thể mở khớp và xả căng đúng chỗ.',
    readMinutes: 3,
    quickRules: [
      'Khởi động = làm nóng khớp + thở sâu + vài nhịp động tác nhẹ, KHÔNG giãn tĩnh mạnh trước khi gồng.',
      'Hạ nhiệt = thở 4-6 hạ nhịp tim + giãn cơ vùng vừa tập.',
      'Nếu trời lạnh hoặc mới thức: khởi động lâu hơn 30–60 giây.',
    ],
    sections: [
      {
        heading: 'Khởi động Ca Sáng (khoảng 90 giây)',
        bullets: [
          'Xoay cổ chậm 5 vòng mỗi bên, xoay vai 10 vòng ra sau.',
          'Thở bụng 5 nhịp: hít mũi 4 giây phình bụng, thở miệng 6 giây xẹp bụng.',
          'Nâng gối nhẹ tại chỗ 20 giây, vươn vai lên trần 10 giây.',
        ],
      },
      {
        heading: 'Khởi động Ca Tối (khoảng 2 phút)',
        bullets: [
          'Xoay cổ – vai – cổ tay – cổ chân 30 giây mỗi khớp.',
          'Cat-Cow 8 nhịp chậm: hít vào vòm lưng – thở ra ưỡn lưng, thư giãn cột sống.',
          'Squat không tạ 10 nhịp + 5 nhịp thở bụng sâu.',
          'Nếu vai/cổ tay yếu: thêm xoay cổ tay 20 giây và đẩy tay vào tường 10 giây.',
        ],
      },
      {
        heading: 'Hạ nhiệt sau tập',
        bullets: [
          'Thở 4-6 năm nhịp: hít mũi 4 giây, thở miệng 6 giây để hạ nhịp tim.',
          'Giãn cơ vùng vừa tập: ngực, vai, cơ chân, cơ gập hông — mỗi vùng 20–30 giây.',
          'Thả lỏng quai hàm, đặt lưỡi lên vòm miệng, uống 200–300ml nước.',
        ],
      },
    ],
  },
  {
    id: 'facial-asymmetry',
    category: 'Lệch mặt',
    title: 'Lệch mặt: hiểu đúng & lộ trình 4–12 tuần',
    summary:
      'Không ai có khuôn mặt cân xứng hoàn hảo. Điều chỉnh được là các yếu tố chức năng: cơ cắn căng, tư thế cổ, thói quen nhai và ngủ.',
    readMinutes: 5,
    quickRules: [
      'Tập trung nhả bên cơ căng/to hơn và kích hoạt bên yếu hơn — không tập đối xứng đều máy móc.',
      'Kiên trì 5–10 phút/ngày, đều đặn 4–12 tuần mới thấy thay đổi rõ.',
      'Lệch do xương hàm thật sự cần bác sĩ/chuyên gia răng hàm mặt — bài tập chỉ xử lý phần cơ mềm & tư thế.',
    ],
    sections: [
      {
        heading: 'Nguyên nhân thường gặp',
        bullets: [
          'Nhai lệch một bên lâu ngày → cơ cắn bên đó dày và to hơn, mặt bên đó vuông hơn.',
          'Nghiến răng / cắn chặt khi ngủ hoặc khi tập trung → cơ cắn và cơ thái dương căng cứng, có thể gây đau khớp thái dương hàm (TMJ).',
          'Tư thế đầu đẩy về trước, ngủ nghiêng một bên, chống cằm, kẹp điện thoại → cơ cổ (SCM) co kéo lệch trục.',
          'Mất răng, khớp cắn lệch, thói quen đặt hàm lệch → cần nha sĩ đánh giá nếu kéo dài.',
        ],
      },
      {
        heading: 'Tự kiểm tra trong 30 giây',
        bullets: [
          'Đặt 2 đầu ngón tay lên hai góc hàm dưới rồi cắn nhẹ răng hàm: bên nào cơ phồng to, dày, cứng hơn là bên cơ cắn đang quá tải.',
          'Chụp ảnh camera sau (không lật gương) khi thả lỏng mặt dưới ánh sáng đều: bên góc hàm vuông hơn là bên cần nhả.',
          'Ghi nhớ: bạn thường nhai chủ yếu bên nào, nằm nghiêng bên nào, có hay nghiến răng khi thức dậy không.',
          'Chọn kết quả ở Cài đặt → app sẽ tự đổi hướng dẫn bài tập lệch mặt theo bên của bạn.',
        ],
      },
      {
        heading: 'Quy trình mỗi ngày',
        bullets: [
          'Ca Sáng (5 phút): SCM Neck Stretch nhả bên căng → Chin Tucks chỉnh trục cổ → Masseter Release bên to/căng → Cheek Lifter kích hoạt bên yếu.',
          'Ca Tối (3 phút): Massage nhả cơ cắn sâu + xoa dịu cơ thái dương + 3 nhịp Chin Tuck trên giường.',
          'Ban ngày: nhai đều 2 bên (chủ động nhai bên yếu nhiều hơn ~60/40), không cắn chặt răng, không chống cằm, đặt lưỡi áp vòm miệng.',
          'Khi ngủ: nằm ngửa, gối thấp để cổ trung lập; tránh nằm nghiêng đè lên bên cơ đang căng.',
        ],
      },
      {
        heading: 'Lưu ý an toàn',
        bullets: [
          'Da mặt và cơ hàm rất mỏng — day/ấn với lực vừa phải, chậm rãi 5–8 giây mỗi vị trí, không gây đau nhói.',
          'Nếu đau khớp hàm, há miệng thấy tiếng kêu lục khục kèm đau, hoặc lệch cắn rõ rệt → đi khám răng hàm mặt / chuyên gia TMJ thay vì tự xử lý.',
          'Đừng kỳ vọng thay đổi xương: kết quả đến từ giảm căng cơ, giảm phù nề, cải thiện tư thế và thói quen — thường thấy mềm mặt hơn sau 2–4 tuần.',
        ],
      },
    ],
  },
  {
    id: 'core-control-endurance',
    category: 'Core kiểm soát',
    title: 'Core kiểm soát & sức bền "phòng the": kéo dài thời gian ấy ấy',
    summary:
      'Kiểm soát thời gian là kỹ năng của cơ sàn chậu, hơi thở và hệ thần kinh — không phải "cố gắng hơn". Đây là bộ quy tắc an toàn và thực tế.',
    readMinutes: 6,
    quickRules: [
      'Kegel (co–giữ–thả) 3 hiệp × 10 giây/ngày, thả lỏng hoàn toàn giữa các hiệp.',
      'Luôn kết hợp Reverse Kegel & thở 4-6 để cơ sàn chậu không bị cứng quá mức.',
      'Kỹ thuật stop-start / dừng siết khi hưng phấn gần đỉnh, lặp lại 3–5 lần/buổi.',
      'Nếu đau khi quan hệ, tiểu buốt, rò tiểu hoặc tình trạng kéo dài → gặp bác sĩ chuyên khoa.',
    ],
    sections: [
      {
        heading: 'Cơ sàn chậu là gì và liên quan thế nào?',
        bullets: [
          'Cơ sàn chậu là một tấm cơ hình chiếc võng nâng đỡ bàng quang, ruột và cơ quan sinh dục, nằm giữa xương mu và xương cụt.',
          'Khi co tốt: hỗ trợ kiểm soát phản xạ xuất tinh ở nam, tăng cảm giác và hỗ trợ kiểm soát tốt hơn ở cả nam và nữ.',
          'Khi quá căng (thường do nghiến răng, stress, siết bụng liên tục): gây đau vùng chậu, khó kiểm soát hơn — vì vậy phải tập cả bài "thả" (Reverse Kegel).',
          'Nhóm cơ này làm việc cùng cơ lõi sâu, cơ mông và cơ hoành — nên khối Core Kiểm Soát trong app gồm Kegel + Reverse Kegel + Glute Bridge.',
        ],
      },
      {
        heading: 'Cách nhận biết và tập Kegel đúng (cho nam)',
        bullets: [
          'Tưởng tượng bạn đang cố nín tiểu VÀ nín trung tiện cùng lúc, rồi kéo điểm đó nhẹ lên phía rốn — đó là co cơ sàn chậu.',
          'Kiểm tra đúng: mông, đùi, bụng dưới phải mềm; nếu mông căng lên là đang siết sai cơ.',
          'Tập nằm ngửa co gối hoặc ngồi thẳng lưng 3 hiệp × 10 giây (co giữ 10 giây, thả 10 giây). Nếu mỏi giảm còn 5 giây.',
          'Không tập bằng cách ngắt dòng tiểu giữa chừng — chỉ dùng cách đó một lần để tìm cơ, không lặp lại.',
          'Tiến triển sau 2–4 tuần: tăng lên 12–15 giây hoặc tập ở tư thế đứng/ngồi ít tựa hơn; xen kẽ "co nhanh – thả nhanh" 10 nhịp.',
        ],
      },
      {
        heading: 'Reverse Kegel & thở 4-6',
        bullets: [
          'Hít mũi 4 giây phình bụng dưới, thở miệng 6 giây chúm môi như thổi nến, đồng thời hơi thả lỏng cơ sàn chậu xuống (không rặn).',
          'Tập 2 hiệp × 20 giây sau Kegel hoặc lúc căng thẳng trước khi ngủ — giúp cơ sàn chậu linh hoạt và giảm lo âu.',
          'Thở chậm kích hoạt hệ thần kinh phó giao cảm (trạng thái bình tĩnh), giảm hưng phấn quá nhanh do lo lắng.',
        ],
      },
      {
        heading: 'Kỹ thuật hành vi: stop-start & dừng siết',
        bullets: [
          'Stop-start: khi thấy hưng phấn tiến gần ngưỡng "không thể dừng" (khoảng 7–8/10), dừng kích thích 20–30 giây, hít thở sâu 4-6, rồi tiếp tục. Lặp lại 3–5 lần/buổi.',
          'Dừng siết (squeeze): báo bạn đời dừng, dùng tay nhẹ nhàng bóp phần gốc dương vật 5–10 giây hoặc thả lỏng cơ sàn chậu, sau đó tiếp tục khi cảm giác giảm.',
          'Tập một mình trước (không cần cả mục tiêu kết thúc) 2–3 lần/tuần, sau đó áp dụng khi gần gũi.',
          'Giảm lo âu thành tích: trò chuyện cởi mở với bạn đời, tập trung vào cảm giác chung thay vì đồng hồ — lo âu là yếu tố cực kỳ hay gặp.',
        ],
      },
      {
        heading: 'Lối sống hỗ trợ',
        bullets: [
          'Ngủ đủ 7–8 tiếng, giảm rượu bia, không hút thuốc — đều ảnh hưởng trực tiếp mạch máu và thần kinh.',
          'Cardio 150 phút/tuần (đi bộ nhanh, đạp xe, bơi) + bài tập tăng cơ trong app để cải thiện lưu thông máu và testosterone tự nhiên.',
          'Giảm căng thẳng: thở 4-6, thiền 5 phút, không xem nội dung khiến bản thân quá kích thích trước khi gần gũi.',
          'Không lạm dụng gel/chất làm chậm có chất gây tê mà không có hướng dẫn y tế; nếu vấn đề dai dẳng (xuất tinh sớm kéo dài >6 tháng, đau, hoặc rối loạn cương) hãy gặp bác sĩ nam khoa/chuyên gia tiết niệu — đó là chuyện y tế bình thường.',
        ],
      },
    ],
  },
  {
    id: 'schedule-makeup-rules',
    category: 'Quy tắc lịch & tập bù',
    title: 'Ngày nghỉ, lỡ buổi & quy tắc tập bù',
    summary:
      'Đây là "luật chơi" được app tự động áp dụng trong Lịch 30 ngày: khi nào nghỉ, khi nào tập bù, khi nào bỏ qua để không kiệt sức.',
    readMinutes: 5,
    quickRules: [
      'Chủ Nhật là ngày phục hồi chủ động — Ca Tối có thể nghỉ hoàn toàn, không cần bù.',
      'Lỡ 1 buổi: tập bù trong vòng 48 giờ, KHÔNG bao giờ tập dồn 2 buổi nặng liền nhau.',
      'Lỡ ≥3 ngày: bỏ phần cũ, quay lại đúng lịch hôm nay và giảm tăng tiến về 0 trong 2 tuần.',
    ],
    sections: [
      {
        heading: 'Ngày nào nghỉ?',
        bullets: [
          'Chủ Nhật = ngày phục hồi chủ động: Ca Sáng chỉ Vacuum nhẹ + lệch mặt; Ca Tối là RKC Max Hold Test + giãn cơ + nhả hàm. Buổi tối này có thể nghỉ hoàn toàn mà không bị tính là bỏ lỡ.',
          'Nếu sau 48 giờ vẫn đau mỏi cơ nhiều, hoặc đang sốt/đau khớp: nghỉ thêm 1 ngày, chỉ thở bụng và giãn nhẹ. Sức khỏe đứng trước streak.',
          'Mỗi 4 tuần có thể làm 1 tuần nhẹ (deload): giữ nguyên bài nhưng không tăng tiến, hoặc giảm về mức chuẩn +0s.',
          'Ca Sáng 15–18 phút, Ca Tối 20–30 phút: nếu hôm nào quá bận, ưu tiên Ca Sáng (đốt mỡ bụng + mặt) và chỉ làm phần chính của Ca Tối — một buổi 10 phút vẫn tốt hơn bỏ hẳn.',
        ],
      },
      {
        heading: 'Quy tắc tập bù chi tiết',
        bullets: [
          'Lỡ Ca Sáng: tập bù ngay trong ngày (trước 12:00 nếu được) hoặc gộp đầu Ca Tối cùng ngày bằng cách chạy Ca Sáng trước rồi nghỉ 5 phút mới vào Ca Tối. Không bù sang quá 48 giờ.',
          'Lỡ Ca Tối: chạy bù vào Ca Tối hôm sau TRƯỚC buổi chính nếu bạn thấy khỏe (hoặc sáng hôm sau nếu rảnh). Nếu lỡ 2 buổi tối liên tiếp → bỏ buổi cũ, chỉ tập buổi của ngày hôm nay.',
          'Lỡ 3–4 ngày liên tục: không dồn tập bù. Bỏ phần đã lỡ, quay lại đúng lịch hôm nay, đặt Tăng tiến về +0s trong 2 tuần đầu để cơ làm quen lại.',
          'Lỡ Chủ Nhật (phục hồi): không cần bù — cứ bắt đầu tuần mới bình thường.',
          'Trong app: mục Lộ trình → Lịch 30 ngày. Buổi bị lỡ trong 48 giờ hiện nút "Tập bù"; hoàn thành xong sẽ được tính công vào đúng ngày bị lỡ (và không bị tính đúp với buổi hôm nay).',
        ],
      },
      {
        heading: 'Vì sao không nên tập bù dồn?',
        bullets: [
          'Gồng tĩnh cường độ cao gây vi tổn thương sợi cơ cần 24–48 giờ hồi phục. Tập dồn 2–3 buổi nặng cùng ngày làm tăng nguy cơ quá tải, đau khớp, giảm chất lượng gồng.',
          'Thói quen duy trì quan trọng hơn "trả nợ bài tập": một buổi nhẹ đúng lịch hôm nay thắng ba buổi dồn cuối tuần.',
          'App tự phân loại: bỏ lỡ ≤2 ngày → cần bù; >2 ngày → tự động bỏ qua (hiển thị "Đã bỏ qua — quay lại lịch hôm nay") để bạn không bị cảm giác mắc nợ.',
        ],
      },
    ],
  },
  {
    id: 'recovery-safety',
    category: 'Phục hồi & An toàn',
    title: 'Đau cơ – đau khớp: khi nào dừng, ngủ & nước',
    summary:
      'Phân biệt đau ê ẩm bình thường với tín hiệu nguy hiểm, và cách hồi phục nhanh hơn sau mỗi buổi gồng tĩnh.',
    readMinutes: 4,
    quickRules: [
      'Đau ê ẩm cơ 1–2 ngày sau tập: bình thường. Đau nhói ở khớp, tê, chóng mặt: DỪNG ngay.',
      'Không nín thở lâu khi gồng — thở ra từng nhịp ngắn để tránh tăng huyết áp đột ngột.',
      'Ngủ 7–8 tiếng + đủ nước + đủ đạm là "thuốc hồi phục" mạnh nhất.',
    ],
    sections: [
      {
        heading: 'Phân biệt cảm giác sau tập',
        bullets: [
          'DOMS (đau cơ khởi phát chậm): mỏi, ê ẩm, cứng cơ 12–48 giờ sau tập, đỡ dần khi khởi động nhẹ — bình thường, không cần nghỉ hẳn.',
          'Đau cơ vùng cổ, cơ cắn, cổ tay do tư thế sai: cần rà soát kỹ thuật (xem lỗi sai cần tránh trong từng bài), giảm thời gian giữ.',
          'Đau nhói ở khớp vai, khuỷu, cổ tay, thắt lưng, đầu gối, hoặc tê lan tay/chân: dừng ngay buổi tập, nghỉ, nếu không giảm trong 48–72 giờ hãy đi khám.',
          'Chóng mặt, đau đầu dữ dội, đau ngực, khó thở: dừng hoàn toàn và tìm trợ giúp y tế.',
        ],
      },
      {
        heading: 'Nguyên tắc thở an toàn',
        bullets: [
          'Không nín thở kiểu Valsalva lâu (gồng cứng + nín thở hoàn toàn) — nó làm huyết áp tăng vọt tạm thời.',
          'Thay vào đó: thở ngắn đều qua khe răng hoặc thở ra nhẹ khi đạt lực tối đa; hít vào khi thả lỏng giữa hiệp.',
          'Khi hết hiệp, thở ra chậm 4-6 vài nhịp trước khi vào hiệp sau.',
        ],
      },
      {
        heading: 'Hồi phục nhanh hơn',
        bullets: [
          'Ngủ 7–8 tiếng phòng tối, mát, hạn chế màn hình 30 phút trước ngủ.',
          'Uống nước đều cả ngày 2–2,5 lít; bổ sung chút muối/kali tự nhiên (chuối, rau xanh) nếu đổ mồ hôi nhiều.',
          'Tắm hơi/nước ấm sau tập, giãn nhẹ và đi bộ thong thả giúp giảm cứng cơ.',
          'Đạm 25–35g sau tập trong vòng 1–2 giờ; carb vừa phải giúp nạp lại glycogen.',
        ],
      },
      {
        heading: 'Dụng cụ thay thế tại nhà (không bắt buộc)',
        bullets: [
          'Thảm yoga/thảm xốp mỏng hoặc ghế đệm mỏng để bảo vệ cùi chỏ, cổ tay, xương cụt.',
          'Khăn gấp nhỏ kê dưới đầu gối/ngực khi cần giảm đau khớp.',
          'Tường phẳng + sàn gạch không trơn cho Wall Sit và Pseudo-Planche.',
          'Tuyệt đối không dùng dây đai tự chế, tạ nước không chắc chắn hay ghế lung lay.',
        ],
      },
    ],
  },
  {
    id: 'progress-overload',
    category: 'Nguyên lý tập',
    title: 'Tăng tiến +5s/+10s & cách đo tiến bộ đúng',
    summary:
      'Cơ chỉ thay đổi khi chịu kích thích lớn hơn mức quen thuộc. App có sẵn cơ chế tăng tiến — đây là lúc và cách dùng.',
    readMinutes: 3,
    quickRules: [
      'Chỉ tăng +5s khi hoàn thành trọn buổi ở RPE ≤7 hai lần liên tiếp.',
      'Tăng tiến áp dụng cho bài gồng tĩnh; bài mặt và Kegel giữ nguyên thời gian.',
      'Tăng chậm mà đều: +5s mỗi 1–2 tuần là con số bền vững.',
    ],
    sections: [
      {
        heading: 'Khi nào nâng mức tăng tiến?',
        bullets: [
          'Nếu giữ đủ hiệp mà sau 10–15 giây mới bắt đầu run nhẹ, hơi thở vẫn ổn: có thể tăng +5s ở Cài đặt.',
          'Nếu run ngay giây đầu, kỹ thuật vỡ (võng lưng, cong cổ, nhún vai): giảm về mức trước, ưu tiên kỹ thuật sạch.',
          'Sau 1 tuần ốm hoặc nghỉ dài: tạm về +0s.',
        ],
      },
      {
        heading: 'Hồ sơ theo dõi nên xem mỗi tuần',
        bullets: [
          'Vòng bụng (cm) — thước đo chính của mục tiêu phẳng bụng, đo sáng bụng đói.',
          'Cân nặng (kg) — xu hướng trung bình 2–4 tuần, không phải từng ngày.',
          'Kỷ lục RKC Plank (giây) — kiểm tra Chủ Nhật, tăng dần là thấy rõ sức mạnh lõi.',
          'Cảm giác năng lượng, giấc ngủ, mức tăng tiến hiện tại, số buổi hoàn thành/tuần.',
          'Ảnh chụp trước – sau mỗi 2 tuần cùng góc, cùng ánh sáng.',
        ],
      },
    ],
  },
];
