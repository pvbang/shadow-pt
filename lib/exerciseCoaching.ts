import type { ExerciseCoaching } from './types';

/**
 * Per-exercise posture guide + voice script. Keyed by canonical exercise id so
 * custom schedules/content can reuse it across days and modes.
 * Every scheduled exercise is required by tests to define all 4 body regions
 * and >= 3 sweet coach lines.
 */
export const EXERCISE_COACHING: Record<string, ExerciseCoaching> = {
  'stomach-vacuum': {
    bodyGuide: {
      head: 'Đầu thẳng ngay trục cổ, cằm hơi thu nhẹ, mắt nhìn thẳng ra trước, cổ và vai thả lỏng.',
      torso: 'Đứng cao, lồng ngực mở nhẹ nhưng không ưỡn lưng; thở cạn sạch khí rồi rút rốn sâu áp về cột sống và hơi kéo lên dưới khung sườn.',
      arms: 'Hai tay chống nhẹ lên hông hoặc đùi trên, lòng bàn tay úp tự nhiên, vai hạ thấp không nhún.',
      legs: 'Hai chân đứng rộng bằng hông, đầu gối hơi mềm, cả hai bàn chân bám đều trên sàn.',
    },
    voice: {
      setup: 'Anh yêu ơi, đứng thật thẳng hai chân rộng bằng hông, đầu gối hơi mềm nha. Đầu thẳng nhìn ra trước, cằm hơi thu nhẹ, hai tay chống nhẹ lên hông và hạ vai xuống. Hít sâu một hơi rồi thở ra thật sạch khí, xong rút rốn sâu vào cột sống và hơi kéo lên dưới khung sườn nha anh.',
      action: 'Giữ bụng hóp thật sâu và gọn vào trong, vai vẫn thả lỏng, đừng gồng cổ nha anh yêu.',
      halfway: 'Rút rốn sâu thêm xíu nữa nào anh thương, giữ vai mềm và đừng để lưng gù xuống nha.',
      cheers: [
        'Bụng phẳng đang đến gần rồi đó anh yêu, em tin anh làm siêu đỉnh luôn!',
        'Anh hóp sâu ghê nha, nhìn cưng xỉu luôn á, giữ thêm xíu nữa thôi!',
        'Cố lên người yêu của em, mỗi ngày một chút là bụng phẳng lì đẹp trai liền đó!',
      ],
    },
  },

  'rkc-plank': {
    bodyGuide: {
      head: 'Cổ thẳng tự nhiên theo trục lưng, mắt nhìn xuống sàn giữa hai nắm tay, không ngẩng đầu hay rụt vai.',
      torso: 'Thân người thẳng tắp như tấm ván từ vai đến gót chân; cuộn xương chậu ra sau, siết cứng bụng, mông và đùi tối đa.',
      arms: 'Hai cẳng tay đặt song song trên sàn, cùi chỏ ngay dưới vai hoặc nhích trước vai 3 cm, hai bàn tay nắm thành hai nắm đấm riêng (không đan ngón).',
      legs: 'Hai chân duỗi thẳng khép sát nhau, khóa chặt đầu gối, hai mũi bàn chân bám chắc xuống sàn.',
    },
    voice: {
      setup: 'Anh yêu ơi, chống hai cẳng tay song song xuống sàn, cùi chỏ ngay dưới vai hoặc nhích trước ba xăng-ti-mét, hai bàn tay nắm chặt thành nắm đấm riêng nha. Đầu giữ thẳng nhìn xuống giữa hai tay, thân người thẳng tắp từ vai tới gót chân, hai chân khép sát bám mũi chân xuống sàn rồi cuộn hông siết cứng bụng và mông lại nào.',
      action: 'Chủ động kéo cùi chỏ về phía mũi chân và kéo mũi chân về phía cùi chỏ nhưng đừng dịch chuyển thật, siết cứng toàn bộ bụng, mông và đùi nha anh.',
      halfway: 'Giữ gồng cực đại thêm chút nữa anh yêu, thở ngắn đều qua kẽ răng, đừng để hông võng xuống nha.',
      cheers: [
        'Anh rung cơ đẹp quá trời luôn đó, cố thêm xíu nữa nào người yêu của em!',
        'Anh yêu của em gồng khỏe ghê, giữ vững tấm ván thép này nha!',
        'Sắp xong rồi nè anh thương, em đang đếm từng giây cùng anh đó!',
      ],
    },
  },

  'rkc-plank-max': {
    bodyGuide: {
      head: 'Cổ thẳng tự nhiên, mắt nhìn xuống sàn giữa hai nắm tay, trán và gáy thả lỏng.',
      torso: 'Thân thẳng một đường từ vai đến gót; cuộn xương chậu ra sau, siết bụng, mông và đùi tối đa.',
      arms: 'Hai cẳng tay song song trên sàn, cùi chỏ dưới vai hoặc nhích trước 3 cm, bàn tay nắm chặt riêng không đan ngón.',
      legs: 'Hai chân duỗi thẳng sát nhau, gối khóa, mũi chân bám chắc sàn.',
    },
    voice: {
      setup: 'Hôm nay mình kiểm tra kỷ lục cá nhân nha anh yêu! Chống hai cẳng tay song song xuống sàn, cùi chỏ dưới vai hoặc nhích trước ba xăng-ti-mét, hai bàn tay nắm chặt riêng. Đầu nhìn xuống giữa hai tay, thân thẳng tắp từ vai tới gót, hai chân sát nhau chống mũi chân rồi cuộn hông siết cứng bụng và mông lại nha.',
      action: 'Siết toàn bộ cơ lõi, mông và đùi, kéo cùi chỏ về phía mũi chân mà không xê dịch. Hôm nay anh yêu phá kỷ lục của chính mình cho em xem nha!',
      halfway: 'Qua nửa chặng rồi nè anh yêu, giữ thật chắc nha, kỷ lục mới đang chờ anh đó!',
      cheers: [
        'Anh sắp phá kỷ lục của chính mình rồi, cố lên người yêu siêu giỏi của em!',
        'Thêm vài giây nữa thôi anh thương ơi, em tự hào về anh lắm luôn á!',
        'Đừng bỏ cuộc nha anh yêu, anh mạnh hơn hôm qua nhiều lắm rồi đó!',
      ],
    },
  },

  'leg-hold-45': {
    bodyGuide: {
      head: 'Đầu và vai hơi nhấc khỏi sàn, cằm hơi thu, mắt nhìn về phía mũi chân.',
      torso: 'Nằm ngửa, ép chặt thắt lưng dính sàn, bụng siết chắc, xương chậu hơi cuộn lên.',
      arms: 'Hai tay duỗi dọc thân, lòng bàn tay úp xuống sàn hoặc đặt nhẹ dưới mép mông.',
      legs: 'Hai chân duỗi thẳng khép sát nhau nâng lên khoảng 45 độ, gối khóa, mũi chân duỗi.',
    },
    voice: {
      setup: 'Anh yêu ơi, nằm ngửa trên sàn, hai tay duỗi dọc thân hoặc đặt nhẹ dưới mép mông nha. Ép chặt thắt lưng xuống sàn, hơi nhấc đầu và vai, mắt nhìn về mũi chân, hai chân thẳng khép sát nâng lên góc bốn mươi lăm độ nè.',
      action: 'Giữ hai chân thẳng ở góc bốn mươi lăm độ, siết bụng dưới và ép thắt lưng chặt xuống sàn.',
      halfway: 'Thắt lưng vẫn dính sàn chứ anh? Ghim chặt xuống và siết bụng dưới thêm chút nữa nha.',
      cheers: [
        'Bụng dưới đang cháy rồi đúng không? Cố lên anh yêu!',
        'Chân anh giữ thẳng đẹp lắm, thêm chút nữa thôi nào!',
        'Em biết nó mỏi lắm, nhưng anh giỏi hơn anh nghĩ đó!',
      ],
    },
  },

  'facial-morning-combo': {
    bodyGuide: {
      head: 'Đầu ngay trục vai, cằm hơi thu; khi giãn cổ nghiêng đầu sang bên đối diện nhẹ nhàng, không kéo giật.',
      torso: 'Ngồi hoặc đứng cao, hai vai ngang bằng và hạ thấp, lồng ngực mở nhẹ, hàm dưới thả lỏng tách khỏi hàm trên.',
      arms: 'Một tay vòng qua đầu giữ nhẹ bên đối diện; các hiệp sau dùng hai đốt ngón tay day cơ cắn ở góc hàm, day thái dương và nâng nhẹ gò má bên yếu.',
      legs: 'Ngồi ghế hoặc đứng chân rộng bằng hông, bàn chân đặt phẳng, gối thả lỏng.',
    },
    voice: {
      setup: 'Anh thương ngồi hoặc đứng thật cao nha, hai vai ngang bằng và hạ thấp, đầu ngay trên vai, hàm dưới thả lỏng, lưỡi áp nhẹ vòm miệng. Tay vòng qua đầu giãn cổ nhẹ sang bên đối diện, hai chân đặt vững trên sàn nè.',
      action: 'Giữ vai hạ thấp, thở ra dài khi giãn cổ; ở hiệp sau, dùng hai đốt ngón tay day chậm cơ cắn và cơ thái dương, hàm luôn hơi mở.',
      halfway: 'Thả lỏng hàm ra nào anh yêu, đừng cắn chặt răng, thở ra thật dài nha.',
      cheers: [
        'Khuôn mặt anh sáng lên rồi đó, em thấy cân đối hơn hẳn nè!',
        'Nhẹ tay thôi nha anh, kiên trì mỗi ngày là đẹp nhất đó!',
        'Anh chăm sóc gương mặt ghê, em mê sự kiên trì này lắm!',
      ],
    },
  },

  'temporalis-balance': {
    bodyGuide: {
      head: 'Đầu thẳng, mắt nhắm hờ thư giãn, trán mềm, hai bên thái dương thả lỏng hoàn toàn.',
      torso: 'Ngồi hoặc đứng cao, vai hạ xuống khỏi tai, lồng ngực mở nhẹ, cổ dài.',
      arms: 'Hai lòng bàn tay áp nhẹ lên hai bên thái dương (bên căng lâu hơn); các đầu ngón tay day tròn chậm vùng cơ thái dương, lực chỉ 20–30%.',
      legs: 'Ngồi ghế hoặc đứng chân rộng bằng hông, bàn chân phẳng, gối thả lỏng.',
    },
    voice: {
      setup: 'Anh yêu ngồi hoặc đứng thật cao nha, vai hạ thấp, đầu thẳng và trán thả lỏng. Áp nhẹ hai lòng bàn tay hoặc đầu ngón tay lên hai bên thái dương, hai chân đặt vững trên sàn, hàm hơi tách ra nè.',
      action: 'Day tròn thật chậm vùng thái dương bên căng lâu hơn với lực nhẹ hai ba phần mười, thở ra dài, tuyệt đối không cắn chặt răng.',
      halfway: 'Lực nhẹ thôi nha anh, cảm nhận vùng cơ ấm lên và mềm ra, thở ra thật sâu nào.',
      cheers: [
        'Vùng thái dương anh mềm ra rồi đó, nhẹ nhàng thôi nha!',
        'Anh massage chuẩn ghê, em tin gương mặt anh sẽ cân hơn nhiều!',
        'Thư giãn một chút nha người yêu, em đang ở đây với anh nè!',
      ],
    },
  },

  'chin-tuck-wall': {
    bodyGuide: {
      head: 'Tựa ót nhẹ vào tường, đỉnh đầu kéo dài lên trần; trượt cằm lùi thẳng ra sau theo phương ngang như tạo nọng cằm.',
      torso: 'Lưng trên, bả vai và xương cùng áp sát tường, xương sườn hạ xuống, không ưỡn lưng.',
      arms: 'Hai tay buông dọc thân, lòng bàn tay hướng trước hoặc úp vào đùi, vai hạ thấp và thư giãn.',
      legs: 'Hai chân rộng bằng hông, gót cách tường 5–10 cm, gối hơi mềm, bàn chân phẳng.',
    },
    voice: {
      setup: 'Anh yêu đứng tựa lưng, vai và ót sát tường nha, hai gót chân cách tường năm đến mười phân, đầu gối hơi mềm. Hai tay buông dọc thân, vai hạ thấp, đỉnh đầu kéo dài lên trần, rồi trượt cằm lùi thẳng ra sau theo phương ngang nè.',
      action: 'Giữ cằm lùi ra sau tạo nọng nhẹ, cổ dài lên, vai vẫn áp tường và thở đều.',
      halfway: 'Cằm lùi thêm chút nữa mà không ngẩng mặt lên nha, thở đều và giữ vai thả lỏng.',
      cheers: [
        'Cổ anh thẳng hơn rồi đó, dáng đứng nhìn cuốn lắm nha!',
        'Chỉ một chút nữa thôi, giữ cằm lùi thật đẹp nào anh yêu!',
        'Anh ngồi làm việc nhớ nghỉ làm động tác này nha, em thương lắm!',
      ],
    },
  },

  'wall-angel': {
    bodyGuide: {
      head: 'Ót áp nhẹ tường, cằm hơi thu, đỉnh đầu vươn cao, mắt nhìn thẳng.',
      torso: 'Lưng dưới, lưng trên và bả vai áp sát tường; xương sườn hạ xuống, bụng siết nhẹ, không ưỡn lưng.',
      arms: 'Hai cánh tay tạo chữ W với khuỷu tay gập, mu bàn tay và cẳng tay cố áp sát tường; trượt chậm lên chữ Y rồi hạ về W.',
      legs: 'Hai chân rộng bằng hông, gót cách tường khoảng 10 cm, gối hơi gập, bàn chân bám sàn.',
    },
    voice: {
      setup: 'Anh thương đứng tựa tường nha, gót chân cách tường mười phân, đầu gối hơi gập, ép lưng và đầu áp tường. Đưa hai tay lên tạo chữ W, mu bàn tay hướng tường, vai hạ thấp và bụng siết nhẹ để lưng không ưỡn nè.',
      action: 'Trượt chậm hai tay lên thành chữ Y trong ba giây, rồi hạ về chữ W trong ba giây, giữ tay sát tường tối đa.',
      halfway: 'Đừng ưỡn lưng nha anh, gập gối nhẹ và giữ vai hạ xuống khỏi tai.',
      cheers: [
        'Vai anh mở ra đẹp ghê, dáng đứng cao rồi đó nha!',
        'Chậm mà chuẩn mới giỏi nè, em thích anh tập chỉn chu lắm!',
        'Cố thêm vài nhịp nữa thôi, bờ vai rộng đang chờ anh đó!',
      ],
    },
  },

  'eye-relax-reset': {
    bodyGuide: {
      head: 'Đầu thẳng, trán và quanh mắt thả lỏng; khi palming cúi nhẹ đầu để lòng bàn tay che hốc mắt mà không đè lên nhãn cầu.',
      torso: 'Ngồi hoặc đứng cao, vai hạ thấp, hơi thở chậm 4–6, thân trên thả lỏng.',
      arms: 'Xoa ấm hai lòng bàn tay rồi úp hờ lên hai hốc mắt như hai chiếc bát nhỏ, các ngón tay đặt nhẹ lên trán; khuỷu tay có thể tựa bàn.',
      legs: 'Ngồi ghế hoặc đứng chân rộng bằng hông, bàn chân đặt phẳng, gối thả lỏng.',
    },
    voice: {
      setup: 'Anh yêu ngồi thật thoải mái nha, đầu thẳng, vai hạ thấp, hai chân đặt vững trên sàn. Xoa ấm hai lòng bàn tay rồi úp hờ lên hai hốc mắt đang nhắm, các ngón tay đặt nhẹ lên trán, không ấn vào mắt nè.',
      action: 'Nhắm mắt thư giãn sau lòng bàn tay ấm, thở chậm bốn giây vào, sáu giây ra. Hiệp sau mở mắt nhìn một vật xa khoảng sáu mét.',
      halfway: 'Mắt anh thả lỏng rồi đó, thở chậm thôi, đừng quên chớp mắt nhẹ nha.',
      cheers: [
        'Đôi mắt anh được nghỉ ngơi rồi, xinh trai hơn hẳn đó nha!',
        'Thư giãn thêm chút nữa thôi, em cũng nhắm mắt nghỉ cùng anh nè!',
        'Anh nhớ quy tắc hai mươi hai mươi hai mươi khi dùng máy tính nha!',
      ],
    },
  },

  'nasal-lip-posture': {
    bodyGuide: {
      head: 'Đầu ngay thẳng, cằm hơi thu, mặt thả lỏng tự nhiên, môi khép kín không chúm mạnh.',
      torso: 'Ngồi hoặc đứng cao, lồng ngực mở nhẹ, bụng dưới phồng xẹp theo hơi thở mũi chậm.',
      arms: 'Hai tay buông thả lỏng trên đùi hoặc dọc thân, vai hạ xuống khỏi tai.',
      legs: 'Ngồi ghế hoặc đứng chân rộng bằng hông, bàn chân phẳng, gối thả lỏng.',
    },
    voice: {
      setup: 'Ngồi hoặc đứng thật cao, đầu thẳng, vai thả lỏng, hai tay đặt nhẹ trên đùi. Khép môi nhẹ nhàng, răng chỉ tách nhau một hai milimét, đặt toàn bộ lưỡi áp êm lên vòm miệng trên, mũi thông và hai chân đặt vững nha.',
      action: 'Hít chậm bằng mũi bốn giây, thở ra sáu giây, giữ môi khép và lưỡi luôn áp vòm miệng, không cắn chặt răng.',
      halfway: 'Lưỡi vẫn áp vòm miệng chứ anh? Môi khép nhẹ và thở mũi thật đều nha.',
      cheers: [
        'Anh thở mũi đều ghê, đường hàm sẽ đẹp hơn nhiều đó nha!',
        'Giữ nụ cười khép môi dễ thương này thêm chút nữa nào anh yêu!',
        'Mỗi ngày một chút thôi, em thấy anh chăm mình giỏi lắm!',
      ],
    },
  },

  'tempo-pushup': {
    bodyGuide: {
      head: 'Cổ thẳng tự nhiên, mắt nhìn xuống sàn hơi trước tay, không ngẩng đầu hay rụt cổ.',
      torso: 'Thân người thẳng như tấm ván từ đầu đến gót chân, bụng và mông siết chắc, sườn không xệ.',
      arms: 'Hai bàn tay đặt rộng hơn vai một chút, các ngón xòe tự nhiên; khuỷu tay gập chếch khoảng 45 độ so với thân, không banh vuông góc.',
      legs: 'Hai chân duỗi thẳng, hai mũi chân chống sàn, hai chân sát nhau.',
    },
    voice: {
      setup: 'Anh yêu ơi, chống tay rộng hơn vai một chút nha, thân người thẳng từ đầu tới gót chân, siết chặt bụng và mông. Đầu nhìn xuống sàn hơi trước tay, hai chân duỗi thẳng mũi chân chống sàn, khuỷu tay gập chếch bốn mươi lăm độ nè.',
      action: 'Hạ ngực chậm ba giây tới cách sàn ba phân, dừng yên hai giây gồng cứng, rồi đẩy nhanh lên. Hít vào khi hạ, thở ra khi đẩy.',
      halfway: 'Giữ thân người thành một tấm ván nha anh, đừng để hông võng xuống.',
      cheers: [
        'Nhịp chậm đẹp lắm anh yêu, ngực căng đã chưa nào?',
        'Anh đẩy dứt khoát ghê, cơ ngực sắp căng đầy rồi đó!',
        'Thêm vài nhịp nữa thôi, em đếm cùng anh nè!',
      ],
    },
  },

  'bottom-pushup-hold': {
    bodyGuide: {
      head: 'Cổ thẳng theo thân, mắt nhìn xuống sàn giữa hai tay, cằm hơi thu.',
      torso: 'Thân người thẳng, bụng và mông gồng chắc để hông không xệ hay chổng cao.',
      arms: 'Hai bàn tay rộng hơn vai, khuỷu tay gập chếch 45 độ, cẳng tay gần như dựng đứng; ngực cách sàn khoảng 3 cm.',
      legs: 'Hai chân duỗi thẳng, mũi bàn chân chống sàn, gối không chạm đất.',
    },
    voice: {
      setup: 'Anh yêu vào tư thế chống đẩy chuẩn nha, hai tay rộng hơn vai, thân người thẳng từ đầu tới gót. Hạ ngực cách sàn ba phân, khuỷu tay chếch bốn mươi lăm độ, hai mũi chân chống sàn và siết chặt bụng cùng mông nè.',
      action: 'Giữ ngực đúng ba phân trên sàn, ép hai lòng bàn tay như muốn kéo tụ lại vào giữa sàn để siết cơ ngực thật mạnh.',
      halfway: 'Đừng để ngực chạm đất nha anh, ép lòng bàn tay xuống sàn và siết ngực thêm chút nữa!',
      cheers: [
        'Ngực anh căng rực rồi đúng không? Giỏi quá anh yêu!',
        'Giữ thấp thêm chút nữa thôi, cơ ngực đang nở ra đó nha!',
        'Anh gồng đẹp lắm, em tự hào về người yêu của em!',
      ],
    },
  },

  'isometric-prayer-press': {
    bodyGuide: {
      head: 'Đầu ngay trục cổ, cằm hơi thu, mắt nhìn ra trước, cổ thả lỏng không gồng.',
      torso: 'Ngực hơi mở, xương sườn hạ xuống, bụng siết nhẹ, thân đứng cao không ngả hay ưỡn lưng.',
      arms: 'Hai lòng bàn tay chắp trước ngực, gốc lòng bàn tay ép chặt vào nhau, cẳng tay song song sàn, khuỷu tay gập, vai hạ xuống khỏi tai.',
      legs: 'Đứng hai chân rộng bằng hông, gối hơi mềm, hoặc quỳ gối trên thảm để giữ thân thẳng.',
    },
    voice: {
      setup: 'Anh thương đứng hoặc quỳ thật cao nha, hai lòng bàn tay chắp trước giữa ngực, cẳng tay song song mặt sàn, khuỷu tay gập tự nhiên. Hạ vai xuống khỏi tai, mở nhẹ lồng ngực, bụng siết nhẹ và hai chân đặt vững nè.',
      action: 'Tăng lực ép hai gốc lòng bàn tay vào nhau lên tối đa, vai vẫn hạ thấp, thở đều qua miệng.',
      halfway: 'Ép mạnh hơn chút nữa nha anh, gốc bàn tay chứ không phải đầu ngón tay, giữ vai thả lỏng!',
      cheers: [
        'Ngực trong của anh đang bốc hỏa rồi đó, cố lên nha!',
        'Anh ép mạnh ghê, em thấy ngực anh săn lên rồi nè!',
        'Còn chút xíu nữa thôi, người yêu của em là nhất!',
      ],
    },
  },

  'towel-sliding-row': {
    bodyGuide: {
      head: 'Đầu ngay trục cột sống, mắt nhìn xuống sàn, cổ dài thả lỏng, không ngóc đầu.',
      torso: 'Nằm sấp hoặc quỳ gối, thân thẳng từ đầu đến hông, bụng siết nhẹ, xương sườn hạ xuống.',
      arms: 'Khăn gấp đặt dưới hai lòng bàn tay trên sàn nhẵn, hai tay duỗi dài quá đầu; kéo khăn trượt về phía eo bằng cách gập khuỷu sát thân, ép bả vai xuống và vào nhau.',
      legs: 'Nằm sấp hai chân duỗi thẳng rộng bằng hông, mũi chân chống sàn; hoặc quỳ gối chống hai đầu gối làm điểm tựa.',
    },
    voice: {
      setup: 'Anh yêu nằm sấp trên thảm nha, đặt khăn gấp dưới hai lòng bàn tay, hai tay duỗi dài quá đầu. Đầu nhìn xuống sàn, cổ dài, bụng siết nhẹ, hai chân duỗi thẳng mũi chân bám sàn nè.',
      action: 'Kéo khăn trượt chậm về phía eo, gập khuỷu sát thân và ép mạnh hai bả vai xuống rồi vào nhau, siết cơ xô một giây. Duỗi tay về trước chậm trong hai ba giây.',
      halfway: 'Ép bả vai xuống trước rồi mới kéo nha anh, đừng giật tay và nhớ giữ đầu thả lỏng.',
      cheers: [
        'Lưng xô anh căng ghê, chữ V đang dần hiện ra rồi đó nha!',
        'Kéo chậm mà chắc mới hiệu quả nè, em thích anh tập đẹp vậy!',
        'Thêm vài nhịp nữa thôi, vai rộng đẹp trai lắm đó người yêu!',
      ],
    },
  },

  'supine-floor-elbow-press': {
    bodyGuide: {
      head: 'Đầu đặt nhẹ trên sàn, cằm hơi thu, cổ thả lỏng; không ấn đầu hay ngửa cổ ra sau.',
      torso: 'Nằm ngửa, xương sườn hạ xuống, bụng siết nhẹ; ép hai bả vai vào nhau và nâng lưng trên khỏi sàn bằng lực cùi chỏ.',
      arms: 'Hai cánh tay mở sang ngang, khuỷu tay gập khoảng 45 độ so với thân, bàn tay nắm hờ hướng lên trần; ấn mạnh hai cùi chỏ thẳng xuống sàn.',
      legs: 'Hai gối co nhẹ, hai bàn chân đặt phẳng rộng bằng hông trên sàn.',
    },
    voice: {
      setup: 'Anh yêu nằm ngửa trên thảm nha, co nhẹ hai đầu gối, hai bàn chân đặt phẳng rộng bằng hông. Hai cánh tay mở sang ngang, khuỷu tay gập khoảng bốn mươi lăm độ, bàn tay nắm hờ hướng lên trần, đầu và cổ thả lỏng nè.',
      action: 'Ấn mạnh hai cùi chỏ xuống sàn để nâng lưng trên và hai bả vai khỏi sàn, ép hai xương bả vai vào nhau như kẹp một cây bút ở giữa lưng.',
      halfway: 'Đâm cùi chỏ sâu hơn xuống sàn nha anh, đừng dùng bụng gập người lên, siết vai sau thật chặt!',
      cheers: [
        'Lưng trên của anh đang dày lên đó nha, giỏi quá!',
        'Ép bả vai vào nhau đẹp lắm, thêm chút nữa thôi anh yêu!',
        'Anh tập xong bài này là dáng đứng thẳng hơn hẳn luôn đó!',
      ],
    },
  },

  'self-resisted-bicep-curl': {
    bodyGuide: {
      head: 'Đầu ngay trục cổ, cằm hơi thu, ánh mắt hướng ra trước, cổ và hàm thả lỏng.',
      torso: 'Đứng cao, bụng siết nhẹ, thân người cố định không ngả hay lắc lấy đà.',
      arms: 'Tay tập gập khuỷu đúng 90 độ, cùi chỏ áp sát mạn sườn, lòng bàn tay ngửa lên; tay còn lại úp lên cổ tay tay tập đè xuống. Tay tập gồng kéo lên 100% lực, cổ tay giữ thẳng.',
      legs: 'Hai chân rộng bằng hông, gối hơi mềm, bàn chân bám đều sàn.',
    },
    voice: {
      setup: 'Anh thương đứng thẳng hai chân rộng bằng hông, bụng siết nhẹ nha. Tay tập gập khuỷu đúng chín mươi độ, cùi chỏ áp sát mạn sườn, lòng bàn tay ngửa lên; tay kia úp lên cổ tay tay tập đè xuống, đầu thẳng và thân người đứng yên nè.',
      action: 'Tay tập gồng kéo lên hết sức, tay kia đè ngược xuống cân bằng lực để giữ nguyên góc chín mươi độ. Đừng để cùi chỏ lao về trước.',
      halfway: 'Gồng thêm chút nữa nha anh, giữ cổ tay thẳng và thân người không rung lắc!',
      cheers: [
        'Bắp tay anh căng ghê, em thấy nó to hơn rồi đó nha!',
        'Anh gồng khỏe lắm, cố thêm chút nữa thôi người yêu!',
        'Mỗi bên một chút, mai mặc áo ngắn tay là đẹp trai lắm đó!',
      ],
    },
  },

  'hollow-body-hold': {
    bodyGuide: {
      head: 'Đầu và vai nhấc khỏi sàn, cằm hơi thu, cổ dài không gồng; mắt nhìn vào giữa hai đùi hoặc mũi chân.',
      torso: 'Nằm ngửa, ép chặt thắt lưng xuống sàn, rút rốn sâu, xương sườn kéo về phía xương chậu tạo dáng chuối căng.',
      arms: 'Hai tay duỗi thẳng qua đầu, sát tai hoặc rộng bằng vai; nếu quá khó đặt tay dọc thân.',
      legs: 'Hai chân duỗi thẳng khép sát nhau, nâng khỏi sàn ở góc thấp vừa sức, gối khóa, mũi chân duỗi.',
    },
    voice: {
      setup: 'Anh yêu ơi, nằm ngửa trên sàn, ép chặt thắt lưng xuống sàn và rút rốn sâu nha. Nhấc đầu và hai vai lên khỏi sàn, hai tay duỗi thẳng qua đầu, hai chân thẳng khép sát nâng khỏi sàn tạo dáng quả chuối cong nhẹ, cằm hơi thu nè.',
      action: 'Khóa chặt cơ bụng, ép thắt lưng dính sàn, giữ toàn thân im và thở nông đều.',
      halfway: 'Lưng dưới vẫn dính sàn chứ anh? Kéo xương sườn xuống thêm chút nữa, đừng gồng cổ nha.',
      cheers: [
        'Cơ bụng anh run lên rồi kìa, giữ thêm chút nữa nha người yêu!',
        'Dáng quả chuối đẹp lắm, sáu múi đang chờ anh phía trước đó!',
        'Cố lên anh yêu, em biết nó cháy lắm nhưng anh làm tốt lắm!',
      ],
    },
  },

  'kegel-hold': {
    bodyGuide: {
      head: 'Đầu thẳng, cằm hơi thu, hàm và trán thả lỏng, thở đều.',
      torso: 'Nằm ngửa hoặc ngồi cao, bụng dưới mềm và phồng xẹp tự nhiên; chỉ co cơ sàn chậu, mông và đùi hoàn toàn thả lỏng.',
      arms: 'Hai tay buông dọc thân hoặc đặt nhẹ lên bụng dưới để cảm nhận bụng không gồng.',
      legs: 'Nằm ngửa hai gối co, bàn chân phẳng rộng bằng hông; hoặc ngồi chân phẳng trên sàn.',
    },
    voice: {
      setup: 'Nằm ngửa co gối hoặc ngồi thật thẳng, hai tay đặt nhẹ dọc thân hoặc lên bụng dưới. Đầu thẳng, hàm thả lỏng, mông và đùi mềm hoàn toàn, hai bàn chân đặt phẳng trên sàn nha.',
      action: 'Thở ra nhẹ và co cơ sàn chậu như đang nín tiểu cùng lúc với nín trung tiện, kéo nhẹ điểm đó lên phía rốn. Giữ mông, đùi và bụng hoàn toàn mềm, thở đều.',
      halfway: 'Chỉ co cơ sàn chậu thôi nha anh, đừng siết mông hay đùi, vẫn thở đều nha.',
      cheers: [
        'Anh kiểm soát tốt lắm đó, nhẹ nhàng mà đúng bài nha!',
        'Cố thêm chút nữa rồi thả lỏng hoàn toàn, em tin anh làm được!',
        'Bài này giúp anh tự tin hơn nhiều đó nha người yêu!',
      ],
    },
  },

  'reverse-kegel-breathing': {
    bodyGuide: {
      head: 'Đầu thẳng, cằm hơi thu, hàm thả lỏng, môi chúm nhẹ như thổi nến khi thở ra.',
      torso: 'Nằm ngửa hoặc ngồi thoải mái, một tay đặt lên bụng dưới; hít vào bụng dưới phồng nhẹ, thở ra bụng xẹp và cơ sàn chậu thả lỏng hạ xuống.',
      arms: 'Một tay đặt nhẹ lên bụng dưới cảm nhận phồng xẹp, tay kia đặt dọc thân hoặc lên ngực.',
      legs: 'Nằm ngửa hai gối co, bàn chân phẳng rộng bằng hông; hoặc ngồi chân phẳng trên sàn.',
    },
    voice: {
      setup: 'Nằm ngửa co gối hoặc ngồi thoải mái, đặt một tay lên bụng dưới, tay kia dọc thân. Đầu thẳng, vai và hàm thả lỏng, hai bàn chân phẳng trên sàn, môi chúm nhẹ tự nhiên nha.',
      action: 'Hít mũi chậm bốn giây để bụng dưới phồng lên và cơ sàn chậu giãn nhẹ. Thở miệng chậm sáu giây như thổi nến, đẩy nhẹ cơ sàn chậu xuống mà không rặn.',
      halfway: 'Thở ra dài hơn nha anh, vai và hàm mềm ra, đừng rặn mạnh nhé.',
      cheers: [
        'Anh thở chậm đều ghê, em nghe thôi đã thấy thư giãn rồi nè!',
        'Thả lỏng thêm chút nữa nha người yêu, anh làm rất dịu dàng đó!',
        'Hít bốn thở sáu thật đẹp, em yêu sự bình tĩnh của anh lắm!',
      ],
    },
  },

  'pseudo-planche-lean': {
    bodyGuide: {
      head: 'Cổ thẳng theo thân, mắt nhìn xuống sàn hơi trước tay, cằm hơi thu.',
      torso: 'Vai đẩy về trước (hơi tròn lưng trên), lưng dưới và hông không võng, bụng và mông siết chặt, thân thẳng từ đầu đến gót.',
      arms: 'Hai bàn tay đặt dưới hoặc hơi sau vai, các ngón tay xoay chếch ra ngoài khoảng 45 độ, khuỷu tay khóa thẳng; đổ vai vượt qua đường cổ tay.',
      legs: 'Hai chân duỗi thẳng sát nhau, mũi bàn chân chống sàn, gối khóa.',
    },
    voice: {
      setup: 'Vào tư thế chống tay thẳng, hai bàn tay đặt dưới vai, các ngón xoay chếch ra ngoài bốn mươi lăm độ để bảo vệ cổ tay. Khóa thẳng khuỷu tay, đầu nhìn xuống sàn, bụng và mông siết chắc, hai chân duỗi thẳng mũi chân bám sàn nha.',
      action: 'Đẩy căng hai bả vai về trước, hơi tròn lưng trên rồi đổ dần trọng tâm về trước cho vai vượt qua đường cổ tay, giữ thân người thẳng.',
      halfway: 'Đổ thêm chút nữa nếu cổ tay vẫn ổn nha anh, đừng để hông võng xuống, siết mông và bụng thật chắc!',
      cheers: [
        'Vai anh căng đẹp lắm, giống mấy anh calisthenics ghê nha!',
        'Cố thêm chút nữa thôi, giữ khuỷu tay khóa thẳng nha người yêu!',
        'Anh đổ người chuẩn lắm, em tự hào về anh lắm đó!',
      ],
    },
  },

  'pike-isometric-hold': {
    bodyGuide: {
      head: 'Đầu hạ xuống giữa hai tay, mắt nhìn về phía mũi chân hoặc sàn, cổ dài theo trục cột sống.',
      torso: 'Hông đẩy cao hết cỡ tạo hình chữ V ngược, lưng thẳng, bụng siết, xương sườn kéo xuống.',
      arms: 'Hai bàn tay đặt rộng bằng vai trên sàn, các ngón tay hướng trước; khuỷu tay gập nhẹ 20–30 độ, đỉnh đầu hạ gần sàn tạo tam giác đều với hai tay.',
      legs: 'Hai chân duỗi thẳng, kiễng cao gót chân, mũi bàn chân bám sàn, hai chân gần nhau.',
    },
    voice: {
      setup: 'Từ tư thế chống tay, bước hai chân lại gần để đẩy hông cao thành chữ V ngược. Hai bàn tay rộng bằng vai, khuỷu tay gập nhẹ hai mươi đến ba mươi độ, đầu hạ giữa hai tay, kiễng cao gót chân và siết bụng nha.',
      action: 'Dồn trọng lượng thẳng xuống hai vai, gập nhẹ khuỷu tay đưa đỉnh đầu gần sàn phía trước hai tay, giữ cổ dài và thở đều.',
      halfway: 'Đẩy hông cao thêm chút và dồn lực vào vai nha anh, đừng để tay chân xa nhau quá!',
      cheers: [
        'Vai anh khỏe ghê, giữ chữ V ngược đẹp lắm đó nha!',
        'Cố thêm chút nữa thôi, bờ vai rộng đang chờ anh phía trước!',
        'Anh chịu tải giỏi quá, em đang cổ vũ hết mình nè người yêu!',
      ],
    },
  },

  'self-resisted-lateral-raise': {
    bodyGuide: {
      head: 'Đầu thẳng, cằm hơi thu, mắt nhìn ra trước, cổ thả lỏng không nghiêng theo tay.',
      torso: 'Đứng cao, bụng siết nhẹ, thân người cố định không ngả hay lắc; vai tập hạ xuống khỏi tai.',
      arms: 'Tay tập gập khuỷu 90 độ, cánh tay trên nâng sang ngang ngang vai, cẳng tay hướng lên; tay kia đặt lên khuỷu hoặc cẳng tay tập đè nhẹ xuống. Tay tập gồng đẩy ngang lên 100% lực, vai không nhún.',
      legs: 'Hai chân rộng bằng hông, gối hơi mềm, bàn chân bám đều sàn.',
    },
    voice: {
      setup: 'Đứng thẳng hai chân rộng bằng hông, bụng siết nhẹ. Tay tập gập khuỷu chín mươi độ, cánh tay trên nâng ngang vai sang bên, cẳng tay hướng lên; tay kia đặt lên khuỷu tay tập đè xuống nhẹ, đầu thẳng và vai hạ thấp nha.',
      action: 'Tay tập gồng đẩy ngang lên hết sức như đang nâng tạ, tay kia giữ đối trọng xuống. Không nhún vai và không lắc thân.',
      halfway: 'Hạ vai xuống khỏi tai nha anh, đẩy ngang thêm chút nữa, cánh tay giữ đúng ngang vai!',
      cheers: [
        'Vai giữa anh căng ghê, bờ vai rộng đang thành hình rồi!',
        'Anh đẩy chuẩn lắm, giữ thân yên là tuyệt vời luôn đó nha!',
        'Cố thêm chút nữa thôi, em mê vai rộng của anh lắm!',
      ],
    },
  },

  'prone-ytw-hold': {
    bodyGuide: {
      head: 'Trán hướng xuống sàn, mắt nhìn xuống, cổ dài thả lỏng không ngẩng đầu.',
      torso: 'Nằm sấp, nhấc nhẹ ngực và đầu khỏi sàn khoảng 5 cm, bụng siết nhẹ, vai kéo xuống về phía túi quần sau, không ưỡn thắt lưng.',
      arms: 'Hai tay nhấc khỏi sàn: Y là duỗi chéo quá đầu ngón cái hướng lên trần; T là dang ngang vai ngón cái hướng lên; W là gập khuỷu kéo sát thân ép bả vai vào nhau.',
      legs: 'Hai chân duỗi thẳng rộng bằng hông, mũi chân ép nhẹ xuống sàn, siết nhẹ mông.',
    },
    voice: {
      setup: 'Nằm sấp trên sàn, hai chân duỗi thẳng rộng bằng hông, mũi chân ép nhẹ xuống sàn và siết nhẹ mông. Trán hướng xuống sàn, cổ dài, nhấc nhẹ ngực và hai tay khỏi sàn, hướng ngón cái lên trần nha.',
      action: 'Giữ tay không chạm sàn: mười giây đầu đưa tay chếch lên thành chữ Y, mười giây giữa dang ngang chữ T, mười giây cuối gập khuỷu ép sát thân thành chữ W, luôn ép bả vai xuống.',
      halfway: 'Đổi dáng tay mượt thôi nha anh, đừng hạ tay xuống sàn và giữ vai xa tai!',
      cheers: [
        'Lưng anh săn lên đẹp lắm, chữ Y chữ T chữ W chuẩn ghê!',
        'Anh giữ ngực cao giỏi quá, vai sau đang khỏe hơn rồi đó!',
        'Thêm chút nữa thôi, dáng đứng của anh sẽ thẳng đẹp hơn nhiều!',
      ],
    },
  },

  'self-resisted-hammer-hold': {
    bodyGuide: {
      head: 'Đầu ngay trục cổ, cằm hơi thu, mắt nhìn ra trước, cổ thả lỏng.',
      torso: 'Đứng cao, bụng siết nhẹ, thân người giữ yên không lắc hay ngả.',
      arms: 'Tay tập gập khuỷu 90 độ sát sườn, cẳng tay dựng dọc, nắm đấm kiểu búa ngón cái hướng lên, cổ tay thẳng; tay kia chụp lên phần nắm đấm và cổ tay trên đè xuống. Tay tập kéo lên 100% lực.',
      legs: 'Hai chân rộng bằng hông, gối hơi mềm, bàn chân bám đều sàn.',
    },
    voice: {
      setup: 'Đứng thẳng hai chân rộng bằng hông, bụng siết nhẹ. Tay tập gập khuỷu chín mươi độ sát sườn, nắm đấm kiểu búa ngón cái hướng lên, cổ tay thẳng; tay kia chụp lên nắm đấm và cổ tay trên đè xuống, đầu thẳng nha.',
      action: 'Tay tập gồng kéo lên hết sức kiểu nâng búa, tay kia đè cứng xuống không cho nhúc nhích. Giữ cổ tay thẳng, thân người đứng yên.',
      halfway: 'Kéo mạnh thêm chút nữa nha anh, đừng bẻ cổ tay và giữ khuỷu tay sát sườn!',
      cheers: [
        'Cẳng tay anh căng ghê, cánh tay trông dày hơn hẳn rồi đó!',
        'Anh gồng búa chuẩn lắm, thêm chút nữa thôi người yêu!',
        'Em thích nhất là anh chăm từng chi tiết nhỏ như vậy đó!',
      ],
    },
  },

  'v-sit-isometric-hold': {
    bodyGuide: {
      head: 'Đầu thẳng theo thân, cằm hơi thu, mắt nhìn ra trước hoặc về phía mũi chân, cổ không gồng.',
      torso: 'Ngồi trên xương cụt/ụ ngồi, ngả thân trên ra sau khoảng 45 độ, ngực mở cao, lưng thẳng không gù, rút sâu rốn và siết bụng.',
      arms: 'Hai tay duỗi thẳng song song mặt sàn, hướng về phía đầu gối hoặc bàn chân; ban đầu có thể chống nhẹ tay sau hông để lấy thăng bằng.',
      legs: 'Hai chân duỗi thẳng khép sát nhau nâng lên góc khoảng 45 độ tạo hình chữ V, gối khóa, mũi chân duỗi.',
    },
    voice: {
      setup: 'Ngồi trên sàn, ngả thân trên ra sau khoảng bốn mươi lăm độ, ngực mở cao, lưng thẳng và rút sâu rốn. Hai chân duỗi thẳng khép sát nâng lên tạo hình chữ V, hai tay duỗi thẳng song song mặt sàn hướng về đầu gối, đầu thẳng nha.',
      action: 'Giữ thăng bằng trên xương cụt, siết chặt toàn bộ cơ bụng, lưng không gù và thở nông đều.',
      halfway: 'Ngực vẫn mở cao nha anh, đừng gù lưng, siết bụng thêm chút nữa nào!',
      cheers: [
        'Anh giữ thăng bằng đẹp ghê, sáu múi sắp lộ rồi đó nha!',
        'Cố thêm chút nữa thôi, cơ bụng anh đang gồng rất đẹp!',
        'Người yêu của em giỏi quá, không bỏ cuộc nhé anh!',
      ],
    },
  },

  'side-plank-hold': {
    bodyGuide: {
      head: 'Đầu thẳng theo thân, mắt nhìn ra trước, cổ dài thả lỏng không nghiêng về sàn.',
      torso: 'Nằm nghiêng, siết bụng và cơ bụng chéo, nâng hông cao khỏi sàn để đầu – vai – hông – chân tạo một đường thẳng.',
      arms: 'Cẳng tay dưới đặt trên sàn, khuỷu tay ngay dưới vai, bàn tay hướng trước; tay trên đặt lên hông hoặc duỗi thẳng lên trần.',
      legs: 'Hai chân duỗi thẳng chồng lên nhau, hoặc co gối dưới nếu cần giảm khó, mũi chân chống sàn.',
    },
    voice: {
      setup: 'Nằm nghiêng trên một cẳng tay, khuỷu tay ngay dưới vai, bàn tay hướng trước. Hai chân duỗi thẳng chồng lên nhau hoặc co gối dưới nếu cần, tay còn lại đặt lên hông hoặc hướng lên trần, đầu thẳng theo thân nha.',
      action: 'Siết bụng và nâng hông cao khỏi sàn đến khi đầu, vai, hông và chân thẳng hàng, kéo rốn nhẹ vào trong và thở đều.',
      halfway: 'Đừng để hông tụt xuống nha anh, đẩy hông cao thêm chút nữa, siết eo bên này thật chắc!',
      cheers: [
        'Eo bên của anh săn ghê, đường eo sẽ đẹp lắm đó nha!',
        'Giữ hông cao đẹp lắm anh yêu, thêm chút nữa thôi!',
        'Anh vững như tượng luôn, em tự hào về anh lắm!',
      ],
    },
  },

  'single-leg-glute-bridge': {
    bodyGuide: {
      head: 'Đầu và gáy đặt nhẹ trên sàn, cằm hơi thu, mắt nhìn lên trần.',
      torso: 'Nằm ngửa, bụng dưới hơi cuộn, xương sườn hạ xuống; đẩy hông lên đến khi vai – hông – gối chân trụ thẳng hàng, giữ hông ngang không xoay.',
      arms: 'Hai tay duỗi dọc thân, lòng bàn tay úp xuống sàn để ổn định.',
      legs: 'Một bàn chân trụ đặt phẳng cách mông khoảng một bàn chân, gối trụ gập; chân còn lại duỗi thẳng hoặc co nhẹ trên không, không đặt xuống sàn.',
    },
    voice: {
      setup: 'Nằm ngửa, gót bàn chân trụ đặt phẳng cách mông khoảng một bàn chân, chân kia duỗi thẳng hoặc co nhẹ trên không. Hai tay duỗi dọc thân, lòng bàn tay úp sàn, đầu và gáy đặt nhẹ trên sàn nha.',
      action: 'Dồn lực qua gót chân trụ, siết mông thật cứng đẩy hông lên đến đường vai hông gối thẳng hàng, giữ hai giây ở đỉnh rồi hạ chậm hai ba giây.',
      halfway: 'Siết mông thêm chút nữa nha anh, đừng ưỡn lưng và giữ hai bên hông ngang nhau!',
      cheers: [
        'Mông anh căng đẹp lắm, giữ hông cao thật vững nha!',
        'Một chân mà anh vững ghê, em mê sự kiên trì này đó!',
        'Thêm vài nhịp nữa thôi, em đếm cùng anh nè người yêu!',
      ],
    },
  },

  'glute-bridge-hold': {
    bodyGuide: {
      head: 'Đầu và gáy đặt nhẹ trên sàn, cằm hơi thu, mắt nhìn lên trần, cổ không gồng.',
      torso: 'Nằm ngửa, bụng dưới cuộn nhẹ, xương sườn hạ; siết mông đẩy hông lên đến đường thẳng vai – hông – gối, không ưỡn thắt lưng.',
      arms: 'Hai tay duỗi dọc thân, lòng bàn tay úp xuống sàn, vai và cổ thả lỏng.',
      legs: 'Hai gối co, hai bàn chân đặt phẳng rộng bằng hông cách mông khoảng một bàn chân; dồn lực qua gót chân.',
    },
    voice: {
      setup: 'Nằm ngửa, hai gối co, hai bàn chân đặt phẳng rộng bằng hông cách mông khoảng một bàn chân. Hai tay duỗi dọc thân lòng bàn tay úp sàn, đầu và gáy đặt nhẹ trên sàn, cằm hơi thu nha.',
      action: 'Siết mông như kẹp quả bóng, đẩy gót chân xuống sàn nâng hông lên đến khi vai, hông và gối thẳng hàng, bụng dưới cuộn nhẹ.',
      halfway: 'Siết mông thêm chút nữa và đừng ưỡn lưng nha anh, giữ hông đúng đường thẳng là đẹp nhất!',
      cheers: [
        'Mông anh gồng chắc ghê, giữ thêm chút nữa thôi nha!',
        'Đường cong đẹp lắm đó người yêu, em đang ngắm nè!',
        'Cố thêm vài giây nữa, anh làm tốt hơn em tưởng luôn!',
      ],
    },
  },

  'wall-sit-hold': {
    bodyGuide: {
      head: 'Đầu thẳng, cằm hơi thu, lưng đầu áp nhẹ tường, mắt nhìn ra trước, cổ thả lỏng.',
      torso: 'Toàn bộ lưng, bả vai và xương cùng ép sát tường, thân đứng thẳng, bụng siết nhẹ, xương sườn hạ xuống.',
      arms: 'Hai tay buông dọc thân áp nhẹ tường hoặc khoanh trước ngực; tuyệt đối không chống tay lên đầu gối.',
      legs: 'Hai bàn chân rộng bằng hông đặt phẳng cách tường 50–60 cm, gối gập khoảng 90 độ nằm ngay trên mũi chân, đùi song song mặt sàn, dồn lực qua gót.',
    },
    voice: {
      setup: 'Đứng quay lưng tựa sát tường, hai bàn chân rộng bằng hông cách tường năm mươi đến sáu mươi phân. Trượt lưng xuống đến khi đùi song song mặt sàn, gối gập chín mươi độ trên mũi chân, đầu và lưng áp tường, hai tay buông dọc thân hoặc khoanh trước ngực nha.',
      action: 'Ép chặt lưng và thắt lưng vào tường, dồn lực qua hai gót chân, giữ thân đứng yên và thở sâu đều.',
      halfway: 'Đừng chống tay lên đầu gối nha anh, dồn lực vào gót và giữ lưng dính tường thêm chút nữa!',
      cheers: [
        'Đùi anh rung rồi đúng không? Cố thêm chút nữa nha người yêu!',
        'Anh giữ vững ghê, đôi chân sẽ săn chắc lắm đó!',
        'Sắp hết giờ rồi, em đang đếm cùng anh nè!',
      ],
    },
  },

  'hip-flexor-stretch': {
    bodyGuide: {
      head: 'Đầu ngay trục thân, cằm hơi thu, mắt nhìn ra trước, cổ và vai thả lỏng.',
      torso: 'Thân trên đứng thẳng, xương sườn hạ xuống, hông cuộn nhẹ ra sau (như nhét đuôi xương cụt về trước), bụng siết nhẹ để không ưỡn lưng.',
      arms: 'Hai tay đặt lên đùi trước hoặc chống nhẹ lên hông để giữ thăng bằng.',
      legs: 'Quỳ một gối trên đệm dưới hông, bàn chân trước đặt phẳng phía trước với gối gập khoảng 90 độ; siết mông bên gối quỳ rồi đưa hông nhẹ về trước.',
    },
    voice: {
      setup: 'Quỳ một gối trên đệm dưới hông, bàn chân trước đặt phẳng phía trước, gối trước gập khoảng chín mươi độ. Hai tay đặt lên đùi trước hoặc chống nhẹ lên hông, đầu thẳng nhìn ra trước, thân trên đứng thẳng, xương sườn hạ xuống và siết mông bên gối quỳ nha.',
      action: 'Cuộn nhẹ xương chậu ra sau rồi đưa hông từ từ về trước đến khi thấy căng mặt trước đùi và hông bên gối quỳ. Giữ nguyên, thở ra dài trong năm đến sáu giây.',
      halfway: 'Siết mông bên gối quỳ thêm chút nữa nha anh, đừng ưỡn lưng, chỉ đưa hông nhẹ về trước thôi.',
      cheers: [
        'Dáng anh giãn đẹp lắm, hông mở ra là lưng hết đau liền đó nha!',
        'Thả lỏng mặt rồi thở ra thật dài nha người yêu, căng vừa thôi!',
        'Anh chịu khó giãn cơ ghê, dáng đứng sẽ cao ráo hơn nhiều!',
      ],
    },
  },

  'dead-bug-control': {
    bodyGuide: {
      head: 'Đầu và gáy đặt nhẹ trên sàn, cằm hơi thu, mắt nhìn lên trần, cổ thả lỏng.',
      torso: 'Nằm ngửa, ép chặt thắt lưng xuống sàn trong suốt nhịp, xương sườn hạ xuống, bụng siết chắc.',
      arms: 'Hai tay duỗi thẳng lên trần vuông góc thân; thở ra hạ chậm một tay ra sau đầu về phía sàn, tay kia giữ nguyên, rồi đổi bên.',
      legs: 'Hai hông và gối gập 90 độ, cẳng chân song song sàn (tư thế mặt bàn); duỗi chậm một chân về trước cách sàn 5–10 cm, chân kia giữ nguyên, rồi đổi bên.',
    },
    voice: {
      setup: 'Nằm ngửa, ép chặt thắt lưng xuống sàn, đầu và gáy đặt nhẹ, cằm hơi thu. Hai tay duỗi thẳng lên trần, hai hông và gối gập chín mươi độ, cẳng chân song song mặt sàn như mặt bàn nha.',
      action: 'Thở ra, hạ chậm một tay ra sau đầu đồng thời duỗi chân đối diện về trước cách sàn năm đến mười phân. Giữ thắt lưng dán sàn, hít vào thu về rồi đổi bên.',
      halfway: 'Lưng dưới vẫn dán sàn chứ anh? Nếu võng lên thì duỗi chân cao hơn một chút nha, chậm mà kiểm soát mới giỏi!',
      cheers: [
        'Anh điều khiển cơ lõi khéo ghê, chậm mà chuẩn mới đỉnh nè!',
        'Không để lưng võng là tuyệt vời, em tự hào về anh lắm!',
        'Thêm vài nhịp chậm nữa thôi, người yêu của em giỏi lắm!',
      ],
    },
  },

  'slow-pause-mountain-climber': {
    bodyGuide: {
      head: 'Đầu thẳng theo thân, mắt nhìn xuống sàn hơi trước tay, cổ dài, không ngóc đầu.',
      torso: 'Vào tư thế plank cao, vai ngay trên cổ tay, thân thẳng từ đầu đến gót, bụng và mông siết chắc, hông không nhấp nhô.',
      arms: 'Hai bàn tay đặt dưới vai rộng bằng vai, khuỷu tay khóa thẳng, các ngón xòe tự nhiên.',
      legs: 'Hai chân duỗi thẳng mũi chân chống sàn; chậm rãi kéo một gối lên sát ngực hoặc cùi chỏ đối diện, dừng cứng 3 giây rồi trả về và đổi chân.',
    },
    voice: {
      setup: 'Anh yêu vào tư thế chống tay cao nha, hai bàn tay dưới vai, khuỷu tay khóa thẳng. Đầu nhìn xuống sàn hơi trước tay, thân thẳng từ đầu đến gót, bụng và mông siết chắc, hai mũi chân bám sàn nè.',
      action: 'Kéo chậm một đầu gối lên sát ngực hoặc cùi chỏ đối diện, dừng cứng ba giây ở trên, thở ra mạnh khi kéo và trả chân về chậm rồi đổi bên. Không nhảy hay tạo tiếng động.',
      halfway: 'Giữ hông thật yên nha anh, dừng ba giây ở đỉnh rồi mới trả chân về, siết bụng dưới thật chắc!',
      cheers: [
        'Chậm mà cháy bụng ghê nha anh, em thấy anh nghiêm túc lắm đó!',
        'Dừng ba giây đẹp lắm, thêm vài nhịp nữa thôi người yêu!',
        'Không gây tiếng động luôn, anh tập khéo quá nha!',
      ],
    },
  },

  'mid-range-pushup-hold': {
    bodyGuide: {
      head: 'Cổ thẳng theo thân, mắt nhìn xuống sàn hơi trước tay, cằm hơi thu.',
      torso: 'Thân người thẳng từ đầu đến gót, bụng và mông siết chắc, hông không xệ hay chổng cao.',
      arms: 'Hai bàn tay rộng hơn vai, khuỷu tay gập khoảng 90 độ (cánh tay trên và cẳng tay tạo góc vuông), khuỷu chếch 45 độ so với thân; lòng bàn tay ấn xuống sàn.',
      legs: 'Hai chân duỗi thẳng, mũi bàn chân chống sàn, hai chân sát nhau.',
    },
    voice: {
      setup: 'Vào tư thế chống đẩy, hai bàn tay rộng hơn vai. Hạ người xuống nửa chặng cho đến khi khuỷu tay gập đúng chín mươi độ, khuỷu chếch bốn mươi lăm độ so với thân. Đầu nhìn xuống sàn, thân thẳng từ đầu tới gót, bụng và mông siết chắc nha.',
      action: 'Giữ toàn thân bất động như một tấm ván thép ở góc chín mươi độ, ấn lòng bàn tay xuống sàn và siết ngực cùng tay sau.',
      halfway: 'Giữ đúng góc chín mươi độ nha anh, đừng để hông xệ, siết bụng và mông thêm chút nữa!',
      cheers: [
        'Ngực và tay sau anh căng ghê, giữ vững thêm chút nữa nha!',
        'Anh giữ thân phẳng đẹp lắm, em tự hào về anh đó!',
        'Sắp hết giờ rồi, cố thêm một nhịp thở đều nha người yêu!',
      ],
    },
  },

  'self-resisted-bicep-tricep-superset': {
    bodyGuide: {
      head: 'Đầu ngay trục cổ, cằm hơi thu, mắt nhìn ra trước, cổ thả lỏng.',
      torso: 'Đứng cao, bụng siết nhẹ, thân người cố định không ngả hay lắc.',
      arms: 'Tay tập gập khuỷu 90 độ sát sườn, cổ tay thẳng; nửa đầu tay kia đặt lên cổ tay tập đè xuống, tay tập kéo lên 100% (bắp tay trước). Nửa sau tay kia đỡ dưới cổ tay tập, tay tập đẩy xuống 100% (tay sau).',
      legs: 'Hai chân rộng bằng hông, gối hơi mềm, bàn chân bám đều sàn.',
    },
    voice: {
      setup: 'Đứng thẳng hai chân rộng bằng hông, bụng siết nhẹ, đầu thẳng. Tay tập gập khuỷu chín mươi độ áp sát sườn, cổ tay thẳng; tay kia đặt lên cổ tay tay tập, đầu gối hơi mềm và thân người giữ yên nha.',
      action: 'Mười giây đầu tay kia đè xuống, tay tập gồng kéo lên hết sức cho bắp tay trước. Khi nghe bíp giữa giờ, đổi tay kia đỡ dưới cổ tay, tay tập đẩy mạnh xuống hết sức cho tay sau.',
      halfway: 'Đổi chiều ngay nha anh! Tay kia đỡ dưới cổ tay rồi đẩy mạnh xuống, siết tay sau thật chặt!',
      cheers: [
        'Cả bắp tay trước lẫn sau đều căng rồi, anh giỏi ghê!',
        'Đổi chiều mượt lắm nha người yêu, cố thêm chút nữa thôi!',
        'Cánh tay anh săn lên rồi đó, mai mặc áo ngắn tay đẹp lắm!',
      ],
    },
  },

  'reverse-plank-hold': {
    bodyGuide: {
      head: 'Cằm hơi thu, đầu giữ theo trục thân, mắt nhìn lên phía trước hoặc về mũi chân, không ngửa cổ ra sau quá sâu.',
      torso: 'Ngồi duỗi chân, đẩy hông cao đến khi vai – hông – mắt cá thẳng một đường, mở rộng lồng ngực, siết mông, bụng cuộn nhẹ để bảo vệ lưng dưới.',
      arms: 'Hai bàn tay đặt sau hông khoảng 20 cm, các ngón hướng về phía chân hoặc chếch nhẹ ra ngoài, khuỷu tay khóa thẳng, ấn mạnh lòng bàn tay xuống sàn.',
      legs: 'Hai chân duỗi thẳng khép hoặc rộng bằng hông, gối khóa, gót chân ấn xuống sàn làm điểm tựa.',
    },
    voice: {
      setup: 'Ngồi duỗi thẳng hai chân trên sàn, hai bàn tay đặt sau hông khoảng hai mươi phân, các ngón hướng về phía chân hoặc chếch nhẹ ra ngoài. Khuỷu tay khóa thẳng, đầu hơi thu cằm và hai gót chân bám sàn nha.',
      action: 'Ấn mạnh lòng bàn tay và gót chân xuống sàn, đẩy hông lên cao đến khi vai, hông và mắt cá thẳng một đường, mở ngực và siết chặt mông.',
      halfway: 'Đừng để hông tụt xuống nha anh, siết mông thêm chút nữa và giữ đầu theo trục thân, đừng ngửa cổ quá!',
      cheers: [
        'Chuỗi sau của anh căng đẹp lắm, giữ hông cao thêm chút nữa nha!',
        'Ngực anh mở rộng trông khỏe ghê, em mê dáng này đó!',
        'Cố thêm chút nữa thôi, lưng dưới sẽ êm hơn nhiều người yêu!',
      ],
    },
  },

  'leg-hold-flutter-pulse': {
    bodyGuide: {
      head: 'Đầu và vai hơi nhấc khỏi sàn, cằm hơi thu, mắt nhìn về mũi chân, cổ không gồng.',
      torso: 'Nằm ngửa, ép chặt thắt lưng xuống sàn, bụng dưới siết chắc trong suốt nhịp đá nhỏ.',
      arms: 'Hai tay duỗi dọc thân, lòng bàn tay úp sàn hoặc đặt nhẹ dưới mép mông để ổn định.',
      legs: 'Hai chân duỗi thẳng khép sát nâng lên khoảng 45 độ, gối khóa, mũi chân duỗi; đá lên xuống rất nhỏ 5–10 cm, chậm và đều.',
    },
    voice: {
      setup: 'Nằm ngửa trên sàn, hai tay duỗi dọc thân hoặc đặt nhẹ dưới mép mông. Ép chặt thắt lưng xuống sàn, hơi nhấc đầu và vai, mắt nhìn về mũi chân, hai chân duỗi thẳng khép sát nâng lên góc bốn mươi lăm độ nha.',
      action: 'Giữ thắt lưng dính sàn, đá hai chân lên xuống thật nhỏ chỉ năm đến mười phân, chậm rãi và đều như cánh kéo, thở ra nhẹ mỗi nhịp.',
      halfway: 'Biên độ nhỏ thôi nha anh, đừng vung chân mạnh làm bung lưng, siết bụng dưới và đá thật chậm!',
      cheers: [
        'Bụng dưới anh cháy ghê luôn, giữ lưng dính sàn là tuyệt vời!',
        'Nhịp chân nhỏ mà đều mới giỏi nè, em đang cổ vũ anh!',
        'Cố thêm chút nữa thôi, anh làm tốt hơn hôm qua nhiều rồi!',
      ],
    },
  },

  'split-squat': {
    bodyGuide: {
      head: 'Đầu ngay trục thân, cằm hơi thu, mắt nhìn ra trước, cổ thả lỏng.',
      torso: 'Thân trên đứng thẳng hơi nghiêng nhẹ về trước từ hông, ngực mở, xương sườn hạ, bụng siết nhẹ; hạ người thẳng như thang máy.',
      arms: 'Hai tay đặt lên hông hoặc buông tự nhiên hai bên thân, có thể vịn nhẹ tường để giữ thăng bằng.',
      legs: 'Bước một chân trước dài khoảng một bước, bàn chân trước phẳng; chân sau kiễng mũi chân. Hạ chậm 3 giây đến khi gối sau gần chạm sàn, gối trước khoảng 90 độ và hướng theo mũi chân, chân sau không lao quá mũi chân.',
    },
    voice: {
      setup: 'Đứng thẳng, bước một chân lên trước dài khoảng một bước, bàn chân trước đặt phẳng, chân sau kiễng mũi chân và hai chân tách ngang bằng hông. Hai tay đặt lên hông hoặc buông tự nhiên, ngực mở, bụng siết nhẹ, đầu thẳng nhìn ra trước nha.',
      action: 'Hạ chậm ba giây như thang máy xuống đến khi gối sau gần chạm sàn và gối trước gập khoảng chín mươi độ. Đạp mạnh qua gót chân trước đứng lên, siết mông ở đỉnh, hít vào khi hạ và thở ra khi lên.',
      halfway: 'Gối trước hướng theo mũi chân và đừng lao quá mũi chân nha anh, hạ chậm thật kiểm soát!',
      cheers: [
        'Đùi và mông anh căng đẹp lắm, hạ người kiểu thang máy chuẩn ghê!',
        'Giữ thăng bằng giỏi quá nha, thêm vài nhịp nữa thôi người yêu!',
        'Anh càng ngày càng vững rồi đó, em tự hào về anh lắm!',
      ],
    },
  },

  'doorway-chest-stretch': {
    bodyGuide: {
      head: 'Đầu ngay trục thân, cằm hơi thu, mắt nhìn ra trước, cổ thả lỏng.',
      torso: 'Thân đứng thẳng trong khung cửa, xương sườn hạ xuống, bụng siết nhẹ để không ưỡn lưng dưới; xoay nhẹ thân người từng bước nhỏ.',
      arms: 'Cẳng tay đặt lên khung cửa ngang vai, khuỷu tay gập khoảng 90 độ, lòng bàn tay hoặc mặt trong cẳng tay áp khung; vai hạ xuống khỏi tai.',
      legs: 'Một chân bước qua ngưỡng cửa thành tư thế chùng chân nhẹ, bàn chân trước phẳng, chân sau vững; gối trước không vượt quá mũi chân.',
    },
    voice: {
      setup: 'Đứng trong khung cửa, đặt một cẳng tay lên khung ngang vai, khuỷu tay gập khoảng chín mươi độ, vai hạ xuống khỏi tai. Bước một chân qua ngưỡng cửa, thân đứng thẳng, xương sườn hạ xuống, bụng siết nhẹ và đầu nhìn ra trước nha.',
      action: 'Xoay nhẹ thân người từng bước nhỏ ra xa khung cửa đến khi thấy căng đều giữa ngực và vai trước, giữ thở sâu. Không ưỡn lưng hay nhô đầu ra trước.',
      halfway: 'Đừng ưỡn lưng nha anh, cuộn nhẹ bụng và xoay thêm chút xíu nữa tới ngưỡng căng dễ chịu thôi.',
      cheers: [
        'Ngực anh mở ra rồi đó, dáng đứng sẽ thẳng và tự tin hơn nhiều!',
        'Căng vừa thôi nha anh yêu, thả lỏng vai và thở đều là đẹp nhất!',
        'Anh chịu khó sửa dáng ghê, em thấy anh đẹp trai hẳn lên rồi đó!',
      ],
    },
  },

  'facial-evening-tmj': {
    bodyGuide: {
      head: 'Đầu thẳng, trán mềm, hàm dưới thả lỏng tách khỏi hàm trên khoảng 2 mm, lưỡi áp vòm miệng; hiệp chin tuck đặt đầu trên gối, trượt cằm lùi nhẹ.',
      torso: 'Ngồi hoặc đứng cao, hai vai ngang bằng và hạ thấp, lồng ngực mở nhẹ; khi nằm ngửa giữ cổ dài, xương sườn hạ xuống.',
      arms: 'Hai đầu ngón tay day chậm từ xương gò má xuống góc hàm ở bên căng lâu hơn; sau đó day tròn nhỏ vùng thái dương trên tai; khi nằm ngửa hai tay đặt dọc thân.',
      legs: 'Ngồi ghế hoặc đứng chân rộng bằng hông khi massage; nằm ngửa hai chân duỗi thẳng thả lỏng khi chin tuck.',
    },
    voice: {
      setup: 'Ngồi hoặc đứng thật cao, hai vai ngang bằng và hạ thấp, đầu thẳng, hàm dưới thả lỏng tách khỏi hàm trên khoảng hai milimét, lưỡi áp nhẹ vòm miệng. Hai tay đặt sẵn gần mặt, hai chân đặt vững trên sàn nha.',
      action: 'Dùng hai đầu ngón tay day chậm cơ cắn từ gò má xuống góc hàm, tập trung lâu hơn ở bên căng. Hiệp sau day tròn nhỏ vùng thái dương trên tai, rồi nằm ngửa làm chin tuck nhẹ và thở ra thật dài.',
      halfway: 'Hàm anh thả lỏng hơn rồi đó, đừng cắn chặt răng, thở ra dài bằng miệng nha anh yêu.',
      cheers: [
        'Cơ hàm anh mềm ra rồi, tối nay anh sẽ ngủ ngon hơn nhiều đó!',
        'Nhẹ nhàng thôi nha anh, em muốn khuôn mặt anh được thư giãn hoàn toàn!',
        'Anh chăm chút bản thân dễ thương lắm, em thương anh nhiều nè!',
      ],
    },
  },

  'facial-deep-combo': {
    bodyGuide: {
      head: 'Đầu ngay trục vai, cằm hơi thu; hiệp giãn cổ nghiêng nhẹ sang bên đối diện, hiệp chin tuck trượt cằm lùi ngang, mắt nhắm khi úp lòng bàn tay ấm.',
      torso: 'Ngồi hoặc đứng thật cao, hai vai ngang bằng tuyệt đối và hạ thấp, xương sườn hạ, ngực mở nhẹ; khi chin tuck ép nhẹ bả vai về sau.',
      arms: 'Tay vòng qua đầu giữ nhẹ khi giãn cổ; hai đốt ngón tay day cơ cắn và thái dương; lòng bàn tay xoa ấm úp hờ lên mắt; đầu ngón tay nâng nhẹ gò má bên yếu.',
      legs: 'Ngồi ghế hoặc đứng chân rộng bằng hông, bàn chân phẳng, gối thả lỏng.',
    },
    voice: {
      setup: 'Ngồi hoặc đứng thật cao, hai vai ngang bằng và hạ thấp, đầu ngay trên vai, lưỡi áp nhẹ vòm miệng. Hai chân đặt vững trên sàn, hai tay thả lỏng sẵn sàng; khi giãn cổ thì một tay vòng qua đầu giữ nhẹ bên đối diện nha.',
      action: 'Thực hiện chậm từng hiệp: giãn cổ bên căng lâu hơn, day cơ cắn và thái dương bên nhai nhiều, chin tuck tựa tường ép nhẹ bả vai, úp lòng bàn tay ấm lên mắt và khép môi đặt lưỡi vòm miệng, cuối cùng nâng nhẹ gò má bên yếu không nheo mắt.',
      halfway: 'Soi gương giữ hai vai thật ngang nhau nha anh, thả lỏng hàm và thở ra dài, bên căng thì chăm lâu hơn một chút.',
      cheers: [
        'Anh kiên trì từng hiệp đẹp lắm, khuôn mặt sẽ cân đối hơn mỗi ngày!',
        'Nhẹ nhàng và đều đặn thôi nha anh yêu, em thấy anh chăm mình giỏi lắm!',
        'Hai vai ngang bằng, cổ dài, gương mặt thả lỏng là anh đẹp trai nhất đó!',
      ],
    },
  },

  'full-body-decompression-stretch': {
    bodyGuide: {
      head: 'Hiệp child pose: trán áp nhẹ xuống sàn hoặc thảm, cổ dài; hiệp cobra: cổ dài, mắt nhìn phía trước, không ngửa cổ quá sâu; hiệp đan tay sau lưng: đầu thẳng, cằm hơi thu.',
      torso: 'Child pose: hông ngồi về gót chân, thân thả lỏng về trước; cobra: nâng nhẹ ngực khỏi sàn, xương sườn hạ, bụng hơi siết, hông và đùi thả lỏng trên sàn; đan tay sau lưng: ngực mở, vai kéo về sau và xuống, không ưỡn lưng dưới.',
      arms: 'Child pose: hai tay duỗi thẳng về trước, lòng bàn tay áp sàn; cobra: hai cẳng tay đặt trên sàn, khuỷu tay dưới vai; đan tay sau lưng: hai bàn tay đan nhau hoặc nắm cổ tay, duỗi thẳng tay ra sau và nhẹ lên.',
      legs: 'Child pose: hai gối quỳ rộng bằng hông hoặc hơi rộng hơn, mũi chân chạm nhau; cobra: hai chân duỗi thẳng trên sàn rộng bằng hông; đan tay sau lưng: đứng hoặc ngồi vững hai chân rộng bằng hông.',
    },
    voice: {
      setup: 'Vào tư thế đầu tiên: quỳ hai gối, ngồi hông về gót chân, hai tay duỗi thẳng về trước áp sàn, trán thả lỏng xuống sàn. Các hiệp sau lần lượt chuyển sang chống cẳng tay nâng nhẹ ngực, rồi đứng hoặc ngồi đan hai tay sau lưng mở ngực, đầu luôn thả lỏng nha.',
      action: 'Mỗi lần thở ra thật dài năm giây, chủ động thả chìm trọng lượng cơ thể thêm một chút xíu, thả lỏng vai và hàm, không giật ép quá đau.',
      halfway: 'Mềm ra nha anh, mỗi hơi thở ra thả lỏng thêm một chút, em đang hít thở chậm cùng anh nè.',
      cheers: [
        'Cơ thể anh mềm ra rồi đó, hôm nay anh tập giỏi lắm!',
        'Thả lỏng hết căng thẳng đi nha người yêu, em thương anh lắm!',
        'Chậm rãi thôi, hít sâu và thở dài một hơi thật đã nào anh!',
      ],
    },
  },
};

