import { SurveyResponse, StudentProfile } from './types';

export function getStudentProfile(response: Partial<SurveyResponse>): StudentProfile {
  const techLevel = response.techLevel || 1;
  const accounts = response.accounts || [];
  
  // Calculate familiarity score
  let toolCount = 0;
  let frequentCount = 0;
  if (response.aiTools) {
    Object.values(response.aiTools).forEach(level => {
      if (level === 'basic') toolCount++;
      if (level === 'frequent') {
        toolCount++;
        frequentCount++;
      }
    });
  }

  if (techLevel === 3) {
    const hasGitHub = accounts.includes('github');
    return {
      title: "🧙‍♂️ Pháp Sư Tự Động Hóa (Automation Archmage)",
      levelName: "Cấp độ 3 - Thượng Thủ Công Nghệ",
      description: "Hỡi Pháp sư! Bạn đã có một tư duy logic cực kỳ sắc bén và không ngại tiếp cận cái mới. Với bạn, AI không chỉ là công cụ trò chuyện, mà là những mảnh ghép ma thuật để xây dựng một đế chế tự động hóa quy trình. Người đi trước tin rằng bạn sẽ là nhân tố bứt phá nhất lớp!",
      badges: ["Tư Duy Hệ Thống", "Kỹ Sĩ Tự Động", "Thủ Lĩnh Công Nghệ"],
      recommendations: [
        hasGitHub ? "🔥 Tuyệt vời! Bạn đã có sẵn GitHub. Đây là chìa khóa vàng để kết nối các nền tảng AI nâng cao." : "📝 Nhiệm vụ 1: Hãy đăng ký một tài khoản GitHub trước giờ học để sẵn sàng triển khai các dòng code tự động.",
        "💡 Nhiệm vụ 2: Hãy liệt kê sẵn 1-2 quy trình lặp đi lặp lại hàng ngày (quét mail, tổng hợp số liệu...) để giảng viên cầm tay chỉ việc tạo bot ngay tại lớp.",
        "✨ Nhiệm vụ 3: Chuẩn bị tinh thần đón nhận các khái niệm nâng cao như Multi-Agent, Webhook và API kết nối liên thông."
      ]
    };
  }

  if (techLevel === 2 || toolCount >= 2) {
    const hasTelegram = accounts.includes('telegram');
    return {
      title: "⚔️ Chiến Binh AI Thực Chiến (AI Vanguard)",
      levelName: "Cấp độ 2 - Chiến Sĩ Tiên Phong",
      description: "Chào mừng Chiến binh! Bạn đã sở hữu kỹ năng sử dụng công cụ AI cơ bản để phục vụ công việc. Ở chặng tiếp theo này, Người đi trước sẽ hướng dẫn bạn cách nâng cấp vũ khí: Không chỉ gõ prompt hỏi đáp nữa, mà là xâu chuỗi chúng lại thành trợ lý tự động giúp bạn rảnh tay!",
      badges: ["Thực Chiến Sắc Bén", "Năng Suất Vô Song", "Nhạy Bén Đổi Mới"],
      recommendations: [
        hasTelegram ? "🔥 Rất tốt! Bạn đã cài Telegram. Chúng ta sẽ dùng nó để nhận thông báo khẩn cấp tự động từ AI." : "📝 Nhiệm vụ 1: Cài đặt ứng dụng Telegram trên máy tính & điện thoại và đăng ký tài khoản sẵn sàng kết nối chatbot.",
        "💡 Nhiệm vụ 2: Chuẩn bị sẵn 3 tác vụ tốn thời gian nhất tuần qua (viết email chăm sóc, làm báo cáo...) để tối ưu hóa.",
        "⚡ Nhiệm vụ 3: Ôn lại tài khoản Google Drive để chuẩn bị nạp cơ sở tri thức cho AI thông minh phân tích."
      ]
    };
  }

  // Tech level 1
  const hasGmail = accounts.includes('google');
  return {
    title: "🧭 Tân Binh Khám Phá (AI Recruit)",
    levelName: "Cấp độ 1 - Nhà Du Hành Khởi Đầu",
    description: "Xin chào Tân binh! Người đi trước vô cùng trân trọng tinh thần ham học hỏi và cởi mở của bạn. Đừng lo lắng nếu chưa biết lập trình hay công nghệ. Khóa học này được thiết kế theo lộ trình cực kỳ dễ hiểu, giảng dạy hoàn toàn bằng tiếng Việt trực quan để đồng hành cùng bạn từ số 0 tròn trĩnh!",
    badges: ["Tư Duy Cởi Mở", "Khao Khát Học Hỏi", "Tiềm Năng Vô Hạn"],
    recommendations: [
      hasGmail ? "🔥 Rất tốt! Bạn đã có tài khoản Google. Hãy ghi nhớ mật khẩu để đăng nhập nhanh gọn trên lớp." : "📝 Nhiệm vụ 1: Hãy chắc chắn bạn đã đăng ký một tài khoản Google (Gmail) và có thể đăng nhập bình thường.",
      "💡 Nhiệm vụ 2: Tải sẵn trình duyệt Chrome hoặc Microsoft Edge bản mới nhất về laptop cá nhân.",
      "🍀 Nhiệm vụ 3: Giữ một tinh thần thoải mái nhất! Đừng ngại đặt câu hỏi, người đi trước sẽ giải đáp chi tiết mọi thắc mắc."
    ]
  };
}

export const SEED_RESPONSES: SurveyResponse[] = [];
