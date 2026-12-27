/* ==========================================================================
   VĂNFLOW — KHO HỌC LIỆU ÔN THI NGỮ VĂN THPT CHUYÊN SÂU (literature-toolkit.js)
   --------------------------------------------------------------------------
   Tệp dữ liệu bổ sung độc lập (KHÔNG làm thay đổi db.json hay seed-data.js).
   Tổng hợp tinh hoa các nền tảng học văn nổi tiếng (LitCharts, Genius,
   SparkNotes, Học Văn Chị Hiên, Học Văn Cô Sương Mai, Cấu trúc thi THPT 2025-2026):
   1. Chú giải trực tiếp trong văn bản (Close Reading + Theme Tracker)
   2. 12 Biện pháp tu từ trọng tâm & Công thức trình bày tác dụng 2 ý
   3. 12 Nhận định Lý luận Văn học & 10 Dẫn chứng Nghị luận Xã hội sắc bén
   4. 8 Công thức Mở bài — Kết bài nâng cao
   5. 3 Bộ đề Đọc hiểu Ngữ liệu ngoài SGK (4,0 điểm · 5 câu chuẩn GDPT 2018)
   6. 24 Thẻ ghi nhớ lật 3D (Flashcards) & Bảng đối chiếu so sánh tác phẩm
   ========================================================================== */