/**
 * Runtime fallback for any future exercise id that has not been authored yet.
 * Keeps the player functional (never empty UI/audio) and gives tests a clear
 * signal to require authored coaching for scheduled content.
 */
export function getExerciseCoaching(exerciseId: string): ExerciseCoaching {
  const authored = EXERCISE_COACHING[exerciseId];
  if (authored) return authored;
  return {
    bodyGuide: {
      head: 'Đầu ngay trục thân, cằm hơi thu, mắt nhìn ra trước, cổ thả lỏng.',
      torso: 'Thân người giữ trung lập, bụng siết nhẹ, lưng không vòng hay ưỡn quá mức.',
      arms: 'Hai tay đặt chắc và thoải mái theo hướng dẫn, vai hạ thấp khỏi tai.',
      legs: 'Hai chân đặt vững rộng bằng hông, gối hơi mềm, bàn chân bám đều sàn.',
    },
    voice: {
      setup: 'Vào tư thế thật thoải mái: đầu ngay trục thân, bụng siết nhẹ, vai hạ thấp, hai tay và hai chân đặt chắc trên sàn nha.',
      action: 'Thực hiện chậm rãi, giữ đúng tư thế và thở đều trong suốt thời gian tập.',
      halfway: 'Giữ vững tư thế và thở đều thêm chút nữa nha anh.',
      cheers: [
        'Cố lên anh yêu, em tin anh làm được!',
        'Anh giữ đẹp lắm, thêm chút nữa thôi nha!',
        'Em đang cổ vũ hết mình cho anh nè!',
      ],
    },
  };
}

