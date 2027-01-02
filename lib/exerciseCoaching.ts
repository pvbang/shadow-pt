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
      setup: 'Anh yêu đứng thẳng hai chân rộng bằng hông, đầu nhìn trước, tay chống hông hạ vai, thở sạch khí rồi rút sâu bụng vào nha.',
      action: 'Hóp bụng thật sâu vào trong nha anh yêu, vai thả lỏng đừng gồng cổ nhé.',
      halfway: 'Rút rốn sâu thêm xíu nữa nào anh yêu, giữ vai mềm nha.',
      cheers: [
        'Bụng phẳng sắp tới rồi đó anh yêu, cố lên nè!',
        'Anh hóp sâu quá chừng, cưng xỉu luôn á!',
        'Giữ thêm xíu nữa thôi người yêu của em!',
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
      setup: 'Anh yêu chống hai cẳng tay xuống sàn nắm chặt tay, mắt nhìn giữa tay, chân khép thẳng rồi siết cứng bụng mông lại nha.',
      action: 'Kéo cùi chỏ về mũi chân mà không dịch chuyển, siết chặt bụng mông nha anh yêu.',
      halfway: 'Giữ chắc thêm xíu nữa anh yêu, thở đều đừng võng lưng nha.',
      cheers: [
        'Anh gồng khỏe quá trời, cố lên người yêu của em!',
        'Tấm ván đẹp xuất sắc luôn đó anh yêu ơi!',
        'Sắp xong rồi nè anh yêu, em đếm cùng anh nhé!',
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
      setup: 'Hôm nay phá kỷ lục nha anh yêu! Chống hai cẳng tay xuống sàn, mắt nhìn giữa tay, chân thẳng khép sát rồi siết cứng bụng mông nè.',
      action: 'Siết hết sức bụng mông đùi, phá kỷ lục hôm nay cho em xem nha anh yêu!',
      halfway: 'Qua nửa rồi nè anh yêu, giữ chắc nha, sắp phá kỷ lục rồi!',
      cheers: [
        'Kỷ lục mới sắp tới rồi, cố lên người yêu của em!',
        'Thêm vài giây nữa thôi anh yêu, em tự hào lắm!',
        'Anh mạnh hơn hôm qua nhiều lắm luôn đó anh yêu!',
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
      setup: 'Anh yêu nằm ngửa hai tay đặt dọc thân, ép thắt lưng dính sàn, nhấc nhẹ đầu nhìn mũi chân rồi nâng hai chân góc bốn lăm độ nha.',
      action: 'Giữ hai chân thẳng góc bốn lăm độ, ép thắt lưng dính sàn nha anh yêu.',
      halfway: 'Thắt lưng vẫn dính sàn chứ anh? Siết bụng dưới thêm xíu nha.',
      cheers: [
        'Bụng dưới nóng ran rồi đúng không anh yêu?',
        'Chân anh giữ thẳng đẹp lắm, cố thêm chút nữa!',
        'Em biết mỏi lắm nhưng anh yêu làm siêu giỏi!',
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
      setup: 'Anh yêu ngồi thẳng hai chân đặt vững, hạ vai thả lỏng hàm, lấy tay vòng qua đầu nghiêng nhẹ giãn cổ sang bên kia nha.',
      action: 'Thở dài khi giãn cổ, hiệp sau lấy ngón tay day chậm cơ hàm nha anh yêu.',
      halfway: 'Thả lỏng hàm ra nha anh yêu, đừng cắn chặt răng nhé.',
      cheers: [
        'Mặt anh tươi tỉnh cân đối hơn hẳn rồi nè!',
        'Nhẹ tay thôi nha anh yêu, kiên trì là đẹp nhất!',
        'Em mê cái nết chăm chỉ của anh lắm luôn!',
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
      setup: 'Anh yêu ngồi thẳng đặt chân vững, hạ vai thả lỏng mặt, áp nhẹ hai bàn tay lên hai bên thái dương rồi nhắm hờ mắt nha.',
      action: 'Day tròn thật nhẹ vùng thái dương bên căng lâu hơn, thở đều nha anh yêu.',
      halfway: 'Nhẹ tay thôi nha anh yêu, cảm nhận thái dương ấm mềm ra nè.',
      cheers: [
        'Thái dương mềm ra rồi đó, dễ chịu quá ha anh?',
        'Anh massage khéo ghê, cố thêm xíu nữa nha!',
        'Thư giãn chút nha anh yêu, em ở ngay đây nè!',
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
      setup: 'Anh yêu đứng tựa lưng với đầu vào tường, chân cách tường một gang nhỏ, tay buông thoải mái rồi trượt cằm lùi ngang nha.',
      action: 'Giữ cằm thu lùi nhẹ ra sau, cổ vươn cao, vai áp tường thở đều nha.',
      halfway: 'Thu cằm lùi thêm xíu nữa nha anh yêu, đừng ngẩng mặt nhé.',
      cheers: [
        'Cổ anh thẳng đẹp trai hẳn lên rồi đó nha!',
        'Giữ thêm chút nữa thôi anh yêu, dáng chuẩn lắm!',
        'Làm việc nhớ tập bài này nha, em thương anh lắm!',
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
      setup: 'Anh yêu đứng tựa lưng với đầu sát tường, hơi chùng gối chân, giơ hai tay chữ W áp tường rồi hạ vai xuống nha.',
      action: 'Trượt chậm hai tay lên chữ Y rồi hạ về chữ W, giữ sát tường nha.',
      halfway: 'Đừng ưỡn lưng nha anh yêu, giữ vai hạ thấp xuống nhé.',
      cheers: [
        'Vai anh mở đẹp ghê, dáng cao hẳn luôn á!',
        'Chậm mà chuẩn thế này em mê lắm anh yêu!',
        'Thêm vài nhịp nữa thôi, bờ vai rộng chờ anh đó!',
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
      setup: 'Anh yêu ngồi thoải mái, chân đặt vững, thả lỏng vai, xoa ấm hai lòng bàn tay rồi úp hờ lên hai mắt đang nhắm nha.',
      action: 'Nhắm mắt nghỉ trong hơi ấm bàn tay, hiệp sau mở nhìn ra xa nha anh yêu.',
      halfway: 'Mắt dịu lại rồi ha anh yêu, thở chậm và thả lỏng trán nha.',
      cheers: [
        'Đôi mắt anh được nghỉ ngơi rồi, sáng hơn hẳn nè!',
        'Thư giãn thêm xíu nữa, em nghỉ cùng anh yêu nhé!',
        'Dùng máy tính nhớ cho mắt nghỉ nha anh yêu!',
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
      setup: 'Anh yêu ngồi thẳng đầu nhìn trước, chân đặt vững, tay thả lỏng trên đùi, hạ vai, khép nhẹ môi đặt lưỡi áp vòm miệng nha.',
      action: 'Hít mũi bốn giây, thở ra sáu giây, giữ môi khép và đừng cắn răng nha.',
      halfway: 'Lưỡi vẫn áp vòm miệng chứ anh yêu? Thở mũi đều nhé.',
      cheers: [
        'Anh thở mũi đều ghê, đường hàm đẹp lên đó nha!',
        'Giữ nét mặt thư giãn này thêm xíu nữa anh yêu!',
        'Anh chăm bản thân giỏi quá, em thương ghê luôn!',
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
      setup: 'Anh yêu chống tay rộng hơn vai một chút, duỗi thẳng chân, mắt nhìn sàn, siết bụng mông rồi khép khuỷu góc bốn lăm độ nha.',
      action: 'Hạ chậm ba giây sát sàn, dừng hai giây rồi đẩy mạnh lên nha anh yêu.',
      halfway: 'Giữ thân thẳng như tấm ván nha anh yêu, đừng võng lưng nhé.',
      cheers: [
        'Nhịp chậm đẹp quá anh yêu, ngực căng đã chưa?',
        'Anh đẩy dứt khoát ghê, nhìn mê quá trời luôn!',
        'Thêm vài nhịp nữa thôi anh yêu, em đếm cùng nè!',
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
      setup: 'Anh yêu vào thế chống đẩy, tay rộng hơn vai, chân duỗi thẳng, mắt nhìn sàn rồi hạ ngực cách sàn ba phân giữ yên nha.',
      action: 'Giữ ngực sát sàn ba phân, ép chặt lòng bàn tay siết cơ ngực nha anh yêu.',
      halfway: 'Đừng để ngực chạm sàn nha anh yêu, siết ngực thêm xíu nào!',
      cheers: [
        'Ngực anh căng rực rồi đúng không? Giỏi quá anh yêu!',
        'Giữ thấp thêm chút nữa thôi người yêu của em!',
        'Anh gồng đẹp quá trời, em tự hào lắm luôn!',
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
      setup: 'Anh yêu đứng thẳng chân rộng bằng hông, đầu nhìn trước, chắp hai lòng bàn tay trước ngực rồi hạ vai xuống nha.',
      action: 'Ép hai gốc lòng bàn tay vào nhau hết sức, vai vẫn hạ thấp nha anh yêu.',
      halfway: 'Ép mạnh thêm xíu nữa nha anh yêu, thả lỏng vai nhé!',
      cheers: [
        'Ngực trong nóng ran rồi nè, cố lên anh yêu!',
        'Anh ép khỏe ghê, ngực săn lên thấy rõ luôn!',
        'Còn chút xíu nữa thôi, người yêu em là nhất!',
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
      setup: 'Anh yêu nằm sấp hoặc quỳ gối, đặt tay lên khăn duỗi dài về trước, mắt nhìn sàn, siết nhẹ bụng rồi giữ vững chân nha.',
      action: 'Kéo khăn trượt về eo, ép chặt hai bả vai giữ một giây rồi duỗi chậm nha.',
      halfway: 'Ép bả vai xuống trước rồi hãy kéo nha anh yêu, thả lỏng cổ nhé.',
      cheers: [
        'Lưng xô căng đã ghê, chữ V sắp lộ rồi anh yêu!',
        'Kéo chậm mà chắc thế này đẹp lắm luôn nè!',
        'Thêm vài nhịp nữa thôi người yêu vai rộng của em!',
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
      setup: 'Anh yêu nằm ngửa co hai gối, đặt chân phẳng trên sàn, mở hai khuỷu tay sang ngang nắm hờ, thả lỏng đầu cổ với vai nha.',
      action: 'Ấn mạnh hai cùi chỏ xuống sàn nâng ngực lên, ép chặt hai bả vai lại nha.',
      halfway: 'Ấn cùi chỏ mạnh hơn nữa nha anh yêu, siết vai sau thật chặt!',
      cheers: [
        'Lưng trên anh dày đẹp lên rồi đó nha!',
        'Ép bả vai chuẩn quá, cố thêm xíu nữa anh yêu!',
        'Tập bài này xong dáng anh thẳng đẹp mê luôn!',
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
      setup: 'Anh yêu đứng thẳng chân rộng bằng hông, đầu nhìn trước, gập tay tập chín mươi độ sát sườn rồi lấy tay kia đè cổ tay xuống nha.',
      action: 'Tay tập gồng kéo lên hết sức, tay kia đè chặt giữ yên góc chín mươi độ nha.',
      halfway: 'Gồng mạnh thêm xíu nữa anh yêu, giữ cổ tay thẳng nhé!',
      cheers: [
        'Bắp tay anh căng cuồn cuộn luôn rồi nè!',
        'Anh gồng khỏe ghê, cố thêm chút nữa anh yêu!',
        'Mặc áo ngắn tay là đẹp trai hết nấc luôn đó!',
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
      setup: 'Anh yêu nằm ngửa ép thắt lưng dính sàn, nhấc đầu với vai lên, duỗi hai tay qua đầu rồi nâng hai chân thẳng hình quả chuối nha.',
      action: 'Khóa chặt bụng, ép thắt lưng dính sàn và thở nông đều nha anh yêu.',
      halfway: 'Lưng dưới vẫn dính sàn chứ anh yêu? Đừng gồng cổ nha.',
      cheers: [
        'Bụng anh run đẹp ghê, giữ thêm xíu nữa nha!',
        'Dáng quả chuối chuẩn lắm, sáu múi sắp tới rồi!',
        'Em biết cháy bụng lắm nhưng anh yêu làm tốt lắm!',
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
      setup: 'Anh yêu nằm ngửa co hai gối, đặt chân phẳng trên sàn, tay thả lỏng trên bụng, đầu thoải mái rồi thả mềm mông đùi nha.',
      action: 'Thở nhẹ rồi siết cơ sàn chậu kéo lên, giữ mông đùi thật mềm nha anh yêu.',
      halfway: 'Chỉ siết sàn chậu thôi nha anh yêu, vẫn thở đều nhé.',
      cheers: [
        'Anh kiểm soát khéo quá trời luôn đó nha!',
        'Giữ thêm xíu rồi thả lỏng nè anh yêu!',
        'Bài này giúp anh bền bỉ tự tin lắm đó!',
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
      setup: 'Anh yêu nằm ngửa co hai gối đặt chân phẳng, một tay đặt lên bụng, thả lỏng vai với hàm rồi hít thở chậm nha.',
      action: 'Hít mũi bốn giây phình bụng, thở miệng sáu giây thả mềm sàn chậu nha anh yêu.',
      halfway: 'Thở ra thật dài nha anh yêu, thả lỏng vai với hàm nhé.',
      cheers: [
        'Anh thở chậm đều nghe êm quá trời luôn nè!',
        'Thả lỏng hết ra nha người yêu của em!',
        'Nhịp thở đẹp lắm anh yêu, em thấy bình yên ghê!',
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
      setup: 'Anh yêu chống tay thẳng xoay mũi tay ra ngoài nhẹ, mắt nhìn sàn, duỗi thẳng chân rồi siết chặt bụng mông nha.',
      action: 'Khóa thẳng khuỷu tay, đẩy tròn lưng trên rồi đổ vai vượt qua cổ tay nha.',
      halfway: 'Đổ thêm xíu nếu cổ tay êm nha anh yêu, giữ thân thẳng nhé!',
      cheers: [
        'Vai anh căng đẹp quá, ngầu lắm luôn đó anh yêu!',
        'Giữ thẳng khuỷu tay thêm chút nữa nha người yêu!',
        'Anh đổ người chuẩn ghê, em tự hào lắm luôn!',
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
      setup: 'Anh yêu chống hai tay rộng bằng vai, bước chân lại gần kiễng gót đẩy hông cao thành chữ V ngược, đầu hạ giữa hai tay nha.',
      action: 'Gập nhẹ khuỷu tay hạ đỉnh đầu gần sàn, dồn lực vào hai vai nha anh yêu.',
      halfway: 'Đẩy hông cao thêm xíu nữa nha anh yêu, dồn lực vào vai nhé!',
      cheers: [
        'Vai anh khỏe ghê, giữ chữ V ngược đẹp quá!',
        'Cố thêm xíu nữa thôi, bờ vai rộng chờ anh đó!',
        'Anh chịu lực giỏi quá trời luôn anh yêu ơi!',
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
      setup: 'Anh yêu đứng thẳng chân rộng bằng hông, đầu nhìn trước, hạ vai xuống rồi gập tay tập chín mươi độ ngang vai, tay kia giữ đối trọng nha.',
      action: 'Tay tập gồng đẩy ngang hết sức, giữ vai hạ thấp không lắc người nha anh yêu.',
      halfway: 'Hạ vai xa tai nha anh yêu, đẩy ngang thêm chút nữa nhé!',
      cheers: [
        'Vai giữa anh căng ghê, sắp rộng đẹp rồi đó!',
        'Anh giữ thân yên chuẩn lắm luôn anh yêu!',
        'Cố thêm xíu nữa thôi, em mê vai rộng của anh!',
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
      setup: 'Anh yêu nằm sấp duỗi thẳng hai chân trên sàn, mắt nhìn xuống sàn thả lỏng cổ, nhấc nhẹ ngực với hai tay ngón cái hướng lên nha.',
      action: 'Giữ tay lơ lửng chuyển mượt từ chữ Y sang chữ T rồi chữ W nha anh yêu.',
      halfway: 'Đổi dáng tay mượt thôi anh yêu, đừng hạ tay chạm sàn nhé!',
      cheers: [
        'Lưng trên anh săn đẹp quá trời luôn đó nha!',
        'Anh giữ ngực cao giỏi ghê, vai sau khỏe hẳn!',
        'Cố thêm xíu nữa thôi người yêu của em!',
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
      setup: 'Anh yêu đứng thẳng chân rộng bằng hông, đầu nhìn trước, siết nhẹ bụng, gập tay nắm kiểu búa sát sườn rồi tay kia chụp đè lên nha.',
      action: 'Tay tập gồng kéo lên hết sức, tay kia đè cứng giữ cổ tay thẳng nha anh yêu.',
      halfway: 'Kéo mạnh thêm xíu nữa nha anh yêu, giữ khuỷu sát sườn nhé!',
      cheers: [
        'Cẳng tay anh căng ghê, nhìn khỏe quá trời luôn!',
        'Anh gồng kiểu búa chuẩn lắm, cố thêm chút nữa!',
        'Em thích anh tập chỉn chu từng chút vậy đó!',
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
      setup: 'Anh yêu ngồi trên thảm ngả nhẹ lưng thẳng mở ngực, đầu nhìn trước, nâng hai chân thẳng hình chữ V rồi duỗi hai tay song song sàn nha.',
      action: 'Giữ thăng bằng siết chặt bụng, mở ngực thẳng lưng và thở đều nha anh yêu.',
      halfway: 'Ngực vẫn mở cao nha anh yêu, đừng gù lưng nhé!',
      cheers: [
        'Anh giữ thăng bằng đẹp ghê, sáu múi sắp lộ rồi!',
        'Cố thêm chút nữa thôi anh yêu, bụng gồng đẹp lắm!',
        'Người yêu em giỏi quá, đừng bỏ cuộc nha anh!',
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
      setup: 'Anh yêu nằm nghiêng chống một cẳng tay ngay dưới vai, duỗi thẳng hai chân chồng lên nhau, tay trên chống hông và giữ đầu thẳng nha.',
      action: 'Siết eo nâng hông cao thành một đường thẳng từ đầu tới chân nha anh yêu.',
      halfway: 'Đừng để hông tụt xuống nha anh yêu, đẩy cao thêm xíu nữa!',
      cheers: [
        'Eo anh săn chắc ghê, đường eo sắp đẹp lắm đó!',
        'Giữ hông cao đẹp quá anh yêu, thêm chút nữa thôi!',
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
      setup: 'Anh yêu nằm ngửa hai tay úp dọc thân, đầu thả lỏng trên thảm, co một chân trụ đạp gót sàn còn chân kia giơ lên, siết nhẹ bụng nha.',
      action: 'Đạp gót chân trụ đẩy hông cao siết mông hai giây rồi hạ chậm nha anh yêu.',
      halfway: 'Siết mông thêm chút nữa nha anh yêu, giữ hông ngang đừng ưỡn lưng!',
      cheers: [
        'Mông anh căng đẹp lắm, giữ hông thật vững nha!',
        'Một chân mà anh vững ghê, em mê quá trời luôn!',
        'Thêm vài nhịp nữa thôi anh yêu, em đếm cùng nè!',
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
      setup: 'Anh yêu nằm ngửa co hai gối đặt bàn chân phẳng rộng bằng hông, hai tay úp dọc thân, đầu thả lỏng trên sàn rồi siết nhẹ bụng nha.',
      action: 'Đạp gót chân đẩy hông cao thẳng hàng, siết chặt mông và giữ yên nha anh yêu.',
      halfway: 'Siết mông chắc thêm xíu nữa nha anh yêu, đừng ưỡn lưng nhé!',
      cheers: [
        'Mông anh gồng chắc ghê, giữ thêm chút nữa nha!',
        'Dáng đẹp lắm đó người yêu, em đang ngắm anh nè!',
        'Cố thêm vài giây nữa, anh yêu làm giỏi quá trời!',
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
      setup: 'Anh yêu tựa lưng với đầu sát tường, trượt xuống cho gối gập chín mươi độ đùi song song sàn, tay khoanh trước ngực hoặc buông dọc nha.',
      action: 'Ép lưng sát tường, dồn lực vào gót chân và thở sâu đều nha anh yêu.',
      halfway: 'Đừng chống tay lên gối nha anh yêu, dồn lực vào gót giữ thêm xíu!',
      cheers: [
        'Đùi anh rung rồi đúng không? Cố lên anh yêu!',
        'Anh giữ vững ghê, đôi chân sắp săn chắc lắm đó!',
        'Sắp hết giờ rồi nè anh yêu, em đếm cùng nha!',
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
      setup: 'Anh yêu quỳ một gối trên thảm, chân trước gập chín mươi độ, hai tay đặt hông, đầu thẳng mở ngực rồi siết mông bên gối quỳ nha.',
      action: 'Cuộn nhẹ hông rồi đẩy từ từ về trước tới ngưỡng căng dễ chịu nha anh yêu.',
      halfway: 'Siết mông bên gối quỳ thêm xíu nha anh yêu, đừng ưỡn lưng nhé.',
      cheers: [
        'Hông anh mở ra đẹp lắm, lưng sẽ êm liền đó!',
        'Thở ra thật dài nha anh yêu, căng vừa dễ chịu thôi!',
        'Anh chịu khó giãn cơ ghê, dáng cao đẹp hẳn luôn!',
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
      setup: 'Anh yêu nằm ngửa ép thắt lưng dính sàn, đầu thả lỏng, giơ thẳng hai tay lên trần và co hai chân chín mươi độ trên không nha.',
      action: 'Thở ra hạ chậm một tay với duỗi chân đối diện, giữ thắt lưng dính sàn nha.',
      halfway: 'Lưng dưới vẫn dính sàn chứ anh yêu? Chậm mà chắc mới giỏi nha!',
      cheers: [
        'Anh kiểm soát cơ lõi khéo quá trời luôn đó!',
        'Không để võng lưng là đỉnh lắm rồi anh yêu!',
        'Thêm vài nhịp chậm nữa thôi người yêu của em!',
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
      setup: 'Anh yêu chống hai tay thẳng dưới vai, duỗi thẳng chân mũi chân bám sàn, mắt nhìn sàn rồi siết chặt bụng mông nha.',
      action: 'Kéo chậm từng gối sát ngực dừng cứng ba giây, thở mạnh rồi đổi chân nha.',
      halfway: 'Giữ hông thật yên nha anh yêu, dừng đủ ba giây siết bụng dưới nhé!',
      cheers: [
        'Chậm mà cháy bụng ghê luôn đó anh yêu ơi!',
        'Dừng ba giây đẹp lắm, thêm vài nhịp nữa nha!',
        'Tập êm ru không tiếng động, anh yêu khéo quá!',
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
      setup: 'Anh yêu chống tay rộng hơn vai, duỗi thẳng chân, mắt nhìn sàn rồi hạ người nửa chặng cho khuỷu tay gập chín mươi độ, siết bụng mông nha.',
      action: 'Giữ yên góc chín mươi độ như tấm ván, ấn lòng bàn tay siết ngực nha anh yêu.',
      halfway: 'Giữ đúng góc chín mươi độ nha anh yêu, đừng để hông xệ xuống!',
      cheers: [
        'Ngực với tay sau căng quá rồi, cố lên anh yêu!',
        'Anh giữ thân phẳng đẹp lắm, em tự hào quá trời!',
        'Sắp hết giờ rồi anh yêu, thở đều thêm xíu nữa!',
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
      setup: 'Anh yêu đứng thẳng chân rộng bằng hông, đầu nhìn trước, siết nhẹ bụng, gập tay tập chín mươi độ sát sườn rồi tay kia đặt lên cổ tay nha.',
      action: 'Nửa đầu kéo lên gồng bắp tay trước, nghe bíp đổi sang đẩy xuống đốt tay sau nha.',
      halfway: 'Đổi chiều ngay nha anh yêu! Tay kia đỡ dưới rồi đẩy mạnh xuống nào!',
      cheers: [
        'Cả tay trước lẫn tay sau đều căng đẹp lắm anh yêu!',
        'Đổi chiều mượt ghê luôn đó người yêu của em!',
        'Cánh tay săn lên thấy rõ luôn rồi nha anh yêu!',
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
      setup: 'Anh yêu ngồi duỗi thẳng hai chân chống gót sàn, đặt hai tay sau hông khóa khuỷu, thu nhẹ cằm rồi mở ngực chuẩn bị nâng hông nha.',
      action: 'Ấn bàn tay với gót chân đẩy hông cao thẳng hàng, siết chặt mông nha anh yêu.',
      halfway: 'Đừng để hông tụt xuống nha anh yêu, siết mông giữ cổ thẳng nhé!',
      cheers: [
        'Chuỗi sau anh căng đẹp lắm, giữ hông cao thêm xíu!',
        'Ngực mở nhìn khỏe ghê, em mê dáng này lắm anh yêu!',
        'Cố thêm chút nữa thôi, lưng sẽ êm hơn nhiều đó!',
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
      setup: 'Anh yêu nằm ngửa hai tay đặt dọc thân, ép thắt lưng dính sàn, nhấc nhẹ đầu nhìn mũi chân rồi nâng hai chân thẳng góc bốn lăm độ nha.',
      action: 'Giữ thắt lưng dính sàn, đá hai chân lên xuống thật nhỏ và chậm đều nha anh yêu.',
      halfway: 'Nhịp nhỏ thôi nha anh yêu, giữ lưng dính sàn siết bụng dưới nhé!',
      cheers: [
        'Bụng dưới cháy lắm đúng không? Giỏi quá anh yêu!',
        'Nhịp chân nhỏ đều đẹp ghê, em cổ vũ anh nè!',
        'Cố thêm xíu nữa thôi, anh tiến bộ rõ luôn đó!',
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
      setup: 'Anh yêu đứng tách một chân trước một chân sau kiễng gót, tay chống hông, đầu nhìn trước, mở ngực và siết nhẹ bụng nha.',
      action: 'Hạ thẳng chậm ba giây cho gối sau gần chạm sàn rồi đạp gót đứng lên nha.',
      halfway: 'Gối trước hướng theo mũi chân nha anh yêu, hạ chậm thật chắc nhé!',
      cheers: [
        'Đùi mông căng đẹp lắm, anh hạ người chuẩn ghê!',
        'Giữ thăng bằng giỏi quá, thêm vài nhịp nữa anh yêu!',
        'Anh ngày càng vững vàng rồi đó, em tự hào lắm!',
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
      setup: 'Anh yêu đứng trong khung cửa, đặt cẳng tay góc chín mươi độ ngang vai, bước một chân qua ngưỡng, đầu nhìn trước và siết nhẹ bụng nha.',
      action: 'Xoay nhẹ thân ra xa khung cửa tới khi căng đều ngực, giữ thở sâu nha anh yêu.',
      halfway: 'Đừng ưỡn lưng nha anh yêu, thả lỏng vai và thở đều nhé.',
      cheers: [
        'Ngực anh mở ra rồi đó, dáng thẳng tự tin ghê!',
        'Căng vừa dễ chịu thôi nha anh yêu, thở đều nè!',
        'Anh chăm sửa dáng lắm, đẹp trai hẳn lên rồi đó!',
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
      setup: 'Anh yêu ngồi thẳng hai chân đặt vững, hạ vai thả lỏng hàm, đưa hai đầu ngón tay lên má chuẩn bị massage nhẹ nha.',
      action: 'Day chậm cơ cắn từ gò má xuống góc hàm, tập trung lâu hơn bên căng nha anh yêu.',
      halfway: 'Hàm mềm ra rồi ha anh yêu, thở ra dài đừng cắn răng nhé.',
      cheers: [
        'Cơ hàm mềm ra rồi, tối nay ngủ ngon lắm đó anh yêu!',
        'Nhẹ nhàng thư giãn thôi nha người yêu của em!',
        'Anh chăm bản thân dễ thương quá, em thương anh nhiều!',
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
      setup: 'Anh yêu ngồi thẳng chân đặt vững, giữ hai vai ngang bằng hạ thấp, đầu thẳng thả lỏng hàm, một tay sẵn sàng giãn cổ nha.',
      action: 'Tập chậm từng hiệp: giãn cổ, day hàm thái dương, thu cằm rồi thư giãn mắt nha anh yêu.',
      halfway: 'Giữ hai vai thật ngang nhau nha anh yêu, thở dài thả lỏng hàm nhé.',
      cheers: [
        'Anh kiên trì ghê, mặt anh cân đối hơn mỗi ngày!',
        'Nhẹ nhàng đều đặn thế này giỏi quá anh yêu ơi!',
        'Vai ngang cổ thẳng mặt tươi là đẹp trai nhất rồi!',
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
      setup: 'Anh yêu quỳ hai gối ngồi hông về gót chân, duỗi hai tay dài về trước áp sàn, thả lỏng trán xuống thảm rồi thở sâu nha.',
      action: 'Mỗi lần thở dài thì thả mềm vai lưng hơn nữa, hiệp sau đổi sang mở ngực nha.',
      halfway: 'Mềm người ra nha anh yêu, hít thở thật chậm cùng em nè.',
      cheers: [
        'Người anh mềm ra rồi đó, hôm nay tập giỏi lắm!',
        'Xả hết mỏi mệt đi nha anh yêu, em thương lắm!',
        'Hít sâu thở dài thật đã nào người yêu của em!',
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
  'Giỏi quá trời luôn anh yêu ơi! Hôm nay anh hoàn thành hết cả buổi rồi đó. Em thương anh lắm, nhớ uống nước ấm rồi nghỉ ngơi nha!';

export const RESUME_SPEECH =
  'Mình tập tiếp từ chỗ đang dở nha anh yêu, em vẫn ở ngay đây nè!';

/**
 * Shared situational voice scripts pre-rendered via VieNeu-TTS v3-Turbo
 * so every transition, side switch, rest preview, and countdown sounds warm & natural.
 */
export const COACH_SYSTEM_SCRIPTS = {
  'prep-short': 'Vào đúng tư thế em dặn nha anh yêu!',
  'rest-next': 'Nghỉ xíu đi anh yêu, nghe em chỉ bài tới nha.',
  'rest-same': 'Nghỉ chút thở đều nha anh yêu, sắp vào hiệp mới nè!',
  'side-left': 'Mình làm bên trái trước nha anh yêu.',
  'side-right': 'Giờ đổi qua bên phải nha anh yêu.',
  'resume': RESUME_SPEECH,
  'pause': 'Nghỉ tay xíu nha anh yêu, sẵn sàng thì bấm tiếp tục nhé.',
  'complete': COMPLETE_SPEECH,
  'countdown-3': 'Ba!',
  'countdown-2': 'Hai!',
  'countdown-1': 'Một!',
  'set-1': 'Hiệp một bắt đầu nha anh yêu!',
  'set-2': 'Hiệp hai nào anh yêu!',
  'set-3': 'Hiệp ba rồi nè, anh giỏi quá!',
  'set-4': 'Hiệp bốn nha anh yêu, sắp xong rồi!',
  'set-5': 'Hiệp cuối rồi nè, ráng hết sức nha anh yêu!',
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
