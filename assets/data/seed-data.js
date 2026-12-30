/* ==========================================================================
   VĂNFLOW — DỮ LIỆU KHỞI TẠO OFFLINE 100% (assets/data/seed-data.js)
   Đồng bộ nguyên bản từ db.json để ứng dụng chạy mượt cả khi mở file://
   hoặc triển khai tĩnh lên GitHub Pages mà không cần bật JSON Server.
   ========================================================================== */
window.VANFLOW_SEED_DB = {
  "users": [
    {
      "id": 1,
      "name": "Nguyễn Văn A",
      "email": "nguyenvana@vanflow.edu.vn",
      "password": "password123",
      "role": "student",
      "class": "12A1",
      "school": "THPT Chu Văn An",
      "essayAvg": 5.88,
      "status": "active",
      "createdAt": "2026-09-05T08:00:00.000Z",
      "updatedAt": "2026-12-30T08:50:00.000Z"
    },
    {
      "id": 2,
      "name": "Trần Thị B",
      "email": "tranthib@vanflow.edu.vn",
      "password": "password123",
      "role": "teacher",
      "class": "12A1",
      "school": "THPT Chu Văn An",
      "essayAvg": 0,
      "status": "active",
      "createdAt": "2026-09-01T07:30:00.000Z",
      "updatedAt": "2026-11-18T09:15:00.000Z"
    },
    {
      "id": 3,
      "name": "Lê Minh Châu",
      "email": "leminhchau@vanflow.edu.vn",
      "password": "password123",
      "role": "student",
      "class": "12A1",
      "school": "THPT Chu Văn An",
      "essayAvg": 8.25,
      "status": "active",
      "createdAt": "2026-09-05T08:15:00.000Z",
      "updatedAt": "2026-11-22T16:00:00.000Z"
    },
    {
      "id": 4,
      "name": "Phạm Hoàng Nam",
      "email": "phamhoangnam@vanflow.edu.vn",
      "password": "password123",
      "role": "student",
      "class": "12A1",
      "school": "THPT Chu Văn An",
      "essayAvg": 5.5,
      "status": "disabled",
      "createdAt": "2026-09-06T09:00:00.000Z",
      "updatedAt": "2026-12-30T08:50:00.000Z"
    },
    {
      "id": 5,
      "name": "Nguyễn Thu Hà",
      "email": "nguyenthuha@vanflow.edu.vn",
      "password": "password123",
      "role": "teacher",
      "class": "10A1",
      "school": "THPT Nguyễn Gia Thiều",
      "essayAvg": 0,
      "status": "pending",
      "createdAt": "2026-11-24T10:00:00.000Z",
      "updatedAt": "2026-11-24T10:00:00.000Z"
    },
    {
      "id": 6,
      "name": "Đỗ Quang Huy",
      "email": "doquanghuy@vanflow.edu.vn",
      "password": "password123",
      "role": "teacher",
      "class": "10A1",
      "school": "THPT Tự Do",
      "essayAvg": 0,
      "status": "rejected",
      "rejectReason": "Chưa cung cấp thông tin tổ chuyên môn Ngữ văn xác thực.",
      "createdAt": "2026-11-15T13:45:00.000Z",
      "updatedAt": "2026-11-16T08:30:00.000Z"
    },
    {
      "id": 7,
      "name": "Quản Trị Hệ Thống",
      "email": "admin@vanflow.edu.vn",
      "password": "admin123",
      "role": "admin",
      "class": "",
      "school": "Hệ thống VănFlow",
      "essayAvg": 0,
      "status": "active",
      "createdAt": "2026-08-20T08:00:00.000Z",
      "updatedAt": "2026-11-25T08:00:00.000Z"
    }
  ],
  "genres": [
    {
      "id": 1,
      "name": "Truyện ngắn",
      "slug": "truyen-ngan",
      "description": "Tác phẩm tự sự cỡ nhỏ khắc họa nhân vật và tình huống điển hình.",
      "order": 1,
      "status": "visible",
      "createdAt": "2026-09-01T08:00:00.000Z",
      "updatedAt": "2026-09-01T08:00:00.000Z"
    },
    {
      "id": 2,
      "name": "Thơ trữ tình",
      "slug": "tho-tru-tinh",
      "description": "Thể loại biểu đạt trực tiếp cảm xúc, tâm trạng và nhịp điệu tâm hồn.",
      "order": 2,
      "status": "visible",
      "createdAt": "2026-09-01T08:05:00.000Z",
      "updatedAt": "2026-09-01T08:05:00.000Z"
    },
    {
      "id": 3,
      "name": "Kịch văn học",
      "slug": "kich-van-hoc",
      "description": "Nghệ thuật xung đột kịch tính qua đối thoại và hành động nhân vật.",
      "order": 3,
      "status": "visible",
      "createdAt": "2026-09-01T08:10:00.000Z",
      "updatedAt": "2026-09-01T08:10:00.000Z"
    },
    {
      "id": 4,
      "name": "Văn chính luận cổ",
      "slug": "van-chinh-luan-co",
      "description": "Chiếu, hịch, cáo bàn việc nước với lập luận đanh thép và khí phách sử thi.",
      "order": 4,
      "status": "visible",
      "createdAt": "2026-09-01T08:15:00.000Z",
      "updatedAt": "2026-09-01T08:15:00.000Z"
    },
    {
      "id": 5,
      "name": "Truyện cổ tích dân gian",
      "slug": "truyen-co-tich-dan-gian",
      "description": "Kho tàng tự sự dân gian giàu yếu tố kỳ ảo và triết lý ở hiền gặp lành.",
      "order": 5,
      "status": "visible",
      "createdAt": "2026-09-01T08:20:00.000Z",
      "updatedAt": "2026-09-01T08:20:00.000Z"
    },
    {
      "id": 6,
      "name": "Tùy bút & Bút ký",
      "slug": "tuy-but-but-ky",
      "description": "Ghi chép sự thật đời sống giàu chất suy tư, liên tưởng tài hoa.",
      "order": 6,
      "status": "archived",
      "createdAt": "2026-09-01T08:25:00.000Z",
      "updatedAt": "2026-10-15T10:00:00.000Z"
    }
  ],
  "topics": [
    {
      "id": 1,
      "genreId": 1,
      "name": "Số phận và khát vọng sống của người lao động",
      "order": 1,
      "status": "visible",
      "createdAt": "2026-09-02T08:00:00.000Z",
      "updatedAt": "2026-09-02T08:00:00.000Z"
    },
    {
      "id": 2,
      "genreId": 1,
      "name": "Bi kịch tha hóa và quyền làm người trước 1945",
      "order": 2,
      "status": "visible",
      "createdAt": "2026-09-02T08:10:00.000Z",
      "updatedAt": "2026-09-02T08:10:00.000Z"
    },
    {
      "id": 3,
      "genreId": 2,
      "name": "Cảm hứng lãng mạn và bi tráng thời kháng chiến",
      "order": 3,
      "status": "visible",
      "createdAt": "2026-09-02T08:20:00.000Z",
      "updatedAt": "2026-09-02T08:20:00.000Z"
    },
    {
      "id": 4,
      "genreId": 4,
      "name": "Tư tưởng nhân nghĩa và hào khí độc lập dân tộc",
      "order": 4,
      "status": "visible",
      "createdAt": "2026-09-02T08:30:00.000Z",
      "updatedAt": "2026-09-02T08:30:00.000Z"
    },
    {
      "id": 5,
      "genreId": 5,
      "name": "Mâu thuẫn thiện – ác và ước mơ công lý trong truyện dân gian",
      "order": 5,
      "status": "visible",
      "createdAt": "2026-09-02T08:40:00.000Z",
      "updatedAt": "2026-09-02T08:40:00.000Z"
    },
    {
      "id": 6,
      "genreId": 3,
      "name": "Triết lý nhân sinh về sự thống nhất tâm hồn và thể xác",
      "order": 6,
      "status": "archived",
      "createdAt": "2026-09-02T08:50:00.000Z",
      "updatedAt": "2026-11-01T09:00:00.000Z"
    },
    {
      "id": 7,
      "genreId": 2,
      "name": "Tình yêu, tình thân và khát vọng hạnh phúc trong thơ",
      "order": 7,
      "status": "visible",
      "createdAt": "2026-12-30T08:50:00.000Z",
      "updatedAt": "2026-12-30T08:50:00.000Z"
    },
    {
      "id": 8,
      "genreId": 3,
      "name": "Xung đột giữa khát vọng cá nhân và thực tại trong kịch",
      "order": 8,
      "status": "visible",
      "createdAt": "2026-12-30T08:50:00.000Z",
      "updatedAt": "2026-12-30T08:50:00.000Z"
    }
  ],
  "works": [
    {
      "id": 1,
      "genreId": 1,
      "topicId": 1,
      "title": "Vợ chồng A Phủ",
      "author": "Tô Hoài",
      "gradeLevel": 12,
      "curriculumTrack": "Đọc hiểu",
      "era": "Văn học kháng chiến",
      "coverImage": "assets/images/covers/work-01.jpg",
      "featuredQuote": {
        "text": "Mị trẻ lắm. Mị vẫn còn trẻ. Mị muốn đi chơi. Bao nhiêu người có chồng cũng đi chơi ngày Tết.",
        "source": "Tô Hoài — Vợ chồng A Phủ (Đêm tình mùa xuân)"
      },
      "summary": "Hành trình từ cam chịu nô lệ đến sự trỗi dậy mãnh liệt của sức sống tiềm tàng nơi cô gái Mèo Mị và chàng trai A Phủ giữa núi rừng Tây Bắc.",
      "content": "Ai ở xa về, có việc vào nhà thống lí Pá Tra thường trông thấy có một cô con gái ngồi quay sợi gai bên tảng đá trước cửa, cạnh tàu ngựa. Lúc nào cũng vậy, dù quay sợi, thái cỏ ngựa, dệt vải, chẻ củi hay đi cõng nước dưới khe suối lên, cô ấy cũng cúi mặt, mặt buồn rười rượi.\n\nNhưng đêm tình mùa xuân ở Hồng Ngài đã đánh thức tất cả. Ngoài đầu núi đã có tiếng ai thổi sáo rủ bạn đi chơi. Mị nghe tiếng sáo vọng lại, thiết tha bổi hổi. Mị ngồi nhẩm thầm bài hát của người đang thổi. Tai Mị văng vẳng tiếng sáo gọi bạn đầu làng. Ngày trước Mị thổi sáo giỏi, mùa xuân này Mị uống rượu bên bếp và thổi sáo.\n\nĐêm đông trên núi cao dài và buồn, Mị vẫn trở dậy thổi lửa hơ tay. Đúng lúc ấy Mị lé mắt trông sang, thấy hai mắt A Phủ cũng vừa mở, một dòng nước mắt lấp lánh bò xuống hai hõm má đã xám đen lại. Nhìn thấy tình cảnh như thế, Mị chợt nhớ lại đêm năm trước A Sử trói Mị. Mị rút con dao nhỏ cắt lúa, cắt nút dây mây cởi trói cho A Phủ rồi vụt chạy theo anh rời khỏi Hồng Ngài.",
      "theme": "Số phận và khát vọng sống",
      "featured": true,
      "createdBy": 2,
      "status": "published",
      "createdAt": "2026-09-10T09:00:00.000Z",
      "updatedAt": "2026-11-15T10:00:00.000Z"
    },
    {
      "id": 2,
      "genreId": 1,
      "topicId": 2,
      "title": "Chí Phèo",
      "author": "Nam Cao",
      "gradeLevel": 11,
      "curriculumTrack": "Nghị luận văn học",
      "era": "Văn học hiện đại 1930–1945",
      "coverImage": "assets/images/covers/work-02.jpg",
      "featuredQuote": {
        "text": "Tao muốn làm người lương thiện!... Không được! Ai cho tao lương thiện? Làm thế nào cho mất được những vết mảnh chai trên mặt này?",
        "source": "Nam Cao — Chí Phèo"
      },
      "summary": "Bi kịch người nông dân lương thiện bị xã hội thực dân nửa phong kiến đẩy vào con đường lưu manh hóa và bị cự tuyệt quyền làm người.",
      "content": "Hắn vừa đi vừa chửi. Bao giờ cũng thế, cứ rượu xong là hắn chửi. Bắt đầu hắn chửi trời. Có hề gì? Trời có của riêng nhà nào? Rồi hắn chửi đời. Thế cũng chẳng sao: đời là tất cả nhưng chẳng là ai.\n\nSáng hôm sau, khi tỉnh rượu sau cuộc gặp gỡ với Thị Nở, lần đầu tiên từ khi ra tù Chí Phèo nghe thấy tiếng chim hót ngoài kia vui vẻ quá, tiếng cười nói của những người đi chợ, tiếng anh thuyền chài gõ mái chèo đuổi cá. Những âm thanh quen thuộc ấy hôm nào chả có nhưng hôm nay hắn mới nghe thấy.\n\nKhi Thị Nở bưng bát cháo hành bốc khói sang, Chí Phèo ngạc nhiên rồi mắt hình như ươn ướt. Bởi vì đây là lần thứ nhất hắn được một người đàn bà cho. Hắn thèm lương thiện, hắn muốn làm hòa với mọi người biết bao. Thế nhưng lời ngăn cấm của bà cô Thị Nở đã đóng sập cánh cửa duy nhất trở về làm người của hắn.",
      "theme": "Bi kịch tha hóa và khát vọng lương thiện",
      "featured": true,
      "createdBy": 2,
      "status": "published",
      "createdAt": "2026-09-12T09:00:00.000Z",
      "updatedAt": "2026-11-18T08:30:00.000Z"
    },
    {
      "id": 3,
      "genreId": 1,
      "topicId": 1,
      "title": "Vợ nhặt",
      "author": "Kim Lân",
      "gradeLevel": 12,
      "curriculumTrack": "Nghị luận văn học",
      "era": "Văn học hiện đại 1945–1975",
      "coverImage": "assets/images/covers/work-03.jpg",
      "featuredQuote": {
        "text": "Chè khoán đây, ngon đáo để cơ. — Bà cụ Tứ lễ mễ bưng ra một nồi khói bốc lên nghi ngút, miệng cười nhưng hai con mắt rưng rưng.",
        "source": "Kim Lân — Vợ nhặt"
      },
      "summary": "Giữa thảm cảnh nạn đói năm 1945, anh cu Tràng nghèo khổ tình cờ nhặt được vợ, thắp lên tình người ấm áp và niềm tin hướng về tương lai.",
      "content": "Cái xóm ngụ cư tồi tàn ấy mỗi chiều lại xôn xao lên một lúc. Nhưng chiều nay người trong xóm ngạc nhiên nhìn Tràng đi về cùng một người đàn bà lạ. Tràng cũng chẳng hiểu sao giữa lúc người chết như ngả rạ, chỉ mấy câu hò đẩy xe bò và bốn bát bánh đúc mà thị theo không về làm vợ.\n\nSáng hôm sau, mặt trời lên bằng con sào, Tràng mới trở dậy. Trong người êm ái lửng lơ như vừa ở trong giấc mơ đi ra. Ngoài sân, người vợ mới đang quét tước sân vườn gọn gàng, quần áo phơi ngay ngắn. Bữa cơm đón nàng dâu mới chỉ có niêu cháo loãng, đĩa muối và nồi cháo cám mà bà cụ Tứ trìu mến gọi là 'chè khoán'.\n\nTrong bữa cơm đắng chát ấy, tiếng trống thúc thuế vang lên dồn dập. Người vợ kể chuyện trên mạn Thái Nguyên, Bắc Giang người ta không chịu đóng thuế nữa mà phá kho thóc Nhật chia cho người đói. Trong óc Tràng vẫn thấy đám người đói và lá cờ đỏ bay phấp phới.",
      "theme": "Tình người và niềm tin vào sự sống trong nạn đói",
      "featured": true,
      "createdBy": 2,
      "status": "published",
      "createdAt": "2026-09-15T10:00:00.000Z",
      "updatedAt": "2026-11-19T14:00:00.000Z"
    },
    {
      "id": 4,
      "genreId": 2,
      "topicId": 3,
      "title": "Tây Tiến",
      "author": "Quang Dũng",
      "gradeLevel": 12,
      "curriculumTrack": "Đọc hiểu",
      "era": "Văn học kháng chiến",
      "coverImage": "assets/images/covers/work-04.jpg",
      "featuredQuote": {
        "text": "Chiến trường đi chẳng tiếc đời xanh\nÁo bào thay chiếu anh về đất\nSông Mã gầm lên khúc độc hành.",
        "source": "Quang Dũng — Tây Tiến (1948)"
      },
      "summary": "Bức tranh thiên nhiên Tây Bắc hùng vĩ, thơ mộng hòa quyện cùng tượng đài người lính Tây Tiến hào hoa, bi tráng.",
      "content": "Sông Mã xa rồi Tây Tiến ơi!\nNhớ về rừng núi, nhớ chơi vơi\nSài Khao sương lấp đoàn quân mỏi\nMường Lát hoa về trong đêm hơi.\n\nTây Tiến đoàn binh không mọc tóc\nQuân xanh màu lá dữ oai hùm\nMắt trừng gửi mộng qua biên giới\nĐêm mơ Hà Nội dáng kiều thơm.\n\nRải rác biên cương mồ viễn xứ\nChiến trường đi chẳng tiếc đời xanh\nÁo bào thay chiếu anh về đất\nSông Mã gầm lên khúc độc hành.",
      "theme": "Nỗi nhớ Tây Bắc và vẻ đẹp bi tráng của người lính",
      "featured": false,
      "createdBy": 2,
      "status": "published",
      "createdAt": "2026-09-20T08:00:00.000Z",
      "updatedAt": "2026-11-05T11:00:00.000Z"
    },
    {
      "id": 5,
      "genreId": 4,
      "topicId": 4,
      "title": "Bình Ngô đại cáo",
      "author": "Nguyễn Trãi",
      "gradeLevel": 10,
      "curriculumTrack": "Soạn bài",
      "era": "Văn học trung đại",
      "coverImage": "assets/images/covers/work-05.jpg",
      "featuredQuote": {
        "text": "Việc nhân nghĩa cốt ở yên dân,\nQuân điếu phạt trước lo trừ bạo.\nNhư nước Đại Việt ta từ trước,\nVốn xưng nền văn hiến đã lâu.",
        "source": "Nguyễn Trãi — Bình Ngô đại cáo (1428)"
      },
      "summary": "Bản tuyên ngôn độc lập bất hủ tổng kết cuộc khởi nghĩa Lam Sơn hào hùng, khẳng định chân lý chủ quyền Đại Việt và tư tưởng nhân nghĩa vì dân.",
      "content": "Từng nghe: Việc nhân nghĩa cốt ở yên dân, Quân điếu phạt trước lo trừ bạo.\n\nNhư nước Đại Việt ta từ trước, Vốn xưng nền văn hiến đã lâu. Núi sông bờ cõi đã chia, Phong tục Bắc Nam cũng khác. Từ Triệu, Đinh, Lý, Trần bao đời gây nền độc lập; Cùng Hán, Đường, Tống, Nguyên mỗi bên xưng đế một phương. Tuy mạnh yếu từng lúc khác nhau, Song hào kiệt đời nào cũng có.\n\nĐem đại nghĩa để thắng hung tàn, Lấy chí nhân để thay cường bạo. Xã tắc từ đây vững bền, Giang sơn từ đây đổi mới. Kiền khôn bĩ rồi lại thái, Nhật nguyệt hối rồi lại minh. Ngàn năm vết nhục nhã sạch làu, Muôn thuở nền thái bình vững chắc.",
      "theme": "Tư tưởng nhân nghĩa và tuyên ngôn độc lập dân tộc",
      "featured": true,
      "createdBy": 2,
      "status": "published",
      "createdAt": "2026-09-22T08:00:00.000Z",
      "updatedAt": "2026-11-16T09:00:00.000Z"
    },
    {
      "id": 6,
      "genreId": 5,
      "topicId": 5,
      "title": "Tấm Cám (Trích đoạn)",
      "author": "Văn học dân gian Việt Nam",
      "gradeLevel": 10,
      "curriculumTrack": "Soạn bài",
      "era": "Văn học dân gian",
      "coverImage": "assets/images/covers/work-06.jpg",
      "featuredQuote": {
        "text": "Thị ơi thị rụng bị bà,\nBà để bà ngửi chứ bà không ăn.",
        "source": "Truyện cổ tích Tấm Cám — Kho tàng Văn học dân gian"
      },
      "summary": "Truyện cổ tích thần kỳ tiêu biểu khắc họa cuộc đấu tranh bền bỉ giữa cái thiện và cái ác qua chuỗi hóa thân kỳ diệu của cô Tấm.",
      "content": "Ngày xưa có hai chị em cùng cha khác mẹ là Tấm và Cám. Tấm hiền lành, chăm chỉ nhưng sớm mồ côi cả cha lẫn mẹ, phải sống cùng dì ghẻ cay nghiệt và em gái Cám lười biếng.\n\nNhờ lòng hiếu thảo và sự giúp đỡ của Bụt, từ giọt nước mắt bên bờ giếng đến chiếc hài thêu rơi trong lễ hội, Tấm trở thành hoàng hậu. Thế nhưng mâu thuẫn không dừng lại khi mẹ con Cám tìm cách hãm hại Tấm hết lần này đến lần khác.\n\nKhông chịu khuất phục trước cái ác, Tấm hóa thân thành chim vàng anh, cây xoan đào, khung cửi và cuối cùng là quả thị vàng thơm ngát rơi vào bị bà lão hàng nước. Từ miếng trầu têm cánh phượng năm xưa, nhà vua nhận ra hoàng hậu và đưa Tấm trở về cung trong niềm hân hoan của dân chúng.",
      "theme": "Sức sống bền bỉ của cái thiện và triết lý ở hiền gặp lành",
      "featured": false,
      "createdBy": 2,
      "status": "published",
      "createdAt": "2026-09-24T08:00:00.000Z",
      "updatedAt": "2026-11-17T09:00:00.000Z"
    },
    {
      "id": 7,
      "genreId": 2,
      "topicId": 7,
      "title": "Sóng",
      "author": "Xuân Quỳnh",
      "gradeLevel": 11,
      "curriculumTrack": "Đọc hiểu",
      "era": "Văn học hiện đại 1945–1975",
      "coverImage": "assets/images/covers/work-07.jpg",
      "featuredQuote": {
        "text": "Dữ dội và dịu êm\nỒn ào và lặng lẽ\nSông không hiểu nổi mình\nSóng tìm ra tận bể.",
        "source": "Xuân Quỳnh — Sóng (1967)"
      },
      "summary": "Mượn hình tượng con sóng đại dương để giãi bày tình yêu nồng nàn, thủy chung vừa truyền thống vừa hiện đại của người phụ nữ.",
      "content": "Dữ dội và dịu êm, Ồn ào và lặng lẽ. Sông không hiểu nổi mình, Sóng tìm ra tận bể. Ôi con sóng ngày xưa và ngày sau vẫn thế, Nỗi khát vọng tình yêu bồi hồi trong ngực trẻ.",
      "theme": "Khát vọng tình yêu thủy chung, bất diệt",
      "featured": false,
      "createdBy": 2,
      "status": "draft",
      "createdAt": "2026-11-20T15:00:00.000Z",
      "updatedAt": "2026-12-30T08:50:00.000Z"
    },
    {
      "id": 8,
      "genreId": 3,
      "topicId": 8,
      "title": "Hồn Trương Ba, da hàng thịt",
      "author": "Lưu Quang Vũ",
      "gradeLevel": 12,
      "curriculumTrack": "Nghị luận văn học",
      "era": "Văn học sau 1975",
      "coverImage": "assets/images/covers/work-08.jpg",
      "featuredQuote": {
        "text": "Không thể bên trong một đằng, bên ngoài một nẻo được. Tôi muốn được là tôi toàn vẹn.",
        "source": "Lưu Quang Vũ — Hồn Trương Ba, da hàng thịt"
      },
      "summary": "Cuộc đấu tranh nội tâm gay gắt của Hồn Trương Ba khi phải sống nhờ xác anh hàng thịt thô phàm, khẳng định quyền được sống là chính mình.",
      "content": "Không! Tôi không thể tiếp tục mang cái thân xác này nữa! Sống nhờ vào đồ đạc, của cải người khác đã là chuyện không nên, đằng này đến cái thân tôi cũng phải sống nhờ anh hàng thịt.",
      "theme": "Được sống làm người quý giá nhưng được sống đúng là mình còn quý giá hơn",
      "featured": false,
      "createdBy": 2,
      "status": "archived",
      "createdAt": "2026-10-01T08:00:00.000Z",
      "updatedAt": "2026-12-30T08:50:00.000Z"
    }
  ],
  "galleryItems": [
    {
      "id": 1,
      "workId": 1,
      "title": "Đêm tình mùa xuân Hồng Ngài",
      "caption": "Tiếng sáo trúc gọi bạn tình dưới ánh trăng Tây Bắc đánh thức ký ức tuổi trẻ và sức sống tiềm tàng của Mị.",
      "image": "assets/images/gallery/work-a-phu-spring-night.jpg",
      "category": "Không gian nghệ thuật",
      "status": "active",
      "createdAt": "2026-09-10T09:10:00.000Z",
      "updatedAt": "2026-09-10T09:10:00.000Z"
    },
    {
      "id": 2,
      "workId": 1,
      "title": "Đêm đông ngọn lửa & Cắt dây cởi trói",
      "caption": "Ánh lửa bập bùng soi rõ dòng nước mắt A Phủ, thúc đẩy Mị cắt dây mây cứu người và tự giải phóng đời mình.",
      "image": "assets/images/gallery/work-a-phu-winter-rescue.jpg",
      "category": "Chi tiết đắt giá",
      "status": "active",
      "createdAt": "2026-09-10T09:12:00.000Z",
      "updatedAt": "2026-09-10T09:12:00.000Z"
    },
    {
      "id": 3,
      "workId": 2,
      "title": "Bát cháo hành & Buổi sáng thức tỉnh",
      "caption": "Bát cháo hành giản dị bốc khói bên ô cửa nắng mai là kết tinh tình thương chân thành lần đầu Chí Phèo nhận được.",
      "image": "assets/images/gallery/work-chi-pheo-onion-porridge.jpg",
      "category": "Chi tiết đắt giá",
      "status": "active",
      "createdAt": "2026-09-12T09:10:00.000Z",
      "updatedAt": "2026-09-12T09:10:00.000Z"
    },
    {
      "id": 4,
      "workId": 2,
      "title": "Cái lò gạch cũ bỏ không",
      "caption": "Hình ảnh mở đầu và khép lại truyện theo kết cấu vòng tròn, tố cáo bi kịch lặp lại của người nông dân trước 1945.",
      "image": "assets/images/gallery/work-chi-pheo-old-kiln.jpg",
      "category": "Không gian nghệ thuật",
      "status": "active",
      "createdAt": "2026-09-12T09:12:00.000Z",
      "updatedAt": "2026-09-12T09:12:00.000Z"
    },
    {
      "id": 5,
      "workId": 3,
      "title": "Bữa cơm ngày đói & Nồi 'chè khoán'",
      "caption": "Ánh đèn dầu nhỏ nhoi sưởi ấm mâm cơm đạm bạc, làm nổi bật lòng bao dung và niềm hy vọng của bà cụ Tứ.",
      "image": "assets/images/gallery/work-picked-wife-famine-meal.jpg",
      "category": "Chi tiết đắt giá",
      "status": "active",
      "createdAt": "2026-09-15T10:10:00.000Z",
      "updatedAt": "2026-09-15T10:10:00.000Z"
    },
    {
      "id": 6,
      "workId": 3,
      "title": "Đoàn người phá kho thóc & Lá cờ đỏ sao vàng",
      "caption": "Hình ảnh đoàn người đói đi phá kho thóc Nhật dưới lá cờ đỏ sao vàng thắp lên niềm tin đổi đời cuối truyện Vợ nhặt.",
      "image": "assets/images/gallery/work-picked-wife-red-flag.jpg",
      "category": "Không gian nghệ thuật",
      "status": "active",
      "createdAt": "2026-09-15T10:12:00.000Z",
      "updatedAt": "2026-09-15T10:12:00.000Z"
    },
    {
      "id": 7,
      "workId": 4,
      "title": "Sông Mã Mường Lát & Núi rừng Tây Bắc sương giăng",
      "caption": "Khung cảnh núi rừng hùng vĩ mà thơ mộng làm nền cho bức tượng đài người lính Tây Tiến bi tráng.",
      "image": "assets/images/gallery/work-tay-tien-ma-river.jpg",
      "category": "Không gian nghệ thuật",
      "status": "active",
      "createdAt": "2026-09-20T08:15:00.000Z",
      "updatedAt": "2026-09-20T08:15:00.000Z"
    },
    {
      "id": 8,
      "workId": 5,
      "title": "Nguyễn Trãi thảo Bình Ngô đại cáo",
      "caption": "Tranh lịch sử tái hiện anh hùng dân tộc Nguyễn Trãi viết bản tuyên ngôn độc lập hào hùng khẳng định chủ quyền Đại Việt.",
      "image": "assets/images/gallery/work-binh-ngo-imperial-scroll.jpg",
      "category": "Chi tiết đắt giá",
      "status": "active",
      "createdAt": "2026-09-22T08:15:00.000Z",
      "updatedAt": "2026-09-22T08:15:00.000Z"
    },
    {
      "id": 9,
      "workId": 6,
      "title": "Cô Tấm bên giếng cá bống & Quả thị quê hương",
      "caption": "Tranh minh họa dân gian tái hiện cô Tấm hiền hậu cho cá bống ăn bên giếng và hóa thân bước ra từ quả thị thơm.",
      "image": "assets/images/gallery/work-tam-cam-lotus-pond.jpg",
      "category": "Chi tiết đắt giá",
      "status": "active",
      "createdAt": "2026-09-24T08:15:00.000Z",
      "updatedAt": "2026-09-24T08:15:00.000Z"
    },
    {
      "id": 10,
      "workId": 7,
      "title": "Con sóng đại dương dưới ánh trăng",
      "caption": "Hình tượng sóng đối cực dữ dội – dịu êm soi chiếu khát vọng tình yêu thủy chung của người phụ nữ.",
      "image": "assets/images/gallery/work-waves-ocean-moon.jpg",
      "category": "Không gian nghệ thuật",
      "status": "active",
      "createdAt": "2026-11-20T15:10:00.000Z",
      "updatedAt": "2026-11-20T15:10:00.000Z"
    },
    {
      "id": 11,
      "workId": 8,
      "title": "Sân khấu kịch Hồn Trương Ba, da hàng thịt",
      "caption": "Cảnh biểu diễn sân khấu tái hiện bi kịch giằng xé giữa linh hồn thanh cao và thân xác thô phàm trong kịch Lưu Quang Vũ.",
      "image": "assets/images/gallery/work-truong-ba-chess.jpg",
      "category": "Nhân vật",
      "status": "active",
      "createdAt": "2026-10-01T08:15:00.000Z",
      "updatedAt": "2026-10-01T08:15:00.000Z"
    }
  ],
  "characters": [
    {
      "id": 1,
      "workId": 1,
      "name": "Mị",
      "role": "Nhân vật chính",
      "traits": ["Hiếu thảo", "Yêu tự do", "Sức sống tiềm tàng mãnh liệt"],
      "relation": "Con dâu gạt nợ nhà thống lí Pá Tra, người cứu và đi theo A Phủ",
      "detail": "Cô gái Mèo xinh đẹp, thổi sáo giỏi nhưng bị bắt làm con dâu gạt nợ, tưởng như tê liệt cảm xúc nhưng vẫn bùng cháy khát vọng tự do.",
      "quote": "Mị trẻ lắm. Mị vẫn còn trẻ. Mị muốn đi chơi.",
      "status": "active",
      "createdAt": "2026-09-10T09:15:00.000Z",
      "updatedAt": "2026-11-15T10:05:00.000Z"
    },
    {
      "id": 2,
      "workId": 1,
      "name": "A Phủ",
      "role": "Nhân vật chính",
      "traits": ["Gan góc", "Khỏe mạnh", "Yêu lao động và tự do"],
      "relation": "Người ở trừ nợ nhà Pá Tra, sau thành chồng Mị ở Phiềng Sa",
      "detail": "Chàng trai nghèo mồ côi nhưng cường tráng, dám đánh lại A Sử nên bị phạt vạ, bị trói đứng chờ chết khi mất bò.",
      "quote": "Dòng nước mắt lấp lánh bò xuống hai hõm má đã xám đen lại.",
      "status": "active",
      "createdAt": "2026-09-10T09:20:00.000Z",
      "updatedAt": "2026-11-15T10:10:00.000Z"
    },
    {
      "id": 3,
      "workId": 2,
      "name": "Chí Phèo",
      "role": "Nhân vật chính",
      "traits": ["Vốn hiền lành", "Bị lưu manh hóa", "Khao khát hoàn lương"],
      "relation": "Tay sai bất đắc dĩ của Bá Kiến, được Thị Nở đánh thức nhân tính",
      "detail": "Từ anh canh điền lương thiện bị nhà tù thực dân và Bá Kiến biến thành con quỷ dữ làng Vũ Đại.",
      "quote": "Ai cho tao lương thiện?",
      "status": "active",
      "createdAt": "2026-09-12T09:10:00.000Z",
      "updatedAt": "2026-11-18T08:35:00.000Z"
    },
    {
      "id": 4,
      "workId": 2,
      "name": "Thị Nở",
      "role": "Nhân vật phụ quan trọng",
      "traits": ["Mộc mạc", "Thương người", "Chịu ảnh hưởng định kiến bà cô"],
      "relation": "Cầu nối duy nhất kéo Chí Phèo trở về thế giới loài người",
      "detail": "Người đàn bà xấu xí, dở hơi nhưng mang bát cháo hành chứa đựng tình thương chân thành đến cho Chí Phèo.",
      "quote": "Bát cháo hành bốc khói thơm ngát.",
      "status": "active",
      "createdAt": "2026-09-12T09:15:00.000Z",
      "updatedAt": "2026-11-18T08:40:00.000Z"
    },
    {
      "id": 5,
      "workId": 3,
      "name": "Tràng",
      "role": "Nhân vật chính",
      "traits": ["Chất phác", "Giàu lòng trắc ẩn", "Có trách nhiệm với gia đình"],
      "relation": "Con trai bà cụ Tứ, chồng người vợ nhặt",
      "detail": "Dân ngụ cư nghèo làm nghề kéo xe bò thuê, sẵn sàng cưu mang người đàn bà xa lạ ngay giữa lúc cái đói cận kề.",
      "quote": "Trong óc Tràng vẫn thấy đám người đói và lá cờ đỏ bay phấp phới.",
      "status": "active",
      "createdAt": "2026-09-15T10:15:00.000Z",
      "updatedAt": "2026-11-19T14:10:00.000Z"
    },
    {
      "id": 6,
      "workId": 3,
      "name": "Bà cụ Tứ",
      "role": "Nhân vật chính",
      "traits": ["Nhân hậu", "Thấu hiểu", "Lạc quan gieo niềm tin sống"],
      "relation": "Mẹ Tràng, đón nhận nàng dâu mới bằng tất cả tình thương",
      "detail": "Người mẹ nông dân nghèo vừa xót xa trước cảnh ngộ của con vừa bao dung che chở cho người đàn bà khốn cùng.",
      "quote": "Ai giàu ba họ, ai khó ba đời.",
      "status": "active",
      "createdAt": "2026-09-15T10:20:00.000Z",
      "updatedAt": "2026-11-19T14:12:00.000Z"
    },
    {
      "id": 7,
      "workId": 5,
      "name": "Lê Lợi & Nghĩa quân Lam Sơn",
      "role": "Hình tượng trung tâm",
      "traits": ["Kiên cường", "Trí dũng", "Lấy nhân nghĩa làm gốc"],
      "relation": "Chủ thể làm nên chiến thắng vẻ vang quét sạch giặc Minh",
      "detail": "Từ buổi đầu gian nan ở núi Lam Sơn thiếu lương thực, nghĩa quân đoàn kết trên dưới một lòng lập nên chiến công oanh liệt.",
      "quote": "Đem đại nghĩa để thắng hung tàn, Lấy chí nhân để thay cường bạo.",
      "status": "active",
      "createdAt": "2026-09-22T08:20:00.000Z",
      "updatedAt": "2026-11-16T09:10:00.000Z"
    },
    {
      "id": 8,
      "workId": 6,
      "name": "Cô Tấm",
      "role": "Nhân vật chính",
      "traits": ["Hiền lành", "Chăm chỉ", "Đấu tranh kiên cường bảo vệ hạnh phúc"],
      "relation": "Chị gái cùng cha khác mẹ với Cám, đối lập trực diện với mẹ con dì ghẻ",
      "detail": "Đi qua nhiều lần hóa thân kỳ ảo từ chim vàng anh đến quả thị thơm để khẳng định sức sống bất diệt của cái thiện.",
      "quote": "Giặt áo chồng tao thì giặt cho sạch, phơi áo chồng tao phơi bằng sào.",
      "status": "active",
      "createdAt": "2026-09-24T08:20:00.000Z",
      "updatedAt": "2026-11-17T09:10:00.000Z"
    }
  ],
  "workNodes": [
    {
      "id": 1,
      "workId": 1,
      "type": "character",
      "characterId": 1,
      "label": "Mị",
      "detail": "Nhân vật chính mang sức sống tiềm tàng dưới vẻ ngoài lầm lũi như con rùa nuôi trong xó cửa.",
      "order": 1,
      "x": 150,
      "y": 170,
      "status": "active",
      "createdAt": "2026-09-10T09:30:00.000Z",
      "updatedAt": "2026-11-15T10:20:00.000Z"
    },
    {
      "id": 2,
      "workId": 1,
      "type": "event",
      "characterId": 1,
      "label": "Đêm tình mùa xuân",
      "detail": "Tiếng sáo gọi bạn tình và men rượu ngày Tết đánh thức ý thức về tuổi trẻ, khiến Mị muốn đi chơi dù bị A Sử trói đứng.",
      "order": 2,
      "x": 340,
      "y": 82,
      "status": "active",
      "createdAt": "2026-09-10T09:35:00.000Z",
      "updatedAt": "2026-11-15T10:22:00.000Z"
    },
    {
      "id": 3,
      "workId": 1,
      "type": "character",
      "characterId": 2,
      "label": "A Phủ",
      "detail": "Chàng trai gan góc bị phạt vạ làm nô lệ và bị trói đứng trước cái chết vì hổ ăn mất bò.",
      "order": 3,
      "x": 530,
      "y": 170,
      "status": "active",
      "createdAt": "2026-09-10T09:40:00.000Z",
      "updatedAt": "2026-11-15T10:25:00.000Z"
    },
    {
      "id": 4,
      "workId": 1,
      "type": "event",
      "characterId": 1,
      "label": "Đêm đông cắt dây cứu A Phủ",
      "detail": "Giọt nước mắt của A Phủ đánh thức lòng đồng cảm giai cấp, thôi thúc Mị cắt dây mây cứu người và tự giải phóng đời mình.",
      "order": 4,
      "x": 340,
      "y": 265,
      "status": "active",
      "createdAt": "2026-09-10T09:45:00.000Z",
      "updatedAt": "2026-11-15T10:28:00.000Z"
    },
    {
      "id": 5,
      "workId": 1,
      "type": "relation",
      "fromNodeId": 1,
      "toNodeId": 3,
      "label": "Đồng cảm & cùng tự giải phóng",
      "detail": "Từ hai kiếp người nô lệ cô độc kết nối thành sức mạnh phản kháng tìm đến tự do ở Phiềng Sa.",
      "order": 5,
      "x": 340,
      "y": 170,
      "status": "active",
      "createdAt": "2026-09-10T09:50:00.000Z",
      "updatedAt": "2026-11-15T10:30:00.000Z"
    },
    {
      "id": 6,
      "workId": 2,
      "type": "character",
      "characterId": 3,
      "label": "Chí Phèo",
      "detail": "Hình tượng điển hình cho bi kịch tha hóa và bi kịch bị cự tuyệt quyền làm người ở nông thôn trước 1945.",
      "order": 1,
      "x": 165,
      "y": 175,
      "status": "active",
      "createdAt": "2026-09-12T09:20:00.000Z",
      "updatedAt": "2026-11-18T08:45:00.000Z"
    },
    {
      "id": 7,
      "workId": 2,
      "type": "event",
      "characterId": 4,
      "label": "Bát cháo hành & Buổi sáng tỉnh rượu",
      "detail": "Hương cháo hành của Thị Nở cùng âm thanh cuộc sống bình dị khơi dậy ước mơ làm hòa với mọi người trong Chí.",
      "order": 2,
      "x": 365,
      "y": 95,
      "status": "active",
      "createdAt": "2026-09-12T09:25:00.000Z",
      "updatedAt": "2026-11-18T08:48:00.000Z"
    },
    {
      "id": 8,
      "workId": 2,
      "type": "character",
      "characterId": 4,
      "label": "Thị Nở",
      "detail": "Người đàn bà mộc mạc đem tình thương đánh thức phần người nhưng lại bị định kiến bà cô ngăn cản.",
      "order": 3,
      "x": 525,
      "y": 175,
      "status": "active",
      "createdAt": "2026-09-12T09:30:00.000Z",
      "updatedAt": "2026-11-18T08:50:00.000Z"
    },
    {
      "id": 9,
      "workId": 2,
      "type": "event",
      "characterId": 3,
      "label": "Bi kịch 'Ai cho tao lương thiện?'",
      "detail": "Bị cự tuyệt con đường hoàn lương, Chí Phèo đâm chết Bá Kiến rồi tự sát trước vòng luẩn quẩn của cái lò gạch cũ.",
      "order": 4,
      "x": 350,
      "y": 265,
      "status": "active",
      "createdAt": "2026-09-12T09:35:00.000Z",
      "updatedAt": "2026-11-18T08:52:00.000Z"
    },
    {
      "id": 10,
      "workId": 2,
      "type": "relation",
      "fromNodeId": 8,
      "toNodeId": 6,
      "label": "Đánh thức nhân tính",
      "detail": "Bát cháo hành là nhịp cầu ngắn ngủi đưa Chí Phèo trở lại thế giới loài người.",
      "order": 5,
      "x": 345,
      "y": 175,
      "status": "active",
      "createdAt": "2026-09-12T09:40:00.000Z",
      "updatedAt": "2026-11-18T08:55:00.000Z"
    },
    {
      "id": 11,
      "workId": 3,
      "type": "character",
      "characterId": 5,
      "label": "Tràng",
      "detail": "Chàng trai xóm ngụ cư nghèo nhưng nhân hậu, sẵn sàng cưu mang người vợ nhặt giữa nạn đói.",
      "order": 1,
      "x": 165,
      "y": 175,
      "status": "active",
      "createdAt": "2026-09-15T10:30:00.000Z",
      "updatedAt": "2026-11-19T14:20:00.000Z"
    },
    {
      "id": 12,
      "workId": 3,
      "type": "event",
      "characterId": 6,
      "label": "Bữa cơm ngày đói & Nồi cháo cám",
      "detail": "Bà cụ Tứ nghẹn ngào gọi cháo cám là 'chè khoán' để gieo niềm vui sống cho đôi vợ chồng trẻ.",
      "order": 2,
      "x": 385,
      "y": 110,
      "status": "active",
      "createdAt": "2026-09-15T10:35:00.000Z",
      "updatedAt": "2026-11-19T14:22:00.000Z"
    },
    {
      "id": 13,
      "workId": 4,
      "type": "event",
      "label": "Chặng hành quân Sài Khao – Mường Lát",
      "detail": "Thiên nhiên Tây Bắc hiểm trở, dốc khúc khuỷu và sương dày phủ lấp bước chân đoàn binh.",
      "order": 1,
      "x": 200,
      "y": 135,
      "status": "active",
      "createdAt": "2026-09-20T08:30:00.000Z",
      "updatedAt": "2026-11-05T11:20:00.000Z"
    },
    {
      "id": 14,
      "workId": 4,
      "type": "event",
      "label": "Tượng đài người lính bi tráng",
      "detail": "'Áo bào thay chiếu anh về đất / Sông Mã gầm lên khúc độc hành' — cái chết hóa thành bất tử.",
      "order": 2,
      "x": 465,
      "y": 215,
      "status": "active",
      "createdAt": "2026-09-20T08:35:00.000Z",
      "updatedAt": "2026-11-05T11:22:00.000Z"
    },
    {
      "id": 15,
      "workId": 5,
      "type": "event",
      "characterId": 7,
      "label": "Luận đề chính nghĩa & Chủ quyền Đại Việt",
      "detail": "Năm yếu tố khẳng định quốc gia độc lập: văn hiến, lãnh thổ, phong tục, lịch sử và hào kiệt.",
      "order": 1,
      "x": 215,
      "y": 150,
      "status": "active",
      "createdAt": "2026-09-22T08:30:00.000Z",
      "updatedAt": "2026-11-16T09:15:00.000Z"
    },
    {
      "id": 16,
      "workId": 6,
      "type": "character",
      "characterId": 8,
      "label": "Cô Tấm & Chuỗi hóa thân kỳ ảo",
      "detail": "Từ chim vàng anh, cây xoan đào, khung cửi đến quả thị thơm — biểu tượng cái thiện không thể khuất phục.",
      "order": 1,
      "x": 340,
      "y": 170,
      "status": "active",
      "createdAt": "2026-09-24T08:30:00.000Z",
      "updatedAt": "2026-11-17T09:15:00.000Z"
    }
  ],
  "outlines": [
    {
      "id": 1,
      "workId": 1,
      "teacherId": 2,
      "title": "Dàn ý: Vẻ đẹp của Mị",
      "introHint": "Giới thiệu Tô Hoài, truyện ngắn Vợ chồng A Phủ và hình tượng nhân vật Mị với sức sống tiềm tàng bất diệt.",
      "sections": [
        {
          "id": 1,
          "point": "Gian truân: Phận làm dâu gạt nợ lầm lũi ở nhà thống lí Pá Tra",
          "evidence": "Bị bắt về cúng trình ma, làm việc quần quật cả năm không nghỉ hơn con trâu con ngựa, buồng Mị chỉ có chiếc cửa sổ lỗ vuông bằng bàn tay."
        },
        {
          "id": 2,
          "point": "Sức sống trỗi dậy trong đêm tình mùa xuân ở Hồng Ngài",
          "evidence": "Nghe tiếng sáo thiết tha bổi hổi, uống rượu ực từng bát, ý thức 'Mị trẻ lắm' sống lại, dù bị trói đứng tâm hồn vẫn đi theo những cuộc chơi."
        },
        {
          "id": 3,
          "point": "Hành động quyết liệt đêm đông cắt dây cứu A Phủ",
          "evidence": "Nhìn dòng nước mắt A Phủ mà thương người cùng cảnh ngộ, dứt khoát rút dao cắt dây mây và chạy theo A Phủ rời khỏi Hồng Ngài."
        }
      ],
      "conclusionHint": "Khẳng định giá trị nhân đạo sâu sắc của Tô Hoài khi phát hiện ngọn lửa khát vọng tự do không thể bị dập tắt.",
      "status": "published",
      "createdAt": "2026-09-18T08:00:00.000Z",
      "updatedAt": "2026-11-15T11:00:00.000Z"
    },
    {
      "id": 2,
      "workId": 2,
      "teacherId": 2,
      "title": "Dàn ý: Quá trình thức tỉnh và bi kịch của Chí Phèo",
      "introHint": "Dẫn dắt đề tài người nông dân trước Cách mạng và giới thiệu bi kịch tinh thần của nhân vật Chí Phèo.",
      "sections": [
        {
          "id": 1,
          "point": "Chí Phèo trước khi gặp Thị Nở: Con quỷ dữ bị cướp cả nhân hình lẫn nhân tính",
          "evidence": "Tiếng chửi mở đầu truyện, gương mặt chằng chịt vết sẹo chai lọ, sống bằng máu và nước mắt lương thiện."
        },
        {
          "id": 2,
          "point": "Sự hồi sinh kỳ diệu sau cuộc gặp gỡ với Thị Nở",
          "evidence": "Lần đầu tỉnh rượu nghe tiếng chim hót, tiếng thuyền chài gõ mái chèo; xúc động rưng rưng trước bát cháo hành mộc mạc."
        },
        {
          "id": 3,
          "point": "Bi kịch bị cự tuyệt và cái chết đẫm máu đòi lương thiện",
          "evidence": "Bà cô Thị Nở ngăn cấm vì định kiến; câu hỏi đau đớn 'Ai cho tao lương thiện?' trước khi kết liễu Bá Kiến và tự sát."
        }
      ],
      "conclusionHint": "Đánh giá bút pháp phân tích tâm lý bậc thầy và tiếng kêu cứu khẩn thiết cho quyền làm người của Nam Cao.",
      "status": "published",
      "createdAt": "2026-09-22T09:00:00.000Z",
      "updatedAt": "2026-11-18T09:00:00.000Z"
    },
    {
      "id": 3,
      "workId": 3,
      "teacherId": 2,
      "title": "Dàn ý: Vẻ đẹp tình người trong truyện ngắn Vợ nhặt",
      "introHint": "Giới thiệu nhà văn Kim Lân và tình huống 'nhặt vợ' độc đáo giữa nạn đói khủng khiếp năm Ất Dậu 1945.",
      "sections": [
        {
          "id": 1,
          "point": "Quyết định nhặt vợ đầy liều lĩnh nhưng nhân hậu của Tràng",
          "evidence": "Giữa lúc người chết như ngả rạ vẫn mở lòng đèo bòng, mua dầu thắp sáng căn nhà tăm tối và đổi khác hẳn thành người chồng có trách nhiệm."
        },
        {
          "id": 2,
          "point": "Sự biến đổi đầy nữ tính và khao khát vun vén của người vợ nhặt",
          "evidence": "Từ chao chát chỏng lỏn ngoài chợ trở nên e thẹn, điềm đạm quét tước sân vườn và ăn miếng cháo cám đắng chát không một lời than."
        },
        {
          "id": 3,
          "point": "Tấm lòng người mẹ nghèo bao dung của bà cụ Tứ",
          "evidence": "Vừa tủi phận vừa thương dâu thương con, toàn nói chuyện vui chuyện tương lai nuôi gà trong bữa cơm ngày đói."
        }
      ],
      "conclusionHint": "Khẳng định tư tưởng nhân văn của Kim Lân: Khi cận kề cái chết, con người vẫn hướng về sự sống và ánh sáng cách mạng.",
      "status": "published",
      "createdAt": "2026-09-25T10:00:00.000Z",
      "updatedAt": "2026-11-19T14:30:00.000Z"
    },
    {
      "id": 4,
      "workId": 5,
      "teacherId": 2,
      "title": "Dàn ý: Tư tưởng nhân nghĩa và chân lý độc lập trong Bình Ngô đại cáo",
      "introHint": "Giới thiệu anh hùng dân tộc Nguyễn Trãi và vị thế 'thiên cổ hùng văn' của Bình Ngô đại cáo trong văn học trung đại.",
      "sections": [
        {
          "id": 1,
          "point": "Tư tưởng nhân nghĩa gắn liền với lý tưởng yên dân, trừ bạo",
          "evidence": "'Việc nhân nghĩa cốt ở yên dân / Quân điếu phạt trước lo trừ bạo' — kế thừa tinh hoa Nho học và nâng lên tầm bảo vệ độc lập dân tộc."
        },
        {
          "id": 2,
          "point": "Chân lý tồn tại độc lập khách quan của nước Đại Việt",
          "evidence": "Đưa ra hệ thống tiêu chí toàn diện: văn hiến lâu đời, cương vực rõ ràng, phong tục riêng, lịch sử các triều đại sánh ngang phương Bắc và hào kiệt đời nào cũng có."
        }
      ],
      "conclusionHint": "Khẳng định tầm vóc trí tuệ, bản lĩnh dân tộc và nghệ thuật chính luận sắc bén mẫu mực của Nguyễn Trãi.",
      "status": "published",
      "createdAt": "2026-10-02T08:30:00.000Z",
      "updatedAt": "2026-11-05T11:30:00.000Z"
    },
    {
      "id": 5,
      "workId": 7,
      "teacherId": 2,
      "title": "Dàn ý: Hình tượng Sóng và Em trong thơ Xuân Quỳnh",
      "introHint": "Giới thiệu phong cách thơ nữ tính của Xuân Quỳnh và sự phân đôi – hòa nhập giữa Sóng và Em.",
      "sections": [
        {
          "id": 1,
          "point": "Những cung bậc đối cực và hành trình tìm kiếm tình yêu đích thực",
          "evidence": "'Dữ dội và dịu êm / Ồn ào và lặng lẽ', sóng dứt khoát từ bỏ sông chật hẹp để vươn ra bể lớn."
        },
        {
          "id": 2,
          "point": "Nỗi nhớ da diết và lòng thủy chung son sắt",
          "evidence": "Nỗi nhớ bao trùm cả không gian (dưới lòng sâu – trên mặt nước) lẫn thời gian và tiềm thức."
        }
      ],
      "conclusionHint": "Khẳng định vẻ đẹp vừa truyền thống vừa táo bạo của khát vọng hóa thân thành trăm con sóng nhỏ.",
      "status": "draft",
      "createdAt": "2026-11-21T09:00:00.000Z",
      "updatedAt": "2026-11-22T10:15:00.000Z"
    },
    {
      "id": 6,
      "workId": 8,
      "teacherId": 2,
      "title": "Dàn ý: Màn đối thoại giữa Hồn Trương Ba và Xác hàng thịt",
      "introHint": "Giới thiệu kịch Lưu Quang Vũ và bi kịch nghịch cảnh sống gửi của Hồn Trương Ba.",
      "sections": [
        {
          "id": 1,
          "point": "Sự tha hóa đau đớn của Hồn Trương Ba thanh cao khi lệ thuộc Xác hàng thịt",
          "evidence": "Dần nhiễm thói phàm ăn tục uống, thô bạo và bị chính người thân xa lánh."
        },
        {
          "id": 2,
          "point": "Quyết định trả lại xác để giữ trọn nhân cách",
          "evidence": "Thà chết hẳn còn hơn sống giả dối bên trong một đằng, bên ngoài một nẻo."
        }
      ],
      "conclusionHint": "Rút ra thông điệp triết lý hiện sinh sâu sắc về lối sống trung thực và hài hòa.",
      "status": "archived",
      "createdAt": "2026-10-05T14:00:00.000Z",
      "updatedAt": "2026-11-12T16:15:00.000Z"
    }
  ],
  "studentOutlines": [
    {
      "id": 1,
      "studentId": 1,
      "workId": 1,
      "outlineId": 1,
      "title": "Dàn ý cá nhân: Phân tích sức sống tiềm tàng của Mị",
      "intro": "Tô Hoài là nhà văn am hiểu phong tục miền núi. Qua nhân vật Mị trong Vợ chồng A Phủ, ông làm nổi bật sức sống tiềm tàng của người phụ nữ vùng cao.",
      "sections": [
        {
          "id": 1,
          "point": "Cuộc sống tăm tối làm con dâu gạt nợ nhà Pá Tra",
          "evidence": "Làm việc quần quật quanh năm, sống lầm lũi trong căn buồng kín mít chỉ có ô cửa nhỏ mờ trăng trắng."
        },
        {
          "id": 2,
          "point": "Sự hồi sinh tâm hồn trong đêm tình mùa xuân",
          "evidence": "Tiếng sáo gợi nhớ quá khứ tươi đẹp, Mị uống rượu, xắn mỡ bỏ thêm vào đĩa đèn và chuẩn bị váy hoa đi chơi."
        },
        {
          "id": 3,
          "point": "Hành động cởi trói cho A Phủ trong đêm đông",
          "evidence": "Từ giọt nước mắt của A Phủ, Mị nhận ra sự độc ác của nhà thống lí, cắt dây trói và chạy theo A Phủ tìm tự do."
        }
      ],
      "conclusion": "Nhân vật Mị là minh chứng cho chân lý: Áp bức tàn bạo đến đâu cũng không dập tắt được khát vọng sống tự do.",
      "status": "done",
      "createdAt": "2026-11-16T19:00:00.000Z",
      "updatedAt": "2026-11-16T20:10:00.000Z"
    },
    {
      "id": 2,
      "studentId": 1,
      "workId": 2,
      "outlineId": 2,
      "title": "Dàn ý cá nhân: Bi kịch bị cự tuyệt của Chí Phèo",
      "intro": "Nam Cao đã kết tinh giá trị hiện thực và nhân đạo qua bi kịch đau đớn của nhân vật Chí Phèo.",
      "sections": [
        {
          "id": 1,
          "point": "Hành trình tha hóa từ canh điền hiền lành thành tay sai",
          "evidence": "Bị Bá Kiến ghen tuông đẩy vào tù, ra tù rạch mặt ăn vạ làm tay sai đắc lực cho cường hào."
        },
        {
          "id": 2,
          "point": "Sự thức tỉnh nhờ bát cháo hành và kết cục bi thảm",
          "evidence": "Thị Nở mang lại tình thương mộc mạc nhưng định kiến xã hội qua lời bà cô đã chặn đứng đường về của Chí."
        }
      ],
      "conclusion": "Tiếng kêu 'Ai cho tao lương thiện?' mãi ám ảnh người đọc về quyền được làm người.",
      "status": "done",
      "createdAt": "2026-11-19T20:00:00.000Z",
      "updatedAt": "2026-11-19T20:45:00.000Z"
    },
    {
      "id": 3,
      "studentId": 1,
      "workId": 3,
      "outlineId": 3,
      "title": "Dàn ý nháp: Phân tích nhân vật bà cụ Tứ",
      "intro": "Bà cụ Tứ là hình ảnh người mẹ nông dân nghèo giàu tình thương con trong truyện ngắn Vợ nhặt.",
      "sections": [
        {
          "id": 1,
          "point": "Ngạc nhiên và xót xa khi thấy con đưa người đàn bà lạ về",
          "evidence": "Cúi đầu nín lặng, vừa thương con trai nghèo khổ vừa cảm thông cho người đàn bà khốn cùng mới theo không."
        }
      ],
      "conclusion": "",
      "status": "draft",
      "createdAt": "2026-11-25T21:00:00.000Z",
      "updatedAt": "2026-11-25T21:15:00.000Z"
    },
    {
      "id": 4,
      "studentId": 3,
      "workId": 1,
      "outlineId": 1,
      "title": "Dàn ý của Châu: Diễn biến tâm lý Mị đêm tình mùa xuân",
      "intro": "Đêm tình mùa xuân ở Hồng Ngài là bước ngoặt đánh thức tâm hồn Mị sau chuỗi ngày câm lặng.",
      "sections": [
        {
          "id": 1,
          "point": "Những tác nhân ngoại cảnh khơi nguồn cảm xúc",
          "evidence": "Sắc màu váy hoa phơi trên mỏm đá, tiếng trẻ con chơi quay và đặc biệt là tiếng sáo gọi bạn tình lửng lơ ngoài đầu núi."
        },
        {
          "id": 2,
          "point": "Các nấc thang hồi sinh từ hoài niệm đến hành động",
          "evidence": "Nhẩm thầm lời bài hát, uống rượu ực từng bát để nuốt cái hờn tủi, thắp đèn sáng căn buồng tối và sửa soạn đi chơi."
        }
      ],
      "conclusion": "Đoạn văn thể hiện ngòi bút miêu tả nội tâm tinh tế và lòng trân trọng con người của Tô Hoài.",
      "status": "done",
      "createdAt": "2026-11-17T18:30:00.000Z",
      "updatedAt": "2026-11-17T19:20:00.000Z"
    },
    {
      "id": 5,
      "studentId": 3,
      "workId": 5,
      "outlineId": 4,
      "title": "Dàn ý của Châu: Hào khí độc lập trong Bình Ngô đại cáo",
      "intro": "Bình Ngô đại cáo của Nguyễn Trãi được xem là bản tuyên ngôn độc lập thứ hai đầy hào sảng của dân tộc Việt Nam.",
      "sections": [
        {
          "id": 1,
          "point": "Nền tảng nhân nghĩa vì dân của cuộc khởi nghĩa Lam Sơn",
          "evidence": "Lấy mục tiêu yên dân, trừ bạo làm lẽ sống chính nghĩa cho toàn bộ cuộc kháng chiến."
        },
        {
          "id": 2,
          "point": "Khẳng định chủ quyền dân tộc toàn diện, vững chắc",
          "evidence": "Đặt các triều đại Việt Nam sánh ngang phương Bắc bằng giọng văn biền ngẫu trang trọng, đanh thép."
        }
      ],
      "conclusion": "Đoạn mở đầu áng thiên cổ hùng văn mãi là niềm tự hào bất diệt của văn hóa và lịch sử Việt Nam.",
      "status": "done",
      "createdAt": "2026-11-21T19:30:00.000Z",
      "updatedAt": "2026-11-21T20:15:00.000Z"
    }
  ],
  "writingTasks": [
    {
      "id": 1,
      "workId": 1,
      "outlineId": 1,
      "createdBy": 2,
      "class": "12A1",
      "title": "Bài viết số 1: Sức sống tiềm tàng của nhân vật Mị",
      "prompt": "Phân tích vẻ đẹp sức sống tiềm tàng của nhân vật Mị trong truyện ngắn Vợ chồng A Phủ (Tô Hoài) qua hai đêm: đêm tình mùa xuân và đêm đông cứu A Phủ.",
      "dueDate": "2026-12-28T23:59:00.000Z",
      "minWords": 200,
      "rubric": [
        { "key": "content", "name": "Nội dung & Dẫn chứng", "max": 4 },
        { "key": "structure", "name": "Kết cấu & Lập luận", "max": 3 },
        { "key": "style", "name": "Diễn đạt & Sáng tạo", "max": 3 }
      ],
      "status": "open",
      "createdAt": "2026-11-15T12:00:00.000Z",
      "updatedAt": "2026-11-15T12:00:00.000Z"
    },
    {
      "id": 2,
      "workId": 2,
      "outlineId": 2,
      "createdBy": 2,
      "class": "12A1",
      "title": "Bài viết số 2: Bi kịch tinh thần của Chí Phèo",
      "prompt": "Phân tích diễn biến tâm trạng của nhân vật Chí Phèo từ buổi sáng sau cuộc gặp Thị Nở đến khi kết thúc cuộc đời để làm rõ tư tưởng nhân đạo của Nam Cao.",
      "dueDate": "2026-12-30T23:59:00.000Z",
      "minWords": 200,
      "rubric": [
        { "key": "content", "name": "Nội dung & Dẫn chứng", "max": 4 },
        { "key": "structure", "name": "Kết cấu & Lập luận", "max": 3 },
        { "key": "style", "name": "Diễn đạt & Sáng tạo", "max": 3 }
      ],
      "status": "open",
      "createdAt": "2026-11-18T10:00:00.000Z",
      "updatedAt": "2026-11-18T10:00:00.000Z"
    },
    {
      "id": 3,
      "workId": 3,
      "outlineId": 3,
      "createdBy": 2,
      "class": "12A1",
      "title": "Bài viết số 3: Khát vọng sống trong Vợ nhặt",
      "prompt": "Cảm nhận của anh/chị về vẻ đẹp tình người và niềm tin vào sự sống của ba nhân vật trong cảnh bữa cơm ngày đói (Vợ nhặt – Kim Lân).",
      "dueDate": "2027-01-05T23:59:00.000Z",
      "minWords": 180,
      "rubric": [
        { "key": "content", "name": "Nội dung & Dẫn chứng", "max": 4 },
        { "key": "structure", "name": "Kết cấu & Lập luận", "max": 3 },
        { "key": "style", "name": "Diễn đạt & Sáng tạo", "max": 3 }
      ],
      "status": "open",
      "createdAt": "2026-11-20T08:30:00.000Z",
      "updatedAt": "2026-11-20T08:30:00.000Z"
    },
    {
      "id": 4,
      "workId": 4,
      "outlineId": null,
      "createdBy": 2,
      "class": "12A1",
      "title": "Luyện tập ngắn: Chân dung người lính Tây Tiến",
      "prompt": "Phân tích vẻ đẹp hào hoa và bi tráng của hình tượng người lính trong đoạn 3 bài thơ Tây Tiến của Quang Dũng.",
      "dueDate": "2026-11-20T23:59:00.000Z",
      "minWords": 150,
      "rubric": [
        { "key": "content", "name": "Nội dung & Dẫn chứng", "max": 4 },
        { "key": "structure", "name": "Kết cấu & Lập luận", "max": 3 },
        { "key": "style", "name": "Diễn đạt & Sáng tạo", "max": 3 }
      ],
      "status": "closed",
      "createdAt": "2026-11-05T09:00:00.000Z",
      "updatedAt": "2026-11-21T07:00:00.000Z"
    },
    {
      "id": 5,
      "workId": 5,
      "outlineId": 4,
      "createdBy": 2,
      "class": "10A1",
      "title": "Đề dự kiến Văn 10: Tư tưởng nhân nghĩa trong Bình Ngô đại cáo",
      "prompt": "Phân tích luận đề chính nghĩa ở đoạn mở đầu Bình Ngô đại cáo (Nguyễn Trãi).",
      "dueDate": "2026-12-28T23:59:00.000Z",
      "minWords": 180,
      "rubric": [
        { "key": "content", "name": "Nội dung & Dẫn chứng", "max": 4 },
        { "key": "structure", "name": "Kết cấu & Lập luận", "max": 3 },
        { "key": "style", "name": "Diễn đạt & Sáng tạo", "max": 3 }
      ],
      "status": "cancelled",
      "createdAt": "2026-11-22T11:00:00.000Z",
      "updatedAt": "2026-11-23T08:00:00.000Z"
    },
    {
      "id": 6,
      "workId": 8,
      "outlineId": 6,
      "createdBy": 2,
      "class": "12A1",
      "title": "Chuyên đề học kỳ trước: Kịch Lưu Quang Vũ",
      "prompt": "Phân tích ý nghĩa triết lý của cuộc đối thoại giữa Hồn Trương Ba và Xác hàng thịt.",
      "dueDate": "2026-10-30T23:59:00.000Z",
      "minWords": 200,
      "rubric": [
        { "key": "content", "name": "Nội dung & Dẫn chứng", "max": 4 },
        { "key": "structure", "name": "Kết cấu & Lập luận", "max": 3 },
        { "key": "style", "name": "Diễn đạt & Sáng tạo", "max": 3 }
      ],
      "status": "archived",
      "createdAt": "2026-10-10T08:00:00.000Z",
      "updatedAt": "2026-11-12T16:30:00.000Z"
    }
  ],
  "essaySubmissions": [
    {
      "id": 1,
      "taskId": 1,
      "studentId": 1,
      "gradedBy": 2,
      "content": "Trong nền văn xuôi hiện thực và cách mạng Việt Nam, Tô Hoài là cây bút có vốn hiểu biết sâu sắc về phong tục và con người miền núi Tây Bắc. Truyện ngắn Vợ chồng A Phủ đã khắc họa thành công nhân vật Mị — một cô gái Mèo xinh đẹp, tài hoa nhưng bị cường quyền và thần quyền nhà thống lí Pá Tra vùi dập.\n\nTrước hết, dưới mái nhà thống lí, Mị bị biến thành công cụ lao động lầm lũi như con rùa nuôi trong xó cửa. Thế nhưng ngọn lửa sống trong Mị chưa bao giờ tắt hẳn. Trong đêm tình mùa xuân ở Hồng Ngài, tiếng sáo gọi bạn tình thiết tha cùng hơi rượu nồng ngày Tết đã đánh thức ý thức về tuổi xuân. Mị nhận ra mình vẫn còn trẻ và muốn đi chơi, xắn một miếng mỡ bỏ thêm vào đĩa đèn cho căn buồng tối bừng sáng. Ngay cả khi bị A Sử trói đứng bằng một thúng sợi đay, tâm hồn Mị vẫn nương theo tiếng sáo tự do.\n\nĐặc biệt, trong đêm đông trên núi cao, giọt nước mắt lấp lánh của A Phủ khi bị trói chờ chết đã đánh thức lòng thương người cùng cảnh ngộ trong Mị. Vượt qua nỗi sợ cái chết và bóng ma thần quyền, Mị dứt khoát rút dao cắt dây mây cứu A Phủ rồi vùng chạy theo anh rời khỏi Hồng Ngài.\n\nTóm lại, bằng nghệ thuật miêu tả tâm lý tinh tế, Tô Hoài đã ca ngợi sức sống tiềm tàng mãnh liệt không thế lực tàn bạo nào có thể dập tắt nơi người lao động nghèo.",
      "wordCount": 283,
      "rubricScores": [
        { "key": "content", "name": "Nội dung & Dẫn chứng", "score": 3.25, "max": 4 },
        { "key": "structure", "name": "Kết cấu & Lập luận", "score": 2.25, "max": 3 },
        { "key": "style", "name": "Diễn đạt & Sáng tạo", "score": 2.0, "max": 3 }
      ],
      "score": 7.5,
      "teacherComment": "Bài viết nắm vững hai mốc thức tỉnh của Mị và trích dẫn chi tiết đắt giá (đĩa đèn, giọt nước mắt A Phủ). Cần phân tích sâu hơn sự khác biệt giữa động cơ tự thương mình ở đêm xuân và thương người ở đêm đông để đạt điểm xuất sắc.",
      "status": "graded",
      "submittedAt": "2026-11-18T21:10:00.000Z",
      "gradedAt": "2026-11-20T14:30:00.000Z",
      "createdAt": "2026-11-18T20:15:00.000Z",
      "updatedAt": "2026-11-20T14:30:00.000Z"
    },
    {
      "id": 2,
      "taskId": 2,
      "studentId": 1,
      "gradedBy": null,
      "content": "Nam Cao là bậc thầy của chủ nghĩa hiện thực phê phán Việt Nam trước năm 1945. Tác phẩm Chí Phèo không chỉ phơi bày quá trình lưu manh hóa của người nông dân lương thiện mà còn đi sâu khám phá bi kịch bị cự tuyệt quyền làm người đầy xót xa.\n\nSau cuộc gặp gỡ tình cờ với Thị Nở, buổi sáng tỉnh dậy trong túp lều ẩm thấp đánh dấu sự hồi sinh nhân tính của Chí Phèo. Hắn bâng khuâng nghe tiếng chim hót ngoài kia vui vẻ quá, tiếng người cười nói đi chợ và nhớ về ước mơ thuở xưa có một gia đình nho nhỏ. Khi Thị Nở mang bát cháo hành nóng hổi sang, Chí rưng rưng xúc động vì lần đầu tiên được một bàn tay phụ nữ chăm sóc chân thành mà không vụ lợi. Hắn thèm lương thiện và muốn làm hòa với mọi người.\n\nThế nhưng hy vọng vừa nhen nhóm đã bị dập tắt phũ phàng bởi định kiến xã hội qua lời ngăn cấm của bà cô Thị Nở. Khi nhận ra mình không còn con đường quay lại làm người, Chí uống rượu nhưng càng uống càng tỉnh, càng nghe rõ mùi cháo hành ám ảnh. Câu hỏi tuyệt vọng 'Ai cho tao lương thiện?' vang lên trước nhát dao kết liễu Bá Kiến và chính mình.\n\nQua bi kịch ấy, Nam Cao cất lên tiếng nói bảo vệ phẩm giá con người và lên án xã hội tàn nhẫn đã đẩy người nông dân vào bước đường cùng.",
      "wordCount": 264,
      "rubricScores": [],
      "score": null,
      "teacherComment": "",
      "status": "submitted",
      "submittedAt": "2026-11-25T20:30:00.000Z",
      "gradedAt": null,
      "createdAt": "2026-11-25T19:45:00.000Z",
      "updatedAt": "2026-11-25T20:30:00.000Z"
    },
    {
      "id": 3,
      "taskId": 3,
      "studentId": 1,
      "gradedBy": null,
      "content": "Giữa bối cảnh nạn đói năm 1945 thê lương trong truyện ngắn Vợ nhặt của Kim Lân, bữa cơm đón nàng dâu mới ở gia đình bà cụ Tứ hiện lên vừa xót xa vừa ấm áp tình người...",
      "wordCount": 39,
      "rubricScores": [],
      "score": null,
      "teacherComment": "",
      "status": "draft",
      "submittedAt": null,
      "gradedAt": null,
      "createdAt": "2026-11-26T09:00:00.000Z",
      "updatedAt": "2026-11-26T09:20:00.000Z"
    },
    {
      "id": 4,
      "taskId": 1,
      "studentId": 3,
      "gradedBy": 2,
      "content": "Đọc Vợ chồng A Phủ của Tô Hoài, người đọc không thể quên hình tượng cô Mị — đóa hoa ban giữa núi rừng Tây Bắc bị vùi dập trong bóng tối nhà thống lí Pá Tra nhưng vẫn giữ trọn hạt mầm khát vọng sống mãnh liệt.\n\nỞ chặng đầu tại Hồng Ngài, cường quyền và thần quyền biến Mị thành cái bóng câm lặng. Tuy nhiên, đêm tình mùa xuân đã chứng minh tâm hồn Mị chưa hề chết. Tiếng sáo gọi bạn tình đi qua từng bậc cảm xúc: từ lắng nghe, nhẩm hát theo đến hành động uống rượu và thắp đèn sáng căn buồng tối tăm.\n\nNếu đêm xuân là sự thức tỉnh của khát vọng hạnh phúc cá nhân thì đêm đông cắt dây cứu A Phủ là sự bừng tỉnh của tình thương đồng loại và hành động tự giải phóng. Giọt nước mắt tuyệt vọng của A Phủ làm tan băng giá vô cảm, giúp Mị chiến thắng nỗi sợ thần quyền để cùng A Phủ chạy tới Phiềng Sa.\n\nVới ngòi bút phân tích tâm lý sắc sảo và tấm lòng nhân đạo mới mẻ, Tô Hoài đã khẳng định sức mạnh tự giải phóng tất yếu của người lao động bị áp bức.",
      "wordCount": 213,
      "rubricScores": [
        { "key": "content", "name": "Nội dung & Dẫn chứng", "score": 3.5, "max": 4 },
        { "key": "structure", "name": "Kết cấu & Lập luận", "score": 2.5, "max": 3 },
        { "key": "style", "name": "Diễn đạt & Sáng tạo", "score": 2.25, "max": 3 }
      ],
      "score": 8.25,
      "teacherComment": "Lập luận rất sáng rõ, có sự đối sánh sâu sắc giữa hai đêm thức tỉnh (tự thương mình -> thương người cùng khổ). Diễn đạt giàu hình ảnh văn chương!",
      "status": "graded",
      "submittedAt": "2026-11-18T19:50:00.000Z",
      "gradedAt": "2026-11-22T16:00:00.000Z",
      "createdAt": "2026-11-18T19:00:00.000Z",
      "updatedAt": "2026-11-22T16:00:00.000Z"
    },
    {
      "id": 5,
      "taskId": 4,
      "studentId": 1,
      "gradedBy": 2,
      "content": "Đoạn thơ Tây Tiến của Quang Dũng nói về những người lính gặp nhiều khó khăn gian khổ nơi rừng thiêng nước độc nhưng vẫn rất dũng cảm chiến đấu bảo vệ Tổ quốc. Trong bài thơ, em ấn tượng nhất là hình ảnh đoàn quân đi qua miền núi phía Tây. Các anh đã sống xa nhà và phải chịu đựng những cơn sốt giữa rừng. Dáng vẻ của họ khiến em nghĩ đến sự thiếu thốn trong thời chiến. Tuy vậy họ vẫn đi tiếp vì nhiệm vụ của mình. Khi đêm đến họ lại nhớ Hà Nội và nhớ những người thân yêu. Em thấy đó là những tình cảm bình thường của tuổi trẻ. Cuối đoạn thơ có hình ảnh con sông tiễn người lính về nơi an nghỉ. Qua những hình ảnh ấy em cảm nhận được tình cảm mà nhà thơ dành cho đồng đội. Em biết ơn sự hi sinh của các anh và thêm trân trọng cuộc sống hôm nay.",
      "wordCount": 168,
      "rubricScores": [
        { "key": "content", "name": "Nội dung & Dẫn chứng", "score": 1.5, "max": 4 },
        { "key": "structure", "name": "Kết cấu & Lập luận", "score": 1.25, "max": 3 },
        { "key": "style", "name": "Diễn đạt & Sáng tạo", "score": 1.5, "max": 3 }
      ],
      "score": 4.25,
      "teacherComment": "Em đã nêu được hoàn cảnh chiến đấu nhưng phần phân tích còn thiên về kể lại. Hãy chọn dẫn chứng cho từng ý và giải thích cách Quang Dũng khắc họa vẻ hào hoa, bi tráng của người lính.",
      "status": "revision",
      "submittedAt": "2026-11-20T22:10:00.000Z",
      "gradedAt": "2026-11-21T08:45:00.000Z",
      "createdAt": "2026-11-20T22:00:00.000Z",
      "updatedAt": "2026-11-21T08:45:00.000Z"
    },
    {
      "id": 6,
      "taskId": 4,
      "studentId": 4,
      "gradedBy": 2,
      "content": "Hình tượng người lính Tây Tiến hiện lên vừa hào hùng vừa lãng mạn qua ngòi bút Quang Dũng. Dù sốt rét làm rụng tóc và da xanh màu lá, họ vẫn mang khí phách 'dữ oai hùm'. Bên trong vẻ ngoài gân guốc ấy là trái tim nhớ Hà Nội dáng kiều thơm và tinh thần quyết tử 'Chiến trường đi chẳng tiếc đời xanh'. Nỗi nhớ ấy không làm các anh yếu đuối mà giúp người đọc thấy những người lính còn rất trẻ, vẫn biết mơ mộng và yêu thương. Đến khi viết về sự hi sinh, nhà thơ không né tránh cảnh những nấm mồ nằm rải rác ở vùng biên giới. Ông dùng hình ảnh áo bào để nói về sự thiếu thốn trong lúc tiễn đưa đồng đội. Tiếng sông Mã cuối đoạn vang lên như lời chào của núi rừng. Qua cách miêu tả này, em thấy nỗi đau mất mát hòa cùng niềm tự hào về những người đã hiến tuổi trẻ cho đất nước.",
      "wordCount": 173,
      "wasLate": true,
      "rubricScores": [
        { "key": "content", "name": "Nội dung & Dẫn chứng", "score": 2.25, "max": 4 },
        { "key": "structure", "name": "Kết cấu & Lập luận", "score": 1.75, "max": 3 },
        { "key": "style", "name": "Diễn đạt & Sáng tạo", "score": 1.5, "max": 3 }
      ],
      "score": 5.5,
      "teacherComment": "Có dẫn chứng thơ đúng trọng tâm nhưng nộp trễ hạn và chưa tách đoạn Mở – Thân – Kết rõ ràng.",
      "status": "late",
      "submittedAt": "2026-11-21T10:15:00.000Z",
      "gradedAt": "2026-11-22T09:00:00.000Z",
      "createdAt": "2026-11-21T10:00:00.000Z",
      "updatedAt": "2026-11-22T09:00:00.000Z"
    }
  ],
  "quizQuestions": [
    {
      "id": 1,
      "workId": 1,
      "question": "Âm thanh nào đóng vai trò tác nhân trực tiếp đánh thức khát vọng sống của Mị trong đêm tình mùa xuân?",
      "options": [
        "Tiếng khèn đám ma nhà thống lí",
        "Tiếng sáo gọi bạn tình lửng lơ ngoài đầu núi",
        "Tiếng chân ngựa đạp vào vách tàu ngựa",
        "Tiếng suối chảy dưới khe Hồng Ngài"
      ],
      "correctIndex": 1,
      "hint": "Hãy nhớ lại tài năng nghệ thuật của Mị ngày còn trẻ trước khi về nhà Pá Tra.",
      "explanation": "Tiếng sáo là biểu tượng của tình yêu và tuổi trẻ tự do, theo sát từng bước chuyển tâm lý của Mị suốt đêm xuân.",
      "status": "active",
      "createdAt": "2026-09-18T09:00:00.000Z",
      "updatedAt": "2026-09-18T09:00:00.000Z"
    },
    {
      "id": 2,
      "workId": 1,
      "question": "Chi tiết nào trực tiếp thúc đẩy Mị đi đến quyết định cắt dây mây cứu A Phủ trong đêm đông?",
      "options": [
        "Lời van xin tha thiết của A Phủ",
        "Nỗi sợ A Sử thức dậy đánh đập",
        "Dòng nước mắt lấp lánh bò xuống hai hõm má xám đen của A Phủ",
        "Tiếng cồng săn hổ vang lên giữa rừng"
      ],
      "correctIndex": 2,
      "hint": "Ban đầu Mị vẫn thản nhiên thổi lửa hơ tay cho đến khi ngọn lửa bập bùng soi rõ gương mặt A Phủ.",
      "explanation": "Giọt nước mắt của kẻ mạnh gan góc lúc tuyệt vọng đã đánh thức tình thương đồng cảnh ngộ và lòng căm phẫn nhà thống lí trong Mị.",
      "status": "active",
      "createdAt": "2026-09-18T09:05:00.000Z",
      "updatedAt": "2026-09-18T09:05:00.000Z"
    },
    {
      "id": 3,
      "workId": 2,
      "question": "Chi tiết nghệ thuật nào đánh dấu bước ngoặt thức tỉnh phần người lương thiện trong Chí Phèo?",
      "options": [
        "Những mảnh chai rạch mặt ăn vạ",
        "Bát cháo hành mộc mạc của Thị Nở",
        "Món tiền Bá Kiến ném cho để đi uống rượu",
        "Con dao nhọn Chí giắt lưng đến nhà Bá Kiến"
      ],
      "correctIndex": 1,
      "hint": "Đó là hương vị của sự chăm sóc vô tư lần đầu tiên Chí nhận được trong đời.",
      "explanation": "Bát cháo hành kết tinh tình người bình dị của Thị Nở, làm Chí rưng rưng nước mắt và khao khát trở về làm hòa với mọi người.",
      "status": "active",
      "createdAt": "2026-09-22T09:30:00.000Z",
      "updatedAt": "2026-09-22T09:30:00.000Z"
    },
    {
      "id": 4,
      "workId": 2,
      "question": "Hình ảnh 'cái lò gạch cũ bỏ không' lặp lại ở cuối truyện Chí Phèo mang ý nghĩa nghệ thuật gì?",
      "options": [
        "Dự báo sự đổi thay tươi sáng của làng Vũ Đại",
        "Khép lại hoàn toàn bi kịch sau cái chết của Chí Phèo",
        "Kết cấu vòng tròn tố cáo vòng luẩn quẩn bế tắc của kiếp người nông dân trước Cách mạng",
        "Minh họa cảnh thiên nhiên yên bình nơi thôn dã"
      ],
      "correctIndex": 2,
      "hint": "Liên hệ hình ảnh mở đầu cuộc đời Chí Phèo khi mới sinh ra.",
      "explanation": "Chí Phèo chết đi nhưng chừng nào xã hội thực dân phong kiến còn tồn tại thì những 'Chí Phèo con' khác vẫn sẽ tiếp tục rơi vào bi kịch.",
      "status": "active",
      "createdAt": "2026-09-22T09:35:00.000Z",
      "updatedAt": "2026-09-22T09:35:00.000Z"
    },
    {
      "id": 5,
      "workId": 3,
      "question": "Trong bữa cơm ngày đói (Vợ nhặt), bà cụ Tứ đã gọi nồi cháo cám đắng chát bằng tên gọi nào?",
      "options": [
        "Cơm mới đầu mùa",
        "Chè khoán",
        "Bánh đúc chợ huyện",
        "Cháo hoa sườn non"
      ],
      "correctIndex": 1,
      "hint": "Cách nói đùa mà rưng rưng nước mắt của người mẹ nghèo muốn giữ niềm vui cho con dâu mới.",
      "explanation": "Hai chữ 'chè khoán' vừa che giấu nỗi tủi cực trước cái đói, vừa thể hiện tấm lòng nhân hậu, lạc quan sưởi ấm gia đình của bà cụ Tứ.",
      "status": "active",
      "createdAt": "2026-09-25T10:30:00.000Z",
      "updatedAt": "2026-09-25T10:30:00.000Z"
    },
    {
      "id": 6,
      "workId": 4,
      "question": "Biện pháp tu từ và bút pháp nào nổi bật trong câu thơ 'Áo bào thay chiếu anh về đất' (Tây Tiến)?",
      "options": [
        "Nói quá và trào phúng dân gian",
        "Nói giảm nói tránh kết hợp hình ảnh ước lệ cổ điển mang âm hưởng bi tráng",
        "Liệt kê hiện thực trần trụi",
        "Ẩn dụ chuyển đổi cảm giác"
      ],
      "correctIndex": 1,
      "hint": "Chú ý từ Hán Việt trang trọng 'áo bào' và cụm từ 'về đất'.",
      "explanation": "Quang Dũng không né tránh sự hy sinh thiếu thốn mà nâng cái chết của người lính lên tầm cao sử thi trang trọng, bất tử cùng đất mẹ.",
      "status": "active",
      "createdAt": "2026-10-02T09:00:00.000Z",
      "updatedAt": "2026-10-02T09:00:00.000Z"
    },
    {
      "id": 7,
      "workId": 5,
      "question": "Theo đoạn mở đầu Bình Ngô đại cáo (Nguyễn Trãi), cốt lõi của 'việc nhân nghĩa' là gì?",
      "options": [
        "Mở rộng cương vực sang phương Bắc",
        "Yên dân và trừ bạo",
        "Xây dựng cung điện nguy nga",
        "Thỏa hiệp với triều đình nhà Minh"
      ],
      "correctIndex": 1,
      "hint": "Đọc ngay hai câu đầu tiên của tác phẩm.",
      "explanation": "'Việc nhân nghĩa cốt ở yên dân / Quân điếu phạt trước lo trừ bạo' khẳng định mục đích tối thượng của cuộc khởi nghĩa Lam Sơn là hạnh phúc của nhân dân.",
      "status": "active",
      "createdAt": "2026-10-05T09:00:00.000Z",
      "updatedAt": "2026-10-05T09:00:00.000Z"
    },
    {
      "id": 8,
      "workId": 6,
      "question": "Chuỗi hóa thân liên tiếp của cô Tấm (chim vàng anh → cây xoan đào → khung cửi → quả thị) thể hiện ý nghĩa gì?",
      "options": [
        "Sự yếu đuối, cam chịu số phận",
        "Sức sống mãnh liệt và tinh thần đấu tranh bền bỉ không khuất phục của cái thiện",
        "Lòng tham muốn giàu sang phú quý",
        "Ý muốn rời bỏ cuộc sống trần gian"
      ],
      "correctIndex": 1,
      "hint": "Quan sát sự thay đổi từ thụ động chờ Bụt giúp sang chủ động giành lại hạnh phúc ở phần cuối truyện.",
      "explanation": "Cái thiện có thể bị vùi dập nhưng luôn tái sinh mạnh mẽ hơn để đòi lại công lý đúng tinh thần 'ở hiền gặp lành' của nhân dân.",
      "status": "active",
      "createdAt": "2026-10-08T09:00:00.000Z",
      "updatedAt": "2026-10-08T09:00:00.000Z"
    }
  ],
  "quizResults": [
    {
      "id": 1,
      "studentId": 1,
      "workId": 1,
      "score": 2,
      "total": 2,
      "answers": [
        { "questionId": 1, "selectedIndex": 1, "isCorrect": true },
        { "questionId": 2, "selectedIndex": 2, "isCorrect": true }
      ],
      "durationSec": 45,
      "status": "completed",
      "createdAt": "2026-11-16T18:30:00.000Z",
      "updatedAt": "2026-11-16T18:30:00.000Z"
    },
    {
      "id": 2,
      "studentId": 1,
      "workId": 2,
      "score": 1,
      "total": 2,
      "answers": [
        { "questionId": 3, "selectedIndex": 1, "isCorrect": true },
        { "questionId": 4, "selectedIndex": 1, "isCorrect": false }
      ],
      "durationSec": 58,
      "status": "completed",
      "createdAt": "2026-11-19T19:15:00.000Z",
      "updatedAt": "2026-11-19T19:15:00.000Z"
    },
    {
      "id": 3,
      "studentId": 1,
      "workId": 2,
      "score": 2,
      "total": 2,
      "answers": [
        { "questionId": 3, "selectedIndex": 1, "isCorrect": true },
        { "questionId": 4, "selectedIndex": 2, "isCorrect": true }
      ],
      "durationSec": 36,
      "status": "completed",
      "createdAt": "2026-11-19T19:25:00.000Z",
      "updatedAt": "2026-11-19T19:25:00.000Z"
    },
    {
      "id": 4,
      "studentId": 3,
      "workId": 1,
      "score": 2,
      "total": 2,
      "answers": [
        { "questionId": 1, "selectedIndex": 1, "isCorrect": true },
        { "questionId": 2, "selectedIndex": 2, "isCorrect": true }
      ],
      "durationSec": 39,
      "status": "completed",
      "createdAt": "2026-11-17T18:00:00.000Z",
      "updatedAt": "2026-11-17T18:00:00.000Z"
    },
    {
      "id": 5,
      "studentId": 3,
      "workId": 5,
      "score": 1,
      "total": 1,
      "answers": [
        { "questionId": 7, "selectedIndex": 1, "isCorrect": true }
      ],
      "durationSec": 24,
      "status": "completed",
      "createdAt": "2026-11-22T20:00:00.000Z",
      "updatedAt": "2026-11-22T20:00:00.000Z"
    }
  ],
  "settings": [
    {
      "id": 1,
      "key": "siteName",
      "label": "Tên hệ thống",
      "value": "VănFlow — Học liệu & Luyện viết Ngữ văn THPT",
      "status": "active",
      "createdAt": "2026-08-20T08:00:00.000Z",
      "updatedAt": "2026-11-01T08:00:00.000Z"
    },
    {
      "id": 2,
      "key": "academicYear",
      "label": "Năm học hiện tại",
      "value": "2026 - 2027",
      "status": "active",
      "createdAt": "2026-08-20T08:00:00.000Z",
      "updatedAt": "2026-09-05T08:00:00.000Z"
    },
    {
      "id": 3,
      "key": "classes",
      "label": "Danh sách lớp mở đăng ký",
      "value": "10A1, 10A2, 11A1, 11A2, 12A1, 12A2",
      "status": "active",
      "createdAt": "2026-08-20T08:00:00.000Z",
      "updatedAt": "2026-09-05T08:00:00.000Z"
    },
    {
      "id": 4,
      "key": "defaultMinWords",
      "label": "Số từ tối thiểu mặc định cho bài nghị luận",
      "value": "200",
      "status": "active",
      "createdAt": "2026-08-20T08:00:00.000Z",
      "updatedAt": "2026-10-10T08:00:00.000Z"
    },
    {
      "id": 5,
      "key": "teacherApprovalRequired",
      "label": "Yêu cầu Admin duyệt tài khoản Giáo viên đăng ký mới",
      "value": "true",
      "status": "active",
      "createdAt": "2026-08-20T08:00:00.000Z",
      "updatedAt": "2026-11-26T08:00:00.000Z"
    },
    {
      "id": 6,
      "key": "defaultTheme",
      "label": "Chủ đề giao diện mặc định",
      "value": "vietnamese-heritage-light",
      "status": "active",
      "createdAt": "2026-08-20T08:00:00.000Z",
      "updatedAt": "2026-12-14T00:00:00.000Z"
    }
  ]
};