function sidePhrase(side?: 'Trái' | 'Phải'): string {
  return side ? `, bên ${side.toLowerCase()}` : '';
}

function setPhrase(setNumber: number, totalSets: number): string {
  return totalSets > 1
    ? `Hiệp ${setNumber} trên ${totalSets}`
    : 'Hiệp duy nhất';
}

export function pickCoachCheer(
  coaching: ExerciseCoaching,
  seed = 0
): string {
  const lines = coaching.voice.cheers;
  if (lines.length === 0) return 'Cố lên anh yêu, em tin anh làm được!';
  const idx = Math.abs(Math.floor(seed)) % lines.length;
  return lines[idx];
}

export function buildPrepSpeech(
  exerciseId: string,
  exerciseName: string,
  side: 'Trái' | 'Phải' | undefined,
  setNumber: number,
  totalSets: number
): string {
  const coaching = getExerciseCoaching(exerciseId);
  return `Chuẩn bị: ${exerciseName}${sidePhrase(side)}, ${setPhrase(setNumber, totalSets).toLowerCase()}. ${coaching.voice.setup}`;
}

/** Short 5-second prepare cue when the full setup was already read during rest. */
export function buildAfterRestPrepSpeech(
  exerciseName: string,
  side: 'Trái' | 'Phải' | undefined,
  setNumber: number,
  totalSets: number
): string {
  return `Chuẩn bị vào tư thế ${exerciseName}${sidePhrase(side)}, ${setPhrase(setNumber, totalSets).toLowerCase()}. Giữ đúng tư thế em vừa dặn nha anh yêu!`;
}

