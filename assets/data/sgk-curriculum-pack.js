/* ==========================================================================
   VĂNFLOW — GÓI DỮ LIỆU ĐẦY ĐỦ 6 TẬP SGK NGỮ VĂN THPT (sgk-curriculum-pack.js)
   --------------------------------------------------------------------------
   Trích xuất đồng bộ từ 6 cuốn SGK Ngữ văn 10, 11, 12 (Tập 1 & Tập 2 Cơ Bản):
   - Ngữ văn 10 Tập 1 & Tập 2 (17 tác phẩm trọng tâm)
   - Ngữ văn 11 Tập 1 & Tập 2 (17 tác phẩm trọng tâm)
   - Ngữ văn 12 Tập 1 & Tập 2 (16 tác phẩm trọng tâm — tổng cộng 50 tác phẩm!)
   Gói dữ liệu bổ sung độc lập — KHÔNG sửa đổi trực tiếp db.json của repo gốc.
   ========================================================================== */

(function (window) {
  'use strict';

  const IMG = {
    river:    'assets/images/gallery/work-tay-tien-ma-river.jpg',
    wave:     'assets/images/gallery/work-waves-ocean-moon.jpg',
    scroll:   'assets/images/gallery/work-binh-ngo-imperial-scroll.jpg',
    lotus:    'assets/images/gallery/work-tam-cam-lotus-pond.jpg',
    fire:     'assets/images/gallery/work-a-phu-winter-rescue.jpg',
    window:   'assets/images/gallery/work-a-phu-spring-night.jpg',
    kiln:     'assets/images/gallery/work-chi-pheo-old-kiln.jpg',
    dawn:     'assets/images/gallery/work-picked-wife-red-flag.jpg',
    porridge: 'assets/images/gallery/work-chi-pheo-onion-porridge.jpg',
    chess:    'assets/images/gallery/work-truong-ba-chess.jpg',
  };

  /* Bổ sung thông tin Tập SGK cho 8 tác phẩm cốt lõi đã có (id 1..8) */
  const CORE_WORK_PATCHES = {
    1: { textbookVolume: 'SGK Ngữ văn 12 — Tập 2', weekInfo: 'Tuần 19 · Học kì II', status: 'published', coverImage: 'assets/images/covers/work-01.jpg' },
    2: { textbookVolume: 'SGK Ngữ văn 11 — Tập 1', weekInfo: 'Tuần 13–14 · Trang 137', status: 'published', coverImage: 'assets/images/covers/work-02.jpg' },
    3: { textbookVolume: 'SGK Ngữ văn 12 — Tập 2', weekInfo: 'Tuần 21 · Học kì II', status: 'published', coverImage: 'assets/images/covers/work-03.jpg' },
    4: { textbookVolume: 'SGK Ngữ văn 12 — Tập 1', weekInfo: 'Tuần 9 · Học kì I', status: 'published', coverImage: 'assets/images/covers/work-04.jpg' },
    5: { textbookVolume: 'SGK Ngữ văn 10 — Tập 2', weekInfo: 'Tuần 19–20 · Trang 8–16', status: 'published', coverImage: 'assets/images/covers/work-05.jpg' },
    6: { textbookVolume: 'SGK Ngữ văn 10 — Tập 1', weekInfo: 'Tuần 7 · Trang 65', status: 'published', coverImage: 'assets/images/covers/work-06.jpg' },
    7: { textbookVolume: 'SGK Ngữ văn 12 — Tập 1', weekInfo: 'Tuần 14 · Học kì I', gradeLevel: 12, status: 'published', coverImage: 'assets/images/covers/work-07.jpg' },
    8: { textbookVolume: 'SGK Ngữ văn 12 — Tập 2', weekInfo: 'Tuần 29 · Học kì II', status: 'published', coverImage: 'assets/images/covers/work-08.jpg' },
  };

  /* 42 TÁC PHẨM BỔ SUNG ĐỦ 6 TẬP SGK NGỮ VĂN 10, 11, 12 (id 9..50) */
  const RAW_WORKS = [
    /* ===================== NGỮ VĂN 10 — TẬP 1 ===================== */
    {
      id: 9, gradeLevel: 10, textbookVolume: 'SGK Ngữ văn 10 — Tập 1', weekInfo: 'Tuần 3 · Trang 30',
      genreId: 5, topicId: 14, curriculumTrack: 'Đọc hiểu', era: 'Văn học dân gian (Sử thi Tây Nguyên)',
      title: 'Chiến thắng Mtao Mxây (trích Đăm Săn)', author: 'Sử thi dân tộc Ê-đê',
      coverImage: IMG.fire,
      theme: 'Vẻ đẹp anh hùng cộng đồng và khát vọng hòa hợp, lớn mạnh của bộ tộc Tây Nguyên',
      summary: 'Đoạn trích hào hùng kể cuộc giao chiến giữa tù trưởng Đăm Săn và Mtao Mxây để giành lại vợ Hơ Nhị, khẳng định sức mạnh phi thường, lòng thượng võ và uy tín cộng đồng của người anh hùng sử thi.',
      featuredQuote: { text: 'Đăm Săn múa khiên một lần xốc tới, chàng vượt một đồi tranh; một lần xốc tới nữa, chàng vượt một đồi lồ ô.', source: 'Sử thi Đăm Săn — Chiến thắng Mtao Mxây' },
      content: 'Đăm Săn đến tận chân cầu thang nhà Mtao Mxây, gọi kẻ cướp vợ ra giao chiến. Dù Mtao Mxây có khiên tròn, đao lấp lánh, hắn vẫn chỉ biết múa lạch xạch như quả mướp khô. Còn Đăm Săn càng múa càng dũng mãnh: một lần xốc tới, chàng vượt một đồi tranh; một lần xốc tới nữa, chàng vượt một đồi lồ ô.\n\nKhi ăn được miếng trầu của Hơ Nhị quăng cho, sức Đăm Săn tăng lên gấp bội. Được ông Trời mách kế, chàng lấy chiếc chày mòn ném trúng vành tai kẻ thù khiến giáp sắt của Mtao Mxây rơi loảng xoảng. Sau chiến thắng, Đăm Săn gõ vào từng nhà hỏi tôi tớ của Mtao Mxây có đi theo mình không — cả ba lần tất cả dân làng đều nô nức đi theo chàng về buôn mở tiệc ăn mừng linh đình suốt mùa khô.',
      map: [
        { type: 'character', label: 'Đăm Săn', detail: 'Người anh hùng sử thi trọng danh dự, giàu sức mạnh phi thường và luôn gắn bó với sự phồn thịnh của buôn làng.' },
        { type: 'character', label: 'Mtao Mxây', detail: 'Tù trưởng gian ác cướp vợ Hơ Nhị, khoe khoang nhưng hèn nhát và yếu sức khi giao chiến.' },
        { type: 'event', label: 'Cuộc đấu khiên & Chiến thắng', detail: 'Đăm Săn múa khiên dũng mãnh, nhờ miếng trầu tiếp sức và kế ông Trời đánh bại hoàn toàn Mtao Mxây.' },
        { type: 'relation', label: 'Cộng đồng đồng lòng quy thuận', detail: 'Dân làng nô nức đi theo Đăm Săn mở hội ăn mừng — biểu tượng chiến thắng vì danh dự và sự thống nhất cộng đồng.' },
      ],
      compare: { style: 'Bút pháp phóng đại, so sánh trùng điệp đậm chất sử thi hào tráng.', realism: 'Phản ánh đời sống săn bắn, lễ hội và chiến tranh bộ tộc Tây Nguyên xưa.', humanism: 'Tôn vinh người anh hùng trọng danh dự, không đánh lén và thu phục nhân tâm.', symbol: 'Cây khiên Đăm Săn · Miếng trầu Hơ Nhị · Tiệc mừng chiến thắng.' },
    },
    {
      id: 10, gradeLevel: 10, textbookVolume: 'SGK Ngữ văn 10 — Tập 1', weekInfo: 'Tuần 4 · Trang 39',
      genreId: 5, topicId: 14, curriculumTrack: 'Soạn bài', era: 'Văn học dân gian (Truyền thuyết)',
      title: 'Truyện An Dương Vương và Mị Châu – Trọng Thủy', author: 'Văn học dân gian Việt Nam',
      coverImage: IMG.wave,
      theme: 'Bài học cảnh giác giữ nước và bi kịch tình yêu gắn với vận mệnh dân tộc',
      summary: 'Truyền thuyết lý giải bi kịch mất nước Âu Lạc qua câu chuyện xây thành Cổ Loa, nỏ thần Kim Quy và mối tình đầy ngang trái giữa công chúa Mị Châu với Trọng Thủy.',
      featuredQuote: { text: 'Kẻ nào ngồi sau ngựa chính là giặc đó!', source: 'Truyện An Dương Vương và Mị Châu – Trọng Thủy' },
      content: 'An Dương Vương được Rùa Vàng giúp xây thành Cổ Loa và trao chiếc móng làm lẫy nỏ thần đánh tan quân Triệu Đà. Không thắng nổi bằng vũ lực, Triệu Đà bèn cầu hòa rồi sai con trai là Trọng Thủy sang cầu hôn Mị Châu và ở rể trong thành.\n\nNhẹ dạ tin chồng, Mị Châu để lộ bí mật nỏ thần khiến Trọng Thủy đánh tráo lẫy nỏ. Khi quân Triệu ập tới, An Dương Vương chủ quan ngồi đánh cờ đến lúc nguy cấp mới hay nỏ thần đã mất linh. Vua đành chở Mị Châu chạy về biển Đông. Nghe lời Rùa Vàng kết tội kẻ ngồi sau ngựa, vua rút gươm chém con gái rồi cầm sừng tê bảy tấc rẽ nước đi xuống biển. Máu Mị Châu hóa thành ngọc trai, còn Trọng Thủy ôm xác vợ thương tiếc lao đầu xuống giếng tự vẫn.',
      map: [
        { type: 'character', label: 'An Dương Vương', detail: 'Vị vua có công dựng thành Cổ Loa nhưng vì chủ quan mất cảnh giác mà để mất nước, cuối cùng dứt khoát chọn nghĩa nước.' },
        { type: 'character', label: 'Mị Châu — Trọng Thủy', detail: 'Bi kịch tình yêu chân thành nhưng mù quáng đặt tình riêng lên trên bí mật quốc gia.' },
        { type: 'event', label: 'Đánh tráo nỏ thần & Mất Loa Thành', detail: 'Bước ngoặt lịch sử nhắc nhở bài học cảnh giác trước mưu đồ xâm lược.' },
        { type: 'relation', label: 'Hình ảnh Ngọc trai — Giếng nước', detail: 'Cách hóa giải bao dung, nhân văn của nhân dân trước nỗi oan tình và sự ăn năn muộn màng.' },
      ],
    },
    {
      id: 11, gradeLevel: 10, textbookVolume: 'SGK Ngữ văn 10 — Tập 1', weekInfo: 'Tuần 5 · Trang 47',
      genreId: 5, topicId: 14, curriculumTrack: 'Đọc hiểu', era: 'Văn học phương Tây cổ đại (Sử thi Hi Lạp)',
      title: 'Uy-lít-xơ trở về (trích Ô-đi-xê)', author: 'Hô-me-rơ',
      coverImage: IMG.wave,
      theme: 'Trí tuệ sắc sảo, lòng thủy chung và sức mạnh đoàn tụ gia đình',
      summary: 'Sau hai mươi năm phiêu bạt và tiêu diệt bọn cầu hôn, Uy-lít-xơ trở về quê hương I-tác nhưng phải vượt qua phép thử cuối cùng đầy thông minh của người vợ thủy chung Pê-nê-lốp.',
      featuredQuote: { text: 'Không một ai trên thế gian có thể xê dịch chiếc giường ấy, bởi chính tay chàng đã đẽo từ gốc cây ô-liu xanh tươi.', source: 'Hô-me-rơ — Ô-đi-xê (Uy-lít-xơ trở về)' },
      content: 'Nghe nhũ mẫu Ơ-ri-clê báo tin Uy-lít-xơ đã trở về, Pê-nê-lốp vẫn thận trọng giữ khoảng cách dù con trai Tê-lê-mác trách mẹ lòng dạ sắt đá. Nàng bình tĩnh sai nhũ mẫu khiêng chiếc giường cưới kiên cố ra ngoài gian phòng để thử chồng.\n\nNghe vậy, Uy-lít-xơ lập tức giật mình thốt lên bí mật chỉ hai vợ chồng biết: chiếc giường được chàng tự tay đẽo từ chính gốc cây ô-liu cổ thụ bám rễ sâu vào lòng đất, không một người phàm nào xê dịch nổi. Phép thử khép lại, Pê-nê-lốp bủn rủn chân tay chạy tới ôm choàng lấy cổ chồng trong nước mắt đoàn tụ.',
      map: [
        { type: 'character', label: 'Uy-lít-xơ', detail: 'Người anh hùng trí tuệ, nhẫn nại, giàu tình yêu quê hương và gia đình.' },
        { type: 'character', label: 'Pê-nê-lốp', detail: 'Người vợ thông minh, thận trọng và thủy chung son sắt suốt 20 năm chờ chồng.' },
        { type: 'event', label: 'Phép thử chiếc giường gốc ô-liu', detail: 'Đỉnh cao tâm lý kịch tính chứng minh sự đồng điệu tuyệt vời về trí tuệ của hai vợ chồng.' },
      ],
    },
    {
      id: 12, gradeLevel: 10, textbookVolume: 'SGK Ngữ văn 10 — Tập 1', weekInfo: 'Tuần 9 · Trang 82',
      genreId: 5, topicId: 14, curriculumTrack: 'Đọc hiểu', era: 'Văn học dân gian Việt Nam',
      title: 'Ca dao than thân, yêu thương tình nghĩa', author: 'Ca dao dân gian Việt Nam',
      coverImage: IMG.lotus,
      theme: 'Tiếng nói xót xa cho thân phận người phụ nữ và vẻ đẹp thủy chung nghĩa tình của nhân dân',
      summary: 'Chùm bài ca dao lục bát bất hủ cất lên tiếng hát thương thân ("Thân em như tấm lụa đào", "Thân em như củ ấu gai") cùng lời hẹn ước ân tình sâu nặng ("Khăn thương nhớ ai", "Muối ba năm muối đang còn mặn").',
      featuredQuote: { text: 'Thân em như tấm lụa đào\nPhất phơ giữa chợ biết vào tay ai.\n...\nMuối ba năm muối đang còn mặn,\nGừng chín tháng gừng hãy còn cay.\nĐôi ta nghĩa nặng tình dày,\nCó xa nhau đi nữa cũng ba vạn sáu ngàn ngày mới xa.', source: 'Ca dao Việt Nam' },
      content: 'Thân em như tấm lụa đào,\nPhất phơ giữa chợ biết vào tay ai.\n\nThân em như củ ấu gai,\nRuột trong thì trắng, vỏ ngoài thì đen.\nAi ơi nếm thử mà xem,\nNếm ra mới biết rằng em ngọt bùi.\n\nKhăn thương nhớ ai,\nKhăn rơi xuống đất.\nKhăn thương nhớ ai,\nKhăn vắt lên vai...\nĐèn thương nhớ ai,\nMà đèn không tắt.\nMắt thương nhớ ai,\nMắt ngủ không yên.\n\nMuối ba năm muối đang còn mặn,\nGừng chín tháng gừng hãy còn cay.\nĐôi ta nghĩa nặng tình dày,\nCó xa nhau đi nữa cũng ba vạn sáu ngàn ngày mới xa.',
      map: [
        { type: 'event', label: 'Mô-típ "Thân em..."', detail: 'Tự ý thức về vẻ đẹp phẩm giá thanh cao nhưng xót xa cho số phận phụ thuộc giữa xã hội cũ.' },
        { type: 'event', label: 'Biểu tượng Khăn — Đèn — Mắt', detail: 'Nghệ thuật nhân hóa, điệp cấu trúc diễn tả nỗi nhớ thương da diết, thao thức.' },
        { type: 'relation', label: 'Muối mặn — Gừng cay', detail: 'Triết lý sống thủy chung son sắt, bền bỉ theo năm tháng của người lao động Việt Nam.' },
      ],
    },
    {
      id: 13, gradeLevel: 10, textbookVolume: 'SGK Ngữ văn 10 — Tập 1', weekInfo: 'Tuần 13 · Trang 115',
      genreId: 2, topicId: 9, curriculumTrack: 'Đọc hiểu', era: 'Văn học trung đại (Thời Trần)',
      title: 'Tỏ lòng (Thuật hoài)', author: 'Phạm Ngũ Lão',
      coverImage: IMG.scroll,
      theme: 'Hào khí Đông A ngút trời và chí làm trai đền nợ nước thời Trần',
      summary: 'Bài thơ thất ngôn tứ tuyệt chữ Hán cô đọng bậc nhất khắc họa tầm vóc kỳ vĩ của trang nam nhi cầm giáo giữ non sông và nỗi thẹn cao cả trước món nợ công danh với đất nước.',
      featuredQuote: { text: 'Múa giáo non sông trải mấy thu,\nBa quân khí mạnh nuốt trôi trâu.', source: 'Phạm Ngũ Lão — Tỏ lòng (Bản dịch Bùi Văn Nguyên)' },
      content: 'Phiên âm:\nHoành sóc giang sơn kháp kỉ thu,\nTam quân tì hổ khí thôn ngưu.\nNam nhi vị liễu công danh trái,\nTu thính nhân gian thuyết Vũ hầu.\n\nDịch thơ:\nMúa giáo non sông trải mấy thu,\nBa quân khí mạnh nuốt trôi trâu.\nCông danh nam tử còn vương nợ,\nLuống thẹn tai nghe chuyện Vũ hầu.',
      map: [
        { type: 'character', label: 'Hình tượng Tráng sĩ thời Trần', detail: 'Tư thế "cắp ngang ngọn giáo" lồng lộng giữa chiều rộng giang sơn và chiều dài lịch sử.' },
        { type: 'event', label: 'Sức mạnh "Ba quân khí mạnh nuốt trôi trâu"', detail: 'Khí thế hào hùng bách chiến bách thắng của quân đội nhà Trần (Hào khí Đông A).' },
        { type: 'relation', label: 'Nỗi "thẹn" cao cả trước Gia Cát Lượng', detail: 'Nhân cách lớn luôn khao khát cống hiến trọn vẹn tài trí để đền nợ nước.' },
      ],
    },
    {
      id: 14, gradeLevel: 10, textbookVolume: 'SGK Ngữ văn 10 — Tập 1', weekInfo: 'Tuần 13 · Trang 117',
      genreId: 2, topicId: 9, curriculumTrack: 'Soạn bài', era: 'Văn học trung đại (Thế kỉ XV)',
      title: 'Cảnh ngày hè (Bảo kính cảnh giới — bài 43)', author: 'Nguyễn Trãi',
      coverImage: IMG.lotus,
      theme: 'Tâm hồn yêu thiên nhiên tha thiết và tấm lòng ưu ái vì dân giàu đẹp của Nguyễn Trãi',
      summary: 'Bài thơ Nôm Đường luật xen câu lục ngôn độc đáo vẽ bức tranh mùa hè rực rỡ sắc màu, âm thanh căng tràn sức sống, từ đó kết đọng ước nguyện "Dân giàu đủ khắp đòi phương".',
      featuredQuote: { text: 'Dẽ có Ngu cầm đàn một tiếng,\nDân giàu đủ khắp đòi phương.', source: 'Nguyễn Trãi — Cảnh ngày hè' },
      content: 'Rồi hóng mát thuở ngày trường,\nHòe lục đùn đùn tán rợp giương.\nThạch lựu hiên còn phun thức đỏ,\nHồng liên trì đã tiễn mùi hương.\nLao xao chợ cá làng ngư phủ,\nDắng dỏi cầm ve lầu tịch dương.\nDẽ có Ngu cầm đàn một tiếng,\nDân giàu đủ khắp đòi phương.',
      map: [
        { type: 'event', label: 'Bức tranh thiên nhiên hè căng tràn nhựa sống', detail: 'Động từ mạnh "đùn đùn", "giương", "phun", "tiễn" cùng sắc xanh hòe, đỏ lựu, hồng sen rực rỡ.' },
        { type: 'event', label: 'Âm thanh cuộc sống bình yên', detail: 'Tiếng "lao xao chợ cá", "dắng dỏi cầm ve" hòa nhịp giữa buổi chiều tà.' },
        { type: 'relation', label: 'Ước nguyện "Dân giàu đủ khắp đòi phương"', detail: 'Dù lui về ở ẩn, trái tim Ức Trai vẫn luôn đập nhịp yêu nước thương dân tha thiết.' },
      ],
    },
    {
      id: 15, gradeLevel: 10, textbookVolume: 'SGK Ngữ văn 10 — Tập 1', weekInfo: 'Tuần 14 · Trang 128',
      genreId: 2, topicId: 9, curriculumTrack: 'Đọc hiểu', era: 'Văn học trung đại (Thế kỉ XVI)',
      title: 'Nhàn', author: 'Nguyễn Bỉnh Khiêm',
      coverImage: IMG.lotus,
      theme: 'Triết lý sống thanh cao, hòa hợp tự nhiên và giữ cốt cách trong sạch của nhà Nho ẩn dật',
      summary: 'Từ bỏ chốn quan trường bon chen, Trạng Trình Nguyễn Bỉnh Khiêm chọn lối sống điền viên thanh đạm, tự trào "ta dại" mà kỳ thực là sự tỉnh táo sáng suốt bậc nhất về danh lợi ở đời.',
      featuredQuote: { text: 'Ta dại, ta tìm nơi vắng vẻ,\nNgười khôn, người đến chốn lao xao.', source: 'Nguyễn Bỉnh Khiêm — Nhàn' },
      content: 'Một mai, một cuốc, một cần câu,\nThơ thẩn dầu ai vui thú nào.\nTa dại, ta tìm nơi vắng vẻ,\nNgười khôn, người đến chốn lao xao.\nThu ăn măng trúc, đông ăn giá,\nXuân tắm hồ sen, hạ tắm ao.\nRượu, đến cội cây, ta sẽ uống,\nNhìn xem phú quý tựa chiêm bao.',
      map: [
        { type: 'event', label: 'Cuộc sống điền viên thanh đạm', detail: 'Số từ "Một mai, một cuốc, một cần câu" cùng bốn mùa ăn măng trúc, tắm hồ sen an nhiên.' },
        { type: 'relation', label: 'Nghịch lý "Ta dại — Người khôn"', detail: 'Phép đối ý vị thâm trầm: coi thường công danh phù phiếm, chọn thanh thản giữ nhân cách.' },
        { type: 'event', label: 'Triết lý "Phú quý tựa chiêm bao"', detail: 'Cái nhìn siêu thoát, sâu sắc của bậc trí giả trước vòng xoáy danh lợi.' },
      ],
    },
    {
      id: 16, gradeLevel: 10, textbookVolume: 'SGK Ngữ văn 10 — Tập 1', weekInfo: 'Tuần 14 · Trang 131',
      genreId: 2, topicId: 9, curriculumTrack: 'Đọc hiểu', era: 'Văn học trung đại (Thế kỉ XVIII–XIX)',
      title: 'Đọc Tiểu Thanh kí (Độc Tiểu Thanh kí)', author: 'Nguyễn Du',
      coverImage: IMG.window,
      theme: 'Nỗi xót thương cho tài hoa bạc mệnh và niềm khao khát tri âm vượt thời gian',
      summary: 'Đọc tập thơ còn sót lại của nàng Tiểu Thanh tài sắc bạc mệnh nơi Tây Hồ, Nguyễn Du cất tiếng khóc cho nỗi oan khiên của khách văn chương và tự hỏi ba trăm năm sau ai người khóc Tố Như.',
      featuredQuote: { text: 'Bất tri tam bách dư niên hậu,\nThiên hạ hà nhân khấp Tố Như?', source: 'Nguyễn Du — Độc Tiểu Thanh kí' },
      content: 'Tây Hồ hoa uyển tẫn thành khư,\nĐộc điếu song tiền nhất chỉ thư.\nChi phấn hữu thần liên tử hậu,\nVăn chương vô mệnh lụy phần dư.\nCổ kim hận sự thiên nan vấn,\nPhong vận kì oan ngã tự cư.\nBất tri tam bách dư niên hậu,\nThiên hạ hà nhân khấp Tố Như?\n\n(Dịch thơ Vũ Tam Tập: Chẳng biết ba trăm năm lẻ nữa / Người đời ai khóc Tố Như chăng?)',
      map: [
        { type: 'character', label: 'Tiểu Thanh — Nỗi oan tài sắc', detail: 'Người con gái tài hoa bị vùi dập, tập thơ bị đốt chỉ còn lại vài tờ giấy tàn.' },
        { type: 'character', label: 'Tố Như (Nguyễn Du)', detail: 'Tự nhận mình cùng hội cùng thuyền với những kiếp tài hoa chịu nỗi oan lạ lùng.' },
        { type: 'relation', label: 'Câu hỏi gửi hậu thế 300 năm sau', detail: 'Tiếng lòng cô đơn và khát khao tri âm vượt qua giới hạn thời gian — đỉnh cao nhân đạo chủ nghĩa.' },
      ],
    },
    {
      id: 17, gradeLevel: 10, textbookVolume: 'SGK Ngữ văn 10 — Tập 1', weekInfo: 'Tuần 15 · Trang 143',
      genreId: 2, topicId: 10, curriculumTrack: 'Đọc hiểu', era: 'Thơ Đường (Trung Quốc)',
      title: 'Tại lầu Hoàng Hạc tiễn Mạnh Hạo Nhiên đi Quảng Lăng', author: 'Lý Bạch',
      coverImage: IMG.river,
      theme: 'Tình bạn tri kỉ sâu nặng, thanh cao giữa không gian sông nước mênh mông',
      summary: 'Kiệt tác thơ Đường thất ngôn tứ tuyệt tả cảnh tiễn bạn mùa hoa khói tháng ba nơi lầu Hoàng Hạc, để lại dư âm sâu lắng qua ánh mắt dõi theo cánh buồm lẻ bóng hòa vào bầu trời xanh thẳm.',
      featuredQuote: { text: 'Cánh buồm đã khuất bầu không,\nTrông theo chỉ thấy dòng sông bên trời.', source: 'Lý Bạch (Ngô Tất Tố dịch)' },
      content: 'Cố nhân tây từ Hoàng Hạc lâu,\nYên hoa tam nguyệt há Dương Châu.\nCô phàm viễn ảnh bích không tận,\nDuy kiến Trường Giang thiên tế lưu.\n\nDịch thơ:\nBạn từ lầu Hạc lên đường,\nGiữa mùa hoa khói Châu Dương xuôi dòng.\nCánh buồm đã khuất bầu không,\nTrông theo chỉ thấy dòng sông bên trời.',
      map: [
        { type: 'event', label: 'Tiễn bạn mùa "yên hoa tam nguyệt"', detail: 'Không gian lộng lẫy (lầu Hoàng Hạc, hoa khói tháng ba, Dương Châu) gợi cảm xúc lưu luyến.' },
        { type: 'relation', label: 'Cánh buồm lẻ — Dòng Trường Giang', detail: 'Lấy cảnh tả tình: cánh buồm khuất dần mà ánh mắt người ở lại vẫn dõi theo dòng sông vô tận.' },
      ],
    },
    {
      id: 18, gradeLevel: 10, textbookVolume: 'SGK Ngữ văn 10 — Tập 1', weekInfo: 'Tuần 16 · Trang 145',
      genreId: 2, topicId: 10, curriculumTrack: 'Đọc hiểu', era: 'Thơ Đường (Trung Quốc)',
      title: 'Cảm xúc mùa thu (Thu hứng — bài 1)', author: 'Đỗ Phủ',
      coverImage: IMG.window,
      theme: 'Cảnh thu tiêu điều hùng vĩ và nỗi lòng nhớ quê, ưu thời mẫn thế của Thi thánh Đỗ Phủ',
      summary: 'Bài thơ thất ngôn bát cú mẫu mực bậc nhất của Đường thi: bốn câu đầu vẽ bức tranh thu dữ dội vùng rừng phong Vu Giáp, bốn câu sau kết tụ nỗi sầu ly hương qua khóm cúc nở hai lần lệ và tiếng chày đập áo chiều thu.',
      featuredQuote: { text: 'Khóm cúc tuôn thêm dòng lệ cũ,\nCon thuyền buộc chặt mối tình nhà.', source: 'Đỗ Phủ — Thu hứng (Nguyễn Công Trứ dịch)' },
      content: 'Ngọc lộ điêu thương phong thụ lâm,\nVu sơn, Vu giáp khí tiêu sâm.\nGiang gian ba lãng kiêm thiên dũng,\nTái thượng phong vân tiếp địa âm.\nTùng cúc lưỡng khai tha nhật lệ,\nCô chu nhất hệ cố viên tâm.\nHàn y xứ xứ thôi đao xích,\nBạch Đế thành cao cấp mộ châm.',
      map: [
        { type: 'event', label: 'Bức tranh thu Vu Giáp tiêu điều hùng vĩ', detail: 'Sương trắng làm tiêu điều rừng phong, sóng vọt tận trời, mây sa sát đất.' },
        { type: 'relation', label: 'Tùng cúc — Cô chu (Tình cảnh ly hương)', detail: 'Hai lần hoa cúc nở gợi dòng lệ nhớ quê; con thuyền lẻ loi buộc chặt nỗi niềm cố hương.' },
      ],
    },

    /* ===================== NGỮ VĂN 10 — TẬP 2 ===================== */
    {
      id: 19, gradeLevel: 10, textbookVolume: 'SGK Ngữ văn 10 — Tập 2', weekInfo: 'Tuần 19 · Trang 3',
      genreId: 4, topicId: 4, curriculumTrack: 'Đọc hiểu', era: 'Văn học trung đại (Thời Trần)',
      title: 'Phú sông Bạch Đằng (Bạch Đằng giang phú)', author: 'Trương Hán Siêu',
      coverImage: IMG.river,
      theme: 'Niềm tự hào trước chiến công lịch sử Bạch Đằng và chân lý "nhân kiệt" làm nên đất nước',
      summary: 'Đỉnh cao nghệ thuật thể phú trung đại: qua cuộc đối thoại giữa nhân vật "Khách" và các bô lão bên bờ sông Bạch Đằng lịch sử, tác giả tôn vinh chiến thắng của Ngô Quyền, Trần Quốc Tuấn và khẳng định tài đức con người là yếu tố quyết định.',
      featuredQuote: { text: 'Giặc tan muôn thuở thanh bình,\nBởi đâu đất hiểm, cốt mình đức cao.', source: 'Trương Hán Siêu — Phú sông Bạch Đằng' },
      content: 'Khách có kẻ giương buồm giong gió, lướt bể chơi trăng, qua cửa Đại Than, ngược bến Đông Triều, đến sông Bạch Đằng mà dừng chèo ngắm cảnh. Bát ngát sóng kình muôn dặm, thướt tha đuôi trĩ một màu. Nước trời một sắc, phong cảnh ba thu.\n\nCác bô lão bên sông kể lại chiến công hiển hách thuở Trùng Hưng: thuyền bè muôn đội, tinh kì phấp phới, hùng hổ sáu quân, giáo gươm sáng chói. Để rồi khúc ca kết vang lên chân lý muôn đời: "Sông Đằng một dải dài ghê / Luồng to sóng lớn dồn về biển Đông / Những người bất nghĩa tiêu vong / Nghìn thu chỉ có anh hùng lưu danh!"',
      map: [
        { type: 'character', label: 'Nhân vật Khách', detail: 'Tâm hồn phóng khoáng, giàu cảm xúc hoài cổ, vừa tự hào vừa bùi ngùi trước dấu tích lịch sử.' },
        { type: 'character', label: 'Các bô lão bên sông', detail: 'Nhân chứng lịch sử kể lại hào khí Bạch Đằng với giọng điệu sảng khoái, tự hào.' },
        { type: 'relation', label: 'Chân lý "Bởi đâu đất hiểm, cốt mình đức cao"', detail: 'Khẳng định nhân tố quyết định chiến thắng không chỉ là địa linh mà cốt ở nhân kiệt và chính nghĩa.' },
      ],
    },
    {
      id: 20, gradeLevel: 10, textbookVolume: 'SGK Ngữ văn 10 — Tập 2', weekInfo: 'Tuần 24 · Trang 55',
      genreId: 1, topicId: 11, curriculumTrack: 'Soạn bài', era: 'Văn học trung đại (Thế kỉ XVI)',
      title: 'Chuyện chức phán sự đền Tản Viên', author: 'Nguyễn Dữ (Truyền kì mạn lục)',
      coverImage: IMG.chess,
      theme: 'Khí phách cương trực diệt trừ gian tà của kẻ sĩ Việt Nam',
      summary: 'Truyện truyền kì hấp dẫn kể về Ngô Tử Văn tính tình cương trực dám đốt ngôi đền tà của tên tướng giặc phương Bắc, bản lĩnh đối chất thắng lợi trước Minh Ti và được phong chức Phán sự đền Tản Viên.',
      featuredQuote: { text: 'Ngô Soạn này là một kẻ sĩ ngay thẳng ở trần gian, có tội lỗi gì xin bảo cho, không nên bắt phải chết một cách oan uổng.', source: 'Nguyễn Dữ — Chuyện chức phán sự đền Tản Viên' },
      content: 'Ngô Tử Văn tên là Soạn, người huyện Yên Dũng, đất Lạng Giang. Chàng vốn khảng khái, nóng nảy, thấy sự tà gian thì không thể chịu được. Trong làng có ngôi đền thiêng bị hồn tên tướng giặc họ Thôi cướp chỗ quấy nhiễu dân lành. Tử Văn bèn tắm gội sạch sẽ, khấn trời rồi châm lửa đốt đền.\n\nĐêm ấy chàng lên cơn sốt mê man, bị quỷ sứ bắt xuống Minh Ti đối chất với tên hung thần. Trước Diêm Vương uy nghiêm, Tử Văn không hề run sợ mà đấu tranh bằng lời lẽ cứng cỏi, vạch trần tội ác giả mạo của tên giặc. Sự thật sáng tỏ, Thổ công được phục chức, kẻ gian bị trừng trị còn Tử Văn sống lại và sau được tiến cử giữ chức Phán sự đền Tản Viên coi việc công lý.',
      map: [
        { type: 'character', label: 'Ngô Tử Văn', detail: 'Kẻ sĩ cương trực, dũng cảm, đấu tranh đến cùng bảo vệ lẽ phải và dân lành.' },
        { type: 'character', label: 'Hồn tướng giặc họ Thôi', detail: 'Biểu tượng cho cái ác tham lam, xảo trá và thói gian tà đội lốt thần linh.' },
        { type: 'event', label: 'Hành động đốt đền & Phiên tòa Minh Ti', detail: 'Cao trào kịch tính khẳng định bản lĩnh chính nghĩa luôn thắng gian tà.' },
      ],
    },
    {
      id: 21, gradeLevel: 10, textbookVolume: 'SGK Ngữ văn 10 — Tập 2', weekInfo: 'Tuần 27 · Trang 86',
      genreId: 2, topicId: 7, curriculumTrack: 'Đọc hiểu', era: 'Văn học trung đại (Thế kỉ XVIII)',
      title: 'Tình cảnh lẻ loi của người chinh phụ (trích Chinh phụ ngâm)', author: 'Đặng Trần Côn — Bản dịch Đoàn Thị Điểm',
      coverImage: IMG.window,
      theme: 'Nỗi cô đơn khắc khoải và khát vọng hạnh phúc lứa đôi giữa thời chiến tranh phong kiến',
      summary: 'Đoạn trích song thất lục bát tuyệt bút miêu tả tâm trạng bồn chồn, cô quạnh đến cùng cực của người vợ có chồng ra trận qua từng bước đi ngoài hiên vắng, ngọn đèn khuya, tiếng gà gáy và hương trầm thao thức.',
      featuredQuote: { text: 'Đèn có biết dường bằng chẳng biết,\nLòng thiếp riêng bi thiết mà thôi.', source: 'Chinh phụ ngâm — Tình cảnh lẻ loi của người chinh phụ' },
      content: 'Dạo hiên vắng thầm gieo từng bước,\nNgồi rèm thưa rủ thác đòi phen.\nNgoài rèm thước chẳng mách tin,\nTrong rèm, dường đã có đèn biết chăng?\nĐèn có biết dường bằng chẳng biết,\nLòng thiếp riêng bi thiết mà thôi.\nBuồn rầu nói chẳng nên lời,\nHoa đèn kia với bóng người khá thương!\nGà eo óc gáy sương năm trống,\nHòe phất phơ rủ bóng bốn bên.\nKhắc giờ đằng đẵng như niên,\nMối sầu dằng dặc tựa miền biển xa.',
      map: [
        { type: 'event', label: 'Hành động lặp lại cô độc', detail: 'Dạo hiên vắng, cuốn rồi lại thả rèm thưa — biểu hiện tâm trạng bồn chồn, ngóng đợi vô vọng.' },
        { type: 'event', label: 'Đối diện ngọn đèn khuya', detail: 'Ngoại cảnh ngọn đèn le lói soi chiếu sự trơ trọi, "hoa đèn kia với bóng người khá thương".' },
        { type: 'relation', label: 'Khát vọng hạnh phúc bình dị', detail: 'Tiếng nói nhân đạo phản kháng chiến tranh phi nghĩa chia cắt lứa đôi.' },
      ],
    },
    {
      id: 22, gradeLevel: 10, textbookVolume: 'SGK Ngữ văn 10 — Tập 2', weekInfo: 'Tuần 29 · Trang 103',
      genreId: 2, topicId: 7, curriculumTrack: 'Nghị luận văn học', era: 'Văn học trung đại (Đầu thế kỉ XIX)',
      title: 'Trao duyên (trích Truyện Kiều)', author: 'Nguyễn Du',
      coverImage: IMG.scroll,
      theme: 'Bi kịch tình yêu tan vỡ và đức hy sinh cao đẹp, đầy giằng xé của Thúy Kiều',
      summary: 'Đỉnh cao nghệ thuật miêu tả nội tâm trong Truyện Kiều: đêm trước ngày theo Mã Giám Sinh bán mình chuộc cha, Thúy Kiều nén đau nhờ em gái Thúy Vân thay mình nối duyên cùng Kim Trọng — càng trao kỷ vật càng xé lòng nuối tiếc.',
      featuredQuote: { text: 'Cậy em, em có chịu lời,\nNgồi lên cho chị lạy rồi sẽ thưa.', source: 'Nguyễn Du — Truyện Kiều (Trao duyên)' },
      content: 'Cậy em, em có chịu lời,\nNgồi lên cho chị lạy rồi sẽ thưa.\nGiữa đường đứt gánh tương tư,\nKeo loan chắp mối tơ thừa mặc em.\nKể từ khi gặp chàng Kim,\nKhi ngày quạt ước, khi đêm chén thề.\nSự đâu sóng gió bất kì,\nHiếu tình khôn lẽ hai bề vẹn hai.\n...\nChiếc vành với bức tờ mây,\nDuyên này thì giữ, vật này của chung.\nDù em nên vợ nên chồng,\nXót người mệnh bạc ắt lòng chẳng quên.\n...\nBây giờ trâm gãy bình tan,\nKể làm sao xiết muôn vàn ái ân!\nTrăm nghìn gửi lạy tình quân,\nTơ duyên ngắn ngủi có ngần ấy thôi!\nPhận sao phận bạc như vôi,\nĐã đành nước chảy hoa trôi lỡ làng.\nÔi Kim Lang! Hỡi Kim Lang!\nThôi thôi thiếp đã phụ chàng từ đây!',
      map: [
        { type: 'character', label: 'Thúy Kiều', detail: 'Người con gái tài sắc, hiếu thảo, chấp nhận hy sinh tình yêu đầu đời nhưng trái tim vẫn rỉ máu.' },
        { type: 'event', label: 'Lời cậy nhờ trang trọng (12 câu đầu)', detail: 'Từ "cậy", "chịu lời", "lạy" đảo ngược vai vế chị — em để gửi gắm trọng trách thiêng liêng.' },
        { type: 'event', label: 'Trao kỷ vật & Giằng xé nội tâm', detail: '"Duyên này thì giữ, vật này của chung" — lý trí trao đi nhưng trái tim không nỡ dứt bỏ.' },
        { type: 'relation', label: 'Tiếng gọi đau đớn "Ôi Kim Lang!"', detail: 'Đỉnh điểm bi kịch khi Kiều quên cả em gái, chuyển sang độc thoại hướng về người yêu rồi ngất đi.' },
      ],
      compare: { style: 'Thơ lục bát tinh diệu, ngôn ngữ giàu tính biểu cảm, miêu tả diễn biến tâm lý tinh vi bậc nhất.', realism: 'Phản ánh thế lực đồng tiền và gia biến phong kiến chà đạp quyền tự do yêu đương.', humanism: 'Cảm thương sâu sắc nỗi đau đớn của người phụ nữ và trân trọng tấm lòng hiếu nghĩa, thủy chung.', symbol: 'Chiếc vành · Bức tờ mây · Phím đàn · Mảnh hương nguyền.' },
    },
    {
      id: 23, gradeLevel: 10, textbookVolume: 'SGK Ngữ văn 10 — Tập 2', weekInfo: 'Tuần 30 · Trang 112',
      genreId: 2, topicId: 9, curriculumTrack: 'Đọc hiểu', era: 'Văn học trung đại (Đầu thế kỉ XIX)',
      title: 'Chí khí anh hùng (trích Truyện Kiều)', author: 'Nguyễn Du',
      coverImage: IMG.fire,
      theme: 'Lý tưởng anh hùng tung hoành tự do và ước mơ công lý của Nguyễn Du qua Từ Hải',
      summary: 'Khắc họa cuộc chia tay đầy khí phách giữa Từ Hải và Thúy Kiều sau nửa năm hương lửa: Từ Hải rũ bỏ cảnh êm ấm thường tình để lên đường gây dựng sự nghiệp lớn, coi Kiều là bậc tri kỉ.',
      featuredQuote: { text: 'Quyết lời dứt áo ra đi,\nGió mây bằng đã đến kì dặm khơi.', source: 'Nguyễn Du — Truyện Kiều (Chí khí anh hùng)' },
      content: 'Nửa năm hương lửa đương nồng,\nTrượng phu thoắt đã động lòng bốn phương.\nTrông vời trời bể mênh mang,\nThanh gươm yên ngựa lên đường thẳng rong.\nNàng rằng: "Phận gái chữ tòng,\nChàng đi thiếp cũng một lòng xin đi."\nTừ rằng: "Tâm phúc tương tri,\nSao chưa thoát khỏi nữ nhi thường tình?\nBao giờ mười vạn tinh binh,\nTiếng chiêng dậy đất, bóng tinh rợp đường.\nLàm cho rõ mặt phi thường,\nBấy giờ ta sẽ rước nàng nghi gia."\n...\nQuyết lời dứt áo ra đi,\nGió mây bằng đã đến kì dặm khơi.',
      map: [
        { type: 'character', label: 'Từ Hải', detail: 'Hình tượng anh hùng vũ trụ được bút pháp ước lệ lý tưởng hóa, khao khát tự do và công lý.' },
        { type: 'event', label: 'Cuộc đối thoại chia ly', detail: 'Từ Hải gọi Kiều là "tâm phúc tương tri", khẳng định niềm tin sắt đá vào sự nghiệp lẫy lừng.' },
        { type: 'relation', label: 'Hình tượng Chim bằng cưỡi gió mây', detail: 'Khát vọng vượt thoát khỏi xã hội phong kiến tù túng của chính Nguyễn Du.' },
      ],
    },

    /* ===================== NGỮ VĂN 11 — TẬP 1 ===================== */
    {
      id: 24, gradeLevel: 11, textbookVolume: 'SGK Ngữ văn 11 — Tập 1', weekInfo: 'Tuần 1 · Trang 3',
      genreId: 6, topicId: 13, curriculumTrack: 'Soạn bài', era: 'Văn học trung đại (Cuối thế kỉ XVIII)',
      title: 'Vào phủ chúa Trịnh (trích Thượng kinh kí sự)', author: 'Lê Hữu Trác',
      coverImage: IMG.dawn,
      theme: 'Bức tranh xa hoa mà thiếu sinh khí nơi phủ chúa Trịnh và nhân cách thanh cao của Hải Thượng Lãn Ông',
      summary: 'Hải Thượng Lãn Ông ghi lại sinh động chuyến vào kinh đô Thăng Long chữa bệnh cho Thế tử Trịnh Cán: phơi bày cuộc sống vương giả cực độ nhưng tù túng, đồng thời bộc lộ lương tâm thầy thuốc và thái độ khinh thường danh lợi.',
      featuredQuote: { text: 'Ta nghe nói người ta vì công danh mà tìm đến, còn ta chỉ muốn giữ lấy tấm lòng thanh thản nơi núi rừng.', source: 'Lê Hữu Trác — Thượng kinh kí sự (Vào phủ chúa Trịnh)' },
      content: 'Tôi đi qua mấy lần cửa lớn, thấy vệ sĩ canh gác nghiêm ngặt, vườn hoa cây quý rợp bóng, lầu son gác tía chạm trổ tinh vi. Đến nơi ở của Thế tử, rèm gấm trướng là tầng tầng lớp lớp, mùi hương trầm phảng phất nhưng không khí ẩm thấp, thiếu ánh mặt trời.\n\nBắt mạch cho Thế tử Trịnh Cán mới năm sáu tuổi, tôi nhận ra bệnh do ở chốn màn che trướng phủ, ăn uống quá bổ mà sinh ốm yếu. Lòng tôi ngổn ngang: kê thuốc công phạt mạnh e trái ý bề trên, mà kê thuốc nhẹ sợ mang tiếng cầu lợi. Cuối cùng, lương tâm người thầy thuốc chiến thắng, tôi dâng đơn thuốc đúng bệnh rồi xin cáo từ trở về quê.',
      map: [
        { type: 'character', label: 'Lê Hữu Trác (Hải Thượng Lãn Ông)', detail: 'Danh y tài đức, trung thực, giàu lương tâm nghề nghiệp và không màng phú quý.' },
        { type: 'event', label: 'Quang cảnh phủ chúa uy nghi xa hoa', detail: 'Tả thực tỉ mỉ cảnh gấm vóc, mâm vàng chén ngọc phô trương quyền uy tột bậc.' },
        { type: 'relation', label: 'Xung đột lương tâm khi kê đơn', detail: 'Khẳng định y đức và bản lĩnh kẻ sĩ trung thực trước quyền lực.' },
      ],
    },
    {
      id: 25, gradeLevel: 11, textbookVolume: 'SGK Ngữ văn 11 — Tập 1', weekInfo: 'Tuần 2 · Trang 18',
      genreId: 2, topicId: 7, curriculumTrack: 'Đọc hiểu', era: 'Văn học trung đại (Cuối thế kỉ XVIII)',
      title: 'Tự tình (bài II)', author: 'Hồ Xuân Hương',
      coverImage: IMG.window,
      theme: 'Nỗi bi phẫn trước duyên phận hẩm hiu và khát vọng hạnh phúc mạnh mẽ của người phụ nữ',
      summary: 'Kiệt tác thơ Nôm của "Bà chúa thơ Nôm" diễn tả nỗi cô đơn trong đêm khuya thanh vắng, thái độ phẫn uất vươn lên chống lại số phận ("Xiên ngang mặt đất, rêu từng đám / Đâm toạc chân mây, đá mấy hòn") và nỗi ngao ngán cảnh làm lẽ.',
      featuredQuote: { text: 'Xiên ngang mặt đất, rêu từng đám,\nĐâm toạc chân mây, đá mấy hòn.', source: 'Hồ Xuân Hương — Tự tình (bài II)' },
      content: 'Đêm khuya văng vẳng trống canh dồn,\nTrơ cái hồng nhan với nước non.\nChén rượu hương đưa say lại tỉnh,\nVầng trăng bóng xế khuyết chưa tròn.\nXiên ngang mặt đất, rêu từng đám,\nĐâm toạc chân mây, đá mấy hòn.\nNgán nỗi xuân đi xuân lại lại,\nMảnh tình san sẻ tí con con!',
      map: [
        { type: 'event', label: 'Nỗi cô đơn "Trơ cái hồng nhan"', detail: 'Đảo ngữ "Trơ" đặt đầu câu cùng vầng trăng khuyết gợi nỗi tủi hổ, bẽ bàng trước thời gian.' },
        { type: 'event', label: 'Sức phản kháng "Xiên ngang — Đâm toạc"', detail: 'Thiên nhiên nhỏ bé như rêu, đá bứt phá mạnh mẽ — biểu tượng bản lĩnh không chịu khuất phục.' },
        { type: 'relation', label: 'Bi kịch "Mảnh tình san sẻ tí con con"', detail: 'Nghệ thuật tăng tiến nghịch hướng tố cáo chế độ đa thê bất công với người phụ nữ.' },
      ],
    },
    {
      id: 26, gradeLevel: 11, textbookVolume: 'SGK Ngữ văn 11 — Tập 1', weekInfo: 'Tuần 2 · Trang 21',
      genreId: 2, topicId: 10, curriculumTrack: 'Đọc hiểu', era: 'Văn học trung đại (Cuối thế kỉ XIX)',
      title: 'Câu cá mùa thu (Thu điếu)', author: 'Nguyễn Khuyến',
      coverImage: IMG.lotus,
      theme: 'Vẻ đẹp điển hình của mùa thu làng cảnh đồng bằng Bắc Bộ và tâm sự yêu nước thầm kín',
      summary: 'Bài thơ "điển hình hơn cả cho mùa thu của làng cảnh Việt Nam" (Xuân Diệu): sắc xanh trong veo, vần "eo" độc đáo, nghệ thuật lấy động tả tĩnh tinh vi và dáng ngồi câu cá trầm tư của cụ Tam Nguyên Yên Đổ.',
      featuredQuote: { text: 'Tầng mây lơ lửng trời xanh ngắt,\nNgõ trúc quanh co khách vắng teo.', source: 'Nguyễn Khuyến — Câu cá mùa thu' },
      content: 'Ao thu lạnh lẽo nước trong veo,\nMột chiếc thuyền câu bé tẻo teo.\nSóng biếc theo làn hơi gợn tí,\nLá vàng trước gió khẽ đưa vèo.\nTầng mây lơ lửng trời xanh ngắt,\nNgõ trúc quanh co khách vắng teo.\nTựa gối, buông cần lâu chẳng được,\nCá đâu đớp động dưới chân bèo.',
      map: [
        { type: 'event', label: 'Điểm nhìn không gian thu mở rộng', detail: 'Từ chiếc thuyền câu bé tẻo teo nhìn ra mặt ao, lên bầu trời xanh ngắt, vào ngõ trúc vắng teo.' },
        { type: 'event', label: 'Thủ pháp Lấy động tả tĩnh', detail: 'Tiếng "cá đâu đớp động dưới chân bèo" càng khắc sâu sự yên ắng tuyệt đối của làng quê.' },
        { type: 'relation', label: 'Tâm thế "Tựa gối, buông cần"', detail: 'Không cốt ở câu cá mà thả hồn vào mùa thu quê hương cùng nỗi ưu tư thời cuộc thầm lặng.' },
      ],
    },
    {
      id: 27, gradeLevel: 11, textbookVolume: 'SGK Ngữ văn 11 — Tập 1', weekInfo: 'Tuần 3 · Trang 29',
      genreId: 2, topicId: 7, curriculumTrack: 'Đọc hiểu', era: 'Văn học trung đại (Cuối thế kỉ XIX)',
      title: 'Thương vợ', author: 'Trần Tế Xương',
      coverImage: IMG.kiln,
      theme: 'Hình ảnh người vợ tảo tần đức hạnh và tình thương vợ chân thành, giàu tự trào của Tú Xương',
      summary: 'Một trong những bài thơ hay nhất viết về người vợ trong văn học Việt Nam: bà Tú hiện lên tần tảo "lặn lội thân cò" nuôi năm con với một chồng, còn ông Tú tự trách mình bằng nụ cười trào phúng chua xót.',
      featuredQuote: { text: 'Lặn lội thân cò khi quãng vắng,\nEo sèo mặt nước buổi đò đông.', source: 'Trần Tế Xương — Thương vợ' },
      content: 'Quanh năm buôn bán ở mom sông,\nNuôi đủ năm con với một chồng.\nLặn lội thân cò khi quãng vắng,\nEo sèo mặt nước buổi đò đông.\nMột duyên, hai nợ, âu đành phận,\nNăm nắng, mười mưa, dám quản công.\nCha mẹ thói đời ăn ở bạc:\nCó chồng hờ hững cũng như không!',
      map: [
        { type: 'character', label: 'Bà Tú', detail: 'Chân dung người phụ nữ Việt Nam truyền thống đảm đang, nhẫn nại, giàu đức hy sinh.' },
        { type: 'character', label: 'Ông Tú (Trần Tế Xương)', detail: 'Hết lòng trân trọng vợ, thẳng thắn tự trào nhận mình là gánh nặng "có chồng hờ hững cũng như không".' },
        { type: 'relation', label: 'Vận dụng sáng tạo thành ngữ & ca dao', detail: '"Thân cò", "một duyên hai nợ", "năm nắng mười mưa" vừa mộc mạc vừa giàu sức gợi.' },
      ],
    },
    {
      id: 28, gradeLevel: 11, textbookVolume: 'SGK Ngữ văn 11 — Tập 1', weekInfo: 'Tuần 4 · Trang 37',
      genreId: 2, topicId: 9, curriculumTrack: 'Đọc hiểu', era: 'Văn học trung đại (Thế kỉ XIX)',
      title: 'Bài ca ngất ngưởng', author: 'Nguyễn Công Trứ',
      coverImage: IMG.scroll,
      theme: 'Bản lĩnh cá tính tự do, ý thức về tài năng và phong thái sống ung dung của Nguyễn Công Trứ',
      summary: 'Bài hát nói phóng khoáng tổng kết cuộc đời công danh lẫy lừng và lối sống "ngất ngưởng" đầy bản lĩnh của Uy Viễn tướng công — dám sống khác khuôn phép thông thường mà vẫn giữ trọn chữ trung hiếu.',
      featuredQuote: { text: 'Trong triều ai ngất ngưởng như ông!', source: 'Nguyễn Công Trứ — Bài ca ngất ngưởng' },
      content: 'Vũ trụ nội mạc phi phận sự,\nÔng Hi Văn tài bộ đã vào lồng.\nKhi Thủ khoa, khi Tham tán, khi Tổng đốc Đông,\nGồm thao lược đã nên tay ngất ngưởng.\n...\nĐạc ngựa bò vàng đeo ngất ngưởng,\nKìa núi nọ phau phau mây trắng,\nTay kiếm cung mà nên dạng từ bi.\nGót tiên theo đủng đỉnh một đôi dì,\nBụt cũng nực cười ông ngất ngưởng.\n...\nChẳng Trái, Nhạc cũng vào phường Hàn, Phú,\nNghĩa vua tôi cho vẹn đạo sơ chung,\nTrong triều ai ngất ngưởng như ông!',
      map: [
        { type: 'event', label: 'Ngất ngưởng chốn quan trường', detail: 'Liệt kê hàng loạt chức tước vẻ vang, khẳng định tài năng thao lược xuất chúng.' },
        { type: 'event', label: 'Ngất ngưởng khi về hưu', detail: 'Cưỡi bò vàng đeo nhạc ngựa, du ngoạn núi sông, sống tự do ngoài vòng khen chê.' },
        { type: 'relation', label: 'Bản lĩnh cá tính & Đạo trung hiếu', detail: 'Dám khẳng định bản sắc cá nhân độc đáo nhưng vẫn trọn vẹn đạo nghĩa với nước với dân.' },
      ],
    },
    {
      id: 29, gradeLevel: 11, textbookVolume: 'SGK Ngữ văn 11 — Tập 1', weekInfo: 'Tuần 6 · Trang 56',
      genreId: 4, topicId: 4, curriculumTrack: 'Nghị luận văn học', era: 'Văn học yêu nước chống Pháp (1861)',
      title: 'Văn tế nghĩa sĩ Cần Giuộc', author: 'Nguyễn Đình Chiểu',
      coverImage: IMG.fire,
      theme: 'Bức tượng đài bất tử về người nông dân nghĩa sĩ đầu tiên trong văn học Việt Nam',
      summary: 'Bản bi ca tráng liệt khóc những người nông dân chân lấm tay bùn "chưa quen cung ngựa" nhưng vì lòng yêu nước đã tự nguyện cầm tầm vông vạt nhọn đánh thẳng vào đồn giặc Pháp có tàu đồng, súng đạn tối tân.',
      featuredQuote: { text: 'Hỏa mai đánh bằng rơm con cúi, cũng đốt xong nhà dạy đạo kia;\nGươm đeo dùng bằng lưỡi dao phay, cũng chém rớt đầu quan hai nọ.', source: 'Nguyễn Đình Chiểu — Văn tế nghĩa sĩ Cần Giuộc' },
      content: 'Hỡi ôi! Súng giặc đất rền; lòng dân trời tỏ.\nNhớ linh xưa: Côi cút làm ăn; toan lo nghèo khó. Chưa quen cung ngựa, đâu tới trường nhung; chỉ biết ruộng trâu, ở trong làng bộ.\n...\nNgoài cật có một manh áo vải, nào đợi mang bao tấu, bầu ngòi; trong tay cầm một ngọn tầm vông, chi nài sắm dao tu, nón gõ. Hỏa mai đánh bằng rơm con cúi, cũng đốt xong nhà dạy đạo kia; gươm đeo dùng bằng lưỡi dao phay, cũng chém rớt đầu quan hai nọ.\n...\nSống đánh giặc, thác cũng đánh giặc, linh hồn theo giúp cơ binh, muôn kiếp nguyện được trả thù kia!',
      map: [
        { type: 'character', label: 'Người nông dân nghĩa sĩ', detail: 'Xuất thân thuần phác "chỉ biết ruộng trâu", tự nguyện đứng lên vì lòng căm thù giặc sâu sắc.' },
        { type: 'event', label: 'Trận công đồn Cần Giuộc hào hùng', detail: 'Trang bị thô sơ (áo vải, tầm vông, rơm con cúi) nhưng khí thế xung trận lẫm liệt phi thường.' },
        { type: 'relation', label: 'Tiếng khóc bi tráng bất tử', detail: 'Nỗi đau mất mát hòa quyện niềm tự hào tôn vinh cái chết vinh quang vì Tổ quốc.' },
      ],
    },
    {
      id: 30, gradeLevel: 11, textbookVolume: 'SGK Ngữ văn 11 — Tập 1', weekInfo: 'Tuần 10 · Trang 94',
      genreId: 1, topicId: 1, curriculumTrack: 'Nghị luận văn học', era: 'Văn học lãng mạn 1930–1945',
      title: 'Hai đứa trẻ', author: 'Thạch Lam',
      coverImage: IMG.window,
      theme: 'Nỗi xót thương cho kiếp sống quẩn quanh phố huyện nghèo và khát vọng ánh sáng mơ hồ',
      summary: 'Truyện ngắn "không có cốt truyện" đậm chất thơ của Thạch Lam: qua tâm hồn nhạy cảm của chị em Liên – An thức đợi chuyến tàu đêm Hà Nội đi qua phố huyện tối tăm, tác phẩm nâng niu khát vọng về một cuộc sống tươi sáng hơn.',
      featuredQuote: { text: 'Chừng ấy người trong bóng tối mong đợi một cái gì tươi sáng cho sự sống nghèo khổ hằng ngày của họ.', source: 'Thạch Lam — Hai đứa trẻ' },
      content: 'Tiếng trống thu không trên cái chòi của huyện nhỏ; từng tiếng một vang ra để gọi buổi chiều. Phương tây đỏ rực như lửa cháy và những đám mây ánh hồng như hòn than sắp tàn. Dãy tre làng trước mặt đen lại và cắt hình rõ rệt trên nền trời.\n\nPhố huyện chìm dần trong bóng tối mênh mông, chỉ còn lại những khe sáng nhỏ nhoi và quầng sáng li ti từ ngọn đèn con của chị Tí. Chị em Liên và An cố thức đợi chuyến tàu đêm từ Hà Nội đi qua. Khi đoàn tàu rầm rộ vụt qua với những toa đèn sáng trưng lấp lánh, phố huyện bừng lên chốc lát rồi lại chìm sâu vào đêm tĩnh mịch mênh mông.',
      map: [
        { type: 'character', label: 'Chị em Liên và An', detail: 'Tâm hồn nhạy cảm, giàu lòng trắc ẩn với người nghèo phố huyện và khao khát ánh sáng.' },
        { type: 'event', label: 'Bức tranh phố huyện lúc chiều tàn & đêm xuống', detail: 'Đối lập giữa bóng tối dày đặc và những khe sáng nhỏ nhoi (ngọn đèn chị Tí, bếp lửa bác Siêu).' },
        { type: 'relation', label: 'Biểu tượng Chuyến tàu đêm Hà Nội', detail: 'Mang theo ký ức tuổi thơ tươi đẹp và ước mơ đổi đời dù còn mong manh của cư dân phố huyện.' },
      ],
      compare: { style: 'Truyện ngắn trữ tình giàu chất thơ, tinh tế trong từng rung động cảm giác và ánh sáng — bóng tối.', realism: 'Khắc họa chân thực cuộc sống tù đọng, mòn mỏi của người dân nghèo phố huyện trước 1945.', humanism: 'Cảm thông sâu sắc và trân trọng khát vọng hướng tới ánh sáng dù mong manh nhất của con người.', symbol: 'Ngọn đèn con chị Tí · Bóng tối phố huyện · Chuyến tàu đêm sáng rực.' },
    },
    {
      id: 31, gradeLevel: 11, textbookVolume: 'SGK Ngữ văn 11 — Tập 1', weekInfo: 'Tuần 11 · Trang 107',
      genreId: 1, topicId: 11, curriculumTrack: 'Nghị luận văn học', era: 'Văn học lãng mạn 1930–1945',
      title: 'Chữ người tử tù', author: 'Nguyễn Tuân (Vang bóng một thời)',
      coverImage: IMG.scroll,
      theme: 'Sự chiến thắng của cái Đẹp, cái Thiện và thiên lương trong sáng ngay giữa chốn ngục tù tăm tối',
      summary: 'Kiệt tác về nghệ thuật xây dựng tình huống éo le và "cảnh tượng xưa nay chưa từng có": tử tù Huấn Cao tài hoa khí phách cho chữ viên Quản ngục ngay trong đêm cuối trước giờ ra pháp trường.',
      featuredQuote: { text: 'Ở đây lẫn lộn. Ta khuyên thầy Quản nên thay chốn ở đi... Thầy hãy thoát khỏi cái nghề này đi đã, rồi hãy nghĩ đến chuyện chơi chữ.', source: 'Nguyễn Tuân — Chữ người tử tù' },
      content: 'Huấn Cao nổi tiếng viết chữ rất nhanh và rất đẹp khắp vùng tỉnh Sơn, lại có khí phách ngang tàng không chịu khuất phục cường quyền. Viên Quản ngục giữ trại giam vốn là "một thanh âm trong trẻo chen vào giữa một bản đàn mà nhạc luật đều hỗn loạn xô bồ", khao khát duy nhất đời mình là xin được chữ ông Huấn treo trong nhà.\n\nCảm tấm lòng "biệt nhỡn liên tài" của Quản ngục, ngay đêm trước khi ra pháp trường, Huấn Cao quyết định cho chữ. Trong buồng giam chật hẹp ẩm ướt đầy mạng nhện, dưới ánh đuốc tẩm dầu cháy rực, người tử tù cổ đeo gông, chân vướng xiềng vẫn dậm tô từng nét chữ vuông tươi tắn nói lên cái hoài bão tung hoành của một đời con người; còn viên Quản ngục khúm núm cất từng đồng tiền kẽm, lắng nghe lời khuyên giữ lấy thiên lương mà vái lạy: "Kẻ mê muội này xin bái lĩnh."',
      map: [
        { type: 'character', label: 'Huấn Cao', detail: 'Nghệ sĩ viết thư pháp tài hoa, anh hùng hiên ngang bất khuất và có thiên lương trong sáng.' },
        { type: 'character', label: 'Viên Quản ngục', detail: 'Tâm hồn biết yêu cái Đẹp, trọng người tài dù làm nghề cai ngục giữa chốn bùn nhơ.' },
        { type: 'event', label: 'Cảnh cho chữ "xưa nay chưa từng có"', detail: 'Đảo ngược hoàn toàn vị thế: tử tù ban phát cái Đẹp và răn dạy đạo lý; cai ngục khúm núm bái lĩnh.' },
        { type: 'relation', label: 'Cái Đẹp cứu rỗi thiên lương', detail: 'Ánh sáng bó đuốc, mùi mực thơm và nét chữ chiến thắng bóng tối tù ngục.' },
      ],
      compare: { style: 'Bút pháp tài hoa uyên bác, tương phản ánh sáng — bóng tối đậm chất điện ảnh và hội họa.', realism: 'Tố cáo nhà tù phong kiến chà đạp tự do nhưng khẳng định nhân phẩm không thể bị giam cầm.', humanism: 'Tôn vinh vẻ đẹp tài hoa, khí phách và niềm tin vào phần thiên lương trong sáng của con người.', symbol: 'Ánh đuốc tẩm dầu · Tấm lụa bạch nguyên vẹn · Thoi mực thơm · Gông xiềng.' },
    },
    {
      id: 32, gradeLevel: 11, textbookVolume: 'SGK Ngữ văn 11 — Tập 1', weekInfo: 'Tuần 12 · Trang 122',
      genreId: 1, topicId: 2, curriculumTrack: 'Đọc hiểu', era: 'Văn học hiện thực phê phán 1930–1945',
      title: 'Hạnh phúc của một tang gia (trích Số đỏ)', author: 'Vũ Trọng Phụng',
      coverImage: IMG.kiln,
      theme: 'Nghệ thuật trào phúng bậc thầy vạch trần sự giả dối, vô đạo đức của xã hội thượng lưu tư sản',
      summary: 'Đoạn trích kinh điển trong tiểu thuyết Số đỏ: cái chết của cụ cố Tổ không đem lại đau buồn mà biến thành ngày hội "hạnh phúc" cho từng thành viên gia đình tư sản rởm đời khoe mẽ thời trang, danh vọng và chia gia tài.',
      featuredQuote: { text: 'Đám cứ đi... Thật là một đám ma to tát có thể làm cho người chết nằm trong quan tài cũng phải mỉm cười sung sướng!', source: 'Vũ Trọng Phụng — Số đỏ (Hạnh phúc của một tang gia)' },
      content: 'Cụ cố Tổ chết thật! Cái tin ấy làm cho cả gia đình cụ cố Hồng sung sướng điên người vì sắp được chia gia tài kếch xù. Cụ cố Hồng nhắm nghiền mắt mơ màng khoe bộ áo xô gai để thiên hạ khen "cụ già quá"; cô Tuyết mừng vì có dịp mặc bộ y phục "Ngây thơ" hở hang; cậu Tú Tân sướng rơn với chiếc máy ảnh mới mua; còn ông Phán mọc sừng chờ món tiền thưởng từ Xuân Tóc Đỏ.\n\nĐám tang tổ chức linh đình theo lối Ta, Tàu, Tây hỗn độn. Giữa tiếng kèn trống rộn rã, hàng trăm quan khách mải mê bình phẩm quần áo, hẹn hò chim chuột. Khi hạ huyệt, ông Phán khóc to "Hứt!... Hứt!... Hứt!..." rồi lén dúi tờ giấy bạc năm đồng vào tay Xuân Tóc Đỏ — hoàn tất vở hài kịch trơ trẽn nhất của xã hội thượng lưu rởm.',
      map: [
        { type: 'event', label: 'Nghịch ngữ nhan đề "Hạnh phúc của một tang gia"', detail: 'Đặt hai khái niệm đối chọi để vạch trần ngay sự thối nát, vô nhân tính của gia đình tư sản.' },
        { type: 'character', label: 'Đại gia đình cụ cố Hồng & Xuân Tóc Đỏ', detail: 'Mỗi nhân vật một niềm "vui" lố bịch nhân cái chết của người thân.' },
        { type: 'event', label: 'Đám tang "to tát" & Cú bắt tay ông Phán', detail: 'Cao trào châm biếm vạch trần bản chất giả tạo của phong trào "Âu hóa" rởm đời.' },
      ],
    },
    {
      id: 33, gradeLevel: 11, textbookVolume: 'SGK Ngữ văn 11 — Tập 1', weekInfo: 'Tuần 16 · Trang 184',
      genreId: 3, topicId: 8, curriculumTrack: 'Đọc hiểu', era: 'Kịch lịch sử hiện đại (1941)',
      title: 'Vĩnh biệt Cửu Trùng Đài (trích Vũ Như Tô)', author: 'Nguyễn Huy Tưởng',
      coverImage: IMG.chess,
      theme: 'Bi kịch giữa khát vọng nghệ thuật thuần túy cao siêu và lợi ích thiết thực của nhân dân',
      summary: 'Hồi V cao trào của vở bi kịch lịch sử Vũ Như Tô: quân khởi nghĩa nổi dậy đốt phá Cửu Trùng Đài, Đan Thiềm thiết tha khuyên Vũ Như Tô chạy trốn nhưng người nghệ sĩ vẫn cố bám lấy công trình nghệ thuật để rồi sụp đổ cùng đài lớn.',
      featuredQuote: { text: 'Đốt thực rồi! Đốt thực rồi! Ôi mộng lớn! Ôi Đan Thiềm! Ôi Cửu Trùng Đài!', source: 'Nguyễn Huy Tưởng — Vũ Như Tô (Hồi V)' },
      content: 'Quân nổi loạn do Trịnh Duy Sản cầm đầu tràn vào kinh thành giết Lê Tương Dực và tiến tới đốt phá Cửu Trùng Đài. Đan Thiềm hốt hoảng chạy tới giục Vũ Như Tô trốn đi giữ lấy tính mạng. Nhưng Vũ Như Tô vẫn đinh ninh mình vô tội, chỉ mượn tay bạo chúa để xây cho đất nước một tòa lâu đài nghìn năm có một.\n\nChỉ đến khi Ngô Hạch bắt trói Đan Thiềm và ngọn lửa ngùn ngụt thiêu rụi Cửu Trùng Đài trước mắt, Vũ Như Tô mới bừng tỉnh trong nỗi đau xé lòng: khát vọng nghệ thuật dù cao đẹp đến đâu nhưng xây trên mồ hôi, xương máu nhân dân thì tất yếu dẫn tới bi kịch.',
      map: [
        { type: 'character', label: 'Vũ Như Tô', detail: 'Kiến trúc sư thiên tài say mê cái Đẹp tuyệt đỉnh nhưng xa rời thực tế khổ đau của nhân dân.' },
        { type: 'character', label: 'Đan Thiềm', detail: 'Người tri kỉ mê đắm tài năng Vũ Như Tô, sẵn sàng hy sinh để bảo vệ người nghệ sĩ.' },
        { type: 'relation', label: 'Xung đột Nghệ thuật — Đời sống nhân dân', detail: 'Câu hỏi muôn thuở: nghệ thuật phải vị nghệ thuật hay vị nhân sinh?' },
      ],
    },

    /* ===================== NGỮ VĂN 11 — TẬP 2 ===================== */
    {
      id: 34, gradeLevel: 11, textbookVolume: 'SGK Ngữ văn 11 — Tập 2', weekInfo: 'Tuần 21 · Trang 21',
      genreId: 2, topicId: 10, curriculumTrack: 'Nghị luận văn học', era: 'Phong trào Thơ mới 1932–1945',
      title: 'Vội vàng', author: 'Xuân Diệu',
      coverImage: IMG.lotus,
      theme: 'Tình yêu cuộc sống trần thế cuồng nhiệt và quan niệm sống hết mình trước bước đi nghiệt ngã của thời gian',
      summary: 'Bản tuyên ngôn sống sôi nổi nhất của "ông hoàng thơ tình" Xuân Diệu: phát hiện thiên đường ngay trên mặt đất mùa xuân, bàng hoàng nhận ra thời gian một đi không trở lại để từ đó giục giã tận hưởng trọn vẹn từng khoảnh khắc thanh xuân.',
      featuredQuote: { text: 'Mau đi thôi! Mùa chưa ngả chiều hôm,\nTa muốn ôm\nCả sự sống mới bắt đầu mơn mởn...', source: 'Xuân Diệu — Vội vàng' },
      content: 'Tôi muốn tắt nắng đi\nCho màu đừng nhạt mất;\nTôi muốn buộc gió lại\nCho hương đừng bay đi.\n\nCủa ong bướm này đây tuần tháng mật;\nNày đây hoa của đồng nội xanh rì;\nNày đây lá của cành tơ phơ phất;\nCủa yến anh này đây khúc tình si;\nVà này đây ánh sáng chớp hàng mi,\nMỗi buổi sớm, thần Vui hằng gõ cửa;\nTháng giêng ngon như một cặp môi gần;\nTôi sung sướng. Nhưng vội vàng một nửa:\nTôi không chờ nắng hạ mới hoài xuân.\n\n...\nMau đi thôi! Mùa chưa ngả chiều hôm,\nTa muốn ôm\nCả sự sống mới bắt đầu mơn mởn;\nTa muốn riết mây đưa và gió lượn,\nTa muốn say cánh bướm với tình yêu,\nTa muốn thâu trong một cái hôn nhiều\n... Hỡi xuân hồng, ta muốn cắn vào ngươi!',
      map: [
        { type: 'event', label: 'Khát vọng đoạt quyền tạo hóa', detail: 'Điệp cấu trúc "Tôi muốn tắt nắng... buộc gió" — tình yêu đời cuồng nhiệt hiếm có.' },
        { type: 'event', label: 'Bữa tiệc mùa xuân trần thế', detail: 'So sánh táo bạo "Tháng giêng ngon như một cặp môi gần" — lấy con người làm chuẩn mực cái đẹp.' },
        { type: 'relation', label: 'Ý thức thời gian tuyến tính & Lối sống Vội vàng', detail: 'Xuân đương tới nghĩa là xuân đương qua → phải sống mãnh liệt, tận hiến từng giây phút tuổi trẻ.' },
      ],
      compare: { style: 'Thơ tự do biến hóa nhịp điệu sôi nổi, ngôn ngữ cảm giác mới mẻ táo bạo của Thơ mới.', realism: 'Nhận thức sâu sắc quy luật nghiệt ngã của thời gian một đi không trở lại.', humanism: 'Cổ vũ thái độ yêu đời nồng nàn, trân quý từng khoảnh khắc sống của tuổi trẻ.', symbol: 'Tuần tháng mật · Tháng giêng cặp môi gần · Xuân hồng.' },
    },
    {
      id: 35, gradeLevel: 11, textbookVolume: 'SGK Ngữ văn 11 — Tập 2', weekInfo: 'Tuần 22 · Trang 28',
      genreId: 2, topicId: 10, curriculumTrack: 'Nghị luận văn học', era: 'Phong trào Thơ mới 1932–1945',
      title: 'Tràng giang', author: 'Huy Cận',
      coverImage: IMG.river,
      theme: 'Nỗi sầu vũ trụ mênh mang và tình yêu quê hương đất nước thầm kín của cái tôi Thơ mới',
      summary: 'Hòa quyện xuất sắc giữa vẻ đẹp cổ điển Đường thi và nỗi sầu lãng mạn hiện đại: đứng bên bờ sông Hồng mênh mông chiều tà, Huy Cận lắng nghe nỗi cô đơn của kiếp người nhỏ bé và nỗi nhớ nhà da diết dù không cần thấy khói hoàng hôn.',
      featuredQuote: { text: 'Lòng quê dợn dợn vời con nước,\nKhông khói hoàng hôn cũng nhớ nhà.', source: 'Huy Cận — Tràng giang (1939)' },
      content: 'Bâng khuâng trời rộng nhớ sông dài.\n\nSóng gợn tràng giang buồn điệp điệp,\nCon thuyền xuôi mái nước song song.\nThuyền về nước lại, sầu trăm ngả;\nCủi một cành khô lạc mấy dòng.\n\nLơ thơ cồn nhỏ gió đìu hiu,\nĐâu tiếng làng xa vãn chợ chiều.\nNắng xuống, trời lên sâu chót vót;\nSông dài, trời rộng, bến cô liêu.\n\nBèo dạt về đâu, hàng nối hàng;\nMênh mông không một chuyến đò ngang.\nKhông cầu gợi chút niềm thân mật,\nLặng lẽ bờ xanh tiếp bãi vàng.\n\nLớp lớp mây cao đùn núi bạc,\nChim nghiêng cánh nhỏ: bóng chiều sa.\nLòng quê dợn dợn vời con nước,\nKhông khói hoàng hôn cũng nhớ nhà.',
      map: [
        { type: 'event', label: 'Hình ảnh "Củi một cành khô lạc mấy dòng"', detail: 'Nét chấm phá hiện đại gợi thân phận nhỏ bé, bơ vơ trôi nổi giữa dòng đời vô định.' },
        { type: 'event', label: 'Không gian "Sông dài, trời rộng, bến cô liêu"', detail: 'Phủ định "không chuyến đò ngang, không cầu" tô đậm nỗi khao khát giao cảm con người.' },
        { type: 'relation', label: 'Sáng tạo từ thơ Thôi Hiệu: "Không khói hoàng hôn cũng nhớ nhà"', detail: 'Tình yêu quê hương đất nước thầm kín thường trực trong tâm hồn thi sĩ mất nước.' },
      ],
    },
    {
      id: 36, gradeLevel: 11, textbookVolume: 'SGK Ngữ văn 11 — Tập 2', weekInfo: 'Tuần 23 · Trang 38',
      genreId: 2, topicId: 10, curriculumTrack: 'Nghị luận văn học', era: 'Phong trào Thơ mới 1932–1945',
      title: 'Đây thôn Vĩ Dạ', author: 'Hàn Mặc Tử',
      coverImage: IMG.lotus,
      theme: 'Bức tranh xứ Huế tinh khôi mộng ảo và niềm thiết tha yêu đời, khao khát giao cảm trong tuyệt vọng',
      summary: 'Khởi nguồn từ tấm bưu ảnh xứ Huế của người thương cũ gửi tặng khi Hàn Mặc Tử đang mang bạo bệnh: từ khu vườn Vĩ Dạ nắng mới xanh mướt mướt đến dòng sông Hương trăng nước chia lìa và bóng người áo trắng mờ sương.',
      featuredQuote: { text: 'Thuyền ai đậu bến sông trăng đó,\nCó chở trăng về kịp tối nay?', source: 'Hàn Mặc Tử — Đây thôn Vĩ Dạ' },
      content: 'Sao anh không về chơi thôn Vĩ?\nNhìn nắng hàng cau nắng mới lên.\nVườn ai mướt quá xanh như ngọc,\nLá trúc che ngang mặt chữ điền.\n\nGió theo lối gió, mây đường mây,\nDòng nước buồn thiu, hoa bắp lay.\nThuyền ai đậu bến sông trăng đó,\nCó chở trăng về kịp tối nay?\n\nMơ khách đường xa, khách đường xa,\nÁo em trắng quá nhìn không ra.\nỞ đây sương khói mờ nhân ảnh,\nAi biết tình ai có đậm đà?',
      map: [
        { type: 'event', label: 'Khổ 1: Bình minh thôn Vĩ tinh khôi', detail: 'Nắng hàng cau mới lên, vườn xanh mướt như ngọc và vẻ đẹp phúc hậu "lá trúc che ngang mặt chữ điền".' },
        { type: 'event', label: 'Khổ 2: Đêm trăng sông Hương đầy âu lo', detail: 'Gió mây chia lìa nhưng vẫn bùng lên câu hỏi khắc khoải chạy đua với thời gian: "kịp tối nay?".' },
        { type: 'relation', label: 'Khổ 3: Cõi mộng & Khát khao tình đời', detail: 'Đại từ phiếm chỉ "ai" lặp lại thể hiện nỗi hoài nghi, cô đơn mà vẫn thiết tha yêu cuộc sống.' },
      ],
    },
    {
      id: 37, gradeLevel: 11, textbookVolume: 'SGK Ngữ văn 11 — Tập 2', weekInfo: 'Tuần 23 · Trang 41',
      genreId: 2, topicId: 3, curriculumTrack: 'Đọc hiểu', era: 'Thơ cách mạng (Nhật ký trong tù · 1942)',
      title: 'Chiều tối (Mộ)', author: 'Hồ Chí Minh',
      coverImage: IMG.fire,
      theme: 'Tâm hồn yêu thiên nhiên, yêu con người lao động và tinh thần thép luôn hướng về ánh sáng',
      summary: 'Bài thơ tứ tuyệt chữ Hán tuyệt đẹp ghi lại cảm xúc trên đường chuyển lao chiều muộn: từ cánh chim mỏi và chòm mây cô đơn nơi núi rừng heo hút đến lò than rực hồng bên cô em xóm núi xay ngô — nhãn tự "hồng" sưởi ấm cả không gian.',
      featuredQuote: { text: 'Cô em xóm núi xay ngô tối,\nXay hết, lò than đã rực hồng.', source: 'Hồ Chí Minh — Chiều tối (Nam Trân dịch)' },
      content: 'Phiên âm:\nQuyện điểu quy lâm tầm túc thụ,\nCô vân mạn mạn độ thiên không.\nSơn thôn thiếu nữ ma bao túc,\nBao túc ma hoàn, lô dĩ hồng.\n\nDịch thơ:\nChim mỏi về rừng tìm chốn ngủ,\nChòm mây trôi nhẹ giữa tầng không.\nCô em xóm núi xay ngô tối,\nXay hết, lò than đã rực hồng.',
      map: [
        { type: 'event', label: 'Hai câu đầu: Bức tranh thiên nhiên chiều muộn', detail: 'Cánh chim mỏi và chòm mây lẻ gợi vẻ đẹp cổ điển nhưng vận động nhẹ nhàng về chốn bình yên.' },
        { type: 'relation', label: 'Hai câu cuối: Nhãn tự "Hồng"', detail: 'Điệp vòng "ma bao túc / bao túc ma hoàn" cùng sắc lửa "hồng" làm bừng sáng niềm lạc quan cách mạng.' },
      ],
    },
    {
      id: 38, gradeLevel: 11, textbookVolume: 'SGK Ngữ văn 11 — Tập 2', weekInfo: 'Tuần 24 · Trang 43',
      genreId: 2, topicId: 3, curriculumTrack: 'Đọc hiểu', era: 'Thơ cách mạng (1938)',
      title: 'Từ ấy', author: 'Tố Hữu',
      coverImage: IMG.dawn,
      theme: 'Niềm vui sướng mê say khi bắt gặp ánh sáng lý tưởng cách mạng và lẽ sống gắn bó với quần chúng',
      summary: 'Bài thơ tuyên ngôn lẽ sống của người thanh niên cộng sản trẻ tuổi Tố Hữu năm 18 tuổi khi được kết nạp vào Đảng: ánh sáng "mặt trời chân lý" bừng nở tâm hồn và gắn kết cái "tôi" cá nhân vào đại gia đình nhân dân lao khổ.',
      featuredQuote: { text: 'Từ ấy trong tôi bừng nắng hạ\nMặt trời chân lý chói qua tim', source: 'Tố Hữu — Từ ấy (7/1938)' },
      content: 'Từ ấy trong tôi bừng nắng hạ\nMặt trời chân lý chói qua tim\nHồn tôi là một vườn hoa lá\nRất đậm hương và rộn tiếng chim...\n\nTôi buộc lòng tôi với mọi người\nĐể tình trang trải với trăm nơi\nĐể hồn tôi với bao hồn khổ\nGần gũi nhau thêm mạnh khối đời\n\nTôi đã là con của vạn nhà\nLà em của vạn kiếp phôi pha\nLà anh của vạn đầu em nhỏ\nKhông áo cơm, cù bất cù bơ...',
      map: [
        { type: 'event', label: 'Khổ 1: Niềm vui sướng khi giác ngộ lý tưởng', detail: 'Ẩn dụ "nắng hạ", "mặt trời chân lý" cùng động từ mạnh "bừng", "chói" đánh dấu bước ngoặt cuộc đời.' },
        { type: 'event', label: 'Khổ 2: Nhận thức mới về lẽ sống', detail: 'Tự nguyện "buộc lòng tôi với mọi người" để tạo nên sức mạnh "khối đời" đoàn kết.' },
        { type: 'relation', label: 'Khổ 3: Chuyển biến sâu sắc về tình cảm', detail: 'Điệp từ "là con, là em, là anh" — vượt qua giai cấp tiểu tư sản để hòa làm một với quần chúng lao khổ.' },
      ],
    },
    {
      id: 39, gradeLevel: 11, textbookVolume: 'SGK Ngữ văn 11 — Tập 2', weekInfo: 'Tuần 26 · Trang 59',
      genreId: 2, topicId: 7, curriculumTrack: 'Đọc hiểu', era: 'Thơ lãng mạn Nga (Thế kỉ XIX)',
      title: 'Tôi yêu em', author: 'A. X. Pu-skin',
      coverImage: IMG.window,
      theme: 'Vẻ đẹp chân thành, cao thượng và vị tha trong tình yêu đơn phương',
      summary: 'Bài thơ tình bất hủ của "Mặt trời thi ca Nga": dù tình yêu không được đáp lại và từng trải qua rụt rè, ghen tuông, người đang yêu vẫn chọn giữ sự thanh thản cho người mình thương và cầu chúc nàng gặp được người yêu chân thành như thế.',
      featuredQuote: { text: 'Tôi yêu em, yêu chân thành, đằm thắm,\nCầu em được người tình như tôi đã yêu em.', source: 'A. X. Pu-skin — Tôi yêu em (Thúy Toàn dịch)' },
      content: 'Tôi yêu em: đến nay chừng có thể\nNgọn lửa tình chưa hẳn đã tàn phai;\nNhưng không để em bận lòng thêm nữa,\nHay hồn em phải gợn bóng u hoài.\n\nTôi yêu em âm thầm, không hi vọng,\nLúc rụt rè, khi hậm hực lòng ghen,\nTôi yêu em, yêu chân thành, đằm thắm,\nCầu em được người tình như tôi đã yêu em.',
      map: [
        { type: 'event', label: 'Điệp khúc "Tôi yêu em" lặp lại 3 lần', detail: 'Khẳng định tình cảm mãnh liệt, trung thực với đủ cung bậc rụt rè, ghen tuông rất người.' },
        { type: 'relation', label: 'Lời cầu chúc vị tha cao thượng', detail: 'Vượt lên ích kỉ cá nhân để đặt hạnh phúc của người yêu lên trên hết.' },
      ],
    },

    /* ===================== NGỮ VĂN 12 — TẬP 1 ===================== */
    {
      id: 40, gradeLevel: 12, textbookVolume: 'SGK Ngữ văn 12 — Tập 1', weekInfo: 'Tuần 3–4 · Tập 1',
      genreId: 4, topicId: 4, curriculumTrack: 'Nghị luận văn học', era: 'Văn học cách mạng (2/9/1945)',
      title: 'Tuyên ngôn Độc lập', author: 'Hồ Chí Minh',
      coverImage: IMG.scroll,
      theme: 'Áng văn chính luận mẫu mực khai sinh nước Việt Nam Dân chủ Cộng hòa',
      summary: 'Bản tuyên ngôn lịch sử Chủ tịch Hồ Chí Minh đọc tại Quảng trường Ba Đình ngày 2/9/1945: lập luận "gậy ông đập lưng ông" sắc bén từ hai bản tuyên ngôn Mỹ – Pháp, đanh thép vạch tội thực dân và tuyên bố quyền độc lập thiêng liêng của dân tộc Việt Nam.',
      featuredQuote: { text: 'Nước Việt Nam có quyền hưởng tự do và độc lập, và sự thật đã thành một nước tự do độc lập.', source: 'Hồ Chí Minh — Tuyên ngôn Độc lập (2/9/1945)' },
      content: 'Hỡi đồng bào cả nước,\nTất cả mọi người đều sinh ra có quyền bình đẳng. Tạo hóa cho họ những quyền không ai có thể xâm phạm được; trong những quyền ấy, có quyền được sống, quyền tự do và quyền mưu cầu hạnh phúc.\nSuy rộng ra, câu ấy có ý nghĩa là: tất cả các dân tộc trên thế giới đều sinh ra bình đẳng, dân tộc nào cũng có quyền sống, quyền sung sướng và quyền tự do.\n\nThế mà hơn 80 năm nay, bọn thực dân Pháp lợi dụng lá cờ tự do, bình đẳng, bác ái, đến cướp đất nước ta, áp bức đồng bào ta. Hành động của chúng trái hẳn với nhân đạo và chính nghĩa.\n\nVì những lẽ trên, chúng tôi, Chính phủ lâm thời của nước Việt Nam Dân chủ Cộng hòa, trịnh trọng tuyên bố với thế giới rằng: Nước Việt Nam có quyền hưởng tự do và độc lập, và sự thật đã thành một nước tự do độc lập. Toàn thể dân tộc Việt Nam quyết đem tất cả tinh thần và lực lượng, tính mạng và của cải để giữ vững quyền tự do, độc lập ấy.',
      map: [
        { type: 'event', label: 'Phần 1: Cơ sở pháp lý bất khả xâm phạm', detail: 'Trích dẫn Tuyên ngôn Mỹ (1776) & Pháp (1791) rồi suy rộng ra quyền độc lập của mọi dân tộc.' },
        { type: 'event', label: 'Phần 2: Cơ sở thực tế & Bản cáo trạng đanh thép', detail: 'Vạch trần tội ác thực dân Pháp về chính trị, kinh tế và khẳng định sự thật Việt Nam tự giành độc lập từ tay Nhật.' },
        { type: 'relation', label: 'Phần 3: Lời tuyên bố độc lập & Ý chí giữ nước', detail: 'Giọng văn hùng hồn, khẳng định quyền tự do độc lập và quyết tâm bảo vệ đến cùng.' },
      ],
    },
    {
      id: 41, gradeLevel: 12, textbookVolume: 'SGK Ngữ văn 12 — Tập 1', weekInfo: 'Tuần 10–11 · Tập 1',
      genreId: 2, topicId: 3, curriculumTrack: 'Nghị luận văn học', era: 'Văn học kháng chiến (10/1954)',
      title: 'Việt Bắc', author: 'Tố Hữu',
      coverImage: IMG.river,
      theme: 'Đỉnh cao thơ trữ tình chính trị — khúc tình ca sâu nặng nghĩa tình kháng chiến quân dân',
      summary: 'Ra đời tháng 10/1954 khi Trung ương Đảng và Chính phủ rời chiến khu Việt Bắc về Thủ đô Hà Nội: lời đối đáp "Mình – Ta" ngọt ngào như ca dao tái hiện 15 năm gian khổ sẻ chia, bức tranh tứ bình tuyệt mỹ và khí thế ra quân hào hùng.',
      featuredQuote: { text: 'Ta về, mình có nhớ ta\nTa về, ta nhớ những hoa cùng người.', source: 'Tố Hữu — Việt Bắc (10/1954)' },
      content: 'Mình về mình có nhớ ta?\nMười lăm năm ấy thiết tha mặn nồng.\nMình về mình có nhớ không\nNhìn cây nhớ núi, nhìn sông nhớ nguồn?\n\nTiếng ai tha thiết bên cồn\nBâng khuâng trong dạ, bồn chồn bước đi\nÁo chàm đưa buổi phân li\nCầm tay nhau biết nói gì hôm nay...\n\n...\nTa về, mình có nhớ ta\nTa về, ta nhớ những hoa cùng người.\nRừng xanh hoa chuối đỏ tươi\nĐèo cao nắng ánh dao gài thắt lưng.\nNgày xuân mơ nở trắng rừng\nNhớ người đan nón chuốt từng sợi giang.\nVe kêu rừng phách đổ vàng\nNhớ cô em gái hái măng một mình\nRừng thu trăng rọi hòa bình\nNhớ ai tiếng hát ân tình thủy chung.',
      map: [
        { type: 'relation', label: 'Kết cấu đối đáp "Mình — Ta"', detail: 'Vận dụng lối đối đáp ca dao khiến tình cảm cách mạng trở thành tình nghĩa lứa đôi tha thiết.' },
        { type: 'event', label: 'Bức tranh Tứ bình Việt Bắc (10 câu)', detail: 'Hòa quyện tuyệt mỹ 4 mùa Đông – Xuân – Hạ – Thu cùng hình ảnh con người lao động bình dị, tài hoa.' },
        { type: 'event', label: 'Khí thế Việt Bắc ra quân', detail: 'Những đường Việt Bắc của ta đêm đêm rầm rập như là đất rung — cảm hứng sử thi hào tráng.' },
      ],
      compare: { style: 'Thơ lục bát đậm đà tính dân tộc, kết hợp hài hòa chất trữ tình đằm thắm và âm hưởng sử thi.', realism: 'Tái hiện 15 năm gắn bó gian khổ "bát cơm sẻ nửa, chăn sui đắp cùng" nơi chiến khu.', humanism: 'Ca ngợi đạo lý "uống nước nhớ nguồn" và tình nghĩa quân dân thủy chung son sắt.', symbol: 'Áo chàm phân li · Bức tranh tứ bình hoa và người · Những đường Việt Bắc.' },
    },
    {
      id: 42, gradeLevel: 12, textbookVolume: 'SGK Ngữ văn 12 — Tập 1', weekInfo: 'Tuần 12 · Tập 1',
      genreId: 2, topicId: 3, curriculumTrack: 'Nghị luận văn học', era: 'Văn học chống Mỹ (1971)',
      title: 'Đất Nước (trích trường ca Mặt đường khát vọng)', author: 'Nguyễn Khoa Điềm',
      coverImage: IMG.dawn,
      theme: 'Tư tưởng mới mẻ, sâu sắc: "Đất Nước của Nhân dân" kết tinh từ văn hóa, lịch sử và đời sống bình dị',
      summary: 'Cảm nhận toàn vẹn về Đất Nước trên các phương diện lịch sử – địa lý – văn hóa bằng giọng thơ trữ tình chính luận thiết tha, khẳng định chân lý "Em ơi em Đất Nước là máu xương của mình" và "Đất Nước này là Đất Nước Nhân dân".',
      featuredQuote: { text: 'Trong anh và em hôm nay\nĐều có một phần Đất Nước', source: 'Nguyễn Khoa Điềm — Đất Nước (1971)' },
      content: 'Khi ta lớn lên Đất Nước đã có rồi\nĐất Nước có trong những cái "ngày xửa ngày xưa..." mẹ thường hay kể\nĐất Nước bắt đầu với miếng trầu bây giờ bà ăn\nĐất Nước lớn lên khi dân mình biết trồng tre mà đánh giặc\nTóc mẹ thì bới sau đầu\nCha mẹ thương nhau bằng gừng cay muối mặn\nCái kèo, cái cột thành tên\nHạt gạo phải một nắng hai sương xay, giã, giần, sàng\nĐất Nước có từ ngày đó...\n\n...\nTrong anh và em hôm nay\nĐều có một phần Đất Nước\nKhi hai đứa cầm tay\nĐất Nước trong chúng ta hài hòa nồng thắm\n...\nĐể Đất Nước này là Đất Nước Nhân dân\nĐất Nước của Nhân dân, Đất Nước của ca dao thần thoại.',
      map: [
        { type: 'event', label: 'Đất Nước bắt nguồn từ đời sống văn hóa gần gũi', detail: 'Cổ tích mẹ kể, miếng trầu bà ăn, gừng cay muối mặn, hạt gạo một nắng hai sương.' },
        { type: 'relation', label: 'Trách nhiệm thế hệ trẻ ("Trong anh và em hôm nay")', detail: 'Đất Nước hóa thân vào chính máu xương mỗi người → phải biết gắn bó, san sẻ và làm nên Đất Nước muôn đời.' },
        { type: 'event', label: 'Tư tưởng cốt lõi: "Đất Nước của Nhân dân"', detail: 'Chính những con người vô danh bình dị đã hóa thân thành dáng hình xứ sở và lưu truyền văn hóa, lịch sử.' },
      ],
      compare: { style: 'Thơ tự do trữ tình — chính luận giàu suy tư, vận dụng sáng tạo dày đặc chất liệu văn hóa dân gian.', realism: 'Bắt nguồn từ thực tế khốc liệt của thế hệ trẻ miền Nam vùng lên chống Mỹ năm 1971.', humanism: 'Tôn vinh công lao vĩ đại của những người dân bình dị vô danh làm nên lịch sử.', symbol: 'Miếng trầu bà ăn · Hạt gạo một nắng hai sương · Dáng hình núi Vọng Phu, hòn Trống Mái.' },
    },
    {
      id: 43, gradeLevel: 12, textbookVolume: 'SGK Ngữ văn 12 — Tập 1', weekInfo: 'Tuần 15 · Tập 1',
      genreId: 2, topicId: 9, curriculumTrack: 'Đọc hiểu', era: 'Thơ Việt Nam sau 1975',
      title: 'Đàn ghi ta của Lor-ca', author: 'Thanh Thảo',
      coverImage: IMG.kiln,
      theme: 'Khúc tưởng niệm đầy ngưỡng mộ dành cho thiên tài thơ ca tự do Tây Ban Nha Phê-đê-ri-cô Gác-xi-a Lor-ca',
      summary: 'Bài thơ giàu tính biểu tượng siêu thực và nhạc tính hiện đại tái hiện chân dung người nghệ sĩ Lor-ca đơn độc, cái chết bi phẫn dưới họng súng phát xít và sức sống bất tử của tiếng đàn nghệ thuật "li-la li-la li-la".',
      featuredQuote: { text: 'tiếng ghi ta nâu\nbầu trời cô gái ấy\ntiếng ghi ta lá xanh biết mấy\ntiếng ghi ta tròn bọt nước vỡ tan', source: 'Thanh Thảo — Đàn ghi ta của Lor-ca' },
      content: 'những tiếng đàn bọt nước\nTây Ban Nha áo choàng đỏ gắt\nli-la li-la li-la\nđi lang thang về miền đơn độc\nvới vầng trăng chếnh choáng\ntrên yên ngựa mỏi mòn\n\nTây Ban Nha\nhát nghêu ngao\nbỗng kinh hoàng\náo choàng bê bết đỏ\nLor-ca bị điệu về bãi bắn\nchàng đi như người mộng du\n\ntiếng ghi ta nâu\nbầu trời cô gái ấy\ntiếng ghi ta lá xanh biết mấy\ntiếng ghi ta tròn bọt nước vỡ tan\ntiếng ghi ta ròng ròng\nmáu chảy...',
      map: [
        { type: 'character', label: 'Nghệ sĩ Lor-ca', detail: 'Biểu tượng khát vọng tự do, cách tân nghệ thuật và tinh thần bất khuất trước bạo quyền phát xít.' },
        { type: 'event', label: 'Âm thanh chuỗi "li-la li-la li-la" & Tiếng đàn ghi ta', detail: 'Thủ pháp chuyển đổi cảm giác (tiếng đàn nâu, xanh, tròn, ròng ròng máu chảy) biến âm thanh thành sinh mệnh.' },
        { type: 'relation', label: 'Sự bất tử của nghệ thuật chân chính', detail: 'Thân xác nghệ sĩ ngã xuống nhưng tiếng đàn và tinh thần cách tân vẫn ngân vang mãi.' },
      ],
    },
    {
      id: 44, gradeLevel: 12, textbookVolume: 'SGK Ngữ văn 12 — Tập 1', weekInfo: 'Tuần 16 · Tập 1',
      genreId: 6, topicId: 13, curriculumTrack: 'Nghị luận văn học', era: 'Văn học hiện đại 1945–1975 (1960)',
      title: 'Người lái đò Sông Đà', author: 'Nguyễn Tuân',
      coverImage: IMG.river,
      theme: 'Ca ngợi thiên nhiên Tây Bắc hùng vĩ thơ mộng và "chất vàng mười" của người lao động bình dị',
      summary: 'Đỉnh cao nghệ thuật tùy bút Nguyễn Tuân: khắc họa con Sông Đà mang hai tính cách đối lập — "hung bạo" dữ dằn với đá thác trùng vi và "trữ tình" mềm mại như áng tóc — làm nền tôn vinh tài trí nghệ sĩ của ông lái đò vượt thác.',
      featuredQuote: { text: 'Con Sông Đà tuôn dài tuôn dài như một áng tóc trữ tình, đầu tóc chân tóc ẩn hiện trong mây trời Tây Bắc bung nở hoa ban hoa gạo tháng hai.', source: 'Nguyễn Tuân — Người lái đò Sông Đà (1960)' },
      content: 'Con Sông Đà gợi cảm. Đối với mỗi người, Sông Đà lại gợi một cách. Đã có lần tôi nhìn Sông Đà như một cố nhân. Chuyến ấy ở rừng đi núi cũng đã hơi lâu đã thấy thèm chỗ thoáng. Mải bám gót anh liên lạc, quên đi mất là mình sắp đổ ra Sông Đà. Xuống một cái dốc núi, trước mắt thấy loang loáng như trẻ con nghịch chiếu gương vào mắt mình rồi bỏ chạy.\n\nNhưng ở thượng nguồn, Sông Đà lại cực kì hung bạo với những vách đá chẹt lòng sông như một cái yết hầu, những cái hút nước xoáy tít sẵn sàng lôi tuột thuyền xuống đáy và ba trùng vi thạch trận hiểm ác. Thế nhưng ông lái đò ngoài bảy mươi tuổi vẫn bình tĩnh nắm chặt tay lái, "cưỡi lên thác Sông Đà như cưỡi hổ", phá tan cả ba trùng vi thạch trận như một vị chỉ huy tài ba và một nghệ sĩ thực thụ trên sông nước.',
      map: [
        { type: 'event', label: 'Sông Đà hung bạo', detail: 'Đá bờ sông dựng vách thành, mặt ghềnh Hát Loóng, cái hút nước xoáy tít và ba trùng vi thạch trận.' },
        { type: 'event', label: 'Sông Đà trữ tình', detail: 'Dài như áng tóc trữ tình, mùa xuân xanh ngọc bích, mùa thu lừ lừ chín đỏ, đôi bờ hoang sơ như bờ tiền sử.' },
        { type: 'character', label: 'Ông lái đò Sông Đà', detail: 'Người lao động trí dũng song toàn, thuộc lòng luồng lạch, chiến thắng thiên nhiên bằng bản lĩnh nghệ sĩ.' },
        { type: 'relation', label: 'Chất "vàng mười đã qua thử lửa"', detail: 'Cái nhìn mới mẻ của Nguyễn Tuân sau cách mạng: phát hiện chất nghệ sĩ ngay trong người lao động bình thường.' },
      ],
      compare: { style: 'Tùy bút uyên bác, tài hoa, liên tưởng đa ngành (điện ảnh, quân sự, võ thuật, hội họa) giàu sức tạo hình.', realism: 'Ghi chép chân thực thiên nhiên Tây Bắc hiểm trở và công cuộc xây dựng cuộc sống mới những năm 1960.', humanism: 'Trân trọng và tôn vinh tài hoa, lòng dũng cảm phi thường của người lao động bình dị.', symbol: 'Trùng vi thạch trận · Áng tóc trữ tình · Tay lái ra hoa của ông đò.' },
    },
    {
      id: 45, gradeLevel: 12, textbookVolume: 'SGK Ngữ văn 12 — Tập 1', weekInfo: 'Tuần 17 · Tập 1',
      genreId: 6, topicId: 13, curriculumTrack: 'Nghị luận văn học', era: 'Văn học sau 1975 (1981)',
      title: 'Ai đã đặt tên cho dòng sông?', author: 'Hoàng Phủ Ngọc Tường',
      coverImage: IMG.river,
      theme: 'Bản tình ca văn hóa – lịch sử say đắm về dòng sông Hương và tâm hồn xứ Huế',
      summary: 'Bút ký giàu chất thơ và vốn văn hóa sâu rộng theo suốt thủy trình sông Hương: từ cô gái Di-gan phóng khoáng giữa đại ngàn Trường Sơn, người gái đẹp ngủ mơ giữa đồng Châu Hóa đến điệu slow tình tứ chảy qua lòng thành phố Huế.',
      featuredQuote: { text: 'Sông Hương trở thành người tài nữ đánh đàn lúc đêm khuya... Toàn bộ nền âm nhạc cổ điển Huế đã được sinh thành trên mặt nước của dòng sông này.', source: 'Hoàng Phủ Ngọc Tường — Ai đã đặt tên cho dòng sông?' },
      content: 'Trong những dòng sông đẹp ở các nước mà tôi thường nghe nói đến, hình như chỉ sông Hương là thuộc về một thành phố duy nhất. Trước khi về đến vùng châu thổ êm đềm, nó đã là một bản trường ca của rừng già, rầm rộ giữa bóng cây đại ngàn, mãnh liệt qua những ghềnh thác — như một cô gái Di-gan phóng khoáng và man dại.\n\nKhi về tới ngoại vi thành phố Huế, sông Hương uốn một cánh cung rất nhẹ sang đến Cồn Hến; đường cong ấy làm cho dòng sông mềm hẳn đi, như một tiếng "vâng" không nói ra của tình yêu. Sông Hương chảy lững lờ như điệu slow tình cảm dành riêng cho Huế, lưu giữ biết bao trang sử oanh liệt, mạch nguồn thi ca và cả nền âm nhạc cổ điển xứ Huế.',
      map: [
        { type: 'event', label: 'Thượng nguồn: Cô gái Di-gan phóng khoáng', detail: 'Bản trường ca rừng già mãnh liệt giữa đại ngàn Trường Sơn, giàu cá tính tiềm ẩn.' },
        { type: 'event', label: 'Trong lòng Huế: Điệu slow tình tứ', detail: 'Đường cong mềm mại như tiếng "vâng" của tình yêu, gắn bó thủy chung với thành phố Huế.' },
        { type: 'relation', label: 'Dòng sông Lịch sử & Thi ca', detail: 'Chứng nhân hào hùng các triều đại và cội nguồn cảm hứng của âm nhạc, thơ ca Việt Nam.' },
      ],
      compare: { style: 'Bút ký giàu chất thơ, giàu chất trí tuệ, liên tưởng văn hóa — âm nhạc — lịch sử mềm mại và sâu lắng.', realism: 'Miêu tả tinh tường địa lý thủy trình sông Hương từ Trường Sơn xuôi về kinh đô Huế.', humanism: 'Tình yêu quê hương xứ Huế nồng nàn và niềm tự hào về trầm tích văn hóa dân tộc.', symbol: 'Cô gái Di-gan · Tiếng "vâng" tình yêu · Điệu slow xứ Huế · Người tài nữ đánh đàn.' },
    },

    /* ===================== NGỮ VĂN 12 — TẬP 2 ===================== */
    {
      id: 46, gradeLevel: 12, textbookVolume: 'SGK Ngữ văn 12 — Tập 2', weekInfo: 'Tuần 23 · Tập 2',
      genreId: 1, topicId: 12, curriculumTrack: 'Nghị luận văn học', era: 'Văn học chống Mỹ (1965)',
      title: 'Rừng xà nu', author: 'Nguyễn Trung Thành',
      coverImage: IMG.fire,
      theme: 'Bản anh hùng ca về sức sống bất diệt và tinh thần đồng khởi của đồng bào Tây Nguyên',
      summary: 'Qua lời kể trang trọng của cụ Mết trong đêm Tnú về thăm làng Xô Man, truyện dựng nên hai tượng đài lồng ghép tuyệt đẹp: rừng xà nu nối tiếp vươn lên trong mưa bom và chàng anh hùng Tnú với mười ngón tay bốc cháy nhựa xà nu.',
      featuredQuote: { text: 'Không có gì mạnh bằng lửa xà nu. Chúng nó đã cầm súng, mình phải cầm giáo!', source: 'Nguyễn Trung Thành — Rừng xà nu (1965)' },
      content: 'Làng ở trong tầm đại bác của đồn giặc. Hầu hết đạn đại bác đều rơi vào ngọn đồi xà nu cạnh con nước lớn. Cả rừng xà nu hàng vạn cây không có cây nào không bị thương. Có những cây bị chặt đứt ngang nửa thân mình, đổ ào ào như một trận bão. Nhưng cạnh một cây xà nu mới ngã gục, đã có bốn năm cây con mọc lên, ngọn xanh rờn, hình nhọn mũi tên lao thẳng lên bầu trời.\n\nGiữa rừng xà nu ấy lớn lên những con người làng Xô Man kiên trung: cụ Mết râu dài tới ngực, tiếng nói ồm ồm như vang trong lồng ngực; bé Heng nhanh nhẹn; Dít gan góc; và Tnú — người con trai bị giặc tẩm nhựa xà nu đốt cháy mười đầu ngón tay mà không một tiếng kêu van, rồi đứng lên cầm vũ khí chiến đấu suốt đời vì buôn làng.',
      map: [
        { type: 'event', label: 'Biểu tượng Rừng xà nu bất diệt', detail: 'Mang thương tích bom đạn nhưng nhựa ứa thơm ngào ngạt, thế hệ cây con nối tiếp vươn thẳng đón ánh sáng.' },
        { type: 'character', label: 'Tnú', detail: 'Anh hùng Tây Nguyên trung thực, gan góc, mang nỗi đau mất vợ con và đôi bàn tay lửa trở thành biểu tượng bất khuất.' },
        { type: 'character', label: 'Cụ Mết & Thế hệ Dít, Heng', detail: 'Sự tiếp nối ba thế hệ làng Xô Man trong cuộc đấu tranh bảo vệ buôn làng.' },
        { type: 'relation', label: 'Chân lý "Chúng nó cầm súng, mình phải cầm giáo"', detail: 'Từ đau thương tay không, đồng bào Tây Nguyên vùng lên đồng khởi bằng sức mạnh tự lực.' },
      ],
    },
    {
      id: 47, gradeLevel: 12, textbookVolume: 'SGK Ngữ văn 12 — Tập 2', weekInfo: 'Tuần 24 · Tập 2',
      genreId: 1, topicId: 12, curriculumTrack: 'Đọc hiểu', era: 'Văn học chống Mỹ (1966)',
      title: 'Những đứa con trong gia đình', author: 'Nguyễn Thi',
      coverImage: IMG.fire,
      theme: 'Truyền thống yêu nước căm thù giặc chảy mãi như "khúc sông" nối tiếp giữa các thế hệ Nam Bộ',
      summary: 'Qua dòng hồi ức lúc tỉnh lúc mê của chiến sĩ trẻ Việt bị thương giữa chiến trường, truyện kể sống động câu chuyện gia đình nông dân Nam Bộ kiên cường: chú Năm giữ cuốn sổ truyền thống, chị Chiến tháo vát giống hệt má và cậu em Việt hồn nhiên mà anh dũng.',
      featuredQuote: { text: 'Chuyện gia đình ta cũng dài như sông, để rồi chú chia cho mỗi người một khúc mà ghi vào đó.', source: 'Nguyễn Thi — Những đứa con trong gia đình' },
      content: 'Việt bị thương nặng nằm lại giữa chiến trường, lúc tỉnh lúc mê nhưng ngón tay vẫn đặt sẵn trên cò súng. Trong dòng hồi ức chập chờn hiện về đêm hai chị em tranh nhau đi tòng quân, khiêng bàn thờ má sang gửi nhà chú Năm, và hình ảnh chị Chiến đứng giữa nhà sắp xếp việc ruộng vườn y hệt dáng má năm xưa.\n\nGia đình ấy có cuốn sổ chép truyền thống của chú Năm như một dòng sông dài: thế hệ đi trước ngã xuống thì thế hệ con cháu lại tiếp bước cầm súng trả thù nhà, đền nợ nước.',
      map: [
        { type: 'character', label: 'Việt', detail: 'Cậu bé hồn nhiên, thích bắn chim câu cá nhưng ra trận vô cùng gan góc, bắn cháy xe bọc thép giặc.' },
        { type: 'character', label: 'Chị Chiến', detail: 'Người chị đảm đang, chín chắn, mang trọn vẹn khí chất kiên cường của người mẹ Nam Bộ.' },
        { type: 'relation', label: 'Khúc sông truyền thống gia đình', detail: 'Sự hòa quyện thiêng liêng giữa tình cảm gia đình và lòng yêu nước chống Mỹ.' },
      ],
    },
    {
      id: 48, gradeLevel: 12, textbookVolume: 'SGK Ngữ văn 12 — Tập 2', weekInfo: 'Tuần 25 · Tập 2',
      genreId: 1, topicId: 11, curriculumTrack: 'Nghị luận văn học', era: 'Văn học đổi mới sau 1975 (1983)',
      title: 'Chiếc thuyền ngoài xa', author: 'Nguyễn Minh Châu',
      coverImage: IMG.wave,
      theme: 'Mối quan hệ giữa Nghệ thuật và Đời sống — cần nhìn con người và cuộc đời bằng cái nhìn đa diện, sâu sắc',
      summary: 'Kiệt tác mang tính phát ngôn của văn học đổi mới: nghệ sĩ nhiếp ảnh Phùng ngỡ ngàng phát hiện đằng sau bức ảnh "đắt trời cho" về con thuyền ngoài xa mờ sương lại là bi kịch bạo hành gia đình và câu chuyện đầy xót xa nơi tòa án huyện của người đàn bà hàng chài.',
      featuredQuote: { text: 'Đàn bà ở thuyền chúng tôi phải sống cho con chứ không thể sống cho mình như ở trên đất được!', source: 'Nguyễn Minh Châu — Chiếc thuyền ngoài xa (1983)' },
      content: 'Phùng được cử về vùng biển miền Trung chụp ảnh cho bộ lịch nghệ thuật. Một buổi sáng mờ sương, anh bắt gặp "một cảnh đắt trời cho": mũi thuyền in nét mơ hồ lòe nhòe vào bầu sương mù trắng như sữa có pha đôi chút màu hồng hồng do ánh mặt trời chiếu vào — toàn bộ khung cảnh đẹp như một bức tranh mực tàu của danh họa cổ.\n\nThế nhưng khi chiếc thuyền đâm thẳng vào bờ, Phùng kinh hoàng chứng kiến gã chồng cục súc rút chiếc thắt lưng quật tới tấp vào lưng người vợ cam chịu. Sau này tại tòa án huyện, trước lời khuyên ly hôn của chánh án Đẩu và Phùng, người đàn bà hàng chài bất ngờ van xin đừng bắt bỏ chồng: trên biển động cần một người đàn ông chèo chống để nuôi đàn con đông đúc. Phùng bừng tỉnh nhận ra không thể nhìn cuộc đời giản đơn một chiều — nghệ thuật chân chính phải gắn chặt với nỗi đau và thân phận con người.',
      map: [
        { type: 'event', label: 'Phát hiện 1: Bức ảnh "đắt trời cho"', detail: 'Vẻ đẹp toàn bích của chiếc thuyền ngoài xa trong bình minh sương sớm — cái đẹp nghệ thuật nhìn từ xa.' },
        { type: 'event', label: 'Phát hiện 2: Bi kịch bạo hành trên bãi biển', detail: 'Hiện thực đời sống trần trụi, nghịch lý đằng sau vỏ bọc lãng mạn.' },
        { type: 'character', label: 'Người đàn bà hàng chài', detail: 'Ngoại hình lam lũ, nhẫn nhục nhưng sâu sắc thấu hiểu lẽ đời và mang tình mẫu tử bao la.' },
        { type: 'relation', label: 'Bài học Nghệ thuật gắn với Cuộc đời', detail: 'Tấm ảnh đen trắng treo mãi trong phòng Phùng vẫn hiện lên sắc hồng sương mai cùng bóng người đàn bà bước ra từ tấm ảnh.' },
      ],
      compare: { style: 'Truyện ngắn triết luận thế sự sâu sắc, tình huống nhận thức đảo ngược bất ngờ.', realism: 'Nhìn thẳng vào cái đói nghèo, tăm tối và bi kịch gia đình hậu chiến những năm 1980.', humanism: 'Kêu gọi cái nhìn đa chiều, cảm thông sâu sắc với nỗi khổ và vẻ đẹp khuất lấp của người phụ nữ.', symbol: 'Chiếc thuyền ngoài xa · Câu chuyện tòa án huyện · Tấm ảnh đen trắng có sắc hồng.' },
    },
    {
      id: 49, gradeLevel: 12, textbookVolume: 'SGK Ngữ văn 12 — Tập 2', weekInfo: 'Tuần 28 · Tập 2',
      genreId: 1, topicId: 1, curriculumTrack: 'Đọc hiểu', era: 'Văn học Mỹ hiện đại (1952)',
      title: 'Ông già và biển cả (Trích đoạn)', author: 'E. Hê-minh-uê',
      coverImage: IMG.wave,
      theme: 'Khát vọng chinh phục, ý chí kiên cường và nguyên lý "Tảng băng trôi" của Hê-minh-uê',
      summary: 'Đoạn trích cao trào tả cuộc vật lộn đơn độc suốt ngày đêm của ông lão đánh cá Xan-ti-a-gô với con cá kiếm khổng lồ ngoài khơi vịnh Gơn-xtrim — khúc ca bất khuất về phẩm giá con người trước thiên nhiên dữ dội.',
      featuredQuote: { text: 'Con người có thể bị hủy diệt nhưng không thể bị khuất phục.', source: 'E. Hê-minh-uê — Ông già và biển cả' },
      content: 'Sau 84 ngày ra khơi tay trắng, ông lão Xan-ti-a-gô một mình lái chiếc thuyền nhỏ ra tít ngoài khơi xa và câu được con cá kiếm khổng lồ lớn hơn cả chiều dài con thuyền. Suốt hai ngày đêm ròng rã, bàn tay rướm máu vì dây câu, đói khát và hoa mắt, ông lão vẫn bền bỉ giữ dây và đối thoại với con cá như một đối thủ xứng tầm, một người anh em cao quý.\n\nKhi con cá kiếm lượn những vòng cuối cùng quanh mạn thuyền, Xan-ti-a-gô dồn hết tàn lực phóng mũi lao kết liễu con cá khổng lồ — chiến thắng tuyệt đẹp của trí tuệ, kinh nghiệm và bản lĩnh con người.',
      map: [
        { type: 'character', label: 'Ông lão Xan-ti-a-gô', detail: 'Biểu tượng nghị lực phi thường, phẩm giá kiên cường và lòng tôn trọng đối thủ lớn.' },
        { type: 'character', label: 'Con cá kiếm khổng lồ', detail: 'Biểu tượng của thiên nhiên hùng vĩ và giấc mơ chinh phục lớn lao của đời người.' },
        { type: 'relation', label: 'Nguyên lý "Tảng băng trôi"', detail: 'Lời văn giản dị khách quan (1 phần nổi) hàm chứa 7 phần chìm triết lý nhân sinh sâu sắc.' },
      ],
    },
    {
      id: 50, gradeLevel: 12, textbookVolume: 'SGK Ngữ văn 12 — Tập 2', weekInfo: 'Tuần 26 · Tập 2',
      genreId: 1, topicId: 11, curriculumTrack: 'Đọc hiểu', era: 'Văn học đổi mới sau 1975',
      title: 'Một người Hà Nội', author: 'Nguyễn Khải',
      coverImage: IMG.porridge,
      theme: 'Cốt cách thanh lịch, tự trọng và bản lĩnh gìn giữ văn hóa truyền thống của người Hà Nội',
      summary: 'Qua chân dung cô Hiền trải qua bao biến thiên lịch sử của Thủ đô từ trước 1945 đến thời đổi mới, Nguyễn Khải trân trọng gọi bà là "một hạt bụi vàng" góp phần làm nên ánh sáng văn hóa bền vững của Hà Nội.',
      featuredQuote: { text: 'Một người như cô phải chết đi thật tiếc, lại một hạt bụi vàng của Hà Nội rơi xuống chìm sâu vào lớp đất cổ.', source: 'Nguyễn Khải — Một người Hà Nội' },
      content: 'Cô Hiền không thuộc loại người nói lời hoa mỹ, nhưng cách sống của cô từ nếp ăn mặc, dạy con giữ lòng tự trọng "chớ có sống bám" đến cách ứng xử điềm tĩnh giữa mọi biến động thời cuộc đều toát lên phẩm chất văn hóa sâu bền của người Tràng An.\n\nCũng như cây si cổ thụ trước đền Ngọc Sơn từng bị bão đánh bật rễ tưởng chết mà vẫn hồi sinh xanh tốt nhờ tình yêu của người dân phố cổ, cốt cách thanh lịch và nhân hậu của những "hạt bụi vàng" như cô Hiền chính là sức sống trường tồn của Hà Nội.',
      map: [
        { type: 'character', label: 'Cô Hiền — "Hạt bụi vàng Hà Nội"', detail: 'Sống thẳng thắn, thực tế mà thanh cao, luôn giữ gìn nền nếp và lòng tự trọng.' },
        { type: 'event', label: 'Hình ảnh Cây si cổ thụ đền Ngọc Sơn', detail: 'Biểu tượng sức sống bền bỉ, tự hồi sinh của bản sắc văn hóa Hà Nội qua mọi giông bão.' },
      ],
    },
  ];

  /* CHUYỂN HÓA RAW_WORKS -> CÁC THỰC THỂ CHUẨN DB (works, workNodes, characters) */
  const WORKS = [];
  const WORK_NODES = [];
  const CHARACTERS = [];
  const COMPARE_PROFILES = {};
  const EXTRA_CLOSE_READING = {};

  let nextNodeId = 101;
  let nextCharId = 101;

  // Bố cục tọa độ thông minh cho 2, 3 hoặc 4 mắt xích SVG không bao giờ chồng đè
  const LAYOUTS = {
    2: [
      { x: 110, y: 150 },
      { x: 390, y: 150 },
    ],
    3: [
      { x: 80,  y: 160 },
      { x: 255, y: 65  },
      { x: 430, y: 160 },
    ],
    4: [
      { x: 65,  y: 155 },
      { x: 255, y: 58  },
      { x: 445, y: 155 },
      { x: 255, y: 252 },
    ],
  };

  RAW_WORKS.forEach((rw, idx) => {
    const iso = `2026-10-${String((idx % 25) + 1).padStart(2, '0')}T08:00:00.000Z`;
    WORKS.push({
      id: rw.id,
      genreId: rw.genreId,
      topicId: rw.topicId,
      title: rw.title,
      author: rw.author,
      gradeLevel: rw.gradeLevel,
      textbookVolume: rw.textbookVolume,
      weekInfo: rw.weekInfo,
      curriculumTrack: rw.curriculumTrack,
      era: rw.era,
      coverImage: `assets/images/covers/work-${String(rw.id).padStart(2, '0')}.jpg`,
      featuredQuote: rw.featuredQuote,
      summary: rw.summary,
      content: rw.content,
      theme: rw.theme,
      featured: idx < 6,
      createdBy: 2,
      status: 'published',
      createdAt: iso,
      updatedAt: iso,
    });

    const nodes = rw.map || [];
    const pts = LAYOUTS[nodes.length] || LAYOUTS[3];
    const createdIds = [];

    nodes.forEach((n, ni) => {
      const nid = nextNodeId++;
      createdIds.push(nid);
      let charId = null;

      if (n.type === 'character') {
        charId = nextCharId++;
        CHARACTERS.push({
          id: charId,
          workId: rw.id,
          name: n.label,
          role: ni === 0 ? 'Nhân vật trọng tâm' : 'Nhân vật tiêu biểu',
          traits: [rw.era.split('(')[0].trim(), rw.curriculumTrack],
          relation: `Xuất hiện trong ${rw.title} (${rw.author})`,
          detail: n.detail,
          quote: rw.featuredQuote.text,
          status: 'active',
          createdAt: iso,
          updatedAt: iso,
        });
      }

      WORK_NODES.push({
        id: nid,
        workId: rw.id,
        characterId: charId,
        type: n.type,
        label: n.label,
        detail: n.detail,
        x: pts[ni] ? pts[ni].x : 220,
        y: pts[ni] ? pts[ni].y : 140,
        fromNodeId: ni > 0 ? createdIds[0] : null,
        toNodeId: ni > 1 ? createdIds[ni - 1] : null,
        order: ni + 1,
        status: 'active',
        createdAt: iso,
        updatedAt: iso,
      });
    });

    if (rw.compare) {
      COMPARE_PROFILES[rw.id] = rw.compare;
    } else {
      COMPARE_PROFILES[rw.id] = {
        style: `${rw.era} · ${rw.curriculumTrack}`,
        realism: rw.summary,
        humanism: rw.theme,
        symbol: rw.featuredQuote.text.split('\n')[0],
      };
    }

    // Tự động tạo chú giải Close Reading khớp chính xác câu văn nổi bật trong content
    const sentences = rw.content
      .split(/\n+/)
      .map((s) => s.trim())
      .filter((s) => s.length >= 28);
    if (sentences.length) {
      const firstClip = sentences[0].slice(0, Math.min(72, sentences[0].length)).trim();
      const lastSent = sentences[sentences.length - 1];
      const lastClip = lastSent.slice(0, Math.min(72, lastSent.length)).trim();
      const crList = [
        {
          id: `cr-sgk-${rw.id}-1`,
          phrase: firstClip,
          themeKey: 'nghe-thuat',
          device: `Mở đầu ấn tượng · ${rw.era}`,
          analysis: `${rw.summary}`,
          modelSentence: `Ngay từ những dòng mở đầu của "${rw.title}", ${rw.author} đã dẫn dắt người đọc bước vào không gian nghệ thuật đặc trưng để làm nổi bật ${rw.theme.toLowerCase()}.`,
        },
      ];
      if (lastClip !== firstClip) {
        crList.push({
          id: `cr-sgk-${rw.id}-2`,
          phrase: lastClip,
          themeKey: 'nhan-dao',
          device: 'Chiều sâu tư tưởng & Dư âm nghệ thuật',
          analysis: `Đoạn trích kết đọng giá trị cốt lõi của tác phẩm: ${rw.theme}.`,
          modelSentence: `Khép lại "${rw.title}", dư âm về "${rw.theme.toLowerCase()}" tiếp tục ngân vang, khẳng định vị trí bền vững của ${rw.author} trong chương trình ${rw.textbookVolume}.`,
        });
      }
      EXTRA_CLOSE_READING[rw.id] = crList;
    }
  });

  // Mỗi mắt xích là một điểm đọc có thể khám phá, không tự cộng tiến độ.
  const ADDED_NODES = [];
  function addReadingPath(workId, firstId, stops) {
    stops.forEach(([label, detail], i) => {
      ADDED_NODES.push({
        id: firstId + i, workId, type: 'event', characterId: null, label, detail,
        ...LAYOUTS[stops.length][i], order: i + 1,
        fromNodeId: i ? firstId + i - 1 : null, toNodeId: null, status: 'active',
      });
    });
  }
  addReadingPath(7, 701, [
    ['Hai trạng thái', 'Sóng lúc dữ dội, lúc dịu êm. Tìm những cặp từ đối lập ở khổ đầu và thử giải thích vì sao cả hai đều đúng với tâm trạng người đang yêu.'],
    ['Nỗi nhớ', 'Hình ảnh sóng ở những tầng nước khác nhau mở ra chiều sâu của nỗi nhớ. Khi lời thơ chuyển sang người con gái trực tiếp nói về mình, nhịp điệu thay đổi ra sao?'],
    ['Khát vọng gắn bó', 'Từ nỗi lo về thời gian hữu hạn, người con gái ước được hòa mình vào biển lớn. Đối chiếu hình ảnh con sóng ở đầu và cuối bài để nhận ra sự thay đổi ấy.'],
  ]);
  addReadingPath(8, 801, [
    ['Đối thoại với xác', 'Trương Ba tin mình vẫn giữ được tâm hồn trong sạch. Xác hàng thịt nhắc lại những hành động cho thấy thể xác đã chi phối ông. Lời nào làm ông lúng túng nhất?'],
    ['Gặp người thân', 'Người vợ muốn ra đi, cháu gái xa lánh ông, người con dâu cảm thông nhưng đau khổ. Qua ba phản ứng ấy, Trương Ba hiểu thêm điều gì về cuộc sống vay mượn của mình?'],
    ['Lựa chọn cuối', 'Khi trò chuyện với Đế Thích, Trương Ba từ chối sống nhờ thân xác khác và xin cho cu Tị được sống. Quyết định ấy giải quyết mâu thuẫn giữa tồn tại và sống đúng với mình ra sao?'],
  ]);
  WORK_NODES.push(...ADDED_NODES);

  /* 16 CÂU HỎI QUIZ PHÂN TÍCH MỚI BAO PHỦ NGỮ VĂN 10 – 11 – 12 */
  const EXTRA_QUIZ_QUESTIONS = [
    { id: 101, workId: 9, question: 'Động lực cao đẹp nào thôi thúc Đăm Săn quyết chiến với Mtao Mxây?', options: ['Tranh giành đất đai giàu có', 'Bảo vệ danh dự, giành lại vợ Hơ Nhị và củng cố sự lớn mạnh của cộng đồng', 'Muốn khoe sức mạnh với các thần linh', 'Trả thù cho cha mẹ'], correctIndex: 1, hint: 'Liên hệ đặc trưng người anh hùng sử thi luôn đại diện cho danh dự buôn làng.', explanation: 'Người anh hùng sử thi Đăm Săn chiến đấu vì danh dự, hạnh phúc gia đình và sự phồn thịnh chung của cả bộ tộc Ê-đê.', status: 'active' },
    { id: 102, workId: 14, question: 'Điểm độc đáo về hình thức nghệ thuật trong bài thơ "Cảnh ngày hè" của Nguyễn Trãi là gì?', options: ['Dùng thể thơ lục bát dân gian', 'Xen câu thơ lục ngôn (6 chữ) vào thể thơ thất ngôn Đường luật', 'Viết hoàn toàn bằng chữ Hán', 'Sử dụng phép nói quá liên hoàn'], correctIndex: 1, hint: 'Đếm số chữ ở câu đầu và câu cuối bài thơ.', explanation: 'Câu mở đầu ("Rồi hóng mát thuở ngày trường") và câu kết ("Dân giàu đủ khắp đòi phương") gồm 6 chữ — sáng tạo đậm dấu ấn thơ Nôm Nguyễn Trãi.', status: 'active' },
    { id: 103, workId: 22, question: 'Trong đoạn trích "Trao duyên", vì sao Thúy Kiều dùng hai từ "cậy" và "chịu lời" thay vì "nhờ" và "nhận lời"?', options: ['Để tạo vần bằng cho câu thơ lục bát', 'Thể hiện sự gửi gắm tin cậy tuyệt đối cùng thái độ khẩn khoản nài ép đầy xót xa', 'Do Kiều giận dỗi Thúy Vân', 'Để chứng tỏ quyền uy người chị cả'], correctIndex: 1, hint: 'Chú ý sắc thái nghĩa tinh tế giữa "cậy" (tin tưởng gửi gắm) và "chịu" (nài ép đón nhận thiệt thòi).', explanation: 'Nguyễn Du chọn chữ bậc thầy: "cậy" gửi trọn niềm tin thiêng liêng, còn "chịu" cho thấy Kiều thấu hiểu sự thiệt thòi của em khi nhận mối duyên thừa.', status: 'active' },
    { id: 104, workId: 26, question: 'Âm thanh nào ở cuối bài "Câu cá mùa thu" (Nguyễn Khuyến) tạo nên nghệ thuật "lấy động tả tĩnh" tuyệt vời?', options: ['Tiếng gió thổi ào ào qua lũy tre', 'Tiếng "cá đâu đớp động dưới chân bèo"', 'Tiếng người gọi đò bên sông', 'Tiếng sấm đầu mùa thu'], correctIndex: 1, hint: 'Đọc câu thơ kết của bài Thu điếu.', explanation: 'Một tiếng cá đớp mồi rất khẽ dưới chân bèo chẳng những không phá vỡ không gian tĩnh mịch mà càng khắc sâu cái vắng lặng tuyệt đối của làng quê.', status: 'active' },
    { id: 105, workId: 30, question: 'Hình ảnh chuyến tàu đêm đi qua phố huyện trong "Hai đứa trẻ" (Thạch Lam) mang ý nghĩa biểu tượng gì?', options: ['Sự ồn ào phá tan giấc ngủ của dân nghèo', 'Biểu tượng của thế giới ánh sáng, ký ức đẹp và khát vọng đổi đời tuy còn mơ hồ', 'Cảnh báo sự phát triển quá nhanh của đô thị', 'Nỗi sợ hãi trước công nghệ hiện đại'], correctIndex: 1, hint: 'Chú ý cảm xúc háo hức chờ đợi hằng đêm của chị em Liên và An.', explanation: 'Đoàn tàu rực sáng từ Hà Nội mang đến một thế giới khác hẳn phố huyện tăm tối, thắp lên khát vọng hướng tới cuộc sống tươi sáng của những kiếp người nhỏ bé.', status: 'active' },
    { id: 106, workId: 31, question: 'Vì sao cảnh Huấn Cao cho chữ Quản ngục trong "Chữ người tử tù" được Nguyễn Tuân gọi là "cảnh tượng xưa nay chưa từng có"?', options: ['Vì viết chữ bằng bút sắt thay vì bút lông', 'Vì diễn ra ngay trong ngục tối tăm dơ bẩn và đảo ngược hoàn toàn vị thế kẻ tử tù — người cai ngục', 'Vì có hàng trăm người đứng xem', 'Vì Quản ngục ép buộc Huấn Cao phải viết'], correctIndex: 1, hint: 'Quan sát không gian, ánh sáng và tư thế của Huấn Cao với Quản ngục.', explanation: 'Cái Đẹp được sáng tạo giữa chốn tù ngục nhơ bẩn; người tử tù đeo gông xiềng lại uy nghi ban phát cái Đẹp và răn dạy đạo lý, còn cai ngục khúm núm bái lĩnh.', status: 'active' },
    { id: 107, workId: 34, question: 'Câu thơ "Tháng giêng ngon như một cặp môi gần" trong "Vội vàng" (Xuân Diệu) độc đáo ở điểm nào?', options: ['Dùng bút pháp ước lệ lấy thiên nhiên làm chuẩn mực', 'Lấy vẻ đẹp rạo rực của con người tuổi trẻ làm thước đo cho vẻ đẹp thiên nhiên', 'Tả món ăn ngon ngày Tết', 'Nhấn mạnh nỗi buồn mùa xuân sắp hết'], correctIndex: 1, hint: 'So sánh cách cảm nhận mới mẻ của Thơ mới với thơ cổ điển.', explanation: 'Nếu thơ xưa lấy thiên nhiên chuẩn mực cho con người ("mặt hoa da phấn"), Xuân Diệu táo bạo đảo ngược: lấy chính vẻ đẹp tươi trẻ, căng tràn sức sống của con người làm chuẩn mực cho mùa xuân.', status: 'active' },
    { id: 108, workId: 35, question: 'Hai câu kết "Lòng quê dợn dợn vời con nước / Không khói hoàng hôn cũng nhớ nhà" của Huy Cận sáng tạo từ ý thơ của tác giả Đường thi nào?', options: ['Lý Bạch', 'Đỗ Phủ', 'Thôi Hiệu (Hoàng Hạc lâu)', 'Bạch Cư Dị'], correctIndex: 2, hint: 'Nhớ câu "Yên ba giang thượng sử nhân sầu" trong Hoàng Hạc lâu.', explanation: 'Thôi Hiệu thấy khói sóng trên sông mới chạnh lòng nhớ quê, còn Huy Cận khẳng định nỗi nhớ quê hương đất nước luôn thường trực sâu thẳm ngay cả khi "không khói hoàng hôn".', status: 'active' },
    { id: 109, workId: 40, question: 'Nghệ thuật lập luận sắc bén nhất ở phần mở đầu "Tuyên ngôn Độc lập" (Hồ Chí Minh) là gì?', options: ['Kể lại toàn bộ lịch sử 4000 năm dựng nước', 'Trích dẫn Tuyên ngôn Độc lập Mỹ (1776) và Pháp (1791) để "gậy ông đập lưng ông" rồi suy rộng sang quyền độc lập dân tộc', 'Chỉ trích trực tiếp các nước đồng minh', 'Dùng nhiều biện pháp ẩn dụ thơ ca'], correctIndex: 1, hint: 'Chú ý hai văn kiện nổi tiếng Bác trích dẫn ngay đầu bản Tuyên ngôn.', explanation: 'Trích chính tuyên ngôn của Mỹ và Pháp khiến các thế lực đế quốc không thể chối cãi, đồng thời nâng quyền bình đẳng cá nhân thành quyền độc lập thiêng liêng của mọi dân tộc.', status: 'active' },
    { id: 110, workId: 41, question: 'Kết cấu đối đáp "Mình – Ta" trong bài thơ "Việt Bắc" (Tố Hữu) tạo nên hiệu quả nghệ thuật đặc sắc nào?', options: ['Làm bài thơ mang tính chất tranh luận gay gắt', 'Biến tình cảm chính trị cách mạng thành nghĩa tình sâu nặng, ngọt ngào như ca dao dân tộc', 'Phân biệt rõ người ở lại và người ra đi là hai thế giới đối lập', 'Tăng tính hài hước trào phúng'], correctIndex: 1, hint: 'Liên hệ cách xưng hô "mình – ta" quen thuộc trong ca dao Việt Nam.', explanation: 'Cách xưng hô "mình – ta" hòa quyện truyền thống dân ca khiến cuộc chia tay lịch sử trở nên thiết tha, đậm đà đạo lý "uống nước nhớ nguồn".', status: 'active' },
    { id: 111, workId: 42, question: 'Tư tưởng cốt lõi xuyên suốt đoạn trích "Đất Nước" của Nguyễn Khoa Điềm là gì?', options: ['Đất Nước chỉ được tạo nên bởi các vị vua anh minh', 'Đất Nước của Nhân dân — do nhân dân vô danh sáng tạo, gìn giữ và hóa thân thành', 'Đất Nước chỉ tồn tại trong sách sử cổ đại', 'Đất Nước tách rời khỏi đời sống cá nhân'], correctIndex: 1, hint: 'Nhớ câu thơ khẳng định "Để Đất Nước này là Đất Nước Nhân dân".', explanation: 'Nguyễn Khoa Điềm phát hiện sâu sắc: chính hàng triệu người dân bình dị đã làm nên dáng hình địa lý, truyền thống văn hóa và lịch sử 4000 năm của Đất Nước.', status: 'active' },
    { id: 112, workId: 44, question: 'Hai nét tính cách đối lập nhưng thống nhất của con Sông Đà dưới ngòi bút Nguyễn Tuân là gì?', options: ['Nhỏ bé và nông cạn', 'Hung bạo dữ dằn và Trữ tình thơ mộng', 'Lặng lẽ và đơn điệu', 'Buồn bã và u ám'], correctIndex: 1, hint: 'Nhớ hình ảnh "trùng vi thạch trận" đối lập với "áng tóc trữ tình".', explanation: 'Nguyễn Tuân khắc họa Sông Đà như một sinh thể sống động với hai diện mạo: "hung bạo" thách thức con người và "trữ tình" quyến rũ, làm nổi bật tài hoa của ông lái đò.', status: 'active' },
    { id: 113, workId: 45, question: 'Khi chảy vào giữa lòng thành phố Huế, sông Hương được Hoàng Phủ Ngọc Tường ví với điều gì?', options: ['Con ngựa bất kham giữa thảo nguyên', 'Điệu slow tình cảm dành riêng cho Huế và đường cong như tiếng "vâng" của tình yêu', 'Dòng thác đổ ầm ầm từ đỉnh núi', 'Mặt gương lạnh lẽo không gợn sóng'], correctIndex: 1, hint: 'Chú ý liên tưởng âm nhạc độc đáo của Hoàng Phủ Ngọc Tường.', explanation: 'Dòng sông chậm rãi, dịu dàng uốn lượn quanh kinh thành như điệu slow trữ tình — biểu hiện tình cảm sâu lắng của dòng sông gắn bó thủy chung với xứ Huế.', status: 'active' },
    { id: 114, workId: 46, question: 'Hình tượng "Rừng xà nu" trong truyện ngắn cùng tên của Nguyễn Trung Thành mang ý nghĩa biểu tượng nào?', options: ['Sự hoang sơ chưa có bàn tay con người', 'Sức sống bất diệt, tinh thần kiên cường bất khuất nối tiếp qua các thế hệ đồng bào Tây Nguyên', 'Nỗi buồn mất mát không thể bù đắp', 'Cảnh đẹp du lịch vùng cao'], correctIndex: 1, hint: 'Nhớ chi tiết "cạnh một cây mới ngã gục đã có bốn năm cây con mọc lên".', explanation: 'Cây xà nu đầy thương tích bom đạn nhưng ham ánh sáng mặt trời và nối tiếp sinh sôi chính là biểu tượng nghệ thuật tuyệt đẹp cho người dân làng Xô Man trong kháng chiến chống Mỹ.', status: 'active' },
    { id: 115, workId: 48, question: 'Qua câu chuyện tại tòa án huyện trong "Chiếc thuyền ngoài xa", Nguyễn Minh Châu gửi gắm thông điệp nghệ thuật nào?', options: ['Nghệ thuật chỉ cần chụp lại vẻ đẹp hoàn mỹ nhìn từ xa', 'Không thể nhìn cuộc đời và con người đơn giản một chiều; nghệ thuật phải gắn liền với đời sống đa diện và số phận con người', 'Người đàn bà hàng chài nên từ bỏ nghề đi biển ngay lập tức', 'Nhiếp ảnh không phản ánh được sự thật'], correctIndex: 1, hint: 'Liên hệ hai phát hiện trái ngược của nghệ sĩ Phùng trên bờ biển.', explanation: 'Phát hiện thứ hai đánh vỡ ảo tưởng lãng mạn, giúp Phùng nhận ra vẻ đẹp khuất lấp sau ngoại hình lam lũ và chân lý: nghệ thuật chân chính không bao giờ tách rời nỗi đau đời thường.', status: 'active' },
    { id: 116, workId: 49, question: 'Nguyên lý nghệ thuật nổi tiếng nào của E. Hê-minh-uê được thể hiện đậm nét qua "Ông già và biển cả"?', options: ['Nguyên lý "Tảng băng trôi" (1 phần nổi, 7 phần chìm)', 'Bút pháp trào phúng phóng đại', 'Thơ tượng trưng siêu thực', 'Lối kể chuyện biền ngẫu'], correctIndex: 0, hint: 'Tác phẩm tả hành động giản dị khách quan nhưng hàm ẩn nhiều tầng triết lý sâu xa.', explanation: 'Hê-minh-uê viết ngắn gọn, tiết chế bình luận để người đọc tự khám phá 7 phần chìm giàu ý nghĩa về bản lĩnh, cô đơn và phẩm giá bất khuất của con người.', status: 'active' },
  ];

  /* 6 KHUNG DÀN Ý GỢI Ý CỦA GIÁO VIÊN CHO CÁC TÁC PHẨM THI THPT QUAN TRỌNG */
  const EXTRA_OUTLINES = [
    {
      id: 101, workId: 22, createdBy: 2, status: 'published',
      title: 'Dàn ý mẫu GV: Diễn biến tâm trạng Thúy Kiều trong "Trao duyên"',
      intro: 'Giới thiệu đại thi hào Nguyễn Du, vị trí đoạn trích "Trao duyên" (mở đầu 15 năm lưu lạc) và bi kịch hiếu – tình giằng xé của Thúy Kiều.',
      sections: [
        { id: 1, point: '12 câu đầu: Lời cậy nhờ thiêng liêng đầy nước mắt', evidence: 'Từ ngữ đắt giá "cậy", "chịu lời", "lạy"; kết hợp lý lẽ thuyết phục và tình cảm chị em ruột thịt.' },
        { id: 2, point: '14 câu giữa: Trao kỷ vật và nỗi đau giằng xé nội tâm', evidence: '"Duyên này thì giữ, vật này của chung" — mâu thuẫn giữa hành động trao đi và trái tim níu giữ.' },
        { id: 3, point: '8 câu cuối: Độc thoại tuyệt vọng hướng về Kim Trọng', evidence: 'Thành ngữ "trâm gãy bình tan", "nước chảy hoa trôi" cùng tiếng kêu "Ôi Kim Lang! Hỡi Kim Lang!".' },
      ],
      conclusion: 'Khẳng định bậc thầy miêu tả tâm lý của Nguyễn Du và giá trị nhân đạo cảm thương sâu sắc người phụ nữ.',
    },
    {
      id: 102, workId: 31, createdBy: 2, status: 'published',
      title: 'Dàn ý mẫu GV: Phân tích cảnh cho chữ "xưa nay chưa từng có" (Chữ người tử tù)',
      intro: 'Giới thiệu phong cách tài hoa Nguyễn Tuân, tình huống truyện gặp gỡ éo le và vị trí đỉnh cao của cảnh cho chữ.',
      sections: [
        { id: 1, point: 'Không gian và thời gian khác thường', evidence: 'Đêm cuối trước giờ ra pháp trường, buồng giam chật hẹp đầy mạng nhện bừng sáng bởi bó đuốc tẩm dầu và tấm lụa bạch.' },
        { id: 2, point: 'Tư thế đảo ngược giữa Huấn Cao và Quản ngục', evidence: 'Tử tù cổ đeo gông nhưng ung dung sáng tạo cái Đẹp; Quản ngục khúm núm dâng mực và vái lạy.' },
        { id: 3, point: 'Lời khuyên giữ thiên lương và chiến thắng của cái Đẹp', evidence: 'Khuyên Quản ngục bỏ nghề giữ lấy thiên lương — cái Đẹp nâng đỡ và cứu rỗi nhân cách con người.' },
      ],
      conclusion: 'Khẳng định nghệ thuật tương phản ánh sáng – bóng tối bậc thầy và tấm lòng tôn vinh văn hóa dân tộc của Nguyễn Tuân.',
    },
    {
      id: 103, workId: 41, createdBy: 2, status: 'published',
      title: 'Dàn ý mẫu GV: Bức tranh Tứ bình tuyệt mỹ trong bài thơ "Việt Bắc"',
      intro: 'Giới thiệu Tố Hữu, hoàn cảnh ra đời bài thơ tháng 10/1954 và đoạn thơ 10 câu kết tinh vẻ đẹp thiên nhiên — con người Việt Bắc.',
      sections: [
        { id: 1, point: 'Hai câu mở đầu: Mạch nguồn nỗi nhớ "hoa cùng người"', evidence: 'Lối xưng hô "mình – ta" ngọt ngào khẳng định thiên nhiên và con người luôn hòa quyện không tách rời.' },
        { id: 2, point: 'Bốn bức tranh Đông – Xuân – Hạ – Thu đặc sắc', evidence: 'Hoa chuối đỏ tươi bên ánh dao đi rừng; mơ nở trắng rừng cùng người đan nón; rừng phách đổ vàng bên cô em hái măng; trăng thu hòa bình vang tiếng hát ân tình.' },
        { id: 3, point: 'Đánh giá nghệ thuật đậm đà tính dân tộc', evidence: 'Thể lục bát uyển chuyển, nghệ thuật chấm phá cổ điển kết hợp sắc màu tươi tắn hiện đại.' },
      ],
      conclusion: 'Khẳng định đoạn thơ là khúc ca thủy chung về đạo lý "uống nước nhớ nguồn" của dân tộc Việt Nam.',
    },
    {
      id: 104, workId: 42, createdBy: 2, status: 'published',
      title: 'Dàn ý mẫu GV: Cảm nhận tư tưởng "Đất Nước của Nhân dân" (Nguyễn Khoa Điềm)',
      intro: 'Giới thiệu Nguyễn Khoa Điềm, trường ca "Mặt đường khát vọng" (1971) và khám phá mới mẻ về Đất Nước từ góc nhìn nhân dân.',
      sections: [
        { id: 1, point: 'Đất Nước bắt nguồn từ văn hóa đời thường giản dị', evidence: 'Cổ tích "ngày xửa ngày xưa", miếng trầu bà ăn, gừng cay muối mặn, hạt gạo một nắng hai sương.' },
        { id: 2, point: 'Đất Nước hiện hữu trong không gian — thời gian và trong mỗi con người', evidence: '"Trong anh và em hôm nay / Đều có một phần Đất Nước" — kêu gọi thế hệ trẻ gắn bó, cống hiến.' },
        { id: 3, point: 'Nhân dân hóa thân thành địa lý, lịch sử và văn hóa', evidence: 'Những con người vô danh bình dị "hóa núi sông ta" và truyền lại hạt lúa, ngọn lửa, tiếng nói.' },
      ],
      conclusion: 'Khẳng định giọng thơ trữ tình – chính luận sâu lắng và sức lay động vượt thời gian của tư tưởng "Đất Nước Nhân dân".',
    },
    {
      id: 105, workId: 44, createdBy: 2, status: 'published',
      title: 'Dàn ý mẫu GV: Hình tượng Sông Đà & Ông lái đò tài hoa (Nguyễn Tuân)',
      intro: 'Giới thiệu tùy bút "Người lái đò Sông Đà" (1960) và hành trình tìm kiếm "chất vàng mười" nơi Tây Bắc của Nguyễn Tuân.',
      sections: [
        { id: 1, point: 'Diện mạo Sông Đà hung bạo và trữ tình', evidence: 'Vách đá chẹt lòng sông, hút nước, 3 trùng vi thạch trận >< áng tóc trữ tình xanh ngọc bích.' },
        { id: 2, point: 'Vẻ đẹp trí dũng và tài hoa nghệ sĩ của ông lái đò', evidence: 'Nắm chắc binh pháp thần sông, bình tĩnh nén vết thương vượt qua cả ba trùng vi thạch trận.' },
        { id: 3, point: 'Nghệ thuật tùy bút uyên bác, tài hoa', evidence: 'Vận dụng tri thức liên ngành (quân sự, võ thuật, điện ảnh, hội họa) và câu văn giàu nhịp điệu.' },
      ],
      conclusion: 'Khẳng định cái nhìn nhân văn mới mẻ: ngợi ca vẻ đẹp phi thường của người lao động bình dị.',
    },
    {
      id: 106, workId: 48, createdBy: 2, status: 'published',
      title: 'Dàn ý mẫu GV: Hai phát hiện của nghệ sĩ Phùng và vẻ đẹp người đàn bà hàng chài',
      intro: 'Giới thiệu Nguyễn Minh Châu — "người mở đường tinh anh" thời đổi mới và tình huống nhận thức sâu sắc trong "Chiếc thuyền ngoài xa".',
      sections: [
        { id: 1, point: 'Hai phát hiện tương phản trên bờ biển miền Trung', evidence: 'Cảnh "đắt trời cho" đẹp như tranh mực tàu >< cảnh bạo hành gia đình tàn nhẫn ngay khi thuyền cập bờ.' },
        { id: 2, point: 'Câu chuyện ở tòa án huyện và vẻ đẹp khuất lấp của người đàn bà hàng chài', evidence: 'Nhẫn nhục cam chịu không vì ngu muội mà vì tình mẫu tử sâu nặng, thấu hiểu lẽ đời vùng biển.' },
        { id: 3, point: 'Thông điệp về mối quan hệ giữa Nghệ thuật và Cuộc đời', evidence: 'Phải nhìn con người đa diện, cảm thông; nghệ thuật chân chính luôn bắt rễ từ hiện thực đời sống.' },
      ],
      conclusion: 'Khẳng định giá trị triết lý nhân sinh vượt thời đại của tác phẩm.',
    },
  ];

  /* 4 ĐỀ VIẾT NGHỊ LUẬN MỚI BỔ SUNG CHO HỌC SINH LUYỆN THI THPT */
  const EXTRA_WRITING_TASKS = [
    {
      id: 101, workId: 41, createdBy: 2, class: 'Luyện chung', status: 'open',
      title: 'Bài viết luyện thi #5: Bức tranh Tứ bình trong "Việt Bắc"',
      prompt: 'Cảm nhận vẻ đẹp thiên nhiên và con người Việt Bắc qua 10 câu thơ bức tranh tứ bình trong bài thơ "Việt Bắc" của Tố Hữu; từ đó nhận xét về tính dân tộc đậm đà trong phong cách thơ Tố Hữu.',
      dueDate: '2027-01-15', minWords: 250,
      rubric: [
        { key: 'content', name: 'Nội dung & Dẫn chứng', max: 4 },
        { key: 'structure', name: 'Kết cấu & Lập luận', max: 3 },
        { key: 'style', name: 'Diễn đạt & Sáng tạo', max: 3 },
      ],
    },
    {
      id: 102, workId: 48, createdBy: 2, class: 'Luyện chung', status: 'open',
      title: 'Bài viết luyện thi #6: Vẻ đẹp khuất lấp của người đàn bà hàng chài',
      prompt: 'Phân tích nhân vật người đàn bà hàng chài trong truyện ngắn "Chiếc thuyền ngoài xa" của Nguyễn Minh Châu để làm sáng tỏ thông điệp: cần nhìn con người và cuộc đời bằng cái nhìn đa diện, giàu lòng trắc ẩn.',
      dueDate: '2027-01-20', minWords: 250,
      rubric: [
        { key: 'content', name: 'Nội dung & Dẫn chứng', max: 4 },
        { key: 'structure', name: 'Kết cấu & Lập luận', max: 3 },
        { key: 'style', name: 'Diễn đạt & Sáng tạo', max: 3 },
      ],
    },
    {
      id: 103, workId: 31, createdBy: 2, class: 'Luyện chung', status: 'open',
      title: 'Bài viết Văn 11: Cảnh cho chữ trong "Chữ người tử tù"',
      prompt: 'Phân tích cảnh Huấn Cao cho chữ viên Quản ngục trong "Chữ người tử tù" (Nguyễn Tuân) để thấy rõ sức mạnh cứu rỗi của cái Đẹp và thiên lương trong sáng.',
      dueDate: '2027-01-25', minWords: 220,
      rubric: [
        { key: 'content', name: 'Nội dung & Dẫn chứng', max: 4 },
        { key: 'structure', name: 'Kết cấu & Lập luận', max: 3 },
        { key: 'style', name: 'Diễn đạt & Sáng tạo', max: 3 },
      ],
    },
    {
      id: 104, workId: 22, createdBy: 2, class: 'Luyện chung', status: 'open',
      title: 'Bài viết Văn 10: Bi kịch tình yêu của Thúy Kiều trong "Trao duyên"',
      prompt: 'Phân tích diễn biến tâm trạng đầy giằng xé của Thúy Kiều trong đoạn trích "Trao duyên" (trích Truyện Kiều — Nguyễn Du).',
      dueDate: '2027-01-30', minWords: 200,
      rubric: [
        { key: 'content', name: 'Nội dung & Dẫn chứng', max: 4 },
        { key: 'structure', name: 'Kết cấu & Lập luận', max: 3 },
        { key: 'style', name: 'Diễn đạt & Sáng tạo', max: 3 },
      ],
    },
  ];

  /* 12 FLASHCARD BỔ SUNG CHO CÁC TÁC PHẨM KINH ĐIỂN VỪA NHẬP TỪ 6 TẬP SGK */
  const EXTRA_FLASHCARDS = [
    { id: 'fc-sgk-1', workId: 22, tag: 'Nghệ thuật tâm lý', front: 'Câu thơ "Duyên này thì giữ, vật này của chung" trong Trao duyên thể hiện mâu thuẫn gì nơi Thúy Kiều?', back: 'Lý trí Kiều muốn trao trọn duyên cho em, nhưng trái tim đau đớn vẫn níu giữ kỷ vật làm "của chung" (của Kim Trọng, của Kiều và của Vân) — bi kịch trao duyên mà không thể trao tình.' },
    { id: 'fc-sgk-2', workId: 31, tag: 'Tình huống truyện', front: 'Cuộc gặp gỡ giữa Huấn Cao và Quản ngục trong "Chữ người tử tù" độc đáo ở điểm nào?', back: 'Trên bình diện xã hội họ là hai kẻ đối nghịch (tử tù cầm đầu khởi nghĩa >< viên quan coi ngục triều đình), nhưng trên bình diện nghệ thuật họ lại là hai tâm hồn tri âm, tri kỉ.' },
    { id: 'fc-sgk-3', workId: 30, tag: 'Bút pháp Thạch Lam', front: 'Tác phẩm "Hai đứa trẻ" tạo ấn tượng sâu sắc nhờ nghệ thuật tương phản chủ đạo nào?', back: 'Tương phản Ánh sáng — Bóng tối: bóng tối dày đặc của phố huyện nghèo tù đọng đối lập với những khe sáng nhỏ nhoi và đoàn tàu đêm sáng rực từ Hà Nội.' },
    { id: 'fc-sgk-4', workId: 34, tag: 'Quan niệm thời gian', front: 'Quan niệm thời gian trong "Vội vàng" (Xuân Diệu) khác thơ trung đại như thế nào?', back: 'Thơ trung đại nhìn thời gian tuần hoàn ("xuân đi xuân lại lại"), còn Xuân Diệu nhận thức thời gian tuyến tính một đi không trở lại ("Nói làm chi rằng xuân vẫn tuần hoàn / Nếu tuổi trẻ chẳng hai lần thắm lại").' },
    { id: 'fc-sgk-5', workId: 40, tag: 'Lập luận chính luận', front: 'Hồ Chí Minh đã mở rộng câu trích từ Tuyên ngôn Độc lập Mỹ (1776) trong "Tuyên ngôn Độc lập" ra sao?', back: 'Từ quyền bình đẳng, quyền sống, quyền tự do của cá nhân con người, Bác suy rộng nâng tầm thành quyền bình đẳng, tự do và độc lập bất khả xâm phạm của tất cả các dân tộc trên thế giới.' },
    { id: 'fc-sgk-6', workId: 41, tag: 'Tứ bình Việt Bắc', front: 'Bốn mùa trong bức tranh Tứ bình "Việt Bắc" được Tố Hữu khắc họa bằng sắc màu đặc trưng nào?', back: 'Đông: rừng xanh — hoa chuối đỏ tươi; Xuân: hoa mơ nở trắng rừng; Hạ: rừng phách đổ vàng rực; Thu: ánh trăng hòa bình dịu mát.' },
    { id: 'fc-sgk-7', workId: 42, tag: 'Tư tưởng cốt lõi', front: 'Vì sao Nguyễn Khoa Điềm viết hoa hai chữ "Đất Nước" xuyên suốt đoạn trích?', back: 'Thể hiện sự tôn kính thiêng liêng trước thực thể sống động có linh hồn, lịch sử và văn hóa — nơi hội tụ máu xương của bao thế hệ Nhân dân Việt Nam.' },
    { id: 'fc-sgk-8', workId: 44, tag: 'Hình tượng Sông Đà', front: 'Nguyễn Tuân đã sử dụng tri thức của những ngành nghệ thuật nào để tả cuộc vượt thác Sông Đà?', back: 'Kết hợp uyên bác ngôn ngữ quân sự (trùng vi thạch trận, boong-ke, cửa sinh – cửa tử), võ thuật (đánh hồi lùng, tỉa sườn), điện ảnh (góc quay cận – viễn) và hội họa, âm nhạc.' },
    { id: 'fc-sgk-9', workId: 45, tag: 'Thủy trình sông Hương', front: 'Hoàng Phủ Ngọc Tường đã khám phá dòng sông Hương ở những góc nhìn nào?', back: '1) Góc nhìn Địa lý (từ thượng nguồn Trường Sơn đến lòng Huế rồi đổ ra biển); 2) Góc nhìn Lịch sử (chứng nhân bao triều đại); 3) Góc nhìn Văn hóa — Thi ca — Âm nhạc cổ điển Huế.' },
    { id: 'fc-sgk-10', workId: 46, tag: 'Biểu tượng Rừng xà nu', front: 'Đôi bàn tay của Tnú trong "Rừng xà nu" mang ý nghĩa nghệ thuật gì?', back: 'Mỗi ngón tay cụt một đốt vì lửa xà nu giặc đốt là chứng tích tội ác tàn bạo của kẻ thù, đồng thời kết tinh ý chí thép và bàn tay trung thực, nghĩa tình của người anh hùng Tây Nguyên.' },
    { id: 'fc-sgk-11', workId: 48, tag: 'Nghệ thuật & Đời sống', front: 'Hai phát hiện trái ngược của nghệ sĩ Phùng trong "Chiếc thuyền ngoài xa" là gì?', back: 'Phát hiện 1: Vẻ đẹp toàn bích của chiếc thuyền trong sương sớm ngoài xa. Phát hiện 2: Cảnh bạo hành gia đình tàn nhẫn ngay khi thuyền cập bờ — nhắc nhở cái nhìn đa chiều về đời sống.' },
    { id: 'fc-sgk-12', workId: 19, tag: 'Phú sông Bạch Đằng', front: 'Thông điệp sâu sắc nhất mà các bô lão gửi gắm cuối "Phú sông Bạch Đằng" là gì?', back: 'Chiến thắng lẫy lừng trên sông Bạch Đằng không chỉ nhờ địa thế hiểm trở mà cốt yếu do con người chính nghĩa, đức cao, tài trí ("Bởi đâu đất hiểm, cốt mình đức cao").' },
  ];

  // Ba tác phẩm mẫu của khối 10, 11 và 12 có thêm câu hỏi đọc hiểu.
  const ADDED_QUESTIONS = [
    {
      id: 701, workId: 22, question: 'Vì sao việc Kiều dùng lời lẽ trang trọng và cúi lạy em gây chú ý?',
      options: ['Kiều muốn tạo khoảng cách với em', 'Kiều hiểu điều mình nhờ khiến em phải hi sinh', 'Hai chị em sắp dự một nghi lễ', 'Vân đang trách chị'],
      correctIndex: 1, hint: 'So sánh cách xưng hô với vị thế thông thường của người chị.',
      explanation: 'Kiều tự đặt mình vào vị thế người chịu ơn, cho thấy nàng hiểu cái khó của người nhận lời.',
    },
    {
      id: 702, workId: 22, question: 'Ở cuối đoạn trích, việc Kiều chuyển lời từ Thúy Vân sang Kim Trọng cho thấy điều gì?',
      options: ['Kim Trọng vừa trở về', 'Vân không còn lắng nghe', 'Nỗi đau lấn át lời nhờ cậy vốn được sắp xếp bằng lí trí', 'Kiều đã hoàn toàn thanh thản'],
      correctIndex: 2, hint: 'Ai có mặt trong cuộc trò chuyện và ai chỉ hiện lên trong tâm tưởng?',
      explanation: 'Cất lời với người yêu vắng mặt, Kiều bộc lộ mặc cảm phụ tình và nỗi đau không thể trao đi cùng kỉ vật.',
    },
    {
      id: 711, workId: 31, question: 'Điều gì khiến Huấn Cao thay đổi thái độ với viên quản ngục?',
      options: ['Ông hiểu tấm lòng trân trọng cái đẹp của quản ngục', 'Ông được hứa sẽ giảm án', 'Ông muốn đổi chữ lấy rượu thịt', 'Ông nhận được lệnh phải viết'],
      correctIndex: 0, hint: 'Nhớ lại câu chuyện thầy thơ lại kể với Huấn Cao.',
      explanation: 'Khi hiểu sở nguyện của quản ngục, Huấn Cao nhận ra một người biết quý tài và quyết định cho chữ.',
    },
    {
      id: 712, workId: 31, question: 'Lời khuyên đổi chỗ ở, đổi nghề của Huấn Cao gắn thú chơi chữ với điều gì?',
      options: ['Giá trị trao đổi của bức chữ', 'Cách bảo quản lụa', 'Địa vị xã hội của người xin chữ', 'Việc gìn giữ thiên lương'],
      correctIndex: 3, hint: 'Vì sao Huấn Cao lo cho người yêu cái đẹp đang sống trong nhà tù?',
      explanation: 'Huấn Cao lo môi trường tù ngục sẽ bào mòn phần lương thiện của quản ngục. Trân trọng cái đẹp đi cùng giữ gìn nhân cách.',
    },
    {
      id: 721, workId: 3, question: 'Sáng sau khi có vợ, Tràng nhìn căn nhà được thu dọn và muốn cùng làm việc. Chi tiết này cho thấy điều gì?',
      options: ['Nạn đói đã qua', 'Tràng muốn rời xóm ngụ cư', 'Tràng bắt đầu ý thức trách nhiệm với gia đình', 'Tràng hối hận vì đã lấy vợ'],
      correctIndex: 2, hint: 'Chú ý cảm giác gắn bó của Tràng với ngôi nhà.',
      explanation: 'Cảnh nhà cửa được vun vén khơi dậy mong muốn góp sức và lo cho tương lai gia đình của Tràng.',
    },
    {
      id: 722, workId: 3, question: 'Trong bữa cơm ngày đói, vì sao bà cụ Tứ lại nói nhiều về chuyện làm ăn sau này?',
      options: ['Bà muốn gieo hi vọng cho các con', 'Bà vừa thu được nhiều thóc', 'Bà muốn trách con dâu', 'Bà định bán nhà'],
      correctIndex: 0, hint: 'Đặt lời kể của bà bên cạnh những món ít ỏi trên mâm cơm.',
      explanation: 'Giữa cảnh thiếu ăn, người mẹ cố hình dung một tương lai có thể vun đắp để động viên đôi vợ chồng trẻ.',
    },
  ].map(q => ({ ...q, status: 'active' }));
  // Sáu câu bổ sung cho bốn tác phẩm còn thiếu trong nhóm đề đang mở.
  const PRACTICE_QUESTIONS = [
    {
      id: 731, workId: 1, status: 'active',
      question: 'Sau khi cắt dây trói, Mị chạy theo A Phủ. Hành động này cho thấy chuyển biến nào?',
      options: ['Mị từ bỏ ý định rời Hồng Ngài', 'Mị chỉ hành động để trả nợ', 'Mị từ cứu người đi đến tự giải thoát', 'Mị đã được nhà thống lí cho phép ra đi'],
      correctIndex: 2, hint: 'So sánh người được cứu lúc đầu với người chủ động bỏ chạy sau đó.',
      explanation: 'Lòng thương A Phủ đã dẫn Mị đến hành động cứu người. Khi chạy theo anh, Mị cũng giành lại quyền sống cho mình.'
    },
    {
      id: 732, workId: 2, status: 'active',
      question: 'Vì sao Nam Cao mở đầu Chí Phèo bằng tiếng chửi giữa làng nhưng không ai đáp lời?',
      options: ['Để làm nổi bật tình cảnh bị gạt khỏi cộng đồng', 'Để giới thiệu phong tục làng Vũ Đại', 'Để kể theo thứ tự từ thời thơ ấu', 'Để báo trước Chí sắp rời làng'],
      correctIndex: 0, hint: 'Nếu có người đáp lại, Chí sẽ có được điều gì?',
      explanation: 'Tiếng chửi cũng là cách Chí tìm người đối thoại. Sự im lặng của dân làng làm lộ rõ nỗi cô độc và bi kịch bị từ chối.'
    },
    {
      id: 733, workId: 41, status: 'active',
      question: 'Trong bức tranh bốn mùa của Việt Bắc, hình ảnh con người được tổ chức như thế nào?',
      options: ['Chỉ xuất hiện vào mùa xuân', 'Xuất hiện xen kẽ với cảnh sắc từng mùa', 'Tách thành một đoạn kể chuyện riêng', 'Chỉ được gợi lên qua hồi ức chiến trận'],
      correctIndex: 1, hint: 'Đọc liền từng cặp lục bát miêu tả một mùa.',
      explanation: 'Mỗi nét thiên nhiên gắn với một dáng người, việc làm hoặc tiếng hát. Nỗi nhớ cảnh vì thế luôn đi cùng nỗi nhớ người.'
    },
    {
      id: 734, workId: 41, status: 'active',
      question: 'Thể thơ lục bát góp phần tạo giọng điệu nào cho cuộc chia tay trong Việt Bắc?',
      options: ['Lạnh lùng như một bản tin', 'Kịch tính như lời tranh luận', 'Châm biếm, giễu nhại', 'Tâm tình, gần với lời ca dao'],
      correctIndex: 3, hint: 'Chú ý cách gieo vần và nhịp lời hỏi đáp.',
      explanation: 'Nhịp sáu tám và vần nối tiếp làm lời trao gửi giữa người đi và người ở lại trở nên thân tình, gần với lời hát dân gian.'
    },
    {
      id: 735, workId: 48, status: 'active',
      question: 'Hai phát hiện liên tiếp của Phùng bên bờ biển được đặt trong quan hệ nào?',
      options: ['Đối lập giữa cảnh đẹp từ xa và bi kịch khi thuyền tới gần', 'Lặp lại cùng một cảnh lao động', 'Kể lại một giấc mơ', 'So sánh hai chuyến đi khác nhau'],
      correctIndex: 0, hint: 'Điều gì xảy ra khi chiếc thuyền rời làn sương và cập bờ?',
      explanation: 'Bức tranh thơ mộng và cảnh bạo lực gia đình thuộc cùng một hiện thực. Sự đối lập buộc Phùng xét lại cách nhìn ban đầu.'
    },
    {
      id: 736, workId: 48, status: 'active',
      question: 'Ở cuối Chiếc thuyền ngoài xa, Phùng vẫn thấy người đàn bà hàng chài bước ra từ bức ảnh. Chi tiết ấy gợi điều gì?',
      options: ['Phùng muốn đổi nghề', 'Bức ảnh bị hỏng khi in', 'Đằng sau cái đẹp là số phận con người mà người nghệ sĩ phải nhớ', 'Gia đình hàng chài đã hết khó khăn'],
      correctIndex: 2, hint: 'Phân biệt điều khách xem ảnh thấy với điều Phùng nhớ sau chuyến đi.',
      explanation: 'Trải nghiệm ở làng chài khiến Phùng không thể chỉ ngắm đường nét đẹp. Anh còn nhớ cuộc đời vất vả của con người trong cảnh ấy.'
    }
  ];
  EXTRA_QUIZ_QUESTIONS.push(...ADDED_QUESTIONS, ...PRACTICE_QUESTIONS);

  // Mỗi dòng là một câu có mã ổn định để đối chiếu với lịch sử làm bài.
  const REVIEW_QUESTIONS = [
    {"id":8201,"workId":4,"question":"Địa danh nào gắn với dòng sông được gọi ngay đầu bài?","options":["Sông Đà","Sông Hương","Sông Mã","Sông Đuống"],"correctIndex":2,"hint":"Lời gọi đầu bài.","explanation":"Tiếng gọi hướng tới sông Mã mở ra nỗi nhớ về cả đoàn quân.","status":"active","level":"Nhận biết"},
    {"id":8202,"workId":4,"question":"Muốn làm rõ vẻ hào hoa của người lính, nên chọn chi tiết nào?","options":["Đoàn quân đi giữa màn sương dày","Đôi chân dừng bên dốc núi","Những nấm mồ nơi biên viễn","Giấc mơ về dáng người Hà Nội"],"correctIndex":3,"hint":"Đối chiếu cảnh hành quân với giấc mơ.","explanation":"Giữa khó khăn, người lính vẫn mang một thế giới tình cảm tinh tế gắn với thủ đô.","status":"active","level":"Vận dụng"},
    {"id":8203,"workId":5,"question":"Hai sự thật nào được dùng để khẳng định Đại Việt có chủ quyền?","options":["Nền văn hiến và cương vực riêng","Số chiến thuyền và quân lính","Sản vật và nguồn thu thuế","Lịch mùa vụ và lễ hội"],"correctIndex":0,"hint":"Đọc phần nêu chân lí độc lập.","explanation":"Văn hiến và lãnh thổ là những căn cứ bền vững để xác lập tư cách một quốc gia.","status":"active","level":"Nhận biết"},
    {"id":8204,"workId":5,"question":"Dẫn chứng nào phù hợp nhất để bàn về lòng nhân đạo sau chiến thắng?","options":["Đặt mai phục để chặn quân tiếp viện ở biên giới","Cấp phương tiện cho quân bại trận về nước","Kể tên các đạo quân kéo vào nước ta","Nêu các triều đại dựng nền tự chủ từ lâu đời"],"correctIndex":1,"hint":"Tìm cách đối xử với quân đã đầu hàng.","explanation":"Việc cho đối phương đường sống cho thấy mục đích kết thúc chiến tranh để dân được yên.","status":"active","level":"Vận dụng"},
    {"id":8205,"workId":6,"question":"Vật nào giúp Tấm có quần áo đi hội?","options":["Quả thị","Xương cá bống","Khung cửi","Giỏ tép"],"correctIndex":1,"hint":"Nhớ lời Bụt dặn sau khi bống chết.","explanation":"Tấm chôn xương bống theo lời Bụt và tìm được đồ đi hội khi đào lên.","status":"active","level":"Nhận biết"},
    {"id":8206,"workId":6,"question":"Chi tiết nào cho thấy nhà vua nhận ra Tấm qua một việc đời thường?","options":["Tiếng chim hót bên cung","Chiếc hài nhặt trên đường","Cách têm trầu cánh phượng","Cây cau trong ngày giỗ"],"correctIndex":2,"hint":"Tìm cuộc gặp tại quán bà lão.","explanation":"Miếng trầu gợi lại cách têm quen thuộc của Tấm và dẫn đến cuộc đoàn tụ.","status":"active","level":"Vận dụng"},
    {"id":8207,"workId":7,"question":"Thể thơ chủ đạo trong Sóng là gì?","options":["Bảy chữ","Lục bát","Tám chữ","Năm chữ"],"correctIndex":3,"hint":"Đếm tiếng ở bốn dòng đầu.","explanation":"Các dòng năm tiếng tạo nhịp ngắn, linh hoạt, gợi những lớp sóng nối nhau.","status":"active","level":"Nhận biết"},
    {"id":8208,"workId":7,"question":"Vì sao các trạng thái trái ngược được đặt cạnh nhau ở khổ đầu?","options":["Để diễn tả những biến động trong tình yêu","Để phân biệt mùa mưa và mùa khô","Để đối lập hai nhân vật đang tranh luận","Để mô tả quá trình thủy triều rút"],"correctIndex":0,"hint":"Chú ý cặp trạng thái âm thanh và chuyển động.","explanation":"Sóng vừa mạnh mẽ vừa dịu dàng, cũng như nhiều cảm xúc cùng tồn tại trong người đang yêu.","status":"active","level":"Phân tích"},
    {"id":8209,"workId":7,"question":"Nếu phân tích khát vọng vượt giới hạn thời gian, nên chọn hình ảnh nào?","options":["Hóa thành nhiều con sóng giữa biển lớn","Nhìn về nơi bắt đầu của gió và sóng","Rời lòng sông chật hẹp để tìm ra biển","Thức trong nỗi nhớ ngay cả giữa giấc mơ"],"correctIndex":0,"hint":"Đọc ước muốn ở khổ cuối.","explanation":"Ước muốn hòa mình vào biển để còn tiếp tục vỗ diễn tả khát vọng tình yêu bền lâu.","status":"active","level":"Vận dụng"},
    {"id":8210,"workId":8,"question":"Đế Thích đề nghị cho hồn Trương Ba nhập vào ai ở cuối vở kịch?","options":["Trưởng Hoạt","Cu Tị","Người con trai","Ông lí trưởng"],"correctIndex":1,"hint":"Nhớ đứa trẻ vừa qua đời.","explanation":"Đề nghị nhập vào cu Tị đặt Trương Ba trước một lần lựa chọn cách sống khác.","status":"active","level":"Nhận biết"},
    {"id":8211,"workId":8,"question":"Cuộc đối thoại giữa hồn và xác làm hiện rõ xung đột nào?","options":["Mong muốn làm quan và thú làm vườn","Kinh nghiệm tuổi già và sức sáng tạo tuổi trẻ","Ý thức về bản thân và sự chi phối của thân xác","Luật lệ làng xã và luật lệ thiên đình"],"correctIndex":2,"hint":"Đối chiếu lời tự biện hộ của hai bên.","explanation":"Việc tách hai phần thành hai vai kịch khiến cuộc giằng co bên trong con người trở nên hữu hình.","status":"active","level":"Phân tích"},
    {"id":8212,"workId":8,"question":"Lựa chọn nào chứng minh Trương Ba quan tâm đến sự sống của người khác?","options":["Khước từ lời lẽ của xác","Nhớ lại thú vui đánh cờ","Kể về đôi tay vụng về","Xin trả lại sự sống cho cu Tị"],"correctIndex":3,"hint":"Xem điều ông đề nghị thay cho việc nhập hồn.","explanation":"Ông muốn đứa trẻ được sống cuộc đời của nó và chấp nhận kết thúc sự tồn tại vay mượn của mình.","status":"active","level":"Vận dụng"},
    {"id":8213,"workId":9,"question":"Ai mách Đăm Săn cách đánh bại đối thủ trong giấc mơ?","options":["Hơ Nhị","Một người hầu","Một tù trưởng láng giềng","Ông Trời"],"correctIndex":3,"hint":"Tìm lúc người anh hùng thấm mệt.","explanation":"Ông Trời chỉ cách dùng chiếc chày mòn đánh vào vành tai đối thủ.","status":"active","level":"Nhận biết"},
    {"id":8214,"workId":9,"question":"Khi so sánh hai màn múa khiên, nên nhấn mạnh tác dụng nào?","options":["Làm nổi bật tầm vóc vượt trội của Đăm Săn","Khắc họa hai lối múa khiên tương đồng","Đề cao vai trò cổ vũ của dân làng","Tôn vinh vẻ đẹp của chiếc khiên mới"],"correctIndex":0,"hint":"So sánh âm thanh và sức tác động của từng chiếc khiên.","explanation":"Phép đối lập và phóng đại khiến sức mạnh của Đăm Săn nổi bật trước sự khoe khoang của đối thủ.","status":"active","level":"Vận dụng"},
    {"id":8215,"workId":10,"question":"Bảo vật nào bị đánh tráo khiến thành Cổ Loa mất lợi thế phòng thủ?","options":["Thanh gươm báu","Lẫy nỏ thần","Trống đồng","Ấn nhà vua"],"correctIndex":1,"hint":"Chú ý vật làm từ móng Rùa Vàng.","explanation":"Trọng Thủy đánh tráo lẫy nỏ, khiến vũ khí từng bảo vệ đất nước mất linh nghiệm.","status":"active","level":"Nhận biết"},
    {"id":8216,"workId":10,"question":"Chi tiết rắc lông ngỗng tạo nghịch lí gì?","options":["Vật giữ bí mật lại làm nỏ bắn xa hơn","Tín hiệu chiến thắng lại khiến quân ta rút lui","Dấu hẹn vợ chồng lại dẫn đường cho quân đuổi bắt","Lời báo động lại ngăn được cuộc truy đuổi"],"correctIndex":2,"hint":"Theo dõi ai lần theo dấu vết trên đường.","explanation":"Mị Châu hành động theo lời hẹn riêng mà không lường được hậu quả với cha và đất nước.","status":"active","level":"Phân tích"},
    {"id":8217,"workId":10,"question":"Nhận xét nào thận trọng nhất về hình ảnh ngọc trai và giếng nước?","options":["Dùng phép màu để khẳng định Mị Châu đã hành động đúng","Đề cao tình yêu đến mức coi mất nước là cái giá nên trả","Gợi sự cảm thông với bi kịch nhưng không xóa trách nhiệm","Xem giếng nước như bằng chứng cho sự chiến thắng của Trọng Thủy"],"correctIndex":2,"hint":"Đặt kết thúc kì ảo cạnh lời phán của Rùa Vàng.","explanation":"Dấu tích kì ảo cho phép nhìn lại nỗi oan và sự hối hận trong khi bài học cảnh giác vẫn còn nguyên.","status":"active","level":"Vận dụng"},
    {"id":8218,"workId":11,"question":"Pê-nê-lốp dùng bí mật nào để thử người tự nhận là chồng?","options":["Tên con thuyền","Nơi giấu bộ áo giáp","Số người theo đoàn thủy thủ","Cấu tạo chiếc giường cưới"],"correctIndex":3,"hint":"Nhớ mệnh lệnh bà đưa ra cho nhũ mẫu.","explanation":"Lời yêu cầu dời chiếc giường khiến Uy-lít-xơ phải kể bí mật chế tác chỉ người trong cuộc mới biết.","status":"active","level":"Nhận biết"},
    {"id":8219,"workId":11,"question":"Vì sao người chồng phản ứng mạnh trước lời đề nghị chuyển giường?","options":["Một chân giường gắn với gốc cây còn sống","Giường là chiến lợi phẩm vừa mang về","Ông đã hứa tặng giường cho con","Chiếc giường thuộc về cha ông"],"correctIndex":0,"hint":"Tìm phần kể về cách dựng phòng ngủ.","explanation":"Kết cấu gắn với gốc ô liu khiến việc di chuyển gần như không thể nếu không phá giường.","status":"active","level":"Phân tích"},
    {"id":8220,"workId":11,"question":"Nếu bảo vệ ý kiến Pê-nê-lốp rất tỉnh táo, nên dùng lí lẽ nào?","options":["Bà nghe lời nhũ mẫu và chạy ra đón chồng ngay","Bà kiểm chứng bằng bí mật riêng dù nhiều người đã tin","Bà tin ngay khi nghe con trách mình lạnh nhạt","Bà chỉ dựa vào dáng vẻ bên ngoài của người lạ"],"correctIndex":1,"hint":"Phân biệt thái độ thận trọng với lạnh lùng.","explanation":"Sau thời gian dài xa cách, phép thử giúp bà tránh bị đánh lừa và xác nhận đúng người chồng.","status":"active","level":"Vận dụng"},
    {"id":8221,"workId":12,"question":"Hình ảnh nào được đặt giữa chợ trong lời than về thân phận?","options":["Cành hồng","Tấm lụa đào","Ngọn đèn","Chiếc khăn"],"correctIndex":1,"hint":"Đọc bài ca dao thứ nhất.","explanation":"Tấm lụa đẹp nhưng không được tự chọn người mua, gợi thân phận phụ thuộc.","status":"active","level":"Nhận biết"},
    {"id":8222,"workId":12,"question":"Sự đối lập giữa vỏ và ruột củ ấu gợi điều gì?","options":["Nỗi lo về vụ mùa thất bát","Sự thay đổi của phong cảnh theo mùa","Giá trị bên trong dễ bị vẻ ngoài che khuất","Mâu thuẫn giữa hai thế hệ"],"correctIndex":2,"hint":"So sánh hai màu sắc của củ ấu.","explanation":"Vỏ sẫm và ruột trắng giúp người nói khẳng định phẩm chất của mình trước lối nhìn bề ngoài.","status":"active","level":"Phân tích"},
    {"id":8223,"workId":12,"question":"Khi phân tích nỗi nhớ qua hình ảnh khăn, nên nhận xét thế nào?","options":["Các câu hỏi nhằm tìm người đánh mất chiếc khăn","Vị trí của khăn chỉ rõ thời điểm hai người hẹn gặp","Điệp từ gợi nhịp tay dệt vải của cô gái","Những câu hỏi lặp lại gửi tâm sự vào vật gần gũi"],"correctIndex":3,"hint":"Chú ý cách hỏi khăn như hỏi người.","explanation":"Khăn được nhân hóa, các động tác và câu hỏi nối nhau cho thấy nỗi nhớ khiến lòng người không yên.","status":"active","level":"Vận dụng"},
    {"id":8224,"workId":13,"question":"Tác giả Tỏ lòng là ai?","options":["Phạm Ngũ Lão","Trần Quang Khải","Trần Quốc Tuấn","Nguyễn Trãi"],"correctIndex":0,"hint":"Nhớ vị võ tướng nhà Trần gắn với bài Thuật hoài.","explanation":"Thuật hoài là bài thơ của Phạm Ngũ Lão, thể hiện chí hướng của người làm tướng thời Trần.","status":"active","level":"Nhận biết"},
    {"id":8225,"workId":13,"question":"Hai câu đầu mở rộng tầm vóc người tráng sĩ bằng cách nào?","options":["Từ tư thế cá nhân đến khí thế ba quân","Từ triều đình đến chốn ẩn cư","Từ giấc mộng đến cảnh đời thực","Từ chiến thắng đến cảnh chia li"],"correctIndex":0,"hint":"Xác định chủ thể trong từng câu.","explanation":"Hình ảnh cầm ngang ngọn giáo giữa non sông được đặt bên sức mạnh của cả đội quân.","status":"active","level":"Phân tích"},
    {"id":8226,"workId":13,"question":"Nên lí giải nỗi thẹn trước Vũ hầu như thế nào?","options":["Hổ thẹn vì chưa có chức vị ngang bậc quân sư","Tự đòi hỏi mình phải cống hiến nhiều hơn","Muốn từ bỏ việc binh để sống ẩn dật","Tự trách vì không sinh vào thời Tam Quốc"],"correctIndex":1,"hint":"Liên hệ với món nợ công danh.","explanation":"Lấy bậc tài đức làm chuẩn cho thấy chí lớn và sự khiêm nhường trong ý thức lập công.","status":"active","level":"Vận dụng"},
    {"id":8227,"workId":14,"question":"Hai âm thanh nào làm cảnh hè thêm sức sống?","options":["Tiếng chim cuốc và mưa đêm","Tiếng mái chèo và gió bấc","Tiếng chợ cá và tiếng ve","Tiếng sáo và trống hội"],"correctIndex":2,"hint":"Đọc hai câu tả âm thanh lúc chiều muộn.","explanation":"Tiếng người ở chợ hòa với tiếng ve khiến bức tranh có cả nhịp sinh hoạt và âm vang thiên nhiên.","status":"active","level":"Phân tích"},
    {"id":8228,"workId":14,"question":"Muốn chứng minh tác giả vẫn lo cho dân lúc nhàn rỗi, nên chọn chi tiết nào?","options":["Ngắm tán hòe xanh phủ bóng trước nhà","Lắng nghe tiếng ve lúc chiều buông","Nhận ra hương sen từ phía ao làng","Ước có đàn Ngu để dân khắp nơi no đủ"],"correctIndex":3,"hint":"Đọc hai câu kết.","explanation":"Điển tích đàn Ngu gắn với ước nguyện dân giàu đủ, mở rộng cảm xúc từ cảnh hè tới đời sống muôn dân.","status":"active","level":"Vận dụng"},
    {"id":8229,"workId":15,"question":"Những vật nào xuất hiện ngay câu đầu của Nhàn?","options":["Bầu rượu, túi thơ, đàn","Thuyền, lưới, mái chèo","Bút, nghiên, sách","Mai, cuốc, cần câu"],"correctIndex":3,"hint":"Đếm các danh từ sau từ chỉ số lượng.","explanation":"Các dụng cụ lao động và câu cá giới thiệu một nếp sống tự chủ gần thiên nhiên.","status":"active","level":"Nhận biết"},
    {"id":8230,"workId":15,"question":"Cách nói dại và khôn có sắc thái gì?","options":["Mỉa mai lối coi trọng danh lợi","Tự trách vì không giỏi làm ruộng","Khen người biết tranh quyền","Tiếc nuối vì thiếu của cải"],"correctIndex":0,"hint":"Đối chiếu nơi vắng vẻ với chốn lao xao.","explanation":"Tác giả nhận phần dại theo cách nhìn thế tục để bộc lộ sự tỉnh táo khi chọn lối sống.","status":"active","level":"Phân tích"},
    {"id":8231,"workId":15,"question":"Dẫn chứng nào cho thấy con người thuận theo nhịp tự nhiên?","options":["Mơ thấy phú quý","Ăn và tắm theo từng mùa","Nhắc tới nơi đông người","Uống rượu dưới gốc cây"],"correctIndex":1,"hint":"Chú ý cặp câu có đủ bốn mùa.","explanation":"Mỗi mùa có thức ăn và sinh hoạt riêng, cho thấy sự hài lòng với điều kiện sẵn có.","status":"active","level":"Vận dụng"},
    {"id":8232,"workId":16,"question":"Nhà thơ gặp gỡ Tiểu Thanh qua phương tiện nào?","options":["Bức thư nàng gửi riêng","Một cuộc đối thoại trong mơ","Phần văn chương còn sót lại","Lời kể trực tiếp của người thân"],"correctIndex":2,"hint":"Chú ý hành động đọc và viếng.","explanation":"Phần di cảo nối Nguyễn Du với cuộc đời một người tài sắc ở thời đại khác.","status":"active","level":"Nhận biết"},
    {"id":8233,"workId":16,"question":"Hình ảnh son phấn và văn chương cùng gợi bi kịch nào?","options":["Chia li do chiến tranh","Phải chọn giữa học và làm quan","Nhan sắc và tài năng đều bị vùi dập","Người tha hương không thể trở về"],"correctIndex":2,"hint":"Đặt hai hình ảnh trong cặp câu đối.","explanation":"Son phấn gợi sắc đẹp, văn chương gợi tài năng. Cả hai cùng chịu chung số phận oan nghiệt.","status":"active","level":"Phân tích"},
    {"id":8234,"workId":16,"question":"Để chỉ ra sự chuyển từ thương người sang thương mình, nên dùng chi tiết nào?","options":["Hình ảnh vườn đẹp đã thành gò hoang","Động tác đọc mảnh giấy bên cửa sổ","Hình ảnh son phấn còn vương nỗi hận","Câu hỏi ai sẽ khóc Tố Như sau này"],"correctIndex":3,"hint":"Nhận ra tên chữ của Nguyễn Du.","explanation":"Khi tự gọi mình là Tố Như, nhà thơ hướng nỗi cảm thương về nhu cầu được người đời sau thấu hiểu.","status":"active","level":"Vận dụng"},
    {"id":8235,"workId":17,"question":"Người được Lý Bạch tiễn đến Quảng Lăng là ai?","options":["Mạnh Hạo Nhiên","Đỗ Phủ","Vương Duy","Bạch Cư Dị"],"correctIndex":0,"hint":"Phân biệt người tiễn và người đi trong nhan đề.","explanation":"Nhan đề nêu người bạn lên đường là Mạnh Hạo Nhiên, còn Lý Bạch là người ở lại.","status":"active","level":"Nhận biết"},
    {"id":8236,"workId":17,"question":"Cánh buồm nhỏ dần rồi khuất cho thấy điều gì?","options":["Con thuyền đã quay về bến cũ","Ánh mắt người tiễn dõi theo rất lâu","Dòng sông đang cạn nước","Người tiễn đã rời lầu trước bạn"],"correctIndex":1,"hint":"Theo dõi sự thay đổi của vật trong tầm nhìn.","explanation":"Cảnh xa dần được nhìn từ một điểm đứng cố định, gợi sự lưu luyến của người ở lại.","status":"active","level":"Phân tích"},
    {"id":8237,"workId":17,"question":"Nếu kết bài ngay khi thuyền khuất, sắc thái nào sẽ giảm?","options":["Không khí náo nức của buổi lên đường","Dư âm nỗi nhớ kéo dài theo dòng sông","Vẻ đẹp mùa xuân lúc bạn rời lầu Hoàng Hạc","Nét phồn hoa của nơi người bạn sắp đến"],"correctIndex":1,"hint":"Xét hình ảnh duy nhất còn lại ở cuối bài.","explanation":"Dòng Trường Giang tiếp tục chảy mở rộng khoảng không và kéo dài cảm xúc sau khi bạn đã xa.","status":"active","level":"Vận dụng"},
    {"id":8238,"workId":18,"question":"Cặp hình ảnh nào gắn trực tiếp với nỗi nhớ quê trong hai câu luận?","options":["Rừng phong và sương trắng","Sóng nước và mây đùn","Khóm cúc và con thuyền","Dao thước và tiếng chày"],"correctIndex":2,"hint":"Tìm cặp hình ảnh ở câu năm và sáu.","explanation":"Cúc nở gợi lệ cũ, còn con thuyền bị buộc gắn với tấm lòng hướng về quê.","status":"active","level":"Nhận biết"},
    {"id":8239,"workId":18,"question":"Sóng dâng và mây sa xuống tạo cảm giác gì?","options":["Núi sông hoàn toàn tĩnh lặng","Trời nước mở ra trong trẻo","Cảnh sinh hoạt hội hè tấp nập","Không gian bị dồn ép và xáo động"],"correctIndex":3,"hint":"So sánh hai hướng chuyển động.","explanation":"Hai chuyển động ngược hướng khiến trời đất như chao đảo, phù hợp với tâm trạng bất an.","status":"active","level":"Phân tích"},
    {"id":8240,"workId":18,"question":"Muốn chứng minh bài thơ có sự chuyển đổi giác quan ở đoạn kết, nên chọn gì?","options":["Từ cảnh thu nhìn thấy đến tiếng chày chiều","Từ rừng phong đến mây phủ cửa ải","Từ thuyền lẻ loi đến khóm cúc nở","Từ sóng ngang trời đến mây sát đất"],"correctIndex":0,"hint":"Tìm âm thanh vọng từ thành cao.","explanation":"Tiếng chày đập vải đưa nhịp sống chuẩn bị áo rét vào cảnh thu và gợi thêm nỗi nhớ nhà.","status":"active","level":"Vận dụng"},
    {"id":8241,"workId":19,"question":"Hai tiếng nói chính đối đáp trong bài phú là ai?","options":["Khách và các bô lão","Nhà vua và tướng sĩ","Hai người lái đò","Người cha và người con"],"correctIndex":0,"hint":"Nhận diện người hỏi và người kể chuyện xưa.","explanation":"Khách du ngoạn và các bô lão địa phương cùng hồi tưởng, bình luận về chiến công.","status":"active","level":"Nhận biết"},
    {"id":8242,"workId":19,"question":"Cảnh bờ sông hoang vắng có vai trò gì trước lời kể chiến trận?","options":["Báo hiệu trận chiến đang diễn ra","Gợi dấu tích thời gian và nỗi hoài cổ","Miêu tả một lễ tế đang bắt đầu","Xác định nơi đóng quân hiện tại"],"correctIndex":1,"hint":"So sánh hiện tại với quá khứ hào hùng.","explanation":"Sự vắng lặng của chiến địa cũ tạo độ tương phản với khí thế sôi động trong lời kể.","status":"active","level":"Phân tích"},
    {"id":8243,"workId":19,"question":"Nếu bác bỏ ý kiến địa thế quyết định tất cả, nên dựa vào đâu?","options":["Đoạn khách kể tên những nơi từng đi qua sách vở","Đoạn bô lão nhắc đến thế hiểm của núi sông hai bờ","Lời bình đề cao nhân tài và đức của người lãnh đạo","Đoạn tả thuyền chiến dàn trận trên sông"],"correctIndex":2,"hint":"Tìm yếu tố con người trong lời bình cuối.","explanation":"Bài phú thừa nhận thế hiểm nhưng đặc biệt đề cao con người đã làm nên thắng lợi.","status":"active","level":"Vận dụng"},
    {"id":8244,"workId":20,"question":"Ngô Tử Văn làm gì để trừ kẻ chiếm đền tác quái?","options":["Xin xây thêm một đền mới","Bỏ làng đi xa","Dâng lễ cầu xin tha mạng","Đốt ngôi đền bị chiếm"],"correctIndex":3,"hint":"Nhớ hành động khởi đầu vụ kiện.","explanation":"Tử Văn đốt đền để chống lại hồn tên tướng giặc, từ đó dẫn đến cuộc đối chất.","status":"active","level":"Nhận biết"},
    {"id":8245,"workId":20,"question":"Chi tiết tắm gội và khấn trời trước khi hành động cho thấy gì?","options":["Tử Văn mong được làm quan ngay","Chàng đã nhận lệnh của Diêm Vương","Chàng định xin lỗi kẻ chiếm đền","Tử Văn hành động có cân nhắc và tin vào chính nghĩa"],"correctIndex":3,"hint":"Chú ý trình tự chuẩn bị.","explanation":"Nghi thức trang trọng cho thấy ý thức về việc mình làm dù nhân vật nổi tiếng nóng nảy.","status":"active","level":"Phân tích"},
    {"id":8246,"workId":20,"question":"Bài học nào phù hợp với việc Tử Văn đề nghị xác minh ở đền Tản Viên?","options":["Cần kiểm tra chứng cứ khi có lời khai trái ngược","Nên xem chức vị của người tố cáo là căn cứ phân xử","Nên lấy số người đồng tình làm thước đo sự thật","Có thể suy ra bên nào đúng từ thái độ khi tranh luận"],"correctIndex":0,"hint":"Nhớ cách làm sáng tỏ lời kể của Thổ công.","explanation":"Đề nghị đối chứng giúp sự thật được xác lập thay vì để lời vu cáo quyết định bản án.","status":"active","level":"Vận dụng"},
    {"id":8247,"workId":21,"question":"Con vật nào được mong chờ mang tin nhưng vẫn bặt tiếng?","options":["Chim én","Chim thước","Chim cuốc","Chim nhạn"],"correctIndex":1,"hint":"Đọc cảnh ngoài rèm.","explanation":"Theo quan niệm dân gian, chim thước báo tin vui. Sự im vắng khiến người chờ càng buồn.","status":"active","level":"Nhận biết"},
    {"id":8248,"workId":21,"question":"Các hành động đốt hương, soi gương và gảy đàn có điểm chung gì?","options":["Đều để chuẩn bị đón chồng về","Đều diễn ra trong một buổi hội","Đều miễn cưỡng và không giải được nỗi buồn","Đều thể hiện sự thanh thản"],"correctIndex":2,"hint":"Chú ý từ gượng được lặp lại.","explanation":"Điệp từ nhấn mạnh nỗ lực tìm khuây khỏa bất thành của người chinh phụ.","status":"active","level":"Phân tích"},
    {"id":8249,"workId":21,"question":"Dẫn chứng nào thể hiện rõ thời gian tâm lí khi xa cách?","options":["Bức rèm được cuốn lên rồi lại hạ xuống","Tiếng gà vẳng đến vào khoảng canh năm","Một khắc chờ đợi dài như cả năm","Bóng hòe lay động suốt đêm vắng"],"correctIndex":2,"hint":"Tìm phép so sánh hai đơn vị thời gian.","explanation":"Nỗi mong ngóng làm một khoảng thời gian ngắn trở nên dài dằng dặc trong cảm nhận.","status":"active","level":"Vận dụng"},
    {"id":8250,"workId":23,"question":"Từ Hải và Thúy Kiều đã chung sống bao lâu khi chàng quyết ra đi?","options":["Ba năm","Một tháng","Mười năm","Nửa năm"],"correctIndex":3,"hint":"Tìm mốc thời gian ở dòng mở đầu.","explanation":"Mốc nửa năm nhấn mạnh quyết định ra đi đúng khi tình cảm đang nồng thắm.","status":"active","level":"Nhận biết"},
    {"id":8251,"workId":23,"question":"Cách nhìn ra trời biển rộng lớn khắc họa nét gì ở Từ Hải?","options":["Tầm vóc và chí hướng vượt không gian gia đình","Nỗi sợ đường xa","Tâm trạng do dự trước cuộc chia tay","Ý định tìm chốn ẩn dật"],"correctIndex":0,"hint":"Liên hệ không gian với ước vọng lập nghiệp.","explanation":"Không gian rộng tương ứng với chí tung hoành và khát vọng lập nên sự nghiệp.","status":"active","level":"Phân tích"},
    {"id":8252,"workId":23,"question":"Nếu phân tích sự dứt khoát của Từ Hải, chi tiết nào có sức thuyết phục nhất?","options":["Lời hẹn trở về khi sự nghiệp đã thành công","Lời chia tay đi liền với hành động lên đường","Cách gọi Kiều là người hiểu rõ lòng mình","Hình dung về đoàn quân trong ngày trở về"],"correctIndex":1,"hint":"Đọc các động từ ở cuối đoạn.","explanation":"Nhịp hành động nhanh từ quyết lời đến ra đi cho thấy ý chí đã chuyển thành hành động.","status":"active","level":"Vận dụng"},
    {"id":8253,"workId":24,"question":"Người kể vào phủ chúa Trịnh để làm gì?","options":["Dự một kì thi","Khám bệnh cho thế tử","Dạy học cho các quan","Vẽ bản đồ kinh thành"],"correctIndex":1,"hint":"Nhớ nghề nghiệp của Lê Hữu Trác.","explanation":"Là thầy thuốc, ông được triệu vào phủ để xem bệnh cho Trịnh Cán.","status":"active","level":"Nhận biết"},
    {"id":8254,"workId":24,"question":"Tác dụng của việc ghi thời điểm và tuần tự các chặng vào phủ là gì?","options":["Đẩy câu chuyện vào thế giới thần thoại","Làm người kể biến mất hoàn toàn","Tạo cảm giác chân thực của một bản kí","Đảo ngược trình tự mọi sự việc"],"correctIndex":2,"hint":"Xét mối liên hệ giữa ngày tháng và điểm nhìn người chứng kiến.","explanation":"Các mốc cụ thể cùng những điều mắt thấy tai nghe làm nổi bật đặc trưng kí sự.","status":"active","level":"Phân tích"},
    {"id":8255,"workId":24,"question":"Chi tiết nào cho thấy y đức thắng nỗi lo bị giữ lại trong phủ?","options":["Lưu ý sự khác thường của nơi ở thế tử","Nhớ lại lời dặn của quan Chánh đường","Cân nhắc dùng phương thuốc hòa hoãn để sớm về núi","Quyết kê phương thuốc theo đúng chẩn đoán"],"correctIndex":3,"hint":"Theo dõi suy nghĩ trước lúc kê đơn.","explanation":"Dù lo bị ràng buộc bởi danh lợi, ông vẫn đặt bổn phận chữa bệnh lên trên sự tiện lợi của mình.","status":"active","level":"Vận dụng"},
    {"id":8256,"workId":25,"question":"Âm thanh nào mở đầu Tự tình II?","options":["Tiếng trống canh","Tiếng sáo trúc","Tiếng ve","Tiếng chuông chùa"],"correctIndex":0,"hint":"Xác định tín hiệu báo thời gian ban đêm.","explanation":"Tiếng trống canh từ xa dồn lại làm nổi bật thời gian trôi và sự thao thức.","status":"active","level":"Nhận biết"},
    {"id":8257,"workId":25,"question":"Sức sống của rêu và đá được nhấn mạnh bằng cách nào?","options":["Đảo động từ mạnh lên đầu câu","Dùng lời đối thoại giữa hai người","Liệt kê nhiều màu sắc rực rỡ","Lặp nguyên câu mở đầu"],"correctIndex":0,"hint":"Chú ý vị trí từ chỉ hành động.","explanation":"Cách đảo trật tự cùng động từ mạnh khiến vật nhỏ bé cũng mang sức phản kháng.","status":"active","level":"Phân tích"},
    {"id":8258,"workId":25,"question":"Cách đọc nào giải thích tốt nỗi ngán ngẩm trước mùa xuân?","options":["Cảnh sắc mỗi mùa xuân đều kém hơn năm trước","Mùa xuân trở lại nhưng tuổi xuân cứ hao đi","Mùa xuân khiến cuộc vui uống rượu phải dừng lại","Tác giả chỉ nhớ mùa xuân đã qua ở quê nhà"],"correctIndex":1,"hint":"Thử hiểu từ xuân theo hai nghĩa.","explanation":"Sự tuần hoàn của tự nhiên tương phản với đời người hữu hạn và tình duyên dang dở.","status":"active","level":"Vận dụng"},
    {"id":8259,"workId":26,"question":"Cảnh thu được nhìn từ không gian gần gũi nào?","options":["Bến cảng với thuyền buôn","Bãi biển dưới chân đèo","Ao câu với chiếc thuyền nhỏ","Hồ lớn giữa kinh thành"],"correctIndex":2,"hint":"Trở lại hai câu đề.","explanation":"Ao thu và chiếc thuyền câu nhỏ xác lập điểm nhìn đặc trưng của làng quê Bắc Bộ.","status":"active","level":"Nhận biết"},
    {"id":8260,"workId":26,"question":"Khi bàn về sự thu hẹp của không gian, nên phân tích yếu tố âm thanh nào?","options":["Tiếng cá làm xao động mặt ao","Nhịp ngắt ở hai câu cuối bài","Cách dùng từ láy gợi dáng lá rơi","Vần eo lặp lại ở cuối nhiều dòng"],"correctIndex":3,"hint":"Đọc liền những tiếng cuối các câu gieo vần.","explanation":"Âm eo lặp lại góp phần gợi những đường nét nhỏ, hẹp và không gian vắng lặng.","status":"active","level":"Vận dụng"},
    {"id":8261,"workId":27,"question":"Bà Tú buôn bán ở đâu?","options":["Sân đình","Cổng thành","Đầu núi","Mom sông"],"correctIndex":3,"hint":"Đọc địa điểm ở câu đầu.","explanation":"Mom sông là phần đất nhô ra bờ nước, gợi sự chênh vênh của nơi kiếm sống.","status":"active","level":"Nhận biết"},
    {"id":8262,"workId":27,"question":"Cách đếm năm con và một chồng có sắc thái gì?","options":["Tự trào khi người chồng cũng thành gánh nặng","Khoe gia đình có đông người làm","Phàn nàn vì vợ thiếu đảm đang","Đề cao quyền uy của người cha"],"correctIndex":0,"hint":"Chú ý người nói tự xếp mình vào bên nào.","explanation":"Tú Xương tách riêng mình trong số người được nuôi để vừa thương vợ vừa tự trách.","status":"active","level":"Phân tích"},
    {"id":8263,"workId":27,"question":"Chi tiết nào giúp liên hệ bài thơ với ca dao về người phụ nữ?","options":["Cách tính số người trong nhà","Hình ảnh thân cò lặn lội","Câu chửi thói đời","Lời nhắc đến duyên nợ vợ chồng ở nhan đề"],"correctIndex":1,"hint":"Tìm hình tượng loài vật quen thuộc.","explanation":"Hình tượng cò trong ca dao được vận dụng để gợi thân phận và nỗi nhọc nhằn của bà Tú.","status":"active","level":"Vận dụng"},
    {"id":8264,"workId":28,"question":"Sau khi rời quan trường, Nguyễn Công Trứ xuất hiện với vật cưỡi nào?","options":["Ngựa chiến phủ áo giáp","Voi mang lọng","Bò vàng đeo nhạc ngựa","Trâu kéo cày"],"correctIndex":2,"hint":"Tìm chi tiết cố ý làm khác thông lệ.","explanation":"Cách trang sức cho bò bằng đồ của ngựa cho thấy thú chơi khác thường khi về hưu.","status":"active","level":"Nhận biết"},
    {"id":8265,"workId":28,"question":"Việc kể hàng loạt chức vụ từng đảm nhiệm có tác dụng gì?","options":["Thể hiện mong muốn giấu kín quá khứ","Chứng minh tác giả chưa từng làm quan","Làm cơ sở cho ý thức về tài năng và trách nhiệm","Kể thứ tự các triều đại"],"correctIndex":2,"hint":"Đặt danh sách chức vụ cạnh lời tự xưng.","explanation":"Những trải nghiệm thực tế trong văn võ giúp lí giải phong thái tự tin của người nói.","status":"active","level":"Phân tích"},
    {"id":8266,"workId":28,"question":"Muốn phân biệt ngất ngưởng với vô trách nhiệm, nên dựa vào ý nào?","options":["Xem việc từ quan là cách phủ nhận giá trị của đời làm quan","Đặt thú tiêu dao lên trên bổn phận trong mọi hoàn cảnh","Coi lời khen của người đời là thước đo duy nhất cho tài năng","Tự do trong cách sống nhưng vẫn giữ đạo nghĩa khi làm quan"],"correctIndex":3,"hint":"Đối chiếu phần kể công việc với lời khẳng định cuối bài.","explanation":"Ý thức bổn phận song hành với việc tự lựa chọn lối sống riêng.","status":"active","level":"Vận dụng"},
    {"id":8267,"workId":29,"question":"Trước khi cầm vũ khí, nghĩa sĩ Cần Giuộc chủ yếu làm nghề gì?","options":["Làm ruộng","Buôn đường biển","Rèn súng","Dạy học"],"correctIndex":0,"hint":"Tìm những việc quen tay trước chiến trận.","explanation":"Cuộc sống gắn với ruộng đồng làm nổi bật xuất thân bình dị của những người đứng lên đánh giặc.","status":"active","level":"Nhận biết"},
    {"id":8268,"workId":29,"question":"Sự đối lập giữa vũ khí thô sơ và hỏa lực của địch làm nổi bật điều gì?","options":["Ưu thế quân trang của nghĩa sĩ","Lòng quả cảm trong thế bất cân xứng","Sự nhàn nhã của đời sống làng quê","Kinh nghiệm tác chiến chuyên nghiệp từ nhỏ"],"correctIndex":1,"hint":"So sánh dụng cụ trong tay hai phía.","explanation":"Nghĩa sĩ vẫn dũng mãnh xông lên dù điều kiện vật chất rất thiếu thốn.","status":"active","level":"Phân tích"},
    {"id":8269,"workId":29,"question":"Cặp dẫn chứng nào giúp làm rõ âm hưởng bi tráng?","options":["Cảnh làm ruộng và những dụng cụ quen thuộc ở làng","Cảnh xung phong và tiếng khóc của người thân","Cảnh chờ tin quan và tâm trạng căm ghét giặc","Cảnh chuẩn bị vũ khí và tập hợp lực lượng ở làng"],"correctIndex":1,"hint":"Ghép một chi tiết hào hùng với một chi tiết đau xót.","explanation":"Tư thế tiến công tạo chất tráng, còn nỗi đau mất người thân tạo chất bi của bài văn tế.","status":"active","level":"Vận dụng"},
    {"id":8270,"workId":30,"question":"Người em cùng Liên trông hàng ở phố huyện tên gì?","options":["Tí","Siêu","An","Thi"],"correctIndex":2,"hint":"Phân biệt gia đình Liên với những người bán hàng đêm.","explanation":"An là em của Liên, cùng chị thức đợi chuyến tàu.","status":"active","level":"Nhận biết"},
    {"id":8271,"workId":30,"question":"Khi phân tích bóng tối bao trùm phố huyện, nên dùng nguồn sáng nào để tạo tương phản?","options":["Ánh đèn rực rỡ trong kí ức Hà Nội mà không nhắc hiện tại","Nắng trưa trên cánh đồng","Ánh đèn sân khấu trong rạp hát","Ngọn đèn nhỏ nơi hàng nước chị Tí"],"correctIndex":3,"hint":"Tìm quầng sáng lặp lại giữa đêm nơi phố huyện.","explanation":"Vùng sáng nhỏ và cố định ở hàng nước khiến khoảng tối chung quanh hiện rõ hơn.","status":"active","level":"Vận dụng"},
    {"id":8272,"workId":32,"question":"Ai có dịp mặc bộ trang phục mang tên Ngây thơ trong đám tang?","options":["Tuyết","Bà Văn Minh","Hoàng Hôn","Bà Phó Đoan"],"correctIndex":0,"hint":"Nhớ người muốn chứng minh mình còn trong trắng.","explanation":"Tuyết dùng trang phục để phô bày bản thân ngay trong hoàn cảnh đáng ra phải đau buồn.","status":"active","level":"Nhận biết"},
    {"id":8273,"workId":32,"question":"Nhan đề Hạnh phúc của một tang gia gây cười chủ yếu nhờ gì?","options":["Ghép niềm vui với hoàn cảnh đáng buồn","Dùng từ cổ để mô tả lễ hội","Đặt một câu hỏi không có lời giải","Lặp tên người chết nhiều lần"],"correctIndex":0,"hint":"Đối chiếu cảm xúc thông thường và cảm xúc gia đình này.","explanation":"Nghịch lí ở nhan đề báo trước sự đảo lộn đạo đức vì lợi ích riêng.","status":"active","level":"Phân tích"},
    {"id":8274,"workId":32,"question":"Chi tiết nào bộc lộ sự tính toán ngay lúc hạ huyệt?","options":["Cậu Tú Tân chuẩn bị máy ảnh từ trước","Phán mọc sừng dúi tiền cho Xuân","Cụ cố Hồng tưởng tượng lúc mặc áo tang","Văn Minh lo chuyện chúc thư ở nhà"],"correctIndex":1,"hint":"Chú ý cử chỉ kín đáo giữa tiếng khóc.","explanation":"Giao dịch tiền bạc xen vào màn khóc lóc khiến vẻ đau đớn trở thành trò diễn.","status":"active","level":"Vận dụng"},
    {"id":8275,"workId":33,"question":"Ai khuyên Vũ Như Tô trốn đi khi biến loạn nổ ra?","options":["Trịnh Duy Sản","Nguyễn Vũ","Đan Thiềm","Lê Tương Dực"],"correctIndex":2,"hint":"Nhớ người luôn quý trọng tài năng của ông.","explanation":"Đan Thiềm thấy hiểm họa đến gần và tha thiết muốn cứu người nghệ sĩ.","status":"active","level":"Nhận biết"},
    {"id":8276,"workId":33,"question":"Lời thoại gấp gáp ở đoạn đầu báo hiệu điều gì?","options":["Cửu Trùng Đài vừa khánh thành","Cuộc tranh luận đã được giải quyết","Nhân vật đang ung dung kể kỉ niệm","Tình thế nguy cấp đang dồn tới"],"correctIndex":3,"hint":"Đọc lời thúc giục và các câu hỏi liên tiếp.","explanation":"Câu ngắn, lời giục và sự ngỡ ngàng làm nhịp kịch căng lên trước tai họa.","status":"active","level":"Phân tích"},
    {"id":8277,"workId":33,"question":"Khi tranh luận về bi kịch Vũ Như Tô, cách lập luận nào toàn diện nhất?","options":["Đo tài năng người nghệ sĩ bằng quy mô của đài","Xem sự sụp đổ của đài như hệ quả của cuộc tranh quyền","Lấy lời Đan Thiềm làm chuẩn để định giá công trình","Đặt ước mơ sáng tạo bên cái giá người dân phải chịu"],"correctIndex":3,"hint":"Xét góc nhìn người xây đài và người phải phục dịch.","explanation":"Mâu thuẫn giữa khát vọng cái đẹp và đời sống dân chúng khiến bi kịch không thể lí giải từ một phía.","status":"active","level":"Vận dụng"},
    {"id":8278,"workId":34,"question":"Hai hành động khác thường nào xuất hiện đầu Vội vàng?","options":["Tắt nắng và buộc gió","Ngăn sông và dời núi","Gọi trăng và hái sao","Đếm lá và đo mưa"],"correctIndex":0,"hint":"Tìm hai điều người nói muốn làm để giữ màu và hương.","explanation":"Ước muốn can thiệp vào tự nhiên cho thấy nỗi lo cái đẹp chóng phai.","status":"active","level":"Phân tích"},
    {"id":8279,"workId":34,"question":"Vì sao mùa xuân tuần hoàn vẫn không làm nhà thơ yên tâm?","options":["Mỗi mùa đông kéo dài hơn mùa đông trước","Tuổi trẻ mỗi người không trở lại nguyên vẹn","Vẻ đẹp cảnh vật tùy vào vị trí người ngắm","Mùa xuân chỉ gợi nhớ về một người đã xa"],"correctIndex":1,"hint":"So sánh thời gian tự nhiên và đời người.","explanation":"Sự hữu hạn của tuổi trẻ khiến con người muốn sống sâu sắc với từng khoảnh khắc hiện tại.","status":"active","level":"Vận dụng"},
    {"id":8280,"workId":35,"question":"Vật nhỏ bé nào trôi dạt ở khổ đầu Tràng giang?","options":["Một chiếc lá sen","Một cánh hoa đào","Một cành củi khô","Một chiếc nón"],"correctIndex":2,"hint":"Nhớ hình ảnh sau con thuyền và dòng nước.","explanation":"Cành củi khô lạc giữa nhiều dòng gợi kiếp người nhỏ bé và bơ vơ.","status":"active","level":"Nhận biết"},
    {"id":8281,"workId":35,"question":"Để phân tích sự thiếu kết nối giữa đôi bờ, nên chọn cặp hình ảnh nào?","options":["Cành củi khô và dòng nước nhiều ngả","Đám bèo trôi và bãi cát màu vàng","Chuyến đò và cây cầu đều vắng bóng","Cánh chim nhỏ và đám mây cuối trời"],"correctIndex":2,"hint":"Tìm các phương tiện nối bờ bị phủ định.","explanation":"Hai lần phủ định những phương tiện giao thông quen thuộc nhấn mạnh khát khao giao cảm giữa không gian xa cách.","status":"active","level":"Vận dụng"},
    {"id":8282,"workId":36,"question":"Loài cây nào hiện lên trong ánh nắng đầu bài Đây thôn Vĩ Dạ?","options":["Dừa","Tre","Bàng","Cau"],"correctIndex":3,"hint":"Tìm hàng cây cao đón nắng sớm.","explanation":"Hàng cau đón nắng mới mở ra vẻ sáng trong của khu vườn thôn Vĩ.","status":"active","level":"Nhận biết"},
    {"id":8283,"workId":36,"question":"Gió và mây đi hai đường gợi tâm trạng gì?","options":["Cảm giác chia lìa","Sự hòa hợp trọn vẹn","Niềm vui đoàn tụ","Sự náo nức lên đường"],"correctIndex":0,"hint":"Chú ý cách tách hai sự vật thường đi cùng nhau.","explanation":"Cấu trúc song song chia đôi hướng chuyển động khiến cảnh vật mang tâm trạng cách xa.","status":"active","level":"Phân tích"},
    {"id":8284,"workId":36,"question":"Từ nào trong câu hỏi về chuyến thuyền chở trăng gợi rõ nỗi lo bỏ lỡ?","options":["Thuyền","Kịp","Sông","Đậu"],"correctIndex":1,"hint":"Tìm từ đặt ra sức ép thời gian.","explanation":"Kịp tạo một giới hạn mong manh cho cuộc gặp, khiến niềm mong đợi đi cùng bất an.","status":"active","level":"Vận dụng"},
    {"id":8285,"workId":37,"question":"Trong Chiều tối, cánh chim đang tìm đến đâu?","options":["Biển để kiếm ăn","Rừng để nghỉ","Kinh thành để báo tin","Cánh đồng vừa gặt"],"correctIndex":1,"hint":"Đọc hướng bay ở câu đầu.","explanation":"Chim mỏi về rừng gợi thời điểm cuối ngày và nhu cầu nghỉ ngơi.","status":"active","level":"Nhận biết"},
    {"id":8286,"workId":37,"question":"Hình ảnh cô gái xay ngô làm thay đổi điểm nhìn ra sao?","options":["Từ gian bếp ra biển lớn","Từ hiện tại về tuổi thơ","Từ bầu trời đến sự sống con người","Từ làng núi đến phố thị"],"correctIndex":2,"hint":"So sánh hai câu đầu với hai câu cuối.","explanation":"Điểm nhìn hạ từ chim và mây xuống công việc gần gũi của người lao động.","status":"active","level":"Phân tích"},
    {"id":8287,"workId":37,"question":"Khi phân tích sự vận động từ lạnh vắng đến ấm áp, nên chọn hình ảnh nào làm điểm kết?","options":["Cánh chim mỏi mệt","Chòm mây lẻ loi","Vòng quay cối xay","Lò than rực hồng"],"correctIndex":3,"hint":"Tìm màu sắc cuối bài.","explanation":"Sắc hồng của bếp lửa mang hơi ấm vào cảnh chiều muộn và hướng sự chú ý về sự sống.","status":"active","level":"Vận dụng"},
    {"id":8288,"workId":38,"question":"Hình ảnh nào diễn tả lí tưởng vừa soi sáng tâm hồn trong Từ ấy?","options":["Mặt trời chân lí","Vầng trăng trên sông","Đốm lửa trong bếp","Sao mai trên núi"],"correctIndex":0,"hint":"Đọc hình ảnh ánh sáng ở khổ đầu.","explanation":"Mặt trời là ẩn dụ cho nguồn sáng mạnh mẽ làm thay đổi nhận thức của người thanh niên.","status":"active","level":"Nhận biết"},
    {"id":8289,"workId":38,"question":"Hình ảnh khu vườn đầy sắc hương và tiếng chim biểu đạt điều gì?","options":["Niềm vui tràn đầy khi gặp lí tưởng","Sự tiếc nuối tuổi thơ đã mất","Cảm giác bị giam hãm","Nỗi cô độc giữa thiên nhiên"],"correctIndex":0,"hint":"Xác định điều được so sánh với khu vườn.","explanation":"Tâm hồn được hình dung như khu vườn sống động qua nhiều giác quan.","status":"active","level":"Phân tích"},
    {"id":8290,"workId":38,"question":"Muốn chứng minh cái tôi đã gắn bó với cộng đồng, nên phân tích nhóm từ nào?","options":["Nắng, mặt trời, ánh sáng","Con, em, anh","Vườn, hoa, chim","Hạ, hương, lá"],"correctIndex":1,"hint":"Chú ý cách tự xưng ở khổ cuối.","explanation":"Những vai quan hệ gia đình biến sự đồng cảm với người lao khổ thành tình thân gần gũi.","status":"active","level":"Vận dụng"},
    {"id":8291,"workId":39,"question":"Trong Tôi yêu em, người nói trực tiếp xưng là gì?","options":["Ta","Anh","Tôi","Chúng ta"],"correctIndex":2,"hint":"Chú ý điệp ngữ đầu các phần.","explanation":"Đại từ tôi tạo giọng tự bạch và vẫn giữ khoảng cách với người được yêu.","status":"active","level":"Nhận biết"},
    {"id":8292,"workId":39,"question":"Nghịch lí tình cảm chính trong bài thơ là gì?","options":["Đã hết yêu nhưng vẫn muốn níu kéo","Muốn quên nhưng liên tục trách móc","Hạnh phúc nhưng lo người khác ghen","Vẫn yêu nhưng muốn tránh làm người kia buồn"],"correctIndex":3,"hint":"Đọc bước chuyển sau lời thừa nhận tình cảm.","explanation":"Cảm xúc chưa tắt nhưng lí trí hướng đến sự bình yên của người mình yêu.","status":"active","level":"Phân tích"},
    {"id":8293,"workId":39,"question":"Dẫn chứng nào thuyết phục nhất cho nhận định tình yêu ở đây có lòng vị tha?","options":["Lời bộc bạch về những lần rụt rè và ghen tuông","Sự thừa nhận ngọn lửa tình vẫn còn âm ỉ","Việc nhắc lại lời thổ lộ ở nhiều vị trí trong bài","Lời chúc em được người khác yêu chân thành"],"correctIndex":3,"hint":"Tìm điều người nói mong cho tương lai của em.","explanation":"Lời chúc đặt hạnh phúc của người được yêu cao hơn mong muốn chiếm hữu.","status":"active","level":"Vận dụng"},
    {"id":8294,"workId":40,"question":"Văn kiện nào của Pháp được dẫn cùng Tuyên ngôn Độc lập của Mĩ?","options":["Tuyên ngôn Nhân quyền và Dân quyền","Hiệp định Giơ-ne-vơ","Hiệp định Pa-ri","Hòa ước Nhâm Tuất"],"correctIndex":0,"hint":"Xem hai văn kiện ở phần mở đầu.","explanation":"Tác giả dẫn những nguyên lí bình đẳng, tự do trong tuyên ngôn của Mĩ và Pháp.","status":"active","level":"Nhận biết"},
    {"id":8295,"workId":40,"question":"Khi bác bỏ luận điệu bảo hộ của thực dân Pháp, nên chọn dẫn chứng nào?","options":["Nhân dân ta có truyền thống đấu tranh","Pháp đã hai lần bán nước ta cho Nhật","Các nước đồng minh công nhận bình đẳng","Dân tộc Việt Nam quyết giữ độc lập"],"correctIndex":1,"hint":"Đối chiếu lời tự nhận bảo hộ với việc làm trước quân Nhật.","explanation":"Sự đầu hàng và thỏa hiệp với Nhật trực tiếp bác bỏ tư cách bảo hộ mà thực dân Pháp tự nhận.","status":"active","level":"Vận dụng"},
    {"id":8296,"workId":42,"question":"Không gian đất nước được gợi từ sinh hoạt quen thuộc nào của đôi lứa?","options":["Buổi lễ đăng quang","Chuyến đi sứ phương xa","Đường tới trường và nơi tắm","Cuộc duyệt binh"],"correctIndex":2,"hint":"Chú ý cách tách hai tiếng Đất và Nước.","explanation":"Kỉ niệm cá nhân khiến khái niệm đất nước trở nên gần gũi với mỗi người.","status":"active","level":"Phân tích"},
    {"id":8297,"workId":42,"question":"Lí lẽ nào gắn các địa danh với đóng góp của nhân dân?","options":["Tên làng được dùng để xác định ranh giới hành chính","Vẻ đẹp từng vùng tùy thuộc vào quy mô của núi sông","Cảnh quan lưu dấu cuộc đời và ước vọng của bao người","Những tên núi, tên sông chỉ sự đa dạng của địa hình"],"correctIndex":2,"hint":"Liên hệ núi Vọng Phu với những người vợ nhớ chồng.","explanation":"Đọc cảnh quan qua truyền thuyết về con người cho thấy nhân dân góp phần làm nên diện mạo văn hóa đất nước.","status":"active","level":"Vận dụng"},
    {"id":8298,"workId":43,"question":"Nhân vật trung tâm của bài thơ Thanh Thảo là nghệ sĩ nước nào?","options":["Bồ Đào Nha","Pháp","Ý","Tây Ban Nha"],"correctIndex":3,"hint":"Tìm đất nước đi cùng hình ảnh áo choàng.","explanation":"Lor-ca là nghệ sĩ Tây Ban Nha. Không gian văn hóa ấy hiện lên qua đàn và áo choàng.","status":"active","level":"Nhận biết"},
    {"id":8299,"workId":43,"question":"Việc miêu tả tiếng đàn bằng màu sắc tạo hiệu quả nào?","options":["Gắn âm thanh với hình ảnh và cảm xúc","Ghi chính xác cao độ của từng nốt","Đưa ra chỉ dẫn cách chỉnh dây","Xác định niên đại cây đàn"],"correctIndex":0,"hint":"Nhận ra sự kết hợp giữa thính giác và thị giác.","explanation":"Các màu sắc khiến tiếng đàn có hình khối và sức gợi cảm vượt khỏi âm thanh thuần túy.","status":"active","level":"Phân tích"},
    {"id":8300,"workId":43,"question":"Hình ảnh nào phù hợp nhất khi bàn về sức sống nghệ thuật sau cái chết của Lor-ca?","options":["Kị sĩ đi một mình dưới vầng trăng chếnh choáng","Tiếng đàn được so sánh với cỏ mọc hoang","Người nghệ sĩ bị đưa ra bãi bắn","Áo choàng chuyển màu trong giây phút bi kịch"],"correctIndex":1,"hint":"Chọn hình ảnh có khả năng sinh sôi tự nhiên.","explanation":"Cỏ hoang tự mọc gợi sức sống khó ngăn cản của nghệ thuật dù người nghệ sĩ đã mất.","status":"active","level":"Vận dụng"},
    {"id":8301,"workId":44,"question":"Người lái đò phải vượt qua bao nhiêu vòng vây trong trận chiến với thác đá?","options":["Hai","Ba","Bốn","Năm"],"correctIndex":1,"hint":"Đếm các lần dòng sông đổi cách bố trí cửa sinh.","explanation":"Ba vòng vây liên tiếp cho thấy thử thách biến đổi, đòi hỏi người lái đò phải linh hoạt.","status":"active","level":"Nhận biết"},
    {"id":8302,"workId":44,"question":"Cách chứng minh người lái đò có phẩm chất nghệ sĩ nào thuyết phục nhất?","options":["Kể tên các địa danh hiểm trở trên lộ trình của ông","Thống kê những lần tác giả miêu tả tiếng nước thác gầm réo","Phân tích cách ông đổi chiến thuật theo từng cửa thác","Tóm lược trở ngại mà dòng chảy gây ra cho hành khách"],"correctIndex":2,"hint":"Tìm những động tác vừa chính xác vừa linh hoạt.","explanation":"Việc nắm quy luật và điều khiển con thuyền điêu luyện làm nổi bật tài hoa trong lao động.","status":"active","level":"Vận dụng"},
    {"id":8303,"workId":45,"question":"Sông Hương ở thượng nguồn gắn với dãy núi nào?","options":["Hoàng Liên Sơn","Tam Đảo","Ba Vì","Trường Sơn"],"correctIndex":3,"hint":"Đọc phần bắt đầu hành trình của dòng sông.","explanation":"Rừng già Trường Sơn là không gian đầu tiên làm nổi bật vẻ phóng khoáng, mãnh liệt của sông Hương.","status":"active","level":"Nhận biết"},
    {"id":8304,"workId":45,"question":"Muốn làm rõ lối viết kết hợp địa lí và tình cảm, nên chọn chi tiết nào?","options":["Khúc ngoặt trở lại phía Huế được đọc như một cử chỉ lưu luyến","Độ dốc của sông được lí giải qua sự thay đổi địa hình","Các nhánh sông được liệt kê theo vị trí trên bản đồ","Chiều dài đoạn qua thành phố được so với toàn bộ dòng sông"],"correctIndex":0,"hint":"Đọc đoạn dòng sông rời thành phố rồi đổi hướng.","explanation":"Tác giả nhân hóa một đường cong có thật của dòng sông thành cử chỉ của người đang yêu.","status":"active","level":"Vận dụng"},
    {"id":8305,"workId":46,"question":"Ai kể cho dân làng nghe câu chuyện đời Tnú?","options":["Cụ Mết","Dít","Mai","Bé Heng"],"correctIndex":0,"hint":"Nhớ cảnh dân làng quây quần đêm Tnú trở về.","explanation":"Cụ Mết kể chuyện Tnú cho cộng đồng, truyền bài học của làng cho thế hệ sau.","status":"active","level":"Nhận biết"},
    {"id":8306,"workId":46,"question":"Dẫn chứng nào giúp chứng minh kết cấu đầu cuối tương ứng?","options":["Ngọn lửa trên tay Tnú và tiếng thét của làng","Rừng cây trải xa ở cả đầu và cuối truyện","Lời cụ Mết kể và lời Tnú xin về phép","Hình ảnh Mai thuở nhỏ và Dít khi lớn"],"correctIndex":1,"hint":"So sánh cảnh mở đầu và cái nhìn trước lúc chia tay.","explanation":"Rừng xà nu bao quanh câu chuyện một đời người và mở rộng ý nghĩa tới sức sống cộng đồng.","status":"active","level":"Vận dụng"},
    {"id":8307,"workId":47,"question":"Trong Những đứa con trong gia đình, ai giữ cuốn sổ ghi chuyện gia đình?","options":["Việt","Chiến","Chú Năm","Anh Tánh"],"correctIndex":2,"hint":"Nhớ người thường ghi lại những mất mát và chiến công.","explanation":"Chú Năm lưu giữ cuốn sổ như một cách truyền kí ức gia đình cho lớp con cháu.","status":"active","level":"Nhận biết"},
    {"id":8308,"workId":47,"question":"Vì sao mạch kể nhiều lần chuyển từ chiến trường về chuyện gia đình?","options":["Người kể đang chép tuần tự một cuốn gia phả","Các nhân vật cùng diễn lại một vở kịch","Người kể đang đọc thư theo ngày tháng","Câu chuyện theo dòng hồi tưởng của Việt khi tỉnh rồi ngất"],"correctIndex":3,"hint":"Chú ý các lần Việt bị thương rồi tỉnh lại.","explanation":"Điểm nhìn gắn với Việt khiến âm thanh và cảm giác hiện tại khơi dậy những mảnh kí ức.","status":"active","level":"Phân tích"},
    {"id":8309,"workId":47,"question":"Chi tiết nào tiêu biểu cho sự trưởng thành của hai chị em trước lúc nhập ngũ?","options":["Nhớ lại những lần cùng tranh công đánh giặc","Nhắc nhau về chuyện bắn tàu trên sông","So sánh xem ai giống má hơn trong cách nói","Cùng khiêng bàn thờ má sang gửi chú Năm"],"correctIndex":3,"hint":"Tìm hành động cùng gánh vác việc nhà.","explanation":"Việc cùng khiêng bàn thờ vừa thể hiện lòng thương má vừa cho thấy ý thức tiếp nối trách nhiệm gia đình.","status":"active","level":"Vận dụng"},
    {"id":8310,"workId":49,"question":"Ông lão nhận biết cá bắt đầu lượn vòng qua dấu hiệu nào trước khi nhìn rõ nó?","options":["Sự thay đổi sức căng của dây câu","Tiếng chim gọi trên cao","Màu cánh buồm đổi khác","Bóng mây trên mặt biển"],"correctIndex":0,"hint":"Đọc đoạn đầu khi con cá còn khuất dưới nước.","explanation":"Cảm giác từ dây câu giúp người đánh cá giàu kinh nghiệm đoán chuyển động của con cá.","status":"active","level":"Nhận biết"},
    {"id":8311,"workId":49,"question":"Nếu phân tích thái độ hai mặt của ông lão với con cá, nên chọn cặp chi tiết nào?","options":["Cân nhắc sức kéo của dây và điều chỉnh tư thế đứng","Thán phục vẻ đẹp của cá và quyết tâm chinh phục nó","Theo dõi vòng lượn của cá và tính khoảng cách đến thuyền","Nhìn mặt trời để đoán giờ và ngóng gió trên biển"],"correctIndex":1,"hint":"Đặt lời ông nói với cá cạnh hành động cầm lao.","explanation":"Ông vừa coi cá là đối thủ phải vượt qua vừa dành cho nó sự kính trọng sâu sắc.","status":"active","level":"Vận dụng"},
    {"id":8312,"workId":50,"question":"Người phụ nữ là trung tâm câu chuyện Một người Hà Nội có tên gì?","options":["Cô Đào","Cô Mùi","Cô Hiền","Cô Tuyết"],"correctIndex":2,"hint":"Đọc lời giới thiệu quan hệ họ hàng đầu truyện.","explanation":"Người kể xưng tôi giới thiệu cô Hiền, người thân mà mình quan sát qua nhiều giai đoạn của Hà Nội.","status":"active","level":"Nhận biết"},
    {"id":8313,"workId":50,"question":"Việc kể qua một người họ hàng xưng tôi mang lại hiệu quả gì?","options":["Loại bỏ hoàn toàn nhận xét chủ quan","Giới hạn câu chuyện trong một ngày","Cho thấy cách nhìn về cô Hiền thay đổi qua trải nghiệm","Biến nhân vật chính thành người tự kể đời mình"],"correctIndex":2,"hint":"So sánh những phán đoán ban đầu và sự trân trọng sau này.","explanation":"Người kể vừa chứng kiến vừa tự xem lại cách đánh giá của mình, khiến chân dung cô Hiền hiện ra nhiều chiều.","status":"active","level":"Phân tích"},
    {"id":8314,"workId":50,"question":"Chi tiết nào phù hợp nhất để bàn về lòng tự trọng của cô Hiền trong thời chiến?","options":["Dạy các con giữ nếp ăn nói và cư xử sao cho đúng tư cách người Hà Nội","Chọn cách làm hoa giấy để nuôi gia đình trong thời kì kinh tế đổi thay","Kể lại chuyện cây si đền Ngọc Sơn để bày tỏ niềm tin vào sức sống của Hà Nội","Chấp nhận để con ra trận vì không muốn con sống dựa vào sự hi sinh của bạn"],"correctIndex":3,"hint":"Chú ý lí do cô nói khi con tình nguyện nhập ngũ.","explanation":"Dù thương con, cô ý thức rằng gia đình mình cũng có trách nhiệm trước vận mệnh chung.","status":"active","level":"Vận dụng"}
  ];
  EXTRA_QUIZ_QUESTIONS.push(...REVIEW_QUESTIONS);

  // 3.2.1 · Nối hai sơ đồ còn một điểm với dẫn chứng và câu hỏi phân tích.
  const PATHS_321 = [
    [901, 5, 2, 418, 65, 'Lời tố cáo', 'Đối chiếu việc bảo vệ dân ở phần mở đầu với các tội ác được kể ở phần sau. Vì sao lời tố cáo củng cố luận đề chính nghĩa?'],
    [902, 5, 3, 565, 242, 'Mở đường hiếu sinh', 'Sau chiến thắng, nghĩa quân cấp thuyền và ngựa cho đối phương về nước. Hành động này thể hiện quan niệm nhân nghĩa ra sao?'],
    [903, 6, 2, 95, 73, 'Tiếng nói của Tấm', 'Từ lời chim vàng anh đến tiếng khung cửi, cách Tấm lên tiếng thay đổi thế nào? Chi tiết nào cho thấy cô chủ động đòi lại cuộc sống?'],
    [904, 6, 3, 554, 73, 'Miếng trầu nhận mặt', 'Nhà vua nhận ra cách têm trầu của Tấm. Vì sao một việc quen thuộc trong đời sống lại có thể khép lại chuỗi biến hóa kì ảo?'],
  ].map(([id, workId, order, x, y, label, detail]) => ({
    id, workId, order, x, y, label, detail, type: 'event', status: 'active', characterId: null,
    fromNodeId: order === 2 ? (workId === 5 ? 15 : 16) : id - 1, toNodeId: null,
  }));
  WORK_NODES.push(...PATHS_321);

  // Mỗi đề dùng một khung đã xuất bản, giữ nguyên các đề cũ từng được giao.
  const TASKS_321 = [
    [3211, 5, 4, 'Nhân nghĩa trong Bình Ngô đại cáo', 'Từ luận đề mở đầu và cách nghĩa quân đối xử với quân bại trận, hãy phân tích sự nhất quán trong tư tưởng nhân nghĩa của Nguyễn Trãi.'],
    [3212, 42, 104, 'Dấu ấn nhân dân trong Đất Nước', 'Chọn hai địa danh trong đoạn trích. Phân tích cách Nguyễn Khoa Điềm gắn hình hài đất nước với cuộc đời và ước vọng của nhân dân.'],
    [3213, 44, 105, 'Nghệ thuật vượt thác trên Sông Đà', 'So sánh cách người lái đò vượt hai vòng vây của đá và nước. Từ đó, lí giải cách Nguyễn Tuân phát hiện vẻ đẹp nghệ sĩ ở người lao động.'],
  ].map(([id, workId, outlineId, title, prompt]) => ({
    id, workId, outlineId, title, prompt, createdBy: 2, status: 'open', class: 'Luyện chung',
    minWords: 200, dueDate: '2027-05-31', rubric: EXTRA_WRITING_TASKS[0].rubric.map(r => ({ ...r })),
  }));
  EXTRA_WRITING_TASKS.push(...TASKS_321);

  // Chỉ nâng cấp phương án của các câu còn nguyên như bản 3.2.0.
  const OLD_OPTIONS_320 = {
    8202: ["Thác đổ vào buổi chiều","Dốc cao khuất trong sương","Dấu chân người lính mỏi","Giấc mơ về dáng người Hà Nội"],
    8204: ["Liệt kê các triều đại phương Bắc","Cấp phương tiện cho quân bại trận về nước","Kể những ngày nghĩa quân thiếu lương","Miêu tả các trận đánh ở Chi Lăng"],
    8209: ["Hóa thành nhiều con sóng giữa biển lớn","Dòng sông không hiểu được mình","Gió khởi đầu cho sóng","Sóng ở dưới lòng sâu"],
    8212: ["Muốn đánh cờ cùng Đế Thích","Tranh luận với anh hàng thịt","Nhắc lại nghề làm vườn","Xin trả lại sự sống cho cu Tị"],
    8214: ["Làm nổi bật tầm vóc vượt trội của Đăm Săn","Chứng minh hai bên ngang sức đến cuối","Giải thích nguồn gốc của lễ cúng","Kể lại tuổi thơ hai tù trưởng"],
    8217: ["Khẳng định cuộc hôn nhân hoàn toàn hạnh phúc","Phủ nhận sai lầm của cả nhà vua và công chúa","Gợi sự cảm thông với bi kịch nhưng không xóa trách nhiệm","Giải thích bí quyết chế tạo nỏ thần"],
    8220: ["Bà nhận ngay người chồng vì quần áo sang trọng","Bà kiểm chứng bằng bí mật riêng dù nhiều người đã tin","Bà chỉ dựa vào lời khẳng định của người con","Bà chấp nhận mọi lời người lạ kể"],
    8223: ["Người nói đang kể tuần tự các bước dệt khăn","Chiếc khăn chủ yếu cho biết gia cảnh giàu sang","Lời hỏi nhằm xác định chủ nhân của vật bị mất","Những câu hỏi lặp lại gửi tâm sự vào vật gần gũi"],
    8226: ["Muốn rời bỏ trách nhiệm với đất nước","Tự đòi hỏi mình phải cống hiến nhiều hơn","Ân hận vì không chọn nghề văn","Thất vọng vì quân đội thiếu sức mạnh"],
    8228: ["Sắc đỏ của hoa lựu","Tán hòe che mát","Hương sen trong ao","Ước có đàn Ngu để dân khắp nơi no đủ"],
    8234: ["Cảnh vườn Tây Hồ hoang phế","Phần sách còn sót sau lửa cháy","Việc đọc sách bên cửa sổ","Câu hỏi ai sẽ khóc Tố Như sau này"],
    8237: ["Sự náo nhiệt của đoàn người tiễn","Dư âm nỗi nhớ kéo dài theo dòng sông","Nỗi lo về giông bão sắp tới","Niềm vui vì cuộc hội ngộ bất ngờ"],
    8240: ["Từ cảnh thu nhìn thấy đến tiếng chày chiều","Từ sắc vàng sang sắc đỏ","Từ bóng núi đến bóng thuyền","Từ sương lạnh đến nước lạnh"],
    8243: ["Độ rộng của dòng sông","Những ngọn núi hai bên bờ","Lời bình đề cao nhân tài và đức của người lãnh đạo","Danh sách nơi khách đã đi qua"],
    8246: ["Cần kiểm tra chứng cứ khi có lời khai trái ngược","Chỉ nên tin người có chức tước","Nên im lặng trước lời đe dọa","Chỉ cần lòng dũng cảm là đủ để xử án"],
    8249: ["Gió đông hướng về non Yên","Sương đọng trên cành cây","Một khắc chờ đợi dài như cả năm","Tiếng đàn gợi lo âu đứt dây"],
    8252: ["Thúy Kiều xin được đi theo","Lời chia tay đi liền với hành động lên đường","Kiều nói về bổn phận người vợ","Hai người từng chung sống hạnh phúc"],
    8255: ["Ngắm nhìn vườn hoa trong phủ","Quan sát món ăn trên mâm","Đợi người dẫn đường qua nhiều cửa","Quyết kê phương thuốc theo đúng chẩn đoán"],
    8258: ["Mùa xuân quá ngắn để ngắm hoa","Mùa xuân trở lại nhưng tuổi xuân cứ hao đi","Người nói lo việc đồng áng mùa xuân","Thời tiết mùa xuân gây khó ngủ"],
    8260: ["Nhịp trống dồn ở hai câu cuối","Tiếng người gọi đò liên tiếp","Một chuỗi câu hỏi tu từ","Vần eo lặp lại ở cuối nhiều dòng"],
    8266: ["Từ chối mọi công việc công cộng","Chạy theo mọi lời khen chê","Chỉ coi thú vui cá nhân là quan trọng","Tự do trong cách sống nhưng vẫn giữ đạo nghĩa khi làm quan"],
    8269: ["Hai việc cày ruộng và bừa đất","Cảnh xung phong và tiếng khóc của người thân","Tên hai loại vũ khí của đối phương","Hai địa danh trong lời kể"],
    8277: ["Chỉ đánh giá kích thước công trình","Quy mọi xung đột cho tính ghen ghét tài năng","Bỏ qua giá trị nghệ thuật của công trình","Đặt ước mơ sáng tạo bên cái giá người dân phải chịu"],
    8279: ["Nhà thơ chỉ thích cảnh mùa đông","Tuổi trẻ mỗi người không trở lại nguyên vẹn","Mỗi năm đều thiếu đi một mùa","Nhà thơ sắp phải rời quê hương"],
    8281: ["Sóng và thuyền cùng xuất hiện","Mây và cánh chim cuối ngày","Chuyến đò và cây cầu đều vắng bóng","Nắng xuống và trời lên"],
    8287: ["Cánh chim mỏi","Đám mây đơn độc","Khu rừng xa","Lò than rực hồng"],
    8293: ["Lời thú nhận từng ghen tuông","Sự im lặng vì rụt rè","Hình ảnh ngọn lửa chưa tàn","Lời chúc em được người khác yêu chân thành"],
    8297: ["Mọi địa danh đều do một triều vua đặt","Tên núi sông chỉ cho biết đặc điểm địa chất","Cảnh quan lưu dấu cuộc đời và ước vọng của bao người","Chỉ những người nổi tiếng mới làm nên đất nước"],
    8300: ["Áo choàng đỏ gắt lúc đầu","Tiếng đàn được so sánh với cỏ mọc hoang","Vầng trăng chếnh choáng","Yên ngựa mỏi mòn"],
    8302: ["Liệt kê tuổi và quê quán của ông","Chỉ miêu tả màu nước theo mùa","Phân tích cách ông đổi chiến thuật theo từng cửa thác","Chỉ thống kê độ dài dòng sông"],
    8304: ["Khúc ngoặt trở lại phía Huế được đọc như một cử chỉ lưu luyến","Chỉ liệt kê tên các cây cầu","Chỉ xác định chiều dài sông trên bản đồ","Chỉ thống kê các loài cây ven bờ"],
    8306: ["Hai lần Tnú gặp cán bộ Quyết","Rừng cây trải xa ở cả đầu và cuối truyện","Hai bữa cơm của làng","Hai chuyến đi học của Dít"],
    8309: ["Tranh nhau phần bắt ếch","Việt giấu chuyện có chị với đồng đội","Việt thích mang súng cao su","Cùng khiêng bàn thờ má sang gửi chú Năm"],
    8311: ["Theo dõi mặt trời và chờ gió","Thán phục vẻ đẹp của cá và quyết tâm chinh phục nó","Uống nước và điều chỉnh tư thế","Nhìn mây và quan sát sóng"],
    8314: ["Chọn đồ dùng trong phòng khách","Sắp xếp một bữa ăn cuối năm","Kể về cây si ở đền Ngọc Sơn","Chấp nhận để con ra trận vì không muốn con sống dựa vào sự hi sinh của bạn"],
  };
  const LEVELS_321 = {};
  for (const id of [1, 2, 3, 5, 7, 101, 104, 111, 112, 116, 711, 733]) LEVELS_321[id] = 'Nhận biết';
  for (const id of [4, 6, 8, 102, 103, 105, 106, 107, 108, 109, 110, 113, 114, 115,
    701, 702, 712, 721, 722, 731, 732, 734, 735, 736]) LEVELS_321[id] = 'Phân tích';

  // Mã chủ đề trước khi sửa giúp nhận diện tác phẩm mẫu trong kho cũ.
  const CATALOG_DATE = '2026-12-30T08:50:00.000Z';
  const EXTRA_TOPICS = [
    { id: 9, genreId: 2, name: 'Chí hướng, nhân cách và tâm sự của thi nhân' },
    { id: 10, genreId: 2, name: 'Thiên nhiên, tình người và cái tôi trữ tình' },
    { id: 11, genreId: 1, name: 'Lựa chọn của con người trước cái đẹp, cái thiện và nghịch cảnh' },
    { id: 12, genreId: 1, name: 'Gia đình và cộng đồng trong chiến tranh' },
    { id: 13, genreId: 6, name: 'Con người, cảnh sắc và văn hóa qua ngòi bút ký' },
    { id: 14, genreId: 5, name: 'Cộng đồng, tình nghĩa và khát vọng trong văn học dân gian' },
  ].map(t => ({ ...t, order: t.id, status: 'visible', createdAt: CATALOG_DATE, updatedAt: CATALOG_DATE }));
  const OLD_WORK_TOPICS = {
    21: 1, 22: 1, 25: 1, 27: 1, 48: 1, 50: 1,
    24: 2,
    7: 3, 17: 3, 18: 3, 26: 3, 34: 3, 35: 3, 36: 3, 39: 3, 43: 3, 44: 3, 45: 3, 46: 3, 47: 3,
    13: 4, 14: 4, 15: 4, 16: 4, 20: 4, 23: 4, 28: 4, 31: 4,
    9: 5, 10: 5, 11: 5, 12: 5,
    8: 6, 33: 6,
  };
  for (const work of WORKS) {
    if (OLD_WORK_TOPICS[work.id]) work.updatedAt = CATALOG_DATE;
  }

  // Mốc Git của lần thêm và lần sửa nội dung, tính theo UTC. Không đổi ngày khi tải lại trang.
  const v20 = '2026-12-17T17:51:44.000Z';  // 4dbfb3b
  const v31 = '2026-12-27T02:00:35.000Z';  // 3f842db
  const v32 = '2026-12-27T15:39:28.000Z';  // 442a6f4
  const v321 = '2026-12-28T17:41:02.000Z'; // 51d9a26
  function stamp(rows, createdAt, updatedAt = createdAt) {
    for (const row of rows) {
      row.createdAt = createdAt;
      row.updatedAt = updatedAt;
    }
  }
  stamp(EXTRA_OUTLINES, v20);
  stamp(EXTRA_WRITING_TASKS.filter(t => t.id <= 104), v20, v31);
  stamp(TASKS_321, v321);
  stamp(ADDED_NODES, v31);
  stamp(PATHS_321, v321);
  stamp(EXTRA_QUIZ_QUESTIONS.filter(q => q.id <= 116), v20);
  stamp(ADDED_QUESTIONS, v31);
  stamp(PRACTICE_QUESTIONS, v31);
  stamp(REVIEW_QUESTIONS, v32);
  for (const q of REVIEW_QUESTIONS) {
    if (OLD_OPTIONS_320[q.id]) q.updatedAt = v321;
  }

  window.VANFLOW_SGK_PACK = {
    EXTRA_TOPICS, OLD_WORK_TOPICS,
    PATHS_321, TASKS_321, LEVELS_321, OLD_OPTIONS_320,
    REVIEW_QUESTIONS,
    ADDED_NODES,
    ADDED_QUESTIONS, PRACTICE_QUESTIONS,
    CORE_WORK_PATCHES,
    WORKS,
    WORK_NODES,
    CHARACTERS,
    EXTRA_QUIZ_QUESTIONS,
    EXTRA_OUTLINES,
    EXTRA_WRITING_TASKS,
    COMPARE_PROFILES,
    EXTRA_CLOSE_READING,
    EXTRA_FLASHCARDS,
  };

  /* Tự động hòa nhập vào window.VANFLOW_TOOLKIT nếu toolkit đã nạp */
  if (window.VANFLOW_TOOLKIT) {
    Object.assign(window.VANFLOW_TOOLKIT.WORK_COMPARE_PROFILES, COMPARE_PROFILES);
    Object.assign(window.VANFLOW_TOOLKIT.CLOSE_READING, EXTRA_CLOSE_READING);
    window.VANFLOW_TOOLKIT.FLASHCARDS = window.VANFLOW_TOOLKIT.FLASHCARDS.concat(EXTRA_FLASHCARDS);
  }
})(window);
