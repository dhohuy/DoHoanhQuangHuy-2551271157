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
      genreId: 5, topicId: 5, curriculumTrack: 'Đọc hiểu', era: 'Văn học dân gian (Sử thi Tây Nguyên)',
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
      genreId: 5, topicId: 5, curriculumTrack: 'Soạn bài', era: 'Văn học dân gian (Truyền thuyết)',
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
      genreId: 5, topicId: 5, curriculumTrack: 'Đọc hiểu', era: 'Văn học phương Tây cổ đại (Sử thi Hi Lạp)',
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
      genreId: 5, topicId: 5, curriculumTrack: 'Đọc hiểu', era: 'Văn học dân gian Việt Nam',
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
      genreId: 2, topicId: 4, curriculumTrack: 'Đọc hiểu', era: 'Văn học trung đại (Thời Trần)',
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
      genreId: 2, topicId: 4, curriculumTrack: 'Soạn bài', era: 'Văn học trung đại (Thế kỉ XV)',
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
      genreId: 2, topicId: 4, curriculumTrack: 'Đọc hiểu', era: 'Văn học trung đại (Thế kỉ XVI)',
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
      genreId: 2, topicId: 4, curriculumTrack: 'Đọc hiểu', era: 'Văn học trung đại (Thế kỉ XVIII–XIX)',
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
      genreId: 2, topicId: 3, curriculumTrack: 'Đọc hiểu', era: 'Thơ Đường (Trung Quốc)',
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
      genreId: 2, topicId: 3, curriculumTrack: 'Đọc hiểu', era: 'Thơ Đường (Trung Quốc)',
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
      genreId: 1, topicId: 4, curriculumTrack: 'Soạn bài', era: 'Văn học trung đại (Thế kỉ XVI)',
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
      genreId: 2, topicId: 1, curriculumTrack: 'Đọc hiểu', era: 'Văn học trung đại (Thế kỉ XVIII)',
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
      genreId: 2, topicId: 1, curriculumTrack: 'Nghị luận văn học', era: 'Văn học trung đại (Đầu thế kỉ XIX)',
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
      genreId: 2, topicId: 4, curriculumTrack: 'Đọc hiểu', era: 'Văn học trung đại (Đầu thế kỉ XIX)',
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
      genreId: 6, topicId: 2, curriculumTrack: 'Soạn bài', era: 'Văn học trung đại (Cuối thế kỉ XVIII)',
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
      genreId: 2, topicId: 1, curriculumTrack: 'Đọc hiểu', era: 'Văn học trung đại (Cuối thế kỉ XVIII)',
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
      genreId: 2, topicId: 3, curriculumTrack: 'Đọc hiểu', era: 'Văn học trung đại (Cuối thế kỉ XIX)',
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
      genreId: 2, topicId: 1, curriculumTrack: 'Đọc hiểu', era: 'Văn học trung đại (Cuối thế kỉ XIX)',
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
      genreId: 2, topicId: 4, curriculumTrack: 'Đọc hiểu', era: 'Văn học trung đại (Thế kỉ XIX)',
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
      genreId: 1, topicId: 4, curriculumTrack: 'Nghị luận văn học', era: 'Văn học lãng mạn 1930–1945',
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
      genreId: 3, topicId: 6, curriculumTrack: 'Đọc hiểu', era: 'Kịch lịch sử hiện đại (1941)',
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
      genreId: 2, topicId: 3, curriculumTrack: 'Nghị luận văn học', era: 'Phong trào Thơ mới 1932–1945',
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
      genreId: 2, topicId: 3, curriculumTrack: 'Nghị luận văn học', era: 'Phong trào Thơ mới 1932–1945',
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
      genreId: 2, topicId: 3, curriculumTrack: 'Nghị luận văn học', era: 'Phong trào Thơ mới 1932–1945',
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
      genreId: 2, topicId: 3, curriculumTrack: 'Đọc hiểu', era: 'Thơ lãng mạn Nga (Thế kỉ XIX)',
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
      genreId: 2, topicId: 3, curriculumTrack: 'Đọc hiểu', era: 'Thơ Việt Nam sau 1975',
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
      genreId: 6, topicId: 3, curriculumTrack: 'Nghị luận văn học', era: 'Văn học hiện đại 1945–1975 (1960)',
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
      genreId: 6, topicId: 3, curriculumTrack: 'Nghị luận văn học', era: 'Văn học sau 1975 (1981)',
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
      genreId: 1, topicId: 3, curriculumTrack: 'Nghị luận văn học', era: 'Văn học chống Mỹ (1965)',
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
      genreId: 1, topicId: 3, curriculumTrack: 'Đọc hiểu', era: 'Văn học chống Mỹ (1966)',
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
      genreId: 1, topicId: 1, curriculumTrack: 'Nghị luận văn học', era: 'Văn học đổi mới sau 1975 (1983)',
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
      genreId: 1, topicId: 1, curriculumTrack: 'Đọc hiểu', era: 'Văn học đổi mới sau 1975',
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

  window.VANFLOW_SGK_PACK = {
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