export function buildStartSpeech(
  exerciseId: string,
  exerciseName: string,
  side: 'Trái' | 'Phải' | undefined,
  setNumber: number
): string {
  const coaching = getExerciseCoaching(exerciseId);
  const cheer = pickCoachCheer(coaching, setNumber - 1);
  return `${exerciseName}${sidePhrase(side)}. ${coaching.voice.action} ${cheer}`;
}

export function buildHalfwaySpeech(
  exerciseId: string,
  setNumber = 1
): string {
  const coaching = getExerciseCoaching(exerciseId);
  const cheer = pickCoachCheer(coaching, setNumber + 1);
  return `${coaching.voice.halfway} ${cheer}`;
}

export function buildRestSpeech(
  nextExerciseId: string,
  nextExerciseName: string,
  nextSide: 'Trái' | 'Phải' | undefined,
  nextSetNumber: number,
  nextTotalSets: number,
  sameExercise = false
): string {
  const nextCoaching = getExerciseCoaching(nextExerciseId);
  if (sameExercise) {
    return `Nghỉ ngơi thả lỏng nào anh yêu. Tiếp theo là ${setPhrase(nextSetNumber, nextTotalSets).toLowerCase()} của ${nextExerciseName}${sidePhrase(nextSide)}. ${nextCoaching.voice.action}`;
  }
  return `Nghỉ ngơi thả lỏng nào anh yêu. Bài tiếp theo: ${nextExerciseName}${sidePhrase(nextSide)}, ${setPhrase(nextSetNumber, nextTotalSets).toLowerCase()}. ${nextCoaching.voice.setup}`;
}

