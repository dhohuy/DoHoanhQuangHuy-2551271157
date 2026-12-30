# Bảo vệ VănFlow 3.2.1

## Tra nhanh theo màn hình

Đọc từ sự kiện đến hàm xử lý, theo dữ liệu đến kết quả hiển thị. Các số dòng dưới đây thuộc bản cục bộ này.

| Màn hình | Điểm vào | Dữ liệu | Thử tại chỗ |
|---|---|---|---|
| [index.html](../index.html) | [describeTools · dòng 61](../js/modules/home.js#L61) | works, quizQuestions, writingTasks | Lọc đề mở của 12A1, kết quả 10 tác phẩm |
| [visitor-preview.html](../pages/visitor-preview.html) | [loadPreview · dòng 17](../js/modules/visitor-preview.js#L17) | works, workNodes | Mở thử Vợ nhặt, không cấp tiến độ học sinh |
| [register.html](../pages/register.html) | [initRegisterPage · dòng 122](../js/modules/auth-pages.js#L122) | users | Tạo giáo viên mới, kiểm tra trạng thái chờ |
| [login.html](../pages/login.html) | [initLoginPage · dòng 53](../js/modules/auth-pages.js#L53) | users, phiên | Đăng nhập tài khoản bị khóa, kiểm tra thông báo |
| [profile.html](../pages/profile.html) | [loadProfile · dòng 29](../js/modules/profile.js#L29) | users, quizResults, essaySubmissions | So số bài đã nộp với Tiến độ |
| [403.html](../pages/403.html) | [DOMContentLoaded · dòng 9](../js/modules/error-pages.js#L9) | vai trò hiện tại | Mở trang giáo viên bằng tài khoản học sinh |
| [404.html](../pages/404.html) | [DOMContentLoaded · dòng 9](../js/modules/error-pages.js#L9) | URL, vai trò | Thử URL sai và trở về |
| [student-dashboard.html](../pages/student-dashboard.html) | [nextAction · dòng 142](../js/modules/student-dashboard.js#L142) | essaySubmissions, journeys | Bài cần sửa đứng trước bài nháp |
| [student-work-view.html](../pages/student-work-view.html) | [getFilteredWorks · dòng 80](../js/modules/student-work-view.js#L80) | works, workNodes, artifacts | Lọc theo lớp, chuyển bản đồ rồi trở lại đọc |
| [student-outline.html](../pages/student-outline.html) | [saveOutline · dòng 354](../js/modules/student-outline.js#L354) | studentOutlines | Lưu nháp, đổi thứ tự, hoàn tác |
| [student-writing.html](../pages/student-writing.html) | [saveOrSubmit · dòng 1052](../js/modules/student-writing.js#L1052) | essaySubmissions, self_assessment | Nộp lại và kiểm tra lượt mới chờ phiếu mới |
| [student-quiz.html](../pages/student-quiz.html) | [finishQuiz · dòng 389](../js/modules/student-quiz.js#L389) | quizQuestions, quizResults | Chọn sai rồi làm lại câu sai |
| [teacher-dashboard.html](../pages/teacher-dashboard.html) | [renderDashboard · dòng 60](../js/modules/teacher-dashboard.js#L60) | users, essaySubmissions | So số chờ chấm với hàng đợi cùng lớp |
| [teacher-work-manage.html](../pages/teacher-work-manage.html) | [renderQuizTab · dòng 925](../js/modules/teacher-work-manage.js#L925) | quizQuestions | Thêm câu thử cho Tây Tiến, kiểm tra đúng tác phẩm khi lưu trữ |
| [teacher-outline-build.html](../pages/teacher-outline-build.html) | [captureForm · dòng 82](../js/modules/teacher-outline-build.js#L82) | outlines | Nhân bản khung, kiểm tra bản nháp |
| [teacher-assignment.html](../pages/teacher-assignment.html) | [syncOutlines · dòng 263](../js/modules/teacher-assignment.js#L263) | writingTasks, outlines | Đổi tác phẩm, danh sách khung đổi theo |
| [teacher-grading.html](../pages/teacher-grading.html) | [renderGradingPanel · dòng 267](../js/modules/teacher-grading.js#L267) | essaySubmissions, rubricScores | Yêu cầu sửa với nhận xét quá ngắn |
| [admin-dashboard.html](../pages/admin-dashboard.html) | [buildCurrentRecords · dòng 54](../js/modules/admin-dashboard.js#L54) | users, works, quizResults | Cập nhật hai lần, một dòng mới nhất |
| [admin-user-management.html](../pages/admin-user-management.html) | [renderUsers · dòng 55](../js/modules/admin-user-management.js#L55) | users | Không thể khóa chính mình |
| [admin-config.html](../pages/admin-config.html) | [renderSettingsTab · dòng 394](../js/modules/admin-config.js#L394) | settings | Nhập mức tối thiểu 49 từ, kiểm tra lỗi |

## Các hàm dùng chung

- **js/toolkit-ui.js** — [loadState](../js/toolkit-ui.js#L679) · [saveArtifact](../js/toolkit-ui.js#L2634) · [saveSelfAssessment](../js/toolkit-ui.js#L3047) · [getWorkProgress](../js/toolkit-ui.js#L3190) · [syncDerivedProgress](../js/toolkit-ui.js#L3540) · [renderWorkStudyPath](../js/toolkit-ui.js#L3794) · [renderJourneyHub](../js/toolkit-ui.js#L3925)
- **js/ui.js** — [normalizeSubmissions](../js/ui.js#L439) · [studyAvailability](../js/ui.js#L549) · [mountReadingToolbar](../js/ui.js#L735) · [initRoleLayout](../js/ui.js#L1366) · [confirmDialog](../js/ui.js#L1568)
- **js/ai-chatbot.js** — [checkGeminiCompliance](../js/ai-chatbot.js#L212) · [callGeminiStream](../js/ai-chatbot.js#L669) · [buildLocalSmartReply](../js/ai-chatbot.js#L819) · [initChatbotWidget](../js/ai-chatbot.js#L1201) · [sendMessage](../js/ai-chatbot.js#L1838)
- **js/modules/student-writing.js** — [loadAll](../js/modules/student-writing.js#L279) · [renderEditor](../js/modules/student-writing.js#L415) · [saveOrSubmit](../js/modules/student-writing.js#L1052) · [renderSelfAssessmentWorkspace](../js/modules/student-writing.js#L1187)
- **js/modules/student-work-view.js** — [getFilteredWorks](../js/modules/student-work-view.js#L80) · [selectWorkById](../js/modules/student-work-view.js#L188) · [refreshStudyPath](../js/modules/student-work-view.js#L1084) · [switchWorkTab](../js/modules/student-work-view.js#L1097)

- **Cập nhật 3.2.1** — [checkQuizTarget](../js/modules/teacher-work-manage.js#L908) kiểm tra câu hỏi trước khi sửa hoặc lưu trữ. [upgrade321](../js/api.js#L44) bổ sung học liệu cho kho cũ.

## Ba bài tập độc lập, mỗi bài năm phút

1. **Đỗ Hoành Quang Huy** · Trong nextAction đổi nhãn khi có bài cần sửa. Mở trang tiến độ với tài khoản mẫu. Kiểm tra liên kết vẫn tới đúng đề Tây Tiến, rồi hoàn tác duy nhất nhãn đó.
2. **Trương Quốc Nhật** · Mở `loadAll` trong teacher-work-manage.js. Đối chiếu thứ tự hai kết quả cuối của `Promise.all` với danh sách đề viết và danh sách câu hỏi. Thêm câu thử ở Tây Tiến, đổi vai kiểm tra rồi quay lại lưu trữ đúng câu vừa thêm. Giải thích vì sao câu số 4 của Chí Phèo vẫn còn. Để luyện sửa mã, thay ngưỡng độ dài nhận xét trong teacher-grading.js từ 10 lên 15 ký tự, sửa thông báo, thử hai biên 14 và 15 rồi hoàn tác.
3. **Nguyễn Tường Thành Nam** · Đổi pageSize trong admin-dashboard.js từ 12 thành 8. Lọc tác phẩm, xem trang hai bắt đầu ở dòng 9, hoàn tác và kiểm tra trở lại dòng 13.

Đây là đề luyện. Mỗi người cần tự làm và giải thích, ghi video thao tác trên bản sao. Phân bố thời gian gồm 1 phút tìm hàm, 2 phút sửa, 1 phút kiểm tra và 1 phút giải thích, hoàn tác.

## Câu hỏi kiểm tra chéo

- **Hai máy có cùng thấy điểm mới không?** Kho mặc định là localStorage theo địa chỉ và hồ sơ trình duyệt. Dùng chung một hồ sơ demo để đổi vai. Không tự đồng bộ qua mạng. Mở từ đĩa có thể bị giới hạn quyền lưu giữa trang tùy trình duyệt, nên dùng máy chủ cục bộ khi trình diễn.
- **Vì sao không thể chỉ đánh dấu đã nộp?** Hàm syncDerivedProgress đối chiếu bài thật trong kho giả lập. Bước 7 phải có phiếu đúng người học, tác phẩm, đề và lượt nộp. Cuộn đến cuối văn bản không tự xác nhận đã học.
- **Vì sao có 150 câu nhưng chỉ 10 tác phẩm trong bộ lọc của 12A1?** Bộ lọc còn yêu cầu đề viết mở đúng lớp. 12A1 có 3 đề riêng và 7 đề chung. Lớp khác chỉ có 7 đề chung trong bộ mẫu.
- **Phân quyền có dùng cho dữ liệu thật không?** Đây là kiểm tra phía giao diện. Người có quyền truy cập trình duyệt có thể sửa kho cục bộ. Không lưu thông tin thật hoặc khóa dùng chung. Triển khai thật cần máy chủ xác thực, kiểm tra quyền và lưu dữ liệu.
- **Học sinh có gọi Gemini không?** Học sinh và khách chỉ dùng phản hồi cục bộ. Không bật kết nối ngoài trong buổi demo.
