import type { KnowledgeArticle, KnowledgeCategory, MealPlanDay } from './types';

export const KNOWLEDGE_CATEGORIES: KnowledgeCategory[] = [
  'Nguyên lý tập',
  'Dinh dưỡng',
  'Vận động hằng ngày',
  'Mặt & Tư thế',
  'Core kiểm soát',
  'Quy tắc lịch & tập bù',
  'Phục hồi & An toàn',
  'Lộ trình 12 tháng',
];

export const DAILY_TIPS: string[] = [
  'Giảm mỡ bụng là cuộc chơi của tổng calo cả ngày — bài tập chỉ chiếm ~20%, đĩa ăn và vận động nền chiếm ~80%.',
  'Tập lúc bụng hơi rỗng (sáng bụng đói hoặc cách bữa chiều 60–90 phút trước buổi tối tổng hợp) là thời điểm vàng để hóp bụng chân không rút sâu hơn.',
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
  'Cổ rùa làm mặt trông kém sắc và nọng cằm hơn: mỗi 45–60 phút ngồi, trượt cằm lùi 10 nhịp rồi đứng ép lưng – vai – ót vào tường 20 giây.',
  'Cơ thái dương chỉ là cơ nhai mỏng: xoa ấm – day nhả bên nhai nhiều giúp vùng thái dương mềm và no hơn, nhưng đừng cắn chặt răng để “tập” kẻo đau khớp hàm.',
  'Không bài tập nào làm thay đổi xương mũi hay xương hàm: đường hàm sắc đến từ giảm mỡ toàn thân, tư thế cổ thẳng, ngủ đủ và bớt ăn mặn gây phù.',
];