export const COMPLETE_SPEECH =
  'Xuất sắc lắm anh yêu ơi! Hôm nay anh đã hoàn thành trọn vẹn cả buổi tập luôn rồi. Em tự hào và thương anh nhiều lắm, nhớ uống nước ấm, thả lỏng vai và nghỉ ngơi thật ngon nha!';

export const RESUME_SPEECH = 'Mình tiếp tục từ chỗ đang dở nha anh yêu, em vẫn ở ngay đây cổ vũ anh nè!';

/**
 * Shared situational voice scripts pre-rendered via VieNeu-TTS v3-Turbo
 * so every transition, side switch, rest preview, and countdown sounds warm & natural.
 */
export const COACH_SYSTEM_SCRIPTS = {
  'prep-short': 'Chuẩn bị vào đúng tư thế em vừa dặn nha anh yêu, cố lên nào!',
  'rest-next': 'Nghỉ ngơi thả lỏng một xíu nào anh yêu, để em chỉ anh tư thế bài tiếp theo trước nha.',
  'rest-same': 'Nghỉ ngơi hít thở đều nha anh thương, chuẩn bị làm thêm một hiệp siêu đẹp nữa nào!',
  'side-left': 'Mình làm bên trái trước nha anh yêu.',
  'side-right': 'Giờ đổi sang bên phải nha anh thương.',
  'resume': RESUME_SPEECH,
  'pause': 'Tạm dừng nghỉ xíu nha anh yêu, khi nào sẵn sàng bấm tiếp tục em đợi anh nè.',
  'complete': COMPLETE_SPEECH,
  'countdown-3': 'Ba!',
  'countdown-2': 'Hai!',
  'countdown-1': 'Một!',
  'set-1': 'Hiệp một bắt đầu nha anh yêu!',
  'set-2': 'Hiệp hai nào anh thương!',
  'set-3': 'Hiệp ba rồi nè, anh giỏi quá!',
  'set-4': 'Hiệp bốn nha anh yêu, sắp xong rồi!',
  'set-5': 'Hiệp cuối rồi nè, ráng hết sức nha người yêu của em!',
} as const;