(function (window) {
  'use strict';

  const THEME_STYLES = {
    'nhan-dao':  { label: 'Giá trị nhân đạo',     color: 'var(--color-primary)',    bg: 'var(--color-primary-soft)' },
    'hien-thuc': { label: 'Giá trị hiện thực',    color: 'var(--color-gold-text)',  bg: 'var(--color-gold-soft)' },
    'nghe-thuat':{ label: 'Bút pháp nghệ thuật',  color: 'var(--color-olive-text)', bg: 'var(--color-olive-soft)' },
    'khat-vong': { label: 'Khát vọng & Lý tưởng', color: 'var(--color-danger)',     bg: 'var(--color-danger-bg)' },
  };

  /* 1. CHÚ GIẢI PHÂN TÍCH SÂU TRONG VĂN BẢN (KIỂU GENIUS + LITCHARTS) */
  const CLOSE_READING = {
    1: [
      {
        id: 'cr-1-1',
        phrase: 'ngồi quay sợi gai bên tảng đá trước cửa, cạnh tàu ngựa',
        themeKey: 'hien-thuc',
        device: 'Nghệ thuật giới thiệu nhân vật ấn tượng & tương phản không gian',
        analysis: 'Tô Hoài đặt Mị giữa không gian tù túng, câm lặng bên tảng đá và tàu ngựa — ngang hàng với loài vật, đối lập gay gắt với vẻ giàu có của nhà thống lí Pá Tra.',
        modelSentence: 'Chỉ bằng một nét chấm phá về tư thế "ngồi quay sợi gai bên tảng đá trước cửa, cạnh tàu ngựa", Tô Hoài đã khắc sâu thân phận nô lệ lầm lũi, bị tước đoạt cả tuổi xuân của cô gái Mèo xinh đẹp.',
      },
      {
        id: 'cr-1-2',
        phrase: 'tiếng sáo vọng lại, thiết tha bổi hổi',
        themeKey: 'khat-vong',
        device: 'Âm thanh nghệ thuật & từ láy gợi cảm',
        analysis: 'Tiếng sáo mùa xuân là biểu tượng của khát vọng tình yêu và tự do vùng Tây Bắc. Nó đi từ ngoài đầu núi vào tận tâm khảm Mị, đánh thức lớp tro tàn ký ức tưởng chừng đã nguội lạnh.',
        modelSentence: 'Tiếng sáo gọi bạn tình "thiết tha bổi hổi" chính là ngọn gió xuân thổi bùng đốm lửa sống âm ỉ dưới lớp vỏ cam chịu tưởng như đã tê liệt trong lòng Mị.',
      },
      {
        id: 'cr-1-3',
        phrase: 'một dòng nước mắt lấp lánh bò xuống hai hõm má đã xám đen lại',
        themeKey: 'nhan-dao',
        device: 'Chi tiết nghệ thuật đắt giá (tả thực giàu sức ám ảnh)',
        analysis: 'Giọt nước mắt của chàng trai H\'Mông gan góc A Phủ là đỉnh điểm đánh thức lòng trắc ẩn và sự đồng cảm giai cấp nơi Mị, dẫn đến hành động cắt dây cởi trói đầy táo bạo.',
        modelSentence: 'Dòng nước mắt "lấp lánh bò xuống hai hõm má đã xám đen lại" của A Phủ trở thành giọt nước tràn ly, nối liền hai số phận cùng khổ và châm ngòi cho cuộc tự giải phóng kỳ diệu.',
      },
      {
        id: 'cr-1-4',
        phrase: 'Mị rút con dao nhỏ cắt lúa, cắt nút dây mây',
        themeKey: 'khat-vong',
        device: 'Động từ mạnh liên tiếp & bước ngoặt tâm lý tất yếu',
        analysis: 'Hành động cắt dây trói không phải bộc phát mà là kết quả tất yếu của sức sống tiềm tàng. Mị cứu A Phủ cũng chính là tự cắt đứt sợi dây trói vô hình của cường quyền và thần quyền đè nặng đời mình.',
        modelSentence: 'Nhát dao cắt đứt nút dây mây trong đêm đông Hồng Ngài đã giải phóng cả hai cuộc đời: cứu A Phủ khỏi cái chết và đưa Mị vượt thoát khỏi địa ngục trần gian.',
      },
    ],
    2: [
      {
        id: 'cr-2-1',
        phrase: 'Hắn vừa đi vừa chửi',
        themeKey: 'nghe-thuat',
        device: 'Cách mở đầu trực tiếp giàu kịch tính & giọng trần thuật nửa trực tiếp',
        analysis: 'Nam Cao vào truyện ngay bằng tiếng chửi vật vã — thực chất là tiếng kêu cứu tuyệt vọng của một con người khao khát giao tiếp nhưng bị cả làng Vũ Đại ngoảnh mặt làm ngơ.',
        modelSentence: 'Tiếng chửi mở đầu thiên truyện không chỉ vẽ chân dung một kẻ lưu manh say khướt mà sâu xa hơn là tiếng gào thét cô độc của một linh hồn bị cự tuyệt quyền làm người.',
      },
      {
        id: 'cr-2-2',
        phrase: 'Tiếng chim hót ngoài kia vui vẻ quá! Có tiếng cười nói của những người đi chợ. Anh thuyền chài gõ mái chèo đuổi cá.',
        themeKey: 'nhan-dao',
        device: 'Liệt kê âm thanh đời thường & diễn biến tâm lý tinh tế',
        analysis: 'Những thanh âm bình dị ấy ngày nào cũng vang lên nhưng hôm nay Chí mới thực sự "nghe thấy" — đánh dấu khoảnh khắc phần "người" trong hắn hồi sinh sau bao năm mê muội trong cơn say.',
        modelSentence: 'Bằng sự nhạy cảm hiếm có của ngòi bút tâm lý, Nam Cao để những âm thanh đời thường mộc mạc đánh thức phần nhân tính lương thiện ngủ quên trong Chí Phèo.',
      },
      {
        id: 'cr-2-3',
        phrase: 'Thằng này rất ngạc nhiên. Hết ngạc nhiên thì hắn thấy mắt hình như ươn ướt. Bởi vì lần này là lần thứ nhất hắn được một người đàn bà cho.',
        themeKey: 'nhan-dao',
        device: 'Chi tiết biểu tượng đa nghĩa (Bát cháo hành)',
        analysis: 'Bát cháo hành giải cảm bình dị của Thị Nở là hương vị đầu tiên của tình yêu thương vô vụ lợi mà Chí được nhận, khiến "con quỷ dữ" bật khóc vì xúc động và thèm được sống lương thiện.',
        modelSentence: 'Bát cháo hành tỏa khói không chỉ là liều thuốc giải cảm mà còn là liều thuốc giải độc cho tâm hồn bị vùi dập, khơi dậy giọt nước mắt nhân tính thiêng liêng nơi Chí Phèo.',
      },
    ],
    3: [
      {
        id: 'cr-3-1',
        phrase: 'Thị cắm đầu ăn một chặp bốn bát bánh đúc liền chẳng chuyện trò gì.',
        themeKey: 'hien-thuc',
        device: 'Tình huống truyện éo le, độc đáo ("nhặt được vợ")',
        analysis: 'Giữa nạn đói khủng khiếp năm 1945, thân phận con người rẻ rúng như cọng rơm cọng rác đến mức có thể "nhặt" về chỉ qua bốn bát bánh đúc — phơi bày tội ác của thực dân phát xít.',
        modelSentence: 'Tình huống anh cu Tràng "nhặt được vợ" qua bốn bát bánh đúc vừa xót xa tố cáo cảnh người rẻ như rơm rác trong nạn đói 1945, vừa làm bừng sáng khát vọng sống mãnh liệt của người nghèo.',
      },
      {
        id: 'cr-3-2',
        phrase: 'Chè khoán đây, ngon đáo để cơ.',
        themeKey: 'nhan-dao',
        device: 'Chi tiết đối lập bi — hài & tấm lòng người mẹ nghèo',
        analysis: 'Nồi cháo cám đắng chát là hiện thực đói khát tột cùng, còn tên gọi "chè khoán" là cách nói giảm trìu mến thể hiện tấm lòng nhân hậu, nâng niu hạnh phúc mới chớm của bà cụ Tứ.',
        modelSentence: 'Cách bà cụ Tứ trìu mến gọi nồi cháo cám đắng nghét là "chè khoán" đã kết tinh trọn vẹn vẻ đẹp bao dung, lạc quan và đức hy sinh lặng thầm của người mẹ Việt Nam.',
      },
      {
        id: 'cr-3-3',
        phrase: 'đám người đói và lá cờ đỏ bay phấp phới',
        themeKey: 'khat-vong',
        device: 'Kết cấu mở giàu ánh sáng cách mạng',
        analysis: 'Khép lại truyện không phải bóng tối chết chóc mà là hình ảnh lá cờ đỏ phấp phới trong tâm trí Tràng — báo hiệu con đường đấu tranh phá kho thóc Nhật và tương lai đổi đời.',
        modelSentence: 'Hình ảnh "đám người đói và lá cờ đỏ bay phấp phới" ở đoạn kết mở ra một chân trời ánh sáng, khẳng định ngay trên bờ vực cái chết, con người vẫn không ngừng hướng về sự sống.',
      },
    ],
    4: [
      {
        id: 'cr-4-1',
        phrase: 'Sài Khao sương lấp đoàn quân mỏi',
        themeKey: 'hien-thuc',
        device: 'Địa danh thực & bút pháp hiện thực pha lãng mạn',
        analysis: 'Địa danh Sài Khao cùng hình ảnh sương dày đặc "lấp" kín đoàn quân diễn tả chân thực sự khắc nghiệt, gian khổ của chặng đường hành quân nơi miền Tây hoang vu.',
        modelSentence: 'Chỉ với động từ "lấp" đặt giữa địa danh Sài Khao heo hút, Quang Dũng tái hiện sinh động cái gian khổ đến nghẹt thở nhưng vẫn thấm đẫm hơi thở hùng tráng của đoàn binh Tây Tiến.',
      },
      {
        id: 'cr-4-2',
        phrase: 'Mắt trừng gửi mộng qua biên giới',
        themeKey: 'khat-vong',
        device: 'Hình ảnh tương phản giữa ngoại hình tiều tụy và khí phách kiêu hùng',
        analysis: 'Dù bệnh sốt rét làm xanh xao tiều tụy, ánh mắt người lính vẫn rực sáng ý chí chiến đấu mạnh mẽ, mang theo mộng lập công và trái tim lãng mạn hướng về Hà Nội.',
        modelSentence: 'Câu thơ "Mắt trừng gửi mộng qua biên giới" dựng lên vẻ đẹp vừa oai phong lẫm liệt vừa hào hoa lãng mạn của những chàng trai Hà thành thuở lên đường cứu nước.',
      },
      {
        id: 'cr-4-3',
        phrase: 'Áo bào thay chiếu anh về đất',
        themeKey: 'nghe-thuat',
        device: 'Bút pháp mỹ lệ hóa & nói giảm nói tránh đậm chất bi tráng',
        analysis: 'Hiện thực người lính hy sinh thiếu cả manh chiếu liệm được thi nhân nâng tầm thành tấm "áo bào" của tráng sĩ thuở xưa; cái chết không bi lụy mà hóa thành cuộc trở về thanh thản với đất mẹ.',
        modelSentence: 'Cách gọi manh áo lính sờn vai là "áo bào" và cái chết là "về đất" là đỉnh cao của cảm hứng bi tráng, biến sự hy sinh thầm lặng thành bản anh hùng ca bất tử.',
      },
    ],
    5: [
      {
        id: 'cr-5-1',
        phrase: 'Việc nhân nghĩa cốt ở yên dân',
        themeKey: 'nhan-dao',
        device: 'Tư tưởng cốt lõi & lập luận khẳng định chân lý',
        analysis: 'Nguyễn Trãi phát triển khái niệm nhân nghĩa truyền thống lên tầm cao mới: lấy dân làm gốc, yên dân là mục tiêu tối thượng của mọi cuộc chiến chính nghĩa.',
        modelSentence: 'Mở đầu thiên cổ hùng văn bằng tuyên ngôn "Việc nhân nghĩa cốt ở yên dân", Nguyễn Trãi đã đặt tư tưởng nhân dân lên vị trí tối cao, soi sáng toàn bộ cuộc khởi nghĩa Lam Sơn.',
      },
      {
        id: 'cr-5-2',
        phrase: 'Vốn xưng nền văn hiến đã lâu',
        themeKey: 'khat-vong',
        device: 'Nghệ thuật liệt kê 5 yếu tố xác lập chủ quyền dân tộc',
        analysis: 'Nguyễn Trãi đưa "văn hiến" lên đầu tiên bên cạnh lãnh thổ, phong tục, lịch sử và hào kiệt — khẳng định bản lĩnh văn hóa độc lập, sánh ngang với các triều đại phương Bắc.',
        modelSentence: 'Việc đặt "nền văn hiến đã lâu" làm nền tảng đầu tiên khẳng định chủ quyền cho thấy tầm vóc tư tưởng vượt thời đại của danh nhân văn hóa Nguyễn Trãi.',
      },
      {
        id: 'cr-5-3',
        phrase: 'Đem đại nghĩa để thắng hung tàn',
        themeKey: 'nghe-thuat',
        device: 'Phép đối biền ngẫu cân xứng & âm hưởng hào sảng',
        analysis: 'Câu văn biền ngẫu đanh thép tổng kết quy luật chiến thắng của dân tộc: sức mạnh tinh thần chính nghĩa và lòng nhân ái luôn chiến thắng bạo tàn.',
        modelSentence: 'Cặp câu biền ngẫu "Đem đại nghĩa để thắng hung tàn / Lấy chí nhân để thay cường bạo" kết đọng chân lý muôn đời của lịch sử dựng nước và giữ nước Việt Nam.',
      },
    ],
    6: [
      {
        id: 'cr-6-1',
        phrase: 'Lại nói chuyện Tấm chết hoá làm chim vàng anh.',
        themeKey: 'khat-vong',
        device: 'Chuỗi mô-típ hóa thân kỳ ảo & tăng tiến sức phản kháng',
        analysis: 'Mỗi lần bị mẹ con Cám hủy diệt, Tấm lại tái sinh mạnh mẽ và chủ động hơn, thể hiện sức sống bất diệt của cái thiện và ước mơ công lý của nhân dân lao động.',
        modelSentence: 'Chuỗi hóa thân liên tiếp từ chim vàng anh, cây xoan đào, khung cửi đến quả thị thơm là minh chứng cho sức sống kiên cường, không bao giờ khuất phục của cái thiện trước cái ác.',
      },
      {
        id: 'cr-6-2',
        phrase: 'Thấy trầu têm cánh phượng vua sực nhớ tới trầu vợ mình têm ngày trước cũng y như vậy',
        themeKey: 'nghe-thuat',
        device: 'Chi tiết nhận diện đậm bản sắc văn hóa Việt Nam',
        analysis: 'Miếng trầu têm cánh phượng vừa là biểu tượng tài hoa khéo léo của người phụ nữ Việt, vừa là sợi dây nối lại duyên lành đưa Tấm trở về vị trí xứng đáng.',
        modelSentence: 'Chi tiết "miếng trầu têm cánh phượng" mang đậm hồn cốt văn hóa dân tộc, trở thành tín hiệu nghệ thuật tinh tế mở ra kết thúc có hậu cho cuộc đời cô Tấm.',
      },
    ],
    7: [
      {
        id: 'cr-7-1',
        phrase: 'Dữ dội và dịu êm\nỒn ào và lặng lẽ',
        themeKey: 'nghe-thuat',
        device: 'Phép đối lập tương phản & cấu trúc song hành nhịp nhàng',
        analysis: 'Hai cặp tính từ trái ngược đặt cạnh nhau khắc họa những cung bậc cảm xúc phong phú, phức tạp và đầy nữ tính trong trái tim người phụ nữ khi yêu.',
        modelSentence: 'Bốn trạng thái đối cực "dữ dội – dịu êm", "ồn ào – lặng lẽ" gợi lên nhịp đập đa thanh của biển cả, đồng thời soi chiếu thế giới nội tâm tinh tế của người phụ nữ đang yêu.',
      },
      {
        id: 'cr-7-2',
        phrase: 'Sông không hiểu nổi mình\nSóng tìm ra tận bể',
        themeKey: 'khat-vong',
        device: 'Nhân hóa & ẩn dụ khát vọng tình yêu hiện đại',
        analysis: 'Người phụ nữ không cam chịu không gian chật hẹp, tù túng mà chủ động vượt thoát để tìm đến sự đồng điệu bao la — nét hiện đại, táo bạo rất riêng của thơ Xuân Quỳnh.',
        modelSentence: 'Hành trình "Sóng tìm ra tận bể" thể hiện quan niệm tình yêu chủ động, phóng khoáng: sẵn sàng rời bỏ giới hạn chật hẹp để tìm đến sự thấu hiểu lớn lao.',
      },
    ],
    8: [
      {
        id: 'cr-8-1',
        phrase: 'Sống nhờ vào đồ đạc, của cải người khác, đã là chuyện không nên, đằng này đến cái thân tôi cũng phải sống nhờ anh hàng thịt.',
        themeKey: 'nhan-dao',
        device: 'Đối thoại kịch căng thẳng & lập luận tăng tiến giàu chất triết lý',
        analysis: 'Lưu Quang Vũ đặt nhân vật vào bi kịch "bên trong một đằng, bên ngoài một nẻo" để đặt ra câu hỏi muôn thuở: giá trị thực sự của sự sống là tồn tại thể xác hay được sống toàn vẹn là chính mình?',
        modelSentence: 'Lời tự bạch đau đớn của Hồn Trương Ba vang lên như một tuyên ngôn nhân văn sâu sắc: con người không thể sống vay mượn mà phải được sống hài hòa, nguyên vẹn giữa thể xác và tâm hồn.',
      },
    ],
  };

  /* 2. TỪ ĐIỂN 12 BIỆN PHÁP TU TỪ TRỌNG TÂM ÔN THI THPT (VIETJACK / CÔ SƯƠNG MAI) */
  const LITERARY_DEVICES = [
    {
      id: 'bp-1',
      name: 'Ẩn dụ',
      group: 'Tu từ từ vựng',
      sign: 'Gọi tên sự vật/hiện tượng này bằng tên sự vật/hiện tượng khác dựa trên nét tương đồng ngầm (không có từ "như", "là").',
      example: '"Áo bào thay chiếu anh về đất" (Tây Tiến — Quang Dũng): "áo bào" ẩn dụ cho manh áo lính giản dị được tôn vinh trang trọng.',
      effectTemplate: '① Về nghệ thuật: Tạo cách diễn đạt hàm súc, giàu sức gợi hình, gợi cảm. ② Về nội dung: Nhấn mạnh/ca ngợi vẻ đẹp cao quý và chiều sâu cảm xúc của tác giả trước đối tượng.',
    },
    {
      id: 'bp-2',
      name: 'Hoán dụ',
      group: 'Tu từ từ vựng',
      sign: 'Lấy bộ phận gọi toàn thể, lấy vật chứa đựng gọi vật bị chứa, hoặc lấy dấu hiệu gọi sự vật dựa trên quan hệ gần gũi thực tế.',
      example: '"Áo nâu cùng với áo xanh / Nông thôn cùng với thị thành đứng lên" (Việt Bắc — Tố Hữu).',
      effectTemplate: '① Về nghệ thuật: Diễn đạt ngắn gọn, cô đọng, giàu hình ảnh cụ thể. ② Về nội dung: Khắc họa rõ nét đặc điểm tiêu biểu và sự gắn bó thống nhất của con người/tập thể.',
    },
    {
      id: 'bp-3',
      name: 'Nhân hóa',
      group: 'Tu từ từ vựng',
      sign: 'Gán hành động, tâm trạng, suy nghĩ hoặc cách xưng hô của con người cho thiên nhiên, đồ vật, con vật.',
      example: '"Sông Mã gầm lên khúc độc hành" (Tây Tiến) hoặc "Sông không hiểu nổi mình / Sóng tìm ra tận bể" (Sóng).',
      effectTemplate: '① Về nghệ thuật: Làm cho thiên nhiên/sự vật trở nên sinh động, có hồn và gần gũi với con người. ② Về nội dung: Gửi gắm tâm trạng, tình cảm sâu sắc của chủ thể trữ tình.',
    },
    {
      id: 'bp-4',
      name: 'So sánh',
      group: 'Tu từ từ vựng',
      sign: 'Đối chiếu hai sự vật/hiện tượng có nét tương đồng thông qua từ so sánh ("như", "tựa", "là", "nhường nào"...).',
      example: '"Lúc nào cũng vậy... lùi lũi như con rùa nuôi trong xó cửa" (Vợ chồng A Phủ — Tô Hoài).',
      effectTemplate: '① Về nghệ thuật: Tăng sức gợi hình, gợi cảm, giúp hình ảnh hiện lên cụ thể, dễ hình dung. ② Về nội dung: Làm nổi bật bản chất, số phận hoặc vẻ đẹp của đối tượng được nói tới.',
    },
    {
      id: 'bp-5',
      name: 'Điệp ngữ / Điệp cấu trúc',
      group: 'Tu từ cú pháp',
      sign: 'Lặp lại một từ, cụm từ hoặc cấu trúc câu nhiều lần trong câu thơ, đoạn văn để tạo nhịp điệu và nhấn mạnh.',
      example: '"Mị trẻ lắm. Mị vẫn còn trẻ. Mị muốn đi chơi." (Vợ chồng A Phủ) — điệp từ "Mị", "trẻ".',
      effectTemplate: '① Về nghệ thuật: Tạo âm hưởng nhịp nhàng, giọng điệu tha thiết/hùng hồn và liên kết chặt chẽ ý thơ. ② Về nội dung: Khắc sâu, nhấn mạnh cảm xúc, khát vọng hoặc thông điệp trọng tâm.',
    },
    {
      id: 'bp-6',
      name: 'Liệt kê',
      group: 'Tu từ cú pháp',
      sign: 'Sắp xếp nối tiếp hàng loạt từ hoặc cụm từ cùng loại để diễn tả đầy đủ, toàn diện các khía cạnh của sự vật.',
      example: '"Tiếng chim hót ngoài kia vui vẻ quá, tiếng cười nói của những người đi chợ, tiếng anh thuyền chài gõ mái chèo đuổi cá" (Chí Phèo).',
      effectTemplate: '① Về nghệ thuật: Tạo nhịp điệu dồn dập, diễn đạt phong phú, cụ thể. ② Về nội dung: Bộc lộ đầy đủ sự đa dạng của đời sống hoặc mức độ mãnh liệt của cảm xúc.',
    },
    {
      id: 'bp-7',
      name: 'Đối lập / Tương phản',
      group: 'Tu từ cú pháp',
      sign: 'Đặt cạnh nhau những hình ảnh, tính từ, vế câu mang nghĩa trái ngược để làm nổi bật mâu thuẫn hoặc sự đa chiều.',
      example: '"Dữ dội và dịu êm / Ồn ào và lặng lẽ" (Sóng — Xuân Quỳnh) hoặc "Đem đại nghĩa để thắng hung tàn" (Bình Ngô đại cáo).',
      effectTemplate: '① Về nghệ thuật: Tạo sự cân xứng, sắc sảo và gây ấn tượng thị giác/thính giác mạnh. ② Về nội dung: Làm bật lên sự phong phú nội tâm hoặc mâu thuẫn bản chất giữa hai cực giá trị.',
    },
    {
      id: 'bp-8',
      name: 'Câu hỏi tu từ',
      group: 'Tu từ cú pháp',
      sign: 'Câu mang hình thức nghi vấn (có dấu "?") nhưng không nhằm tìm câu trả lời mà để bộc lộ cảm xúc, khẳng định ngầm hoặc day dứt.',
      example: '"Ai cho tao lương thiện? Làm thế nào cho mất được những vết mảnh chai trên mặt này?" (Chí Phèo — Nam Cao).',
      effectTemplate: '① Về nghệ thuật: Tạo giọng điệu trăn trở, day dứt, tăng tính đối thoại và lôi cuốn người đọc. ② Về nội dung: Xoáy sâu vào bi kịch, nỗi đau hoặc lời khẳng định đầy ám ảnh.',
    },
    {
      id: 'bp-9',
      name: 'Nói giảm nói tránh',
      group: 'Tu từ ngữ nghĩa',
      sign: 'Dùng cách diễn đạt tế nhị, uyển chuyển để giảm bớt cảm giác đau buồn, ghê sợ hoặc nặng nề.',
      example: '"Áo bào thay chiếu anh về đất" (Tây Tiến) — dùng "về đất" thay cho cái chết; "chè khoán" thay cho cháo cám (Vợ nhặt).',
      effectTemplate: '① Về nghệ thuật: Giữ giọng điệu trang trọng, nhẹ nhàng, tinh tế. ② Về nội dung: Làm dịu nỗi đau mất mát, tôn vinh sự thanh thản hoặc tấm lòng nhân hậu của nhân vật.',
    },
    {
      id: 'bp-10',
      name: 'Nói quá (Phóng đại)',
      group: 'Tu từ ngữ nghĩa',
      sign: 'Phóng đại quy mô, tính chất của sự vật/hiện tượng vượt mức bình thường để gây ấn tượng mạnh.',
      example: '"Dốc lên khúc khuỷu dốc thăm thẳm / Heo hút cồn mây súng ngửi trời" (Tây Tiến — Quang Dũng).',
      effectTemplate: '① Về nghệ thuật: Tạo hình ảnh kỳ vĩ, ấn tượng mạnh mẽ và giàu tính tạo hình. ② Về nội dung: Tô đậm mức độ hiểm trở, gian nan hoặc tầm vóc phi thường của con người.',
    },
    {
      id: 'bp-11',
      name: 'Nghịch ngữ (Mâu thuẫn tu từ)',
      group: 'Tu từ ngữ nghĩa',
      sign: 'Kết hợp các từ ngữ có nghĩa tưởng như đối chọi ngay trong cùng một cụm từ để tạo sắc thái bất ngờ, sâu sắc.',
      example: '"Hạnh phúc của một tang gia" (Vũ Trọng Phụng) hoặc "cười nhưng hai con mắt rưng rưng" (Vợ nhặt).',
      effectTemplate: '① Về nghệ thuật: Gây chú ý đặc biệt, tạo chiều sâu châm biếm hoặc xót xa đầy ám ảnh. ② Về nội dung: Phơi bày bản chất trớ trêu, nghịch lý của hoàn cảnh hoặc số phận con người.',
    },
    {
      id: 'bp-12',
      name: 'Chơi chữ / Đồng âm',
      group: 'Tu từ ngữ âm',
      sign: 'Lợi dụng hiện tượng đồng âm, gần âm, nói lái hoặc đa nghĩa để tạo sắc thái hóm hỉnh, sâu cay.',
      example: 'Ca dao: "Bà già đi chợ Cầu Đông / Bói xem một quẻ lấy chồng lợi chăng? / Thầy bói gieo quẻ nói rằng / Lợi thì có lợi nhưng răng chẳng còn."',
      effectTemplate: '① Về nghệ thuật: Tạo sự dí dỏm, thông minh, giàu nhạc tính và bất ngờ cho lời văn. ② Về nội dung: Thể hiện thái độ trào phúng nhẹ nhàng hoặc trí tuệ sắc sảo của người viết.',
    },
  ];

  /* 3. KHO NHẬN ĐỊNH LÝ LUẬN VĂN HỌC KINH ĐIỂN (CHÈN MỞ BÀI / BÌNH LUẬN ĐIỂM 9+) */
  const LITERARY_THEORY_QUOTES = [
    {
      id: 'll-1',
      topic: 'Giá trị nhân đạo',
      author: 'Nguyễn Minh Châu',
      quote: 'Văn học và đời sống là hai vòng tròn đồng tâm mà tâm điểm là con người.',
      usage: 'Dùng cho mọi đề phân tích nhân vật (Mị, Chí Phèo, Tràng, bà cụ Tứ, Hồn Trương Ba).',
    },
    {
      id: 'll-2',
      topic: 'Giá trị nhân đạo',
      author: 'Thạch Lam',
      quote: 'Văn chương là một thứ khí giới thanh cao và đắc lực mà chúng ta có, để vừa tố cáo và thay đổi một thế giới giả dối và tàn ác, vừa làm cho lòng người được thêm trong sạch và phong phú hơn.',
      usage: 'Rất đắt khi bình luận về giá trị tố cáo + nhân đạo của Chí Phèo, Vợ chồng A Phủ, Vợ nhặt.',
    },
    {
      id: 'll-3',
      topic: 'Giá trị nhân đạo',
      author: 'Nam Cao',
      quote: 'Một tác phẩm thật giá trị, phải vượt lên bên trên tất cả các bờ cõi và giới hạn, phải là một tác phẩm chung cho cả loài người. Nó phải chứa đựng được một cái gì lớn lao, mạnh mẽ, vừa đau đớn, lại vừa phấn khởi.',
      usage: 'Phù hợp mở bài hoặc kết bài nâng cao cho Chí Phèo và văn học hiện thực 1930–1945.',
    },
    {
      id: 'll-4',
      topic: 'Sáng tạo nghệ thuật',
      author: 'Nam Cao (Đời thừa)',
      quote: 'Văn chương không cần đến những người thợ khéo tay, làm theo một vài kiểu mẫu đưa cho. Văn chương chỉ dung nạp những người biết đào sâu, biết tìm tòi, khơi những nguồn chưa ai khơi và sáng tạo những gì chưa có.',
      usage: 'Dùng khi phân tích tình huống truyện độc đáo (Vợ nhặt) hoặc phong cách nghệ thuật tác giả.',
    },
    {
      id: 'll-5',
      topic: 'Đặc trưng thơ ca',
      author: 'Xuân Diệu',
      quote: 'Thơ hay, lời thơ chín đỏ trong cảm xúc.',
      usage: 'Mở bài hoặc dẫn dắt cực mượt cho Sóng (Xuân Quỳnh), Tây Tiến (Quang Dũng) và đề Đọc hiểu thơ.',
    },
    {
      id: 'll-6',
      topic: 'Đặc trưng thơ ca',
      author: 'Tố Hữu',
      quote: 'Thơ chỉ bật ra trong tim ta khi cuộc sống đã tràn đầy.',
      usage: 'Dùng khi phân tích mạch cảm xúc dâng trào trong thơ trữ tình và thơ kháng chiến.',
    },
    {
      id: 'll-7',
      topic: 'Đặc trưng thơ ca',
      author: 'Chế Lan Viên',
      quote: 'Vạt áo của triệu nhà thơ không bọc hết vàng mà đời rơi vãi / Hãy nhặt lấy chữ của đời mà góp nên trang.',
      usage: 'Bình luận về chất liệu đời sống bình dị mà giàu chất thơ trong Tây Tiến, Sóng.',
    },
    {
      id: 'll-8',
      topic: 'Chi tiết nghệ thuật',
      author: 'M. Gorky',
      quote: 'Chi tiết nhỏ làm nên nhà văn lớn.',
      usage: 'Cực kỳ thuyết phục khi phân tích chi tiết bát cháo hành, dòng nước mắt A Phủ, nồi chè khoán, miếng trầu.',
    },
    {
      id: 'll-9',
      topic: 'Giá trị hiện thực',
      author: 'Belinsky',
      quote: 'Tác phẩm nghệ thuật sẽ chết nếu nó miêu tả cuộc sống chỉ để miêu tả, nếu nó không phải là tiếng thét khổ đau hay lời ca tụng hân hoan.',
      usage: 'Phân tích cảm hứng hiện thực gắn với thái độ yêu ghét mãnh liệt của nhà văn.',
    },
    {
      id: 'll-10',
      topic: 'Chức năng văn học',
      author: 'M. Gorky',
      quote: 'Văn học là nhân học.',
      usage: 'Khẳng định sứ mệnh khám phá chiều sâu tâm hồn con người trong cả NLVH lẫn NLXH.',
    },
    {
      id: 'll-11',
      topic: 'Sáng tạo nghệ thuật',
      author: 'Lê Ngọc Trà',
      quote: 'Nghệ thuật bao giờ cũng là tiếng nói của tình cảm con người, là sự tự giãi bày và gửi gắm tâm tư.',
      usage: 'Dùng chuyển ý sang đoạn đánh giá giá trị nghệ thuật và thông điệp của tác giả.',
    },
    {
      id: 'll-12',
      topic: 'Lịch sử & Độc lập',
      author: 'Phạm Văn Đồng',
      quote: 'Bình Ngô đại cáo là bản tuyên ngôn độc lập hào hùng, kết tinh khí phách và trí tuệ của dân tộc Đại Việt.',
      usage: 'Đánh giá tầm vóc thiên cổ hùng văn Bình Ngô đại cáo (Nguyễn Trãi).',
    },
  ];

  /* 4. KHO DẪN CHỨNG NGHỊ LUẬN XÃ HỘI SẮC BÉN (CÔ SƯƠNG MAI / CHỊ HIÊN STYLE) */
  const SOCIAL_EVIDENCE = [
    {
      id: 'dc-1',
      topic: 'Nghị lực sống',
      title: 'Thầy giáo Nguyễn Ngọc Ký',
      summary: 'Bị liệt cả hai tay từ năm 4 tuổi, nhưng bằng ý chí phi thường, ông tập viết bằng đôi chân, tốt nghiệp Đại học Tổng hợp Hà Nội và trở thành Nhà giáo Ưu tú truyền cảm hứng cho nhiều thế hệ học trò Việt Nam.',
      tags: ['Ý chí', 'Vượt nghịch cảnh', 'Hiếu học'],
    },
    {
      id: 'dc-2',
      topic: 'Nghị lực sống',
      title: 'Nick Vujicic — Cuộc sống không giới hạn',
      summary: 'Sinh ra không có tứ chi và từng rơi vào tuyệt vọng, Nick Vujicic đã tự học bơi, tốt nghiệp đại học và trở thành diễn giả truyền động lực toàn cầu, chứng minh giới hạn lớn nhất nằm ở tâm trí chứ không phải khiếm khuyết cơ thể.',
      tags: ['Nghị lực', 'Tích cực', 'Vượt giới hạn'],
    },
    {
      id: 'dc-3',
      topic: 'Lòng tử tế & Sẻ chia',
      title: 'Những "ATM gạo" & Bếp cơm 0 đồng vì cộng đồng',
      summary: 'Từ những bữa cơm 0 đồng trước cổng bệnh viện đến sáng kiến ATM gạo nghĩa tình trong đại dịch, tinh thần "lá lành đùm lá rách" của người Việt luôn âm thầm tỏa sáng bằng những hành động thiết thực, không phô trương.',
      tags: ['Nhân ái', 'Sẻ chia', 'Cộng đồng'],
    },
    {
      id: 'dc-4',
      topic: 'Sáng tạo & Khát vọng trẻ',
      title: 'Kỹ sư nông nghiệp Hồ Quang Cua & Gạo ST25',
      summary: 'Dành hơn 40 năm bền bỉ lai tạo trên đồng ruộng Sóc Trăng, kỹ sư Hồ Quang Cua đã đưa hạt gạo ST25 Việt Nam hai lần vinh danh "Gạo ngon nhất thế giới" — minh chứng cho sự kiên trì kết hợp tri thức khoa học.',
      tags: ['Kiên trì', 'Cống hiến', 'Tự hào Việt Nam'],
    },
    {
      id: 'dc-5',
      topic: 'Sáng tạo & Khát vọng trẻ',
      title: 'Nữ khoa học Marie Curie — Hai giải Nobel',
      summary: 'Làm việc trong phòng thí nghiệm đơn sơ thiếu thốn và vượt qua định kiến giới thời bấy giờ, Marie Curie trở thành người đầu tiên đoạt 2 giải Nobel ở hai lĩnh vực khác nhau (Vật lý và Hóa học), từ chối đăng ký độc quyền để cống hiến cho nhân loại.',
      tags: ['Đam mê khoa học', 'Cống hiến', 'Bản lĩnh'],
    },
    {
      id: 'dc-6',
      topic: 'Bản lĩnh trước thất bại',
      title: 'Nhà phát minh Thomas Edison & 1.000 lần thử nghiệm',
      summary: 'Trước khi tạo ra dây tóc bóng đèn thành công, Edison thất bại hàng nghìn lần nhưng ông bình thản nói: "Tôi không thất bại, tôi chỉ tìm ra 1.000 cách chưa hiệu quả" — bài học kinh điển về thái độ trưởng thành sau vấp ngã.',
      tags: ['Thất bại', 'Kiên định', 'Tư duy mở'],
    },
    {
      id: 'dc-7',
      topic: 'Bản lĩnh sống thật',
      title: 'Họa sĩ Vincent van Gogh — Trung thành với ánh sáng riêng',
      summary: 'Suốt đời sống trong nghèo khó và chỉ bán được duy nhất một bức tranh, Van Gogh vẫn không thỏa hiệp với thị hiếu tầm thường mà vẽ bằng cả tâm hồn cháy bỏng, để lại di sản bất tử cho hội họa thế giới.',
      tags: ['Là chính mình', 'Đam mê', 'Kiên định'],
    },
    {
      id: 'dc-8',
      topic: 'Trách nhiệm cộng đồng',
      title: 'Dự án "Nuôi Em" & những chuyến xe mang chữ lên vùng cao',
      summary: 'Hàng chục nghìn bạn trẻ chung tay đóng góp bữa cơm trưa có thịt giúp trẻ em vùng cao Tây Bắc yên tâm đến trường, cho thấy trách nhiệm xã hội của thế hệ trẻ bắt đầu từ những hành động nhỏ nhưng bền bỉ.',
      tags: ['Tuổi trẻ', 'Giáo dục', 'Trách nhiệm'],
    },
    {
      id: 'dc-9',
      topic: 'Sống chậm & Tự chủ số',
      title: 'Lối sống "Digital Minimalism" (Tối giản kỹ thuật số)',
      summary: 'Nhiều học sinh, sinh viên hiện đại chủ động đặt giới hạn thời gian lướt mạng xã hội để dành 30 phút đọc sách giấy và đối thoại trực tiếp với gia đình, giành lại sự tập trung sâu giữa biển thông tin nhiễu loạn.',
      tags: ['Kỷ nguyên số', 'Tự chủ', 'Đọc sách'],
    },
    {
      id: 'dc-10',
      topic: 'Giữ gìn bản sắc',
      title: 'Nhóm bạn trẻ phục dựng cổ phục & truyền thuyết Việt bằng đồ họa số',
      summary: 'Thay vì xem lịch sử là những trang giấy cũ khô khan, nhiều dự án sáng tạo trẻ đã số hóa họa tiết trống đồng, áo Nhật Bình và tích cổ lên nền tảng hiện đại, giúp văn hóa truyền thống chạm tới trái tim Gen Z.',
      tags: ['Văn hóa Việt', 'Hội nhập', 'Sáng tạo'],
    },
  ];

  /* 5. BỘ CÔNG THỨC MỞ BÀI & KẾT BÀI NÂNG CAO (ĐIỂM 8.5–9.5) */
  const INTRO_OUTRO_FORMULAS = [
    {
      id: 'fm-1',
      kind: 'Mở bài gián tiếp · NLVH (Từ lý luận văn học)',
      template: 'Nguyễn Minh Châu từng chiêm nghiệm: "Văn học và đời sống là hai vòng tròn đồng tâm mà tâm điểm là con người." Trải qua bao biến thiên của thời gian, những trang viết thực sự neo đậu trong lòng độc giả luôn là nơi tỏa sáng vẻ đẹp nhân tính và khát vọng sống mãnh liệt. Đến với [Tên tác phẩm] của nhà văn [Tác giả], ta càng thấm thía điều đó qua [vấn đề nghị luận / hình tượng nhân vật...].',
    },
    {
      id: 'fm-2',
      kind: 'Mở bài gián tiếp · Phân tích thơ',
      template: 'Xuân Diệu từng ví: "Thơ hay, lời thơ chín đỏ trong cảm xúc." Một thi phẩm đích thực không chỉ đẹp ở vần điệu mà còn rung ngân từ những mạch nguồn tâm hồn sâu kín nhất của thi nhân. Trong dòng chảy thi ca Việt Nam hiện đại, [Tên bài thơ] của [Tác giả] hiện lên như một khúc ca giàu dư âm, đặc biệt lắng đọng qua [đoạn thơ / hình tượng cần phân tích...].',
    },
    {
      id: 'fm-3',
      kind: 'Mở bài · So sánh hai tác phẩm / nhân vật',
      template: 'Mỗi nhà văn chân chính đều mang đến cho văn đàn một "vân tay nghệ thuật" không thể trộn lẫn, song những tâm hồn lớn thường gặp nhau ở tấm lòng đau đáu trước số phận con người. Đặt [Tác phẩm A] của [Tác giả A] bên cạnh [Tác phẩm B] của [Tác giả B], người đọc vừa nhận ra nét đồng điệu sâu xa, vừa chiêm ngưỡng vẻ đẹp độc đáo riêng biệt trong cách khắc họa [vấn đề so sánh...].',
    },
    {
      id: 'fm-4',
      kind: 'Mở bài · Đoạn văn Nghị luận Xã hội 200 chữ',
      template: 'Giữa dòng chảy hối hả của cuộc sống hiện đại, có những giá trị tinh thần tưởng chừng giản dị nhưng lại giữ vai trò như chiếc la bàn định hướng nhân cách mỗi người — một trong số đó chính là [vấn đề nghị luận xã hội].',
    },
    {
      id: 'fm-5',
      kind: 'Kết bài nâng cao · NLVH (Giàu dư âm)',
      template: 'Khép lại những trang văn của [Tác phẩm], dư âm về [nhân vật / hình tượng] vẫn còn ngân vang mãi như một khúc vĩ thanh nhân hậu. Bằng tài năng nghệ thuật bậc thầy và trái tim giàu trắc ẩn, [Tác giả] không chỉ phản ánh chân thực một thời đại mà còn gửi gắm thông điệp vượt thời gian về niềm tin vào con người — đúng như quy luật muôn đời: "Văn học là nhân học."',
    },
    {
      id: 'fm-6',
      kind: 'Kết bài · Đoạn văn Nghị luận Xã hội 200 chữ',
      template: 'Bởi vậy, là thế hệ trẻ đang đứng trước ngưỡng cửa tương lai, mỗi chúng ta hãy bắt đầu rèn luyện [vấn đề nghị luận] từ những hành động nhỏ bé nhưng bền bỉ ngay hôm nay, để mỗi ngày trôi qua đều là một trang viết rực rỡ và đáng tự hào của chính mình.',
    },
  ];

  /* 6. 3 BỘ ĐỀ ĐỌC HIỂU NGỮ LIỆU NGOÀI SGK (ĐỒNG BỘ THÔNG SỐ TỪ VF.EXAM_CONFIG) */
  const READING_COMP_DRILLS = [
    {
      id: 'drill-1',
      title: 'Đề Đọc hiểu số 01 — Ngữ liệu Thơ hiện đại ngoài SGK',
      genre: 'Văn bản thơ trữ tình · 4,0 điểm (5 câu)',
      source: 'Ngữ liệu luyện tập theo định dạng đề thi THPT (GDPT 2018)',
      passage: 'Ngôi nhà nhỏ nép mình bên dốc nắng,\nMẹ nhóm bếp chiều khói trắng vắt ngang mây.\nChiếc nón lá cũ sờn qua mấy mùa mưa trắng,\nVẫn che nghiêng từng bước nhỏ con đi.\n\nLớn lên rồi con đi qua trăm phố thị,\nĐèn hoa giăng sáng rực những đêm dài.\nNhưng mỗi bận lòng chùng theo cơn gió lạnh,\nLại thèm nghe tiếng củi nổ hiên nhà.',
      questions: [
        {
          num: 1,
          level: 'Nhận biết (0,5đ)',
          q: 'Xác định thể thơ và nhân vật trữ tình của đoạn trích trên.',
          rubric: '• Thể thơ: Tự do (các câu có số tiếng linh hoạt 8–9 tiếng).\n• Nhân vật trữ tình: Người con (xưng "con") đang nhớ về mẹ và ngôi nhà quê hương.',
        },
        {
          num: 2,
          level: 'Nhận biết (0,5đ)',
          q: 'Chỉ ra hai hình ảnh gắn với người mẹ và quê nhà xuất hiện ở khổ thơ thứ nhất.',
          rubric: 'Học sinh nêu đúng 2 trong các hình ảnh: ngôi nhà nhỏ nép mình bên dốc nắng; khói bếp chiều trắng vắt ngang mây; chiếc nón lá cũ sờn che nghiêng bước con đi.',
        },
        {
          num: 3,
          level: 'Thông hiểu (1,0đ)',
          q: 'Phân tích hiệu quả của biện pháp tu từ tương phản (đối lập) trong khổ thơ thứ hai.',
          rubric: '• Chỉ rõ tương phản: "trăm phố thị / đèn hoa giăng sáng rực" >< "cơn gió lạnh / tiếng củi nổ hiên nhà".\n• Hiệu quả nghệ thuật: Tạo điểm nhấn giàu sức gợi hình, gợi cảm.\n• Hiệu quả nội dung: Làm nổi bật sự đối lập giữa phố thị phồn hoa mà dễ cô đơn với mái ấm quê nhà bình dị nhưng luôn ấm áp, vỗ về tâm hồn người con.',
        },
        {
          num: 4,
          level: 'Thông hiểu (1,0đ)',
          q: 'Anh/chị hiểu thế nào về hình ảnh "tiếng củi nổ hiên nhà" ở dòng thơ cuối?',
          rubric: '• Nghĩa thực: Âm thanh thân quen từ bếp lửa mẹ nhóm mỗi buổi chiều quê.\n• Nghĩa biểu tượng: Điểm tựa tinh thần ấm áp, tình mẫu tử bền bỉ và cội nguồn bình yên giúp con người tìm lại hơi ấm mỗi khi mỏi mệt giữa đời.',
        },
        {
          num: 5,
          level: 'Vận dụng (1,0đ)',
          q: 'Từ tâm sự của nhân vật trữ tình, anh/chị hãy rút ra thông điệp ý nghĩa nhất về giá trị của gia đình trong cuộc sống hiện đại (viết khoảng 5–7 dòng).',
          rubric: '• Nêu rõ 1 thông điệp sâu sắc (vd: Dù đi xa đến đâu, gia đình luôn là bến đỗ bình yên nuôi dưỡng nhân cách và tiếp sức cho ta).\n• Lý giải thuyết phục, chân thành, liên hệ hành động cụ thể của bản thân (dành thời gian quan tâm, biết ơn cha mẹ).',
        },
      ],
    },
    {
      id: 'drill-2',
      title: 'Đề Đọc hiểu số 02 — Văn bản Nghị luận ngoài SGK',
      genre: 'Văn bản nghị luận xã hội · 4,0 điểm (5 câu)',
      source: 'Chủ đề: Năng lực tự học và bản lĩnh tư duy độc lập trong kỷ nguyên AI',
      passage: 'Chúng ta đang sống trong một thời đại mà chỉ cần vài giây gõ phím, màn hình có thể trả về hàng nghìn câu trả lời trôi chảy cho hầu hết mọi thắc mắc. Sự tiện lợi ấy là bước tiến vĩ đại của văn minh nhân loại, nhưng đồng thời cũng ẩn chứa một cạm bẫy ngọt ngào: thói quen ỷ lại vào những đáp án có sẵn.\n\nNếu bộ não không còn tự đặt câu hỏi, không còn chịu khó vấp ngã khi lập luận hay tự mình tìm đường giải quyết một bài toán khó, cơ bắp tư duy sẽ dần teo tóp đi sau lớp vỏ tri thức vay mượn. Công cụ thông minh chỉ thực sự phát huy giá trị khi nằm trong tay người làm chủ biết phản biện, chọn lọc và sáng tạo. Đọc chậm một trang sách, viết bằng chính giọng nói thật của mình và dám hoài nghi có cơ sở — đó mới là tấm hộ chiếu bền vững nhất giúp người trẻ không bị hòa tan.',
      questions: [
        {
          num: 1,
          level: 'Nhận biết (0,5đ)',
          q: 'Xác định luận đề (vấn đề nghị luận chính) của đoạn trích trên.',
          rubric: 'Luận đề: Giữ vững năng lực tư duy độc lập, tự học và bản lĩnh làm chủ công nghệ (tránh ỷ lại vào đáp án có sẵn) trong thời đại số.',
        },
        {
          num: 2,
          level: 'Nhận biết (0,5đ)',
          q: 'Theo tác giả, điều gì tạo nên "tấm hộ chiếu bền vững nhất giúp người trẻ không bị hòa tan"?',
          rubric: 'Gồm 3 hành động được nêu trực tiếp ở câu cuối: (1) Đọc chậm một trang sách, (2) Viết bằng chính giọng nói thật của mình, (3) Dám hoài nghi có cơ sở.',
        },
        {
          num: 3,
          level: 'Thông hiểu (1,0đ)',
          q: 'Nêu tác dụng của biện pháp ẩn dụ trong cụm từ "cạm bẫy ngọt ngào" và "cơ bắp tư duy sẽ dần teo tóp".',
          rubric: '• Nghệ thuật: Diễn đạt hình ảnh, sinh động, tăng sức thuyết phục cho lập luận.\n• Nội dung: Cảnh báo sâu sắc nguy cơ mất khả năng tư duy độc lập khi con người say mê sự tiện lợi trước mắt mà bỏ quên việc tự rèn luyện trí tuệ.',
        },
        {
          num: 4,
          level: 'Thông hiểu (1,0đ)',
          q: 'Vì sao tác giả cho rằng "Công cụ thông minh chỉ thực sự phát huy giá trị khi nằm trong tay người làm chủ biết phản biện"?',
          rubric: 'Vì công cụ chỉ cung cấp dữ liệu thô hoặc gợi ý bề mặt; chỉ khi người dùng có nền tảng kiến thức và tư duy phản biện mới biết kiểm chứng độ đúng – sai, lọc bỏ thông tin nhiễu và biến gợi ý thành sáng tạo của riêng mình.',
        },
        {
          num: 5,
          level: 'Vận dụng (1,0đ)',
          q: 'Anh/chị có đồng tình với quan điểm của tác giả không? Hãy chia sẻ 2 nguyên tắc cụ thể của bản thân khi sử dụng công nghệ trong học tập môn Ngữ văn.',
          rubric: '• Bày tỏ rõ quan điểm (Đồng tình / Đồng tình một phần) kèm lý giải hợp lý.\n• Nêu được 2 nguyên tắc thực tế (vd: tự đọc tác phẩm và lập dàn ý trước khi tham khảo; luôn đối chiếu dẫn chứng gốc và tự viết lại bằng cảm xúc cá nhân).',
        },
      ],
    },
    {
      id: 'drill-3',
      title: 'Đề Đọc hiểu số 03 — Ngữ liệu Truyện ngắn ngoài SGK',
      genre: 'Văn bản truyện ngắn · 4,0 điểm (5 câu)',
      source: 'Chủ đề: Ánh sáng lòng tử tế nơi đời thường',
      passage: 'Ngõ nhỏ cuối phố tối om mỗi độ mưa dông, vậy mà suốt mười năm nay, ô cửa sổ tầng trệt nhà ông Ba thợ đồng hồ chưa bao giờ tắt đèn trước nửa đêm. Ai hỏi, ông chỉ cười hiền bảo rằng già rồi khó ngủ, để ngọn đèn vàng cho đỡ trống trải.\n\nChỉ tới hôm ông đi viện mổ mắt, cả con ngõ mới giật mình nhận ra bóng tối dày đặc đến thế nào khi ô cửa ấy tắt sáng. Chị lao công về khuya suýt trượt chân vũng nước, cậu sinh viên đi làm thêm phải bật đèn điện thoại dò từng viên gạch vỡ. Sáng hôm sau, không ai bảo ai, nhà bà Tư đầu ngõ treo thêm bóng đèn dưới mái hiên, còn mấy cậu sinh viên góp tiền mua dây đèn mới thay cho chiếc bóng cũ nhà ông Ba. Hóa ra, một ngọn đèn lặng lẽ cháy suốt mười năm không chỉ soi đường cho người qua lại, mà còn âm thầm thắp lên ánh sáng trong lòng cả khu phố.',
      questions: [
        {
          num: 1,
          level: 'Nhận biết (0,5đ)',
          q: 'Xác định ngôi kể và nhân vật trung tâm của đoạn trích.',
          rubric: '• Ngôi kể: Ngôi thứ ba (người kể chuyện giấu mình, quan sát khách quan).\n• Nhân vật trung tâm: Ông Ba thợ đồng hồ (và cộng đồng người dân trong con ngõ nhỏ).',
        },
        {
          num: 2,
          level: 'Nhận biết (0,5đ)',
          q: 'Chi tiết nào khiến người dân trong con ngõ bất ngờ nhận ra ý nghĩa thực sự của ngọn đèn nhà ông Ba?',
          rubric: 'Chi tiết hôm ông Ba đi viện mổ mắt khiến ô cửa tắt sáng: con ngõ chìm trong bóng tối, chị lao công suýt trượt chân và cậu sinh viên phải bật đèn điện thoại dò từng viên gạch.',
        },
        {
          num: 3,
          level: 'Thông hiểu (1,0đ)',
          q: 'Phân tích ý nghĩa biểu tượng của hình ảnh "ngọn đèn vàng" xuyên suốt câu chuyện.',
          rubric: '• Nghĩa tả thực: Ngọn đèn chiếu sáng đoạn ngõ tối giúp hàng xóm đi lại an toàn.\n• Nghĩa biểu tượng: Biểu trưng cho tấm lòng nhân hậu âm thầm, sự tử tế không cần phô trương nhưng có sức lan tỏa kỳ diệu, gắn kết tình làng nghĩa xóm.',
        },
        {
          num: 4,
          level: 'Thông hiểu (1,0đ)',
          q: 'Nhận xét về cách hành xử của bà Tư và các cậu sinh viên vào sáng hôm sau.',
          rubric: 'Cách hành xử tự nguyện ("không ai bảo ai"), chân thành và thiết thực — cho thấy lòng tốt luôn có sức cảm hóa, biến một đốm sáng đơn lẻ thành ánh sáng chung của cả cộng đồng.',
        },
        {
          num: 5,
          level: 'Vận dụng (1,0đ)',
          q: 'Từ câu chuyện trên, anh/chị hãy nêu suy nghĩ về vai trò của những việc tử tế thầm lặng trong xã hội ngày nay (khoảng 5–7 dòng).',
          rubric: '• Khẳng định những hành động tử tế giản dị, không ồn ào là chất keo gắn kết cộng đồng, làm giảm sự vô cảm trong nhịp sống hiện đại.\n• Liên hệ một hành động nhỏ bé mà bản thân có thể thực hiện hằng ngày.',
        },
      ],
    },
  ];

  /* 7. 24 THẺ GHI NHỚ LẬT 3D (FLASHCARDS KIỂU QUIZLET + SPARKNOTES) */
  const FLASHCARDS = [
    { id: 'fc-1', workId: 1, tag: 'Hoàn cảnh sáng tác', front: 'Vợ chồng A Phủ được Tô Hoài viết vào năm nào và in trong tập truyện nào?', back: 'Sáng tác năm 1952 (sau chuyến đi thực tế 8 tháng cùng bộ đội giải phóng Tây Bắc), in trong tập "Truyện Tây Bắc" (1953) — đoạt giải Nhất Hội Văn nghệ Việt Nam.' },
    { id: 'fc-2', workId: 1, tag: 'Chi tiết đắt giá', front: 'Hai sự kiện nào đánh dấu hai bước ngoặt trỗi dậy sức sống tiềm tàng của Mị?', back: '1) Đêm tình mùa xuân (tiếng sáo & men rượu đánh thức tuổi trẻ). 2) Đêm đông cắt dây mây cởi trói cứu A Phủ (giọt nước mắt A Phủ khơi dậy lòng đồng cảm giai cấp).' },
    { id: 'fc-3', workId: 1, tag: 'Đặc sắc nghệ thuật', front: 'Nét đặc sắc nhất trong nghệ thuật khắc họa nhân vật Mị của Tô Hoài là gì?', back: 'Nghệ thuật miêu tả tâm lý nhân vật tinh tế, sắc sảo (đặc biệt qua diễn biến nội tâm trong hai đêm bước ngoặt); ngôn ngữ giàu chất thơ, đậm màu sắc phong tục miền núi Tây Bắc.' },
    { id: 'fc-4', workId: 2, tag: 'Xuất xứ & Nhan đề', front: 'Truyện ngắn Chí Phèo (1941) của Nam Cao từng mang những nhan đề nào trước khi có tên hiện nay?', back: '1) "Cái lò gạch cũ" (nhan đề gốc) → 2) "Đôi lứa xứng đôi" (NXB Đời mới đặt khi in lần đầu) → 3) "Chí Phèo" (Nam Cao đặt lại năm 1946 khi in trong tập Luống cày).' },
    { id: 'fc-5', workId: 2, tag: 'Chi tiết đắt giá', front: 'Ý nghĩa biểu tượng của chi tiết "Bát cháo hành" trong Chí Phèo?', back: '1) Liều thuốc giải cảm mộc mạc, lần đầu Chí được nhận tình thương vô vụ lợi. 2) Đánh thức bản chất lương thiện, khơi dậy giọt nước mắt nhân tính và khát khao hoàn lương.' },
    { id: 'fc-6', workId: 2, tag: 'Kết cấu nghệ thuật', front: 'Kết cấu đầu cuối tương ứng (hình ảnh cái lò gạch cũ) mang hàm ý gì?', back: 'Gợi quy luật bi kịch lặp lại không lối thoát của người nông dân lương thiện dưới chế độ thực dân nửa phong kiến: hết Chí Phèo cha lại có nguy cơ sinh ra "Chí Phèo con".' },
    { id: 'fc-7', workId: 3, tag: 'Tình huống truyện', front: 'Tình huống truyện độc đáo của "Vợ nhặt" (Kim Lân) nằm ở điểm nào?', back: 'Giữa nạn đói khủng khiếp năm 1945, anh cu Tràng nghèo khổ, dân ngụ cư lại "nhặt" được vợ chỉ nhờ mấy câu hò đẩy xe bò và bốn bát bánh đúc — vừa xót xa hiện thực, vừa ngời sáng tình người.' },
    { id: 'fc-8', workId: 3, tag: 'Nhân vật tiêu biểu', front: 'Tâm trạng của bà cụ Tứ khi đón người con dâu nhặt được diễn biến ra sao?', back: 'Ngạc nhiên, sững sờ → thấu hiểu, cúi đầu xót xa thương con → mở lòng bao dung, ân cần vun vén hạnh phúc, gọi nồi cháo cám là "chè khoán" để thắp niềm hy vọng sống.' },
    { id: 'fc-9', workId: 3, tag: 'Ánh sáng cuối truyện', front: 'Hình ảnh kết thúc truyện ngắn "Vợ nhặt" có ý nghĩa gì?', back: 'Hình ảnh "đám người đói và lá cờ đỏ bay phấp phới" trong óc Tràng mở ra kết cấu hướng sáng, dự báo sự giác ngộ cách mạng và tương lai đổi đời của người lao động.' },
    { id: 'fc-10', workId: 4, tag: 'Hoàn cảnh sáng tác', front: 'Bài thơ "Tây Tiến" được Quang Dũng sáng tác trong hoàn cảnh nào?', back: 'Cuối năm 1948 tại Phù Lưu Chanh, khi Quang Dũng đã rời đơn vị Tây Tiến chuyển sang đơn vị khác và trào dâng nỗi nhớ da diết đồng đội, núi rừng miền Tây. Tên gốc: "Nhớ Tây Tiến".' },
    { id: 'fc-11', workId: 4, tag: 'Bút pháp thơ', front: 'Hai cảm hứng chủ đạo làm nên tượng đài người lính Tây Tiến là gì?', back: 'Cảm hứng lãng mạn (tâm hồn hào hoa, "đêm mơ Hà Nội dáng kiều thơm") hòa quyện với tinh thần bi tráng (không che giấu gian khổ hy sinh nhưng nâng tầm cao cả: "Áo bào thay chiếu anh về đất").' },
    { id: 'fc-12', workId: 4, tag: 'Thủ pháp nghệ thuật', front: 'Vì sao hai câu "Ngàn thước lên cao, ngàn thước xuống / Nhà ai Pha Luông mưa xa khơi" nổi tiếng về nhạc tính?', back: 'Câu trên dùng nhiều thanh trắc, ngắt nhịp 4/3 gợi dốc núi gãy gập hiểm trở; câu dưới dùng toàn thanh bằng trải dài, tạo cảm giác bình yên, nhẹ nhõm đến kỳ diệu.' },
    { id: 'fc-13', workId: 5, tag: 'Vị trí lịch sử', front: 'Vì sao "Bình Ngô đại cáo" (1428) được mệnh danh là "Thiên cổ hùng văn"?', back: 'Bản tuyên ngôn độc lập thứ hai của dân tộc, tổng kết toàn thắng cuộc khởi nghĩa Lam Sơn bằng văn chính luận biền ngẫu mẫu mực, kết hợp chặt chẽ giữa lý lẽ đanh thép và cảm xúc hào hùng.' },
    { id: 'fc-14', workId: 5, tag: 'Chân lý độc lập', front: 'Nguyễn Trãi đã khẳng định chủ quyền Đại Việt bằng những yếu tố nào?', back: '5 yếu tố hoàn chỉnh: 1) Nền văn hiến lâu đời, 2) Cương vực lãnh thổ riêng, 3) Phong tục Bắc – Nam riêng, 4) Lịch sử triều đại độc lập (Triệu, Đinh, Lý, Trần), 5) Hào kiệt đời nào cũng có.' },
    { id: 'fc-15', workId: 5, tag: 'Tư tưởng nhân nghĩa', front: 'Cốt lõi tư tưởng "Nhân nghĩa" của Nguyễn Trãi trong Bình Ngô đại cáo là gì?', back: '"Việc nhân nghĩa cốt ở yên dân / Quân điếu phạt trước lo trừ bạo" — gắn nhân nghĩa với lợi ích tối thượng của nhân dân và cuộc chiến chính nghĩa chống xâm lược.' },
    { id: 'fc-16', workId: 6, tag: 'Triết lý dân gian', front: 'Chuỗi hóa thân của cô Tấm (chim vàng anh → xoan đào → khung cửi → quả thị) thể hiện điều gì?', back: 'Thể hiện sự chuyển biến từ thụ động khóc chờ Bụt sang chủ động, kiên cường đấu tranh đến cùng để bảo vệ hạnh phúc và công lý: cái thiện nhất định chiến thắng cái ác.' },
    { id: 'fc-17', workId: 6, tag: 'Thể loại cổ tích', front: 'Đặc trưng nổi bật của truyện cổ tích thần kỳ thể hiện trong "Tấm Cám" là gì?', back: 'Xây dựng mâu thuẫn gia đình – xã hội gay gắt (dì ghẻ con chồng), sử dụng yếu tố kỳ ảo (ông Bụt, cá bống, chuỗi hóa thân) và kết thúc có hậu theo triết lý "ở hiền gặp lành".' },
    { id: 'fc-18', workId: 7, tag: 'Hoàn cảnh sáng tác', front: 'Bài thơ "Sóng" được Xuân Quỳnh sáng tác năm nào, ở đâu?', back: 'Sáng tác năm 1967 trong chuyến đi thực tế tại vùng biển Diêm Điền (Thái Bình), in trong tập "Hoa dọc chiến hào" (1968).' },
    { id: 'fc-19', workId: 7, tag: 'Cấu trúc hình tượng', front: 'Mối quan hệ giữa hai hình tượng "Sóng" và "Em" trong bài thơ của Xuân Quỳnh?', back: 'Song hành, soi chiếu và hòa nhập vào nhau: "Sóng" là ẩn dụ hóa thân tâm trạng của "Em" — có lúc tách đôi để soi chiếu, có lúc hòa làm một để giãi bày tình yêu thủy chung, mãnh liệt.' },
    { id: 'fc-20', workId: 7, tag: 'Nét hiện đại', front: 'Điểm mới mẻ, hiện đại trong quan niệm tình yêu ở khổ đầu bài "Sóng"?', back: '"Sông không hiểu nổi mình / Sóng tìm ra tận bể" — người phụ nữ không thụ động chờ đợi mà chủ động vượt thoát khỏi không gian chật hẹp để tìm sự đồng điệu lớn lao.' },
    { id: 'fc-21', workId: 8, tag: 'Xung đột kịch', front: 'Xung đột trung tâm của vở kịch "Hồn Trương Ba, da hàng thịt" (Lưu Quang Vũ) là gì?', back: 'Xung đột giữa linh hồn cao khiết của Trương Ba với thân xác thô phàm của anh hàng thịt — từ đó khái quát bi kịch con người phải sống giả tạo, không được là chính mình.' },
    { id: 'fc-22', workId: 8, tag: 'Thông điệp nhân sinh', front: 'Lựa chọn cuối cùng của Hồn Trương Ba gửi gắm triết lý sâu sắc nào?', back: 'Trương Ba quyết định từ chối sống vay mượn trong thân xác kẻ khác (kể cả thân xác cu Tị) để chọn cái chết thanh thản: được sống đã quý, nhưng được sống đúng là mình toàn vẹn còn quý hơn.' },
    { id: 'fc-23', workId: 0, tag: 'Định dạng đề thi THPT', front: 'Định dạng đề thi tốt nghiệp THPT môn Ngữ văn theo Chương trình GDPT 2018 (120 phút, áp dụng từ 2025) gồm mấy phần và thang điểm ra sao?', back: 'Gồm 2 phần (ngữ liệu ngoài SGK): Phần I — Đọc hiểu (4,0 điểm · 5 câu theo các mức độ Nhận biết, Thông hiểu, Vận dụng); Phần II — Viết (6,0 điểm: 1 câu viết đoạn văn ~200 chữ [2,0đ] + 1 câu viết bài văn ~600 chữ [4,0đ], đan xen linh hoạt NLXH & NLVH).' },
    { id: 'fc-24', workId: 0, tag: 'Kỹ thuật Đọc hiểu', front: 'Khi trả lời câu hỏi "Nêu tác dụng của biện pháp tu từ", cần đảm bảo đủ mấy ý để đạt điểm tối đa?', back: 'Đủ 3 bước vàng: 1) Gọi đúng tên biện pháp + chỉ ra từ ngữ biểu hiện trong văn bản; 2) Tác dụng nghệ thuật (gợi hình, gợi cảm, nhịp điệu...); 3) Tác dụng nội dung (nhấn mạnh điều gì, bộc lộ thái độ/cảm xúc nào của tác giả).' },
  ];

  /* 8. HỒ SƠ SO SÁNH SONG SONG 2 TÁC PHẨM (COMPARE MATRIX) */
  const WORK_COMPARE_PROFILES = {
    1: {
      style: 'Tự sự giàu chất thơ, miêu tả diễn biến tâm lý sắc sảo, đậm phong vị Tây Bắc.',
      realism: 'Tố cáo ách thống trị tàn bạo của thực dân phong kiến miền núi (cường quyền & thần quyền nhà Pá Tra).',
      humanism: 'Phát hiện và ngợi ca sức sống tiềm tàng mãnh liệt cùng khả năng tự giải phóng của người lao động miền núi.',
      symbol: 'Tiếng sáo đêm tình mùa xuân · Dòng nước mắt A Phủ · Nhát dao cắt dây mây.',
    },
    2: {
      style: 'Hiện thực tâm lý bậc thầy, ngôn ngữ đa thanh nửa trực tiếp, kết cấu vòng tròn mở rộng.',
      realism: 'Phơi bày bi kịch lưu manh hóa và bị cự tuyệt quyền làm người của nông dân trước 1945.',
      humanism: 'Trân trọng khao khát lương thiện cháy bỏng ẩn sau bộ mặt "con quỷ dữ" làng Vũ Đại.',
      symbol: 'Bát cháo hành Thị Nở · Tiếng chửi mở đầu · Cái lò gạch cũ bỏ không.',
    },
    3: {
      style: 'Kể chuyện tự nhiên, hóm hỉnh mà sâu lắng, xây dựng tình huống truyện éo le bậc thầy.',
      realism: 'Tái hiện thảm cảnh nạn đói khủng khiếp năm 1945 khiến thân phận con người rẻ rúng như cọng rơm.',
      humanism: 'Ngợi ca tình người ấm áp, lòng bao dung và niềm tin bất diệt hướng về sự sống giữa bờ vực cái chết.',
      symbol: 'Bốn bát bánh đúc · Nồi "chè khoán" (cháo cám) · Lá cờ đỏ bay phấp phới.',
    },
    4: {
      style: 'Cảm hứng lãng mạn hòa quyện bi tráng; thi trung hữu họa, thi trung hữu nhạc.',
      realism: 'Ghi lại chân thực núi rừng Tây Bắc hiểm trở, sốt rét rừng và những hy sinh khốc liệt.',
      humanism: 'Tạc tượng đài người lính Hà Nội trẻ trung, hào hoa, sẵn sàng dâng hiến tuổi xuân cho Tổ quốc.',
      symbol: 'Sông Mã gầm khúc độc hành · Mắt trừng gửi mộng · Áo bào thay chiếu.',
    },
    5: {
      style: 'Văn chính luận biền ngẫu mẫu mực, lập luận sắc bén, giàu cảm hứng sử thi hào sảng.',
      realism: 'Vạch trần tội ác dã man của giặc Minh và tái hiện khí thế tiến công như vũ bão của nghĩa quân Lam Sơn.',
      humanism: 'Đặt tư tưởng "yên dân – trừ bạo" và lòng nhân nghĩa hòa hiếu làm nền tảng dựng nước.',
      symbol: 'Nền văn hiến Đại Việt · Đại nghĩa thắng hung tàn · Chí nhân thay cường bạo.',
    },
    6: {
      style: 'Tự sự dân gian kết hợp yếu tố kỳ ảo thần kỳ, kết cấu tuyến tính giàu kịch tính.',
      realism: 'Phản ánh mâu thuẫn gay gắt trong gia đình phụ quyền xưa và sự áp bức người yếu thế.',
      humanism: 'Khẳng định sức sống bất diệt của cái thiện và ước mơ công bằng "ở hiền gặp lành".',
      symbol: 'Chiếc hài thêu · Chuỗi hóa thân kỳ diệu · Quả thị vàng & Miếng trầu cánh phượng.',
    },
    7: {
      style: 'Thơ năm chữ giàu nhạc điệu sóng biển, cấu trúc song hành giữa hai hình tượng Sóng và Em.',
      realism: 'Phản chiếu chân thực những âu lo hữu hạn của đời người giữa năm tháng chiến tranh 1967.',
      humanism: 'Ngợi ca khát vọng tình yêu thủy chung, vị tha, vừa đằm thắm truyền thống vừa chủ động hiện đại.',
      symbol: 'Con sóng đối cực dữ dội – dịu êm · Nỗi nhớ cả trong mơ · Khát vọng hóa thân trăm con sóng nhỏ.',
    },
    8: {
      style: 'Kịch nói hiện đại giàu chất triết luận, đối thoại sắc sảo và giàu kịch tính nội tâm.',
      realism: 'Phê phán lối sống dung tục, thỏa hiệp và sự tha hóa khi con người sống giả tạo.',
      humanism: 'Khẳng định giá trị tối cao: được sống hài hòa, nguyên vẹn và trung thực với chính mình.',
      symbol: 'Bàn cờ tiên Đế Thích · Đối thoại Hồn – Xác · Khói hương thanh sạch cuối vở kịch.',
    },
  };

  /* 9. TỪ NỐI LẬP LUẬN & GỢI Ý NÂNG CẤP TỪ VỰNG VĂN CHƯƠNG (CHO WRITING COACH) */
  const TRANSITION_WORDS = [
    'trước hết', 'đầu tiên', 'không chỉ', 'bên cạnh đó', 'hơn thế nữa', 'mặt khác',
    'tuy nhiên', 'song', 'đặc biệt', 'qua đó', 'có thể thấy', 'từ đó', 'tóm lại', 'quả thực', 'chính vì vậy',
  ];

  const VOCAB_UPGRADES = [
    { weak: 'rất hay', better: 'giàu sức gợi cảm / đặc sắc / lắng đọng' },
    { weak: 'rất đẹp', better: 'ngời sáng / diễm lệ / thấm đẫm chất thơ' },
    { weak: 'cho thấy', better: 'khắc họa đậm nét / làm sáng tỏ / phản chiếu sâu sắc' },
    { weak: 'nói lên', better: 'gửi gắm / kết tinh / chuyển tải thông điệp' },
    { weak: 'rất buồn', better: 'xót xa / trĩu nặng âu lo / thấm thía nỗi đau' },
    { weak: 'rất nhiều', better: 'dào dạt / phong phú / muôn vàn cung bậc' },
  ];

  function applyExamConfig(cfg) {
    if (!cfg || typeof cfg !== 'object') return;
    window.VANFLOW_TOOLKIT.EXAM_CONFIG = cfg;
    const scoreSuffix = `${cfg.readingScore} điểm (${cfg.readingQuestions} câu)`;
    const drillTypes = ['Văn bản thơ trữ tình', 'Văn bản nghị luận xã hội', 'Văn bản truyện ngắn'];
    READING_COMP_DRILLS.forEach((d, idx) => {
      if (drillTypes[idx]) d.genre = `${drillTypes[idx]} · ${scoreSuffix}`;
    });
    if (READING_COMP_DRILLS[0]) {
      READING_COMP_DRILLS[0].source = `Ngữ liệu luyện tập theo ${cfg.shortLabel}`;
    }
    const fcExam = FLASHCARDS.find((f) => f.id === 'fc-23');
    if (fcExam) {
      fcExam.tag = cfg.shortLabel;
      fcExam.front = `Định dạng đề thi tốt nghiệp THPT môn Ngữ văn theo ${cfg.programLabel} (${cfg.durationMinutes} phút) gồm mấy phần và thang điểm ra sao?`;
      fcExam.back = `Gồm 2 phần (ngữ liệu ngoài SGK): Phần I — ${cfg.readingLabel} theo các mức độ Nhận biết, Thông hiểu, Vận dụng; Phần II — ${cfg.writingLabel}, đan xen linh hoạt NLXH & NLVH.`;
    }
  }

  window.VANFLOW_TOOLKIT = {
    EXAM_CONFIG: window.VANFLOW_EXAM_CONFIG || null,
    applyExamConfig,
    THEME_STYLES,
    CLOSE_READING,
    LITERARY_DEVICES,
    LITERARY_THEORY_QUOTES,
    SOCIAL_EVIDENCE,
    INTRO_OUTRO_FORMULAS,
    READING_COMP_DRILLS,
    FLASHCARDS,
    WORK_COMPARE_PROFILES,
    TRANSITION_WORDS,
    VOCAB_UPGRADES,
  };

  if (window.VANFLOW_SGK_PACK) {
    Object.assign(window.VANFLOW_TOOLKIT.WORK_COMPARE_PROFILES, window.VANFLOW_SGK_PACK.COMPARE_PROFILES || {});
    Object.assign(window.VANFLOW_TOOLKIT.CLOSE_READING, window.VANFLOW_SGK_PACK.EXTRA_CLOSE_READING || {});
    window.VANFLOW_TOOLKIT.FLASHCARDS = window.VANFLOW_TOOLKIT.FLASHCARDS.concat(window.VANFLOW_SGK_PACK.EXTRA_FLASHCARDS || []);
  }

  if (window.VANFLOW_EXAM_CONFIG) {
    applyExamConfig(window.VANFLOW_EXAM_CONFIG);
  }
})(window);