export const MEAL_PLAN_7_DAYS: MealPlanDay[] = [
  {
    day: 'Thứ 2',
    breakfast: '2 trứng luộc + 1 lát bánh mì nguyên cám + 1 quả chuối nhỏ + trà xanh không đường',
    lunch: 'Ức gà áp chảo 150g + cơm gạo lứt 1 chén nhỏ + rau luộc/rau xào ít dầu',
    dinner: 'Cá basa/cá thu hấp 150g + canh rau cải + 1/2 chén cơm hoặc khoai lang 100g',
    snack: 'Sữa chua Hy Lạp không đường 1 hộp + 10 hạt hạnh nhân',
    note: 'Tập buổi tối tổng hợp (mặc định): ăn tối trước 18:00 khoảng 60–90 phút hoặc ăn nhẹ chuối trước tập.',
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
    note: 'Bữa tối nhẹ trước buổi tối tổng hợp / Ca Tối tăng tải.',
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
      'Kết hợp gồng tĩnh + bài động có tempo (chống đẩy chậm, kéo khăn, split squat) để tăng cơ toàn biên độ.',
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
          'Vì sao lộ trình hiện tại có thêm bài động? Gồng tĩnh chỉ mạnh ở đúng góc giữ; thêm 1–2 bài động tempo (chống đẩy chậm, kéo khăn trượt sàn, split squat) giúp cơ phát triển toàn biên độ, dễ đo tiến bộ bằng số nhịp và tạo nền tảng khớp – gân vững hơn.',
          'Bài động có tempo vẫn giữ tinh thần "ít cử động": mỗi nhịp chậm 3–4 giây, chỉ cần 6–10 nhịp là đủ căng cả hiệp, không bật nhảy, không ồn.',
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
      'Với 169cm – 63kg (BMI 22,1): bạn thuộc dạng "gầy nhưng hơi mềm bụng" — mục tiêu đúng là tái tạo thân hình (tăng cơ – giảm mỡ), không phải giảm cân mạnh.',
    ],
    sections: [
      {
        heading: 'Con số của bạn: 169cm – 63kg (BMI 22,1)',
        bullets: [
          'Cân nặng đã ở vùng lý tưởng — đừng cố giảm xuống dưới 58–60kg vì sẽ mất cơ, người gầy tóp chứ không lộ 6 múi đẹp.',
          'Mục tiêu thực tế: giữ cân quanh 60–62kg trong 3–4 tháng đầu, giảm vòng bụng 4–7cm nhờ mỡ giảm – cơ tăng (tái tạo). Tỉ lệ mỡ nam để lộ 6 múi thường khoảng 12–14% (tuỳ cơ địa và độ dày cơ bụng).',
          'Vòng bụng nên đưa về dưới 80–82cm (ngưỡng nguy cơ theo tỉ lệ vòng bụng/chiều cao là 84,5cm). Đo sáng bụng đói ngang rốn mỗi tuần.',
          'Tốc độ hợp lý: vòng bụng –0,5 đến –1cm/tuần; cân nặng có thể đứng yên vài tuần là bình thường khi cơ tăng bù mỡ giảm — hãy nhìn vòng bụng, ảnh chụp và số nhịp chống đẩy.',
          'Mốc kỳ vọng: 4–8 tuần thấy bụng phẳng hơn – tay vai săn rõ; 3–4 tháng thấy bụng trên có nét khi gồng; 6–10 tháng 6 múi lộ rõ khi thả lỏng nếu duy trì ăn đủ đạm + tập đều.',
        ],
      },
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
          'Đạm: 1,6–2,2 g/kg cân nặng/ngày — với bạn 63kg là khoảng 100–140g/ngày (mục tiêu ngọt: ~120g). Chia đều 3–4 bữa, mỗi bữa 30–40g.',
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
      'Với 63kg: đạm ~100–140g/ngày, nước 2–2,5 lít, năng lượng quanh mức duy trì ~2.000–2.300 kcal (tùy mức vận động).',
      'Tập xong ăn bữa giàu đạm trong vòng 60–90 phút (mặc định buổi tối tổng hợp ăn tối nhẹ; chọn 2 ca thì ăn sáng sau Ca Sáng).',
      'Cắt đường lỏng trước tiên — hiệu quả giảm mỡ bụng nhanh hơn bất kỳ bài tập nào.',
    ],
    sections: [
      {
        heading: 'Khung giờ ăn khớp với lịch tập',
        bullets: [
          '06:00–08:00 Ca Sáng (chỉ khi chọn chế độ 2 ca, bụng rỗng): uống 300ml nước ấm, tập 22–24 phút. Sau tập ăn sáng trong 60–90 phút: 25–35g đạm + tinh bột chậm + rau/trái cây.',
          '12:00–13:00 Bữa trưa: đĩa ăn chuẩn, ăn chậm 15–20 phút, nghỉ 10 phút rồi đi bộ nhẹ.',
          'Bữa chiều 16:00–17:00 (nếu đói): sữa chua không đường / trứng luộc / trái cây ít ngọt. Tránh ăn quá no sát giờ tập tối 18:00 — nếu ăn tối trước tập, cách 60–90 phút và giảm dầu mỡ.',
          '18:00–20:00 Buổi tối tổng hợp (mặc định, ~51–56 phút; Chủ Nhật ~37 phút) hoặc Ca Tối (chế độ 2 ca): nếu tập xong mới ăn, ăn nhẹ nhàng (50–70% lượng bữa tối). Nếu tập muộn sau 19:45, bữa sau tập chỉ nên gồm đạm + rau, hạn chế tinh bột nhiều.',
          'Sau 21:00 không cần ăn khuya; nếu đói cồn cào 1 cốc sữa ấm không đường hoặc 1 hộp sữa chua không đường.',
        ],
      },
      {
        heading: 'Con số & cách chia đạm cho 169cm – 63kg',
        bullets: [
          'Mục tiêu đạm ~120g/ngày: ví dụ sáng 2 trứng + 1 hộp sữa chua Hy Lạp (~25g), trưa 150g ức gà/cá (~35g), phụ 1 hộp sữa đậu nành không đường + trứng (~15g), tối 150g cá/thịt nạc/đậu phụ (~35g) — tổng ~110–125g.',
          'Năng lượng: ước tính duy trì của bạn khoảng 2.000–2.300 kcal/ngày tùy mức đi bộ – vận động. Giai đoạn tái tạo: ăn quanh mức duy trì, và nếu sau 2 tuần vòng bụng không nhích thì giảm nhẹ 200–300 kcal (đừng cắt sâu).',
          'Giai đoạn siết 6 múi (nếu cần, thường từ tháng thứ 5–9): thâm hụt nhẹ 300–400 kcal để giảm 0,25–0,4 kg/tuần, vẫn giữ đạm 110–130g để không mất cơ.',
          'Không cần bữa ăn hoàn hảo: giữ đủ 3 bữa + 1 bữa phụ, mỗi bữa có một nguồn đạm rõ ràng và một nắm rau. Khi đi ăn ngoài, gọi món nướng/hấp/luộc, bớt cơm, thêm rau.',
          'Thực đơn 7 ngày bên dưới được thiết kế cho ~63kg, khoảng 1.800–2.100 kcal và ~100–120g đạm; tăng nhẹ khẩu phần nếu bạn đi bộ nhiều hoặc thấy quá đói.',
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
          'Với kế hoạch này: các buổi tối trong tuần (mặc định 1 buổi tổng hợp/ngày) + đi bộ hằng ngày là đủ đạt chuẩn vận động.',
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
        heading: 'Khởi động Ca Sáng khi chọn 2 ca (khoảng 90 giây)',
        bullets: [
          'Xoay cổ chậm 5 vòng mỗi bên, xoay vai 10 vòng ra sau.',
          'Thở bụng 5 nhịp: hít mũi 4 giây phình bụng, thở miệng 6 giây xẹp bụng.',
          'Nâng gối nhẹ tại chỗ 20 giây, vươn vai lên trần 10 giây.',
        ],
      },
      {
        heading: 'Khởi động buổi tối / buổi tổng hợp (khoảng 2 phút)',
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
    category: 'Mặt & Tư thế',
    title: 'Lệch mặt do nhai một bên: hiểu đúng & lộ trình 4–12 tuần',
    summary:
      'Bạn quen nhai bên trái nên cơ cắn bên trái dày hơn — phần lớn là mô mềm, không phải xương. Sửa bằng thói quen nhai cân bằng, nhả cơ bên trái, kích hoạt nhẹ bên phải và chỉnh trục cổ.',
    readMinutes: 6,
    quickRules: [
      'Vài tuần tới nhai đều ~60/40 ưu tiên bên phải (bên yếu hơn), tránh nhai kẹo cao su một bên.',
      'Nhả cơ cắn + cơ thái dương bên trái lâu gấp đôi bên phải; chỉ kích hoạt nhẹ bên phải, không cắn chặt.',
      'Mỗi ngày ~11–12 phút khối Mặt – Cổ – Dáng (6 bài) — mặc định nằm trong buổi tối tổng hợp, hoặc Ca Sáng nếu chọn 2 ca; duy trì 4–12 tuần mới thấy rõ.',
      'Lệch cắn, đau khớp hàm, há miệng kêu lục khục → đi khám răng hàm mặt/chuyên gia TMJ, đừng tự nắn.',
    ],
    sections: [
      {
        heading: 'Vì sao nhai bên trái làm mặt lệch?',
        bullets: [
          'Cơ cắn (masseter) và cơ thái dương (temporalis) là hai cơ nhai chính. Nhai một bên nhiều tháng làm cơ bên đó dày, phì đại hơn; bên còn lại teo nhẹ hơn một chút.',
          'Kết quả: góc hàm bên trái vuông/to hơn, khi cười hoặc nói mặt bị kéo nhẹ về một bên, vùng thái dương bên trái có thể căng cứng hơn khi nghiến răng.',
          'Các yếu tố cộng thêm: nghiến răng/cắn chặt khi tập trung, tư thế cổ rùa, ngủ nghiêng một bên, chống cằm — đều là phần mềm có thể sửa được.',
          'Phần xương hàm lệch thật sự hoặc lệch khớp cắn do răng chỉ bác sĩ đánh giá được; bài tập chỉ xử lý cơ mềm, tư thế và phù nề.',
        ],
      },
      {
        heading: 'Quy trình dành riêng cho người hay nhai bên trái',
        bullets: [
          'Nhai: trong 4–8 tuần tới chủ động nhai thức ăn bên phải nhiều hơn (~60/40). Không cấm hoàn toàn bên trái, không nhai kẹo cao su một bên.',
          'Nhả bên trái: mỗi ngày day tròn cơ cắn bên trái 35–40s và cơ thái dương bên trái 25–35s (mặc định nằm cuối buổi tối tổng hợp; chọn 2 ca thì làm ở Ca Sáng); tối day nhả sâu 40s trước khi ngủ.',
          'Kích hoạt bên phải: nâng gò má bên phải 6–8 nhịp giữ 4–5s (không nheo mắt), xoa ấm thái dương và mở–ngậm hàm chậm 20–30% lực, tuyệt đối không cắn chặt.',
          'Tư thế: đặt lưỡi áp vòm miệng, môi khép, thở mũi; nằm ngửa khi ngủ; không chống cằm và không nghiêng đầu về một bên khi dùng điện thoại.',
          'Theo dõi: chụp ảnh mặt thẳng và nghiêng mỗi 2 tuần cùng ánh sáng; đánh giá khi thả lỏng cơ miệng chứ không phải lúc gồng cười.',
        ],
      },
      {
        heading: 'Thái dương – đường hàm – mắt – mũi – miệng: kỳ vọng thực tế',
        bullets: [
          'Thái dương: cơ thái dương rất mỏng; xoa ấm và kích hoạt nhẹ giúp vùng này mềm, đỡ hõm do căng cơ và nhìn no hơn khi bạn ngủ đủ, ăn đủ đạm. Không có bài tập nào làm dày xương sọ hay thay đổi khung mặt.',
          'Đường hàm sắc: 80% đến từ tỉ lệ mỡ toàn thân + tư thế đầu cổ thẳng (chin tuck) + giảm phù (bớt mặn, đủ nước, ngủ đủ). Bài tập hàm không đốt mỡ mặt; muốn đường hàm rõ hãy giảm mỡ theo lộ trình 12 tháng.',
          'Mắt: bài tập thư giãn mắt giảm mỏi, khô và giúp ánh nhìn tươi tỉnh — không làm thay đổi hình dáng mắt hay độ cận. Mũi: thở mũi giúp thông thoáng đường thở, không làm thay đổi xương mũi.',
          'Miệng – hàm: khép môi, lưỡi áp vòm miệng hỗ trợ dáng hàm và giảm khô miệng; không thay thế chỉnh nha nếu lệch cắn thật. Tránh cắn chặt răng, day khớp hàm mạnh hay dụng cụ tập hàm không có bác sĩ hướng dẫn.',
        ],
      },
      {
        heading: 'Lịch hằng ngày đã tích hợp trong app',
        bullets: [
          'Mặc định (1 buổi tối tổng hợp): khối Mặt – Cổ – Dáng 6 bài nằm cuối buổi tối, gồm Combo Cân Bằng Hàm – Má – Cổ (4 hiệp; Chủ Nhật bản chuyên sâu 5 hiệp) → Xoa ấm & kích hoạt cơ thái dương → Chin Tuck tựa tường (cổ rùa) → Wall Angel (dáng đứng) → Thư giãn mắt → Thở mũi – khép môi – lưỡi vòm miệng.',
          'Nếu chọn 2 ca: khối Mặt – Cổ – Dáng nằm ở Ca Sáng; Ca Tối Thứ 4/Thứ 7 thêm giãn cơ ngực khung cửa (sửa vai gù) và nhả hàm TMJ; Thứ 3/Thứ 6 thêm giãn cơ gập hông (chỉnh dáng đứng). Ở chế độ gộp, toàn bộ các bài này vẫn có đủ trong một buổi tối.',
          'Ban ngày: checklist thói quen nhắc nhai 60/40, không cắn chặt/chống cằm, lưỡi vòm miệng – thở mũi, cứ 45–60 phút làm 10 chin tuck.',
          'Khi ngủ: nằm ngửa, gối thấp vừa, hàm hở nhẹ 2mm; nếu nghiến răng nhiều hãy hỏi nha sĩ về máng bảo vệ.',
        ],
      },
      {
        heading: 'An toàn & khi nào cần đi khám',
        bullets: [
          'Da mặt và cơ hàm rất mỏng — day/ấn lực vừa phải, chậm rãi, không gây đau nhói; dừng ngay nếu đau đầu hoặc đau khớp hàm.',
          'Đau khớp thái dương hàm, há miệng kêu lục khục kèm đau, khóa hàm hoặc lệch cắn rõ rệt → khám răng hàm mặt / chuyên gia TMJ thay vì tự nắn.',
          'Không kỳ vọng thay đổi xương hay “đảo ngược” khuôn mặt: kết quả thực tế là mặt mềm hơn, ít phù, bớt căng cơ và cân đối hơn khi cười — thường nhận thấy sau 2–4 tuần, rõ hơn sau 8–12 tuần.',
        ],
      },
    ],
  },
  {
    id: 'face-sculpt-jawline',
    category: 'Mặt & Tư thế',
    title: 'Đường hàm sắc, thái dương đầy, mắt – mũi – miệng: cái gì tập được?',
    summary:
      'Tách rõ phần có thể cải thiện bằng bài tập – tư thế – lối sống và phần do xương/di truyền để bạn không mất thời gian với trò lừa.',
    readMinutes: 5,
    quickRules: [
      'Đường hàm sắc = mỡ toàn thân thấp + cổ thẳng trục + bớt phù + tư thế lưỡi/môi đúng.',
      'Thái dương đầy = xoa ấm – nhả cơ – kích hoạt nhẹ + ngủ đủ, đủ đạm; không phải do cắn tạ hàm.',
      'Mắt – mũi: bài tập chỉ giảm mỏi mắt và thông thoáng đường thở mũi, không đổi hình dạng.',
      'Tuyệt đối tránh cắn chặt răng, nắn khớp hàm mạnh và dụng cụ “tập hàm” không có bác sĩ.',
    ],
    sections: [
      {
        heading: 'Đường hàm sắc cạnh đến từ đâu?',
        bullets: [
          'Lớp mỡ dưới cằm và quanh mặt là yếu tố lớn nhất: khi tỉ lệ mỡ giảm về ~12–16%, đường viền hàm tự lộ rõ hơn mà không cần bài tập riêng cho mặt.',
          'Tư thế đầu – cổ: cổ rùa (đầu đưa ra trước) làm da dưới cằm chùng và che mất góc hàm. Chin Tuck hằng ngày kéo đầu về đúng trục, đường hàm trông gọn hơn ngay cả trước khi giảm mỡ.',
          'Phù nề: ăn mặn, thiếu ngủ, rượu bia làm mặt tích nước. Đủ nước 2–2,5 lít, ngủ 7–8 tiếng và giảm muối buổi tối giúp mặt gọn hơn rõ sau 1–2 tuần.',
          'Tư thế hàm – lưỡi: môi khép, lưỡi áp vòm miệng, thở mũi giúp cơ vùng dưới cằm hoạt động đúng và giảm khô miệng — nhưng không thay đổi xương hàm và không thay thế chỉnh nha.',
        ],
      },
      {
        heading: 'Thái dương hõm: làm đầy bằng cách nào?',
        bullets: [
          'Vùng thái dương hõm thường do khung xương + lớp mỡ + cơ thái dương mỏng; khi bạn gầy (BMI ~22, 63kg) hoặc ngủ kém/ăn thiếu đạm, vùng này càng hõm và trông mệt.',
          'Giải pháp an toàn: xoa ấm 2 bàn tay, day tròn nhả cơ thái dương bên căng 25–35s, mở–ngậm hàm chậm với lực 20–30% để kích hoạt nhẹ, sau đó vuốt thả lỏng.',
          'Hỗ trợ từ lối sống: ngủ 7–8 tiếng, đạm 100–140g/ngày, đủ chất béo lành mạnh và rau — da và mô mềm trông đầy hơn; tránh tụt cân quá nhanh.',
          'Không nên: cắn chặt răng/nghiến để “tập to” thái dương — dễ gây đau đầu, mỏi hàm, quá tải khớp TMJ mà hiệu quả thẩm mỹ rất hạn chế. Nếu hõm thái dương tiến triển kèm sụt cân không rõ nguyên nhân, hãy đi khám.',
        ],
      },
      {
        heading: 'Mắt – mũi – miệng: làm gì mỗi ngày?',
        bullets: [
          'Mắt: quy tắc 20-20-20 (20 phút nhìn gần → 20 giây nhìn xa ~6m), chớp mắt chậm 10 lần, úp lòng bàn tay ấm lên hốc mắt 25 giây không đè mắt — giảm mỏi, khô, giúp mắt sáng hơn.',
          'Mũi: hít thở hoàn toàn bằng mũi, giữ mũi thông bằng nước muối sinh lý khi nghẹt; thở mũi giúp không khí được làm ấm – ẩm – lọc và góp phần duy trì khép môi.',
          'Miệng: khép môi khi thở, tránh thở miệng khi ngủ; đặt cả lưỡi áp vòm miệng trên, răng chỉ chạm nhẹ hoặc tách 1–2mm; không đẩy lưỡi vào răng cửa.',
          'Nếu mắt mờ tăng nhanh, đau mắt, chóng mặt khi tập mắt; hoặc nghẹt mũi kéo dài, ngủ ngáy nhiều – ngưng thở khi ngủ → đi khám chuyên khoa.',
        ],
      },
      {
        heading: 'Thứ tự ưu tiên nếu chỉ có 10 phút mỗi ngày',
        bullets: [
          '1) Chin Tuck tựa tường 3 × 20 giây (đổi dáng cổ – đường hàm rõ nhất trên mỗi phút bỏ ra).',
          '2) Wall Angel 2 × 5–6 nhịp chậm (~6 giây/nhịp; mở ngực, vai không đổ về trước, dáng đứng cao hơn).',
          '3) Nhả cơ cắn – thái dương bên nhai nhiều 60 giây + thói quen nhai 60/40 sang bên phải.',
          '4) Thư giãn mắt 25 giây + 10 nhịp thở mũi – khép môi, lưỡi vòm miệng.',
          '5) Giảm mỡ toàn thân theo lộ trình 12 tháng — đây mới là yếu tố quyết định đường hàm sắc cạnh.',
        ],
      },
    ],
  },
  {
    id: 'posture-forward-head',
    category: 'Mặt & Tư thế',
    title: 'Cổ rùa, gù vai & dáng đứng: lộ trình 8–12 tuần',
    summary:
      'Cổ rùa (forward head) không chỉ gây đau mỏi cổ mà còn làm mặt kém sắc, nọng cằm hơn. Bộ 4 bài trong app + thói quen mỗi giờ sửa được gốc rễ.',
    readMinutes: 5,
    quickRules: [
      'Mỗi ngày: Chin Tuck tựa tường 3×20s + Wall Angel 2 hiệp (mặc định trong buổi tối tổng hợp); kèm giãn ngực & cơ gập hông theo ngày.',
      'Cứ 45–60 phút ngồi: đứng lên vươn vai 1–2 phút + 10 chin tuck nhanh.',
      'Điện thoại/màn hình ngang tầm mắt (1/3 trên màn hình), khuỷu ~90°, chân chạm đất; không nằm ngửa xem điện thoại bằng cổ gập.',
      'Kiên trì 8–12 tuần mới thấy ảnh nghiêng khác rõ; tê tay, đau lan vai → đi khám.',
    ],
    sections: [
      {
        heading: 'Cổ rùa là gì và vì sao ảnh hưởng khuôn mặt?',
        bullets: [
          'Đầu nặng khoảng 5kg; khi đầu đưa ra trước 3–5cm, cơ gáy và cơ thang trên phải gồng liên tục, còn cơ gấp cổ sâu (longus capitis/colli) yếu đi.',
          'Tư thế đầu trước làm da vùng dưới cằm tích lại, che góc hàm, mắt trông mệt và dễ đau đầu vùng thái dương — đó là lý do sửa cổ rùa giúp mặt “sắc” hơn mà không cần can thiệp thẩm mỹ.',
          'Nguyên nhân: cúi điện thoại, màn hình thấp, nằm nghiêng gối cao, ngồi lâu không đổi tư thế, cơ ngực cứng và cơ gập hông ngắn do ngồi nhiều.',
        ],
      },
      {
        heading: 'Bộ 4 bài đã có trong lịch app',
        bullets: [
          'Chin Tuck tựa tường: kéo thẳng cơ gấp cổ sâu, giảm cơ gáy co — 3 hiệp × 20 giây mỗi ngày (mặc định trong buổi tối tổng hợp hoặc Ca Sáng nếu chọn 2 ca); làm thêm 10 nhịp nhanh mỗi giờ ngồi.',
          'Wall Angel: mở ngực, kích hoạt cơ thang giữa/dưới và vai sau — 2 hiệp × 5–6 nhịp chậm mỗi ngày (cùng khối Mặt – Cổ – Dáng); nếu tay rời tường nhiều hãy lùi chân ra xa hơn.',
          'Giãn cơ ngực khung cửa (Thứ 4/Thứ 7 tối): 40 giây mỗi bên, cuộn nhẹ bụng tránh ưỡn lưng.',
          'Giãn cơ gập hông (Thứ 3/Thứ 6 tối): 40 giây mỗi bên, siết mông bên quỳ trước khi đưa hông ra trước — sửa dáng đứng võng lưng.',
        ],
      },
      {
        heading: 'Tư thế đứng chuẩn: kiểm tra bằng 4 điểm',
        bullets: [
          'Tai – vai – hông – mắt cá chân nằm trên một đường thẳng đứng khi nhìn nghiêng.',
          'Xương sườn xếp trên khung chậu (không ưỡn ngực, không đẩy bụng ra trước); đầu kéo dài lên trần như có sợi dây nhẹ.',
          'Khi đứng chờ/làm việc: trọng lượng đều 2 chân, đầu gối mềm, vai thả lỏng không nhún.',
          'Khi ngồi: mắt ở 1/3 trên màn hình, khuỷu ~90°, lưng tựa ghế, chân chạm đất; đặt báo thức 45–60 phút để đứng lên 1–2 phút.',
        ],
      },
      {
        heading: 'Lộ trình 8–12 tuần & dấu hiệu cần đi khám',
        bullets: [
          'Tuần 1–2: làm đúng kỹ thuật, cảm nhận cơ cổ trước hơi mỏi nhẹ, hết đau mỏi cuối ngày; chụp ảnh nghiêng làm mốc.',
          'Tuần 3–6: giữ Wall Angel 5–6 nhịp sạch và lùi chân xa tường hơn khi đã dễ, giữ Chin Tuck 25–30 giây; ảnh nghiêng bắt đầu thấy đầu ít đưa về trước hơn.',
          'Tuần 7–12: duy trì như thói quen; dáng đứng thẳng tự nhiên, cổ – vai ít mỏi khi làm việc dài, đường hàm dưới rõ hơn nhờ đầu về đúng trục.',
          'Đau nhói khi giữ, tê tay, chóng mặt, hoặc đau lan xuống vai/tay → dừng và đi khám chuyên khoa phục hồi chức năng/cơ xương khớp.',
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
      'Mặc định app gộp 1 buổi tối tổng hợp/ngày (Sáng + Tối); có thể đổi sang 2 ca Sáng + Tối trong Tiến độ & Cài đặt.',
      'Chủ Nhật là ngày phục hồi chủ động — buổi tối tổng hợp có thể nghỉ hoàn toàn, không cần bù.',
      'Lỡ 1 buổi: tập bù trong vòng 48 giờ, KHÔNG bao giờ tập dồn 2 buổi nặng liền nhau.',
      'Lỡ ≥3 ngày: bỏ phần cũ, quay lại đúng lịch hôm nay và giảm tăng tiến về 0 trong 2 tuần.',
    ],
    sections: [
      {
        heading: 'Ngày nào nghỉ?',
        bullets: [
          'Chủ Nhật = ngày phục hồi chủ động. Ở chế độ mặc định (1 buổi tối tổng hợp), buổi Chủ Nhật gồm RKC Max Hold Test + giãn cơ toàn thân + khối Mặt – Cổ – Dáng chuyên sâu và có thể nghỉ hoàn toàn mà không bị tính là bỏ lỡ. Ở chế độ 2 ca: Ca Sáng nhẹ (Vacuum + Mặt – Cổ – Dáng) là buổi chính, Ca Tối phục hồi là tùy chọn nghỉ.',
          'Nếu sau 48 giờ vẫn đau mỏi cơ nhiều, hoặc đang sốt/đau khớp: nghỉ thêm 1 ngày, chỉ thở bụng và giãn nhẹ. Sức khỏe đứng trước streak.',
          'Mỗi 4 tuần có thể làm 1 tuần nhẹ (deload): giữ nguyên bài nhưng không tăng tiến, hoặc giảm về mức chuẩn +0s.',
          'Thời lượng: mặc định 1 buổi tối tổng hợp ~51–56 phút (Chủ Nhật phục hồi ~37 phút). Nếu chọn 2 ca: Ca Sáng 22–24 phút + Ca Tối 30–35 phút (Chủ Nhật tối ~19 phút). Hôm nào quá bận, làm phần chính (thân trên + core + Mặt – Cổ – Dáng) — một buổi 10 phút vẫn tốt hơn bỏ hẳn.',
        ],
      },
      {
        heading: 'Quy tắc tập bù chi tiết',
        bullets: [
          'Mặc định 1 buổi tối tổng hợp: lỡ buổi nào thì chạy bù vào đầu buổi tối hôm nay (nếu khỏe) hoặc buổi tối hôm sau; quá 48 giờ thì bỏ qua, không dồn tập. Nếu lỡ 2 buổi liên tiếp → bỏ buổi cũ, chỉ tập đúng buổi của ngày hôm nay.',
          'Nếu chọn 2 ca — lỡ Ca Sáng: tập bù ngay trong ngày (trước 12:00 nếu được) hoặc gộp đầu Ca Tối cùng ngày bằng cách chạy Ca Sáng trước rồi nghỉ 5 phút mới vào Ca Tối; không bù sang quá 48 giờ. Lỡ Ca Tối: chạy bù vào Ca Tối hôm sau TRƯỚC buổi chính nếu khỏe (hoặc sáng hôm sau nếu rảnh); lỡ 2 buổi tối liên tiếp thì bỏ buổi cũ.',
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
  {
    id: 'year-roadmap-2027',
    category: 'Lộ trình 12 tháng',
    title: 'Lộ trình 12 tháng 2027: từ 169cm – 63kg đến thân hình 6 múi khỏe đẹp',
    summary:
      'Kế hoạch năm cho người gầy nhưng hơi mềm bụng: tái tạo thân hình (tăng cơ – giảm mỡ) bằng đúng 1 buổi tối tổng hợp mỗi ngày trong app (hoặc 2 ca nếu bạn chọn) + đi bộ + ăn đủ đạm, không cần phòng gym.',
    readMinutes: 8,
    quickRules: [
      'Mục tiêu là tái tạo: giữ cân quanh 60–62kg, giảm vòng bụng 4–7cm, tăng cơ ở ngực – xô – vai – tay – chân, đồng thời cân mặt – thẳng cổ – đẹp dáng.',
      'Chỉ cần 1 buổi tối tổng hợp trong app (~51–56 phút; hoặc 2 ca 22–24 phút sáng + 30–35 phút tối nếu chọn) + 20–30 phút đi bộ + ngủ 7–8 tiếng + ~120g đạm/ngày.',
      'Mỗi 4–6 tuần có 1 tuần nhẹ (deload); đau nhói khớp thì dừng – không cố.',
      '6 múi là kết quả của mỡ thấp (~12–14%) + cơ bụng dày: cần 6–10 tháng kiên trì, không phải vài tuần.',
    ],
    sections: [
      {
        heading: 'Xuất phát điểm của bạn: 169cm – 63kg (BMI 22,1)',
        bullets: [
          'Cân nặng đã chuẩn — không cần giảm cân mạnh. Vấn đề chỉ là tỷ lệ cơ/mỡ: ngực – xô – vai – tay còn mỏng nên mỡ bụng "hơi bép" trông rõ hơn.',
          'Chiến lược đúng: tái tạo thân hình — ăn đủ đạm (~100–140g/ngày, mục tiêu ngọt ~120g), năng lượng quanh mức duy trì 2.000–2.300 kcal, tập sức mạnh tại nhà và đi bộ nhiều hơn.',
          'Vòng bụng là thước đo chính (mục tiêu dưới 80–82cm; ngưỡng nguy cơ theo chiều cao là 84,5cm). Cân nặng có thể đứng yên 2–4 tuần khi cơ tăng bù mỡ giảm — bình thường.',
          '"Nỗ lực tối thiểu" = chỉ làm những việc hiệu quả nhất: đúng 1 buổi tối tổng hợp mỗi ngày (hoặc 2 ca nếu thích: 22–24 phút sáng gồm Mặt – Cổ – Dáng, 30–35 phút tối), đi bộ 20–30 phút, ngủ đủ, không bỏ buổi vì lỡ vài ngày (theo quy tắc tập bù). Không cần thêm bài khác.',
          'Mặt – Cổ – Dáng là phần thưởng cộng dồn mỗi ngày: nhai đều ~60/40 ưu tiên bên phải, nhả cơ hàm – thái dương bên trái, chin tuck + wall angel + thở mũi – lưỡi vòm miệng. Sau 12 tháng bạn có cả thân hình 6 múi lẫn khuôn mặt cân và dáng đứng thẳng.',
        ],
      },
      {
        heading: 'Giai đoạn 1 — Tháng 1–2 (1/1/2027 – 28/2/2027): Nền tảng & đánh thức cơ',
        bullets: [
          'Trọng tâm: học kỹ thuật sạch, tạo thói quen, cảm nhận đúng cơ gồng. Giữ Tăng tiến +0s trong 2 tuần đầu, sau đó +5s khi thấy nhẹ (RPE ≤7).',
          'Mốc sức mạnh cần đạt: RKC Plank 45–60 giây; Tempo Push-Up 6–8 nhịp sạch; Towel Row 8–10 nhịp có cảm nhận cơ xô; Split Squat 8–10 nhịp mỗi chân; Side Plank 20–25 giây/bên.',
          'Vận động & ăn: đi bộ nhanh 20–25 phút/ngày (mục tiêu 7.000–8.000 bước), đạm 100–120g/ngày, nước 2–2,5 lít, ngủ 7–8 tiếng.',
          'Mặt – dáng (tháng 1–2): tập đủ khối Mặt – Cổ – Dáng hằng ngày (mặc định nằm cuối buổi tối tổng hợp), kiểm tra Cài đặt đang chọn “Bên Trái”; ngủ đủ, bớt mặn buổi tối; chụp ảnh mặt thẳng – nghiêng mỗi 2 tuần. Kỳ vọng: cổ đỡ rùa hơn khi ngồi, bớt mỏi cổ vai, mặt đỡ phù và cân hơn khi cười.',
          'Kỳ vọng cuối tháng 2: vòng bụng giảm 3–5cm; người khỏe hơn, tay – ngực – vai săn rõ; cân nặng 60,5–62,5kg; bụng phẳng hơn rõ khi đứng thẳng; cổ – vai thẳng hơn trong ảnh nghiêng.',
        ],
      },
      {
        heading: 'Giai đoạn 2 — Tháng 3–5 (3/2027 – 5/2027): Tăng tải & dựng khung hình chữ V',
        bullets: [
          'Trọng tâm: tăng độ khó thay vì chỉ cộng giây. Chống đẩy tempo: tăng lên 10–12 nhịp rồi chuyển sang chân kê cao trên ghế/giường (decline) hoặc archer push-up. Towel Row: 12–15 nhịp chậm hơn; nếu nhà có bàn chắc có thể chuyển dần sang row dưới bàn (inverted row). Split Squat: thêm bước dài hơn hoặc gác chân sau lên ghế (Bulgarian) khi đã vững.',
          'Vai rộng & lõi: Self-Resisted Lateral Raise tăng lên 20–25 giây/bên; Pseudo-Planche Lean +5s mỗi 1–2 tuần tới trần 40–45 giây; Side Plank 35–40 giây/bên; V-Sit 35–40 giây.',
          'Nguyên tắc tăng tiến: mỗi 1–2 tuần chỉ nâng 1 thứ (số nhịp, thời gian giữ, độ khó đòn bẩy). Sau 4–6 tuần làm 1 tuần deload: giảm 1/3 số hiệp, Tăng tiến về +0s.',
          'Vận động & ăn: 8.000–10.000 bước/ngày; giữ đạm 110–130g; nếu vòng bụng đứng yên 2 tuần liên tiếp, giảm nhẹ 200–300 kcal (bớt tinh bột bữa tối, không bỏ đạm).',
          'Mặt – dáng (tháng 3–5): duy trì nhai 60/40 ưu tiên bên phải tới khi thành phản xạ; giữ khối Mặt – Cổ – Dáng hằng ngày + giãn ngực/giãn cơ gập hông (đã gộp sẵn trong buổi tối tổng hợp mặc định); tăng chin tuck lên 25–30 giây nếu dễ. Kỳ vọng: cổ rùa cải thiện rõ trong ảnh nghiêng, mặt đỡ lệch hơn, vùng thái dương mềm và no hơn khi ngủ đủ – ăn đủ đạm.',
          'Kỳ vọng cuối tháng 5: cân 60–62kg; vòng bụng giảm tổng 5–7cm; vai – xô – tay rõ nét khi mặc áo; bụng trên bắt đầu lộ nét khi siết nhẹ dưới ánh sáng tốt; dáng đứng cao và mở hơn.',
        ],
      },
      {
        heading: 'Giai đoạn 3 — Tháng 6–9 (6/2027 – 9/2027): Siết nét & dần lộ 6 múi',
        bullets: [
          'Trọng tâm: giảm nốt lớp mỡ bụng dưới trong khi giữ cơ. Giữ cường độ bài tập như giai đoạn 2, thêm biến thể: Hollow Rock thay một hiệp Hollow Hold; Leg Flutter nâng chân thấp hơn nếu lưng vẫn dán sàn; Slow Mountain Climber nhanh dần nhưng vẫn có dừng.',
          'Đi bộ nhanh 30–40 phút/ngày hoặc 9.000–11.000 bước; nếu vòng bụng chững 3 tuần thì thâm hụt nhẹ 300–400 kcal (giảm ~0,25–0,4kg/tuần) và tăng đạm lên ~2g/kg (120–130g).',
          'Không bỏ các nhóm cơ khác: ngực – xô – vai – chân vẫn là bộ khung giữ cho 6 múi trông đẹp và cơ thể khỏe chứ không gầy tóp.',
          'Mặt – dáng (tháng 6–9): khi mỡ giảm, đường hàm tự sắc hơn — tiếp tục chin tuck, wall angel, thở mũi – khép môi, không cắn chặt; nếu vẫn còn nọng cằm hãy kiểm tra tư thế cổ và giấc ngủ trước khi nghĩ đến bài tập mặt nhiều hơn.',
          'Kỳ vọng cuối tháng 9: tỉ lệ mỡ ước ~14–16%; 6 múi lộ rõ khi gồng/ánh sáng tốt; vòng bụng ~76–79cm; cánh tay, vai, ngực đầy hơn rõ rệt so với ảnh tháng 1; đường hàm cân và rõ hơn.',
        ],
      },
      {
        heading: 'Giai đoạn 4 — Tháng 10–12 (10/2027 – 12/2027): Duy trì & đỉnh cao cuối năm',
        bullets: [
          'Mục tiêu: giữ thành quả, siết nhẹ nếu còn mỡ thừa, không để tăng cân lại trong mùa lễ hội. Ăn về quanh mức duy trì (khoảng 2.100–2.300 kcal, đạm 120g), giữ buổi tập mỗi ngày và 9.000–10.000 bước.',
          'Nếu cần "mini-cut" 2–3 tuần trước cuối năm: thâm hụt 300–400 kcal, giữ nguyên cường độ tập, không cắt đạm; sau đó quay lại duy trì.',
          'Duy trì sức mạnh chuẩn: RKC Plank 75–90 giây, Tempo/Decline Push-Up 12–15 nhịp, Towel Row 15+ nhịp, Split Squat 12 nhịp mỗi chân, V-Sit 40–45 giây.',
          'Duy trì Mặt – Cổ – Dáng hằng ngày để không tái cổ rùa hay quay lại nhai lệch; tiếp tục nằm ngửa, thở mũi, không cắn chặt răng.',
          'Kỳ vọng cuối năm 2027: tỉ lệ mỡ ~12–14%, 6 múi lộ rõ cả khi thả lỏng dưới ánh sáng thường, vai rộng – xô chữ V – ngực đầy, cân 60–63kg khỏe mạnh, dáng đứng thẳng và gương mặt cân đối – tươi tỉnh hơn. Đây là mục tiêu thực tế khi duy trì đều 6–10 tháng; yếu tố di truyền (kỹ cơ bụng, vị trí mỡ, khung xương mặt) có thể làm kết quả khác nhau đôi chút.',
        ],
      },
      {
        heading: 'Checkpoint mỗi 2 tuần — cách biết mình đang đi đúng hướng',
        bullets: [
          'Đo vòng bụng sáng bụng đói (ngang rốn), cân nặng cùng thời điểm, chụp ảnh 3 góc (trước/mặt bên/sau) và ảnh mặt thẳng – nghiêng mỗi 2 tuần cùng ánh sáng.',
          'Ghi lại số nhịp/thời gian của 4 bài "đo sức mạnh": Tempo Push-Up, Towel Row, Split Squat, RKC Plank và Side Plank.',
          'Nếu 2 tuần liền không có gì thay đổi: kiểm tra lần lượt (1) đạm đủ 100–130g chưa, (2) bước chân 8.000+ chưa, (3) ngủ đủ chưa, (4) calo có vượt mức duy trì không. Chỉ cần đúng 1–2 trong 4 thứ này là sai là đủ giải thích.',
          'Nếu đau nhói khớp, chóng mặt, mỏi lưng dưới kéo dài: giảm thời gian giữ, kiểm tra kỹ thuật, nghỉ 1–2 ngày; không tập quá đau. Có bệnh nền/đau kéo dài nên hỏi bác sĩ.',
        ],
      },
      {
        heading: 'Ngày bận rộn, mệt hoặc chỉ có 25 phút',
        bullets: [
          'Mặc định (1 buổi tối tổng hợp): nếu tối quá bận, làm "liều tối thiểu" 15–20 phút: Tempo Push-Up 2 hiệp + Towel Row 2 hiệp + Split Squat 2 hiệp + khối Mặt – Cổ – Dáng rút gọn (combo hàm + chin tuck + wall angel + thở mũi). Đây là phần giữ chuỗi ngày và giữ bụng phẳng.',
          'Nếu chọn 2 ca: ưu tiên Ca Sáng (22–24 phút, đã gồm Mặt – Cổ – Dáng) + đi bộ nhanh 15–20 phút; tối chỉ làm phần chính (Tempo Push-Up 2 hiệp + Towel Row 2 hiệp + Split Squat 2 hiệp + Kegel 2 hiệp). Không cần tập bù dồn ngày hôm sau.',
          'Chủ Nhật có quyền nghỉ hoàn toàn buổi tổng hợp (hoặc Ca Tối ở chế độ 2 ca) nếu mệt — không tính bỏ lỡ.',
          'Quy tắc vàng: duy trì 80% trong 6–10 tháng quan trọng hơn 100% trong 3 tuần rồi bỏ. Hãy để lộ trình vừa sức đến mức bạn thấy "dễ duy trì" mỗi ngày.',
        ],
      },
    ],
  },
];