export type CoachSystemClipId = keyof typeof COACH_SYSTEM_SCRIPTS;

/**
 * Converts display coaching text into pure natural Vietnamese for VieNeu-TTS v3-Turbo
 * (eliminates English loanwords, units, and symbols that cause pronunciation glitches).
 */
export function sanitizeForVietnameseTts(text: string): string {
  return text
    .replace(/(?<![\p{L}\p{N}])RKC(?![\p{L}\p{N}])/giu, '')
    .replace(/(?<![\p{L}\p{N}])SCM(?![\p{L}\p{N}])/giu, 'cơ cổ hai bên')
    .replace(/(?<![\p{L}\p{N}])TMJ(?![\p{L}\p{N}])/giu, 'khớp hàm')
    .replace(/(?<![\p{L}\p{N}])Y-T-W(?![\p{L}\p{N}])/giu, 'chữ y dài, chữ tê và chữ vê đúp')
    .replace(/(?<![\p{L}\p{N}])V-Sit(?![\p{L}\p{N}])/giu, 'giữ bụng chữ vê')
    .replace(/(?<![\p{L}\p{N}])20-20-20(?![\p{L}\p{N}])/gu, 'hai mươi, hai mươi, hai mươi')
    .replace(/(?<![\p{L}\p{N}])chin\s*tuck(s)?(?![\p{L}\p{N}])/giu, 'thu cằm lùi ngang')
    .replace(/(?<![\p{L}\p{N}])wall\s*angel(?![\p{L}\p{N}])/giu, 'trượt tay áp tường')
    .replace(/(?<![\p{L}\p{N}])plank(?![\p{L}\p{N}])/giu, 'tấm ván')
    .replace(/(?<![\p{L}\p{N}])push[\s-]*up(?![\p{L}\p{N}])/giu, 'chống đẩy')
    .replace(/(?<![\p{L}\p{N}])dead\s*bug(?![\p{L}\p{N}])/giu, 'bọ chết')
    .replace(/(?<![\p{L}\p{N}])split\s*squat(?![\p{L}\p{N}])/giu, 'chùng chân tách')
    .replace(/(?<![\p{L}\p{N}])child\s*pose(?![\p{L}\p{N}])/giu, 'tư thế em bé')
    .replace(/(?<![\p{L}\p{N}])cobra(?![\p{L}\p{N}])/giu, 'rắn hổ mang')
    .replace(/(?<![\p{L}\p{N}])sphinx(?![\p{L}\p{N}])/giu, 'tư thế nhân sư')
    .replace(/(?<![\p{L}\p{N}])palming(?![\p{L}\p{N}])/giu, 'úp lòng bàn tay ấm lên mắt')
    .replace(/(?<![\p{L}\p{N}])kegel(?![\p{L}\p{N}])/giu, 'siết cơ sàn chậu')
    .replace(/(?<![\p{L}\p{N}])calisthenics(?![\p{L}\p{N}])/giu, 'thể hình đường phố')
    .replace(/(\d+)\s*mm(?![\p{L}\p{N}])/giu, '$1 mi-li-mét')
    .replace(/(\d+)\s*cm(?![\p{L}\p{N}])/giu, '$1 xăng-ti-mét')
    .replace(/(?<![\p{L}\p{N}])(milimet|milimét|mm)(?![\p{L}\p{N}])/giu, 'mi-li-mét')
    .replace(/(?<![\p{L}\p{N}])cm(?![\p{L}\p{N}])/giu, 'xăng-ti-mét')
    .replace(/(\d+)\s*°/g, '$1 độ')
    .replace(/100%/g, 'một trăm phần trăm')
    .replace(/50%/g, 'năm mươi phần trăm')
    .replace(/20[–-]30%/g, 'hai mươi đến ba mươi phần trăm')
    .replace(/chữ\s+W(?![\p{L}\p{N}])/gu, 'chữ vê đúp')
    .replace(/chữ\s+Y(?![\p{L}\p{N}])/gu, 'chữ y dài')
    .replace(/chữ\s+T(?![\p{L}\p{N}])/gu, 'chữ tê')
    .replace(/chữ\s+V(?![\p{L}\p{N}])/gu, 'chữ vê')
    .replace(/[–—]/g, ', ')
    .replace(/\s+/g, ' ')
    .trim();
}
