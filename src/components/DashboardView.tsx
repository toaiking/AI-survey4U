import React, { useState } from 'react';
import { SurveyResponse } from '../types';
import { motion } from 'motion/react';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer, 
  Legend, 
  Cell, 
  PieChart, 
  Pie 
} from 'recharts';
import { 
  Users, 
  Laptop, 
  UserCheck, 
  Search, 
  Trash2, 
  Download, 
  Database, 
  ChevronDown, 
  ChevronUp, 
  AlertCircle,
  TrendingUp,
  Award,
  Mail
} from 'lucide-react';

interface DashboardViewProps {
  responses: SurveyResponse[];
  onClearAll: () => void;
  onDeleteResponse: (id: string) => void;
  smtpInfo?: any;
}

export default function DashboardView({ 
  responses, 
  onClearAll, 
  onDeleteResponse,
  smtpInfo
}: DashboardViewProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [expandedResponseId, setExpandedResponseId] = useState<string | null>(null);
  const [isTestingEmail, setIsTestingEmail] = useState(false);
  const [emailTestResult, setEmailTestResult] = useState<string | null>(null);
  const [emailTestError, setEmailTestError] = useState<string | null>(null);

  const handleTestEmail = async () => {
    setIsTestingEmail(true);
    setEmailTestResult(null);
    setEmailTestError(null);
    try {
      const res = await fetch('/api/surveys/test-email', {
        method: 'POST',
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setEmailTestResult(data.message || 'Gửi email thử nghiệm thành công! Vui lòng kiểm tra hộp thư.');
      } else {
        setEmailTestError(data.error || 'Không gửi được email. Vui lòng kiểm tra lại cấu hình SMTP_PASS.');
      }
    } catch (err: any) {
      setEmailTestError(err.message || 'Lỗi kết nối mạng.');
    } finally {
      setIsTestingEmail(false);
    }
  };

  // Filtered responses for list
  const filteredResponses = responses.filter(r => 
    r.fullName.toLowerCase().includes(searchTerm.toLowerCase()) ||
    r.phoneNumber.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // Statistics calculation
  const total = responses.length;

  const deviceWindows = responses.filter(r => r.devices.includes('windows')).length;
  const deviceMac = responses.filter(r => r.devices.includes('mac')).length;
  const devicePC = responses.filter(r => r.devices.includes('pc')).length;

  const accGoogle = responses.filter(r => r.accounts.includes('google')).length;
  const accTelegram = responses.filter(r => r.accounts.includes('telegram')).length;
  const accGithub = responses.filter(r => r.accounts.includes('github')).length;

  const lvl1 = responses.filter(r => r.techLevel === 1).length;
  const lvl2 = responses.filter(r => r.techLevel === 2).length;
  const lvl3 = responses.filter(r => r.techLevel === 3).length;

  const engNone = responses.filter(r => r.englishDifficulty === 'none').length;
  const engSome = responses.filter(r => r.englishDifficulty === 'some').length;
  const engHard = responses.filter(r => r.englishDifficulty === 'hard').length;

  // Chart 1: Tech Level
  const techLevelData = [
    { name: 'Mức 1: Mới', count: lvl1, fill: '#f59e0b' },
    { name: 'Mức 2: Cơ bản', count: lvl2, fill: '#6366f1' },
    { name: 'Mức 3: Khá', count: lvl3, fill: '#10b981' }
  ];

  // Chart 2: Account readiness
  const accountData = [
    { name: 'Google (Gmail)', count: accGoogle, rate: total ? Math.round((accGoogle/total)*100) : 0, fill: '#ea4335' },
    { name: 'Telegram', count: accTelegram, rate: total ? Math.round((accTelegram/total)*100) : 0, fill: '#229ed9' },
    { name: 'GitHub', count: accGithub, rate: total ? Math.round((accGithub/total)*100) : 0, fill: '#24292e' }
  ];

  // Chart 3: English difficulty
  const englishData = [
    { name: 'Tốt', value: engNone, fill: '#10b981' },
    { name: 'Một chút khó khăn', value: engSome, fill: '#3b82f6' },
    { name: 'Rất khó khăn', value: engHard, fill: '#ef4444' }
  ];

  // Chart 4: AI Tool familiarity matrix
  const toolsData = [
    {
      name: 'ChatGPT',
      'Chưa từng': responses.filter(r => r.aiTools.chatgpt === 'never').length,
      'Biết qua': responses.filter(r => r.aiTools.chatgpt === 'basic').length,
      'Thường xuyên': responses.filter(r => r.aiTools.chatgpt === 'frequent').length,
    },
    {
      name: 'Gemini',
      'Chưa từng': responses.filter(r => r.aiTools.gemini === 'never').length,
      'Biết qua': responses.filter(r => r.aiTools.gemini === 'basic').length,
      'Thường xuyên': responses.filter(r => r.aiTools.gemini === 'frequent').length,
    },
    {
      name: 'Claude',
      'Chưa từng': responses.filter(r => r.aiTools.claude === 'never').length,
      'Biết qua': responses.filter(r => r.aiTools.claude === 'basic').length,
      'Thường xuyên': responses.filter(r => r.aiTools.claude === 'frequent').length,
    },
    {
      name: 'Copilot',
      'Chưa từng': responses.filter(r => r.aiTools.copilot === 'never').length,
      'Biết qua': responses.filter(r => r.aiTools.copilot === 'basic').length,
      'Thường xuyên': responses.filter(r => r.aiTools.copilot === 'frequent').length,
    }
  ];

  // Export CSV handler
  const handleExportCSV = () => {
    if (responses.length === 0) return;
    
    // CSV Header
    const headers = [
      "ID", 
      "Thoi Gian", 
      "Ho Va Ten", 
      "So Dien Thoai", 
      "Thiet Bi", 
      "ChatGPT", 
      "Gemini", 
      "Claude", 
      "Copilot", 
      "Tai Khoan San Co", 
      "Muc Do Tech", 
      "Tieng Anh", 
      "Ky Vong"
    ];

    // CSV Rows
    const rows = responses.map(r => [
      r.id,
      r.timestamp,
      `"${r.fullName.replace(/"/g, '""')}"`,
      `"${r.phoneNumber.replace(/"/g, '""')}"`,
      `"${r.devices.join(', ')}"`,
      r.aiTools.chatgpt,
      r.aiTools.gemini,
      r.aiTools.claude,
      r.aiTools.copilot,
      `"${r.accounts.join(', ')}"`,
      `Mức ${r.techLevel}`,
      r.englishDifficulty,
      `"${r.expectations.replace(/"/g, '""')}"`
    ]);

    const csvContent = "\ufeff" + [headers.join(','), ...rows.map(e => e.join(','))].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", `KHAO_SAT_AI_THUC_TE_${new Date().toISOString().slice(0,10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const toggleRow = (id: string) => {
    setExpandedResponseId(prev => prev === id ? null : id);
  };

  // If no responses, show placeholder
  if (total === 0) {
    return (
      <div className="bg-white rounded-3xl border border-slate-100 p-8 text-center max-w-2xl mx-auto space-y-6 shadow-sm">
        <div className="w-16 h-16 bg-slate-50 border border-slate-100 rounded-2xl flex items-center justify-center text-slate-400 mx-auto">
          <Database className="w-8 h-8 text-indigo-500 animate-pulse" />
        </div>
        <div className="space-y-2">
          <h3 className="text-xl font-bold text-slate-800">Sẵn sàng nhận dữ liệu</h3>
          <p className="text-sm text-slate-500 leading-relaxed max-w-md mx-auto">
            Hệ thống đang hoạt động ổn định. Bảng thống kê chi tiết về lớp học sẽ tự động hiển thị ngay khi nhận được bản ghi khảo sát đầu tiên từ học viên.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Overview Stat Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {/* Total students */}
        <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-xs flex items-center space-x-4">
          <div className="p-3 bg-indigo-50 text-indigo-600 rounded-xl">
            <Users className="w-6 h-6" />
          </div>
          <div>
            <span className="block text-xs font-semibold text-slate-500 uppercase tracking-wider">Tổng Sĩ Số Lớp</span>
            <span className="text-2xl font-black text-slate-800">{total} <span className="text-sm font-normal text-slate-500">học viên</span></span>
          </div>
        </div>

        {/* Level 1 Percentage */}
        <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-xs flex items-center space-x-4">
          <div className="p-3 bg-amber-50 text-amber-600 rounded-xl">
            <AlertCircle className="w-6 h-6" />
          </div>
          <div>
            <span className="block text-xs font-semibold text-slate-500 uppercase tracking-wider">Hoàn Toàn Mới (Mức 1)</span>
            <span className="text-2xl font-black text-slate-800">
              {Math.round((lvl1 / total) * 100)}%
              <span className="text-xs font-medium text-slate-400 ml-1.5">({lvl1}/{total})</span>
            </span>
          </div>
        </div>

        {/* Accounts Ready */}
        <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-xs flex items-center space-x-4">
          <div className="p-3 bg-emerald-50 text-emerald-600 rounded-xl">
            <UserCheck className="w-6 h-6" />
          </div>
          <div>
            <span className="block text-xs font-semibold text-slate-500 uppercase tracking-wider">Chuẩn Bị Tài Khoản</span>
            <span className="text-2xl font-black text-slate-800">
              {Math.round(((accGoogle + accTelegram + accGithub) / (total * 3)) * 100)}%
              <span className="text-xs font-medium text-slate-400 ml-1.5">sẵn có</span>
            </span>
          </div>
        </div>

        {/* English Ready */}
        <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-xs flex items-center space-x-4">
          <div className="p-3 bg-violet-50 text-violet-600 rounded-xl">
            <Laptop className="w-6 h-6" />
          </div>
          <div>
            <span className="block text-xs font-semibold text-slate-500 uppercase tracking-wider">Sử Dụng Macbook</span>
            <span className="text-2xl font-black text-slate-800">
              {Math.round((deviceMac / total) * 100)}%
              <span className="text-xs font-medium text-slate-400 ml-1.5">({deviceMac} máy)</span>
            </span>
          </div>
        </div>
      </div>

      {/* Control Panel buttons */}
      <div className="space-y-3">
        <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4 bg-white p-4 rounded-2xl border border-slate-100">
          <span className="text-sm font-semibold text-slate-600">Thao tác dữ liệu lớp học:</span>
          <div className="flex flex-wrap gap-2">
            <button
              id="export_csv_btn"
              onClick={handleExportCSV}
              className="px-4 py-2 bg-indigo-50 hover:bg-indigo-100 border border-indigo-200 text-indigo-700 font-bold rounded-xl text-xs transition-all cursor-pointer flex items-center space-x-1.5"
            >
              <Download className="w-4 h-4" />
              <span>Tải Bảng Điểm (CSV)</span>
            </button>

            <button
              id="test_email_btn"
              onClick={handleTestEmail}
              disabled={isTestingEmail}
              className={`px-4 py-2 border font-bold rounded-xl text-xs transition-all cursor-pointer flex items-center space-x-1.5 ${
                isTestingEmail 
                  ? 'bg-slate-100 text-slate-400 border-slate-200 cursor-not-allowed' 
                  : 'bg-emerald-50 hover:bg-emerald-100 border-emerald-200 text-emerald-700'
              }`}
            >
              <Mail className="w-4 h-4" />
              <span>{isTestingEmail ? 'Đang gửi...' : 'Gửi Thư Thử Nghiệm'}</span>
            </button>

            <button
              id="clear_all_data_btn"
              onClick={onClearAll}
              className="px-4 py-2 bg-rose-50 hover:bg-rose-100 border border-rose-200 text-rose-700 font-bold rounded-xl text-xs transition-all cursor-pointer flex items-center space-x-1.5"
            >
              <Trash2 className="w-4 h-4" />
              <span>Xóa Sạch Lớp Học</span>
            </button>
          </div>
        </div>

        {/* Test Email Status Message */}
        {(emailTestResult || emailTestError) && (
          <div className={`p-4 rounded-xl border text-xs font-semibold ${
            emailTestResult 
              ? 'bg-emerald-50/50 border-emerald-200 text-emerald-800' 
              : 'bg-rose-50/50 border-rose-200 text-rose-800'
          }`}>
            <p className="flex items-center space-x-2">
              <span>{emailTestResult ? '✅' : '❌'}</span>
              <span>{emailTestResult || emailTestError}</span>
            </p>
          </div>
        )}
      </div>

      {/* SMTP Configuration Status & Troubleshooting Guide */}
      <div className="bg-slate-50 border border-slate-200/60 p-5 rounded-2xl space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 border-b border-slate-200 pb-3">
          <div className="flex items-center space-x-2.5">
            <span className="p-2 bg-indigo-100 text-indigo-700 rounded-xl">
              <Mail className="w-5 h-5" />
            </span>
            <div>
              <h3 className="text-sm font-extrabold text-slate-800">Cấu hình kết nối gửi Email (SMTP)</h3>
              <p className="text-[11px] text-slate-500">Giúp tự động gửi kết quả khảo sát về hòm thư của bạn</p>
            </div>
          </div>
          
          {/* SMTP Live Status Badge */}
          <div className="flex items-center">
            {smtpInfo ? (
              <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-bold ${
                smtpInfo.hasPass 
                  ? 'bg-emerald-100 text-emerald-800 border border-emerald-200' 
                  : 'bg-amber-100 text-amber-800 border border-amber-200'
              }`}>
                <span className={`w-1.5 h-1.5 rounded-full mr-1.5 animate-pulse ${smtpInfo.hasPass ? 'bg-emerald-500' : 'bg-amber-500'}`} />
                {smtpInfo.hasPass ? 'SMTP Đang hoạt động' : 'SMTP Chưa có Mật khẩu'}
              </span>
            ) : (
              <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-bold bg-slate-100 text-slate-600 border border-slate-200">
                Chưa có thông tin SMTP
              </span>
            )}
          </div>
        </div>

        {smtpInfo && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
            {/* Left Column: Current active channels & parameters */}
            <div className="space-y-2.5 bg-white p-4 rounded-xl border border-slate-200/50">
              <span className="text-[10px] uppercase font-extrabold text-indigo-600 tracking-wider">Các kênh liên kết đang nhận dạng:</span>
              <div className="space-y-3 font-medium">
                {/* SMTP Status */}
                <div className="p-2.5 bg-slate-50 rounded-lg border border-slate-100 space-y-1">
                  <div className="flex justify-between items-center pb-1 border-b border-slate-200/50">
                    <span className="font-bold text-slate-700 flex items-center gap-1">✉️ Kênh Email (SMTP)</span>
                    <span className={`px-1.5 py-0.5 rounded text-[9px] font-bold ${smtpInfo.hasPass ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-500'}`}>
                      {smtpInfo.hasPass ? 'Đã bật' : 'Tắt'}
                    </span>
                  </div>
                  <p className="flex justify-between text-slate-500 text-[11px]">
                    <span>Tài khoản:</span>
                    <span className="font-semibold text-slate-700 font-mono">{smtpInfo.user}</span>
                  </p>
                  <p className="flex justify-between text-slate-500 text-[11px]">
                    <span>Địa chỉ nhận:</span>
                    <span className="font-semibold text-indigo-600 font-mono">{smtpInfo.targetEmail}</span>
                  </p>
                </div>

                {/* Resend API Status */}
                <div className="p-2.5 bg-slate-50 rounded-lg border border-slate-100 space-y-1">
                  <div className="flex justify-between items-center pb-1 border-b border-slate-200/50">
                    <span className="font-bold text-slate-700 flex items-center gap-1">🚀 Kênh Email (Resend API)</span>
                    <span className={`px-1.5 py-0.5 rounded text-[9px] font-bold ${smtpInfo.hasResend ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-500'}`}>
                      {smtpInfo.hasResend ? 'Sẵn sàng' : 'Chưa bật'}
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-500 leading-tight">
                    {smtpInfo.hasResend 
                      ? "✓ Đang sử dụng Resend HTTP API. Cực kỳ tối ưu cho Vercel serverless!" 
                      : "Chưa cấu hình RESEND_API_KEY. Khuyên dùng khi deploy Vercel."}
                  </p>
                </div>

                {/* Telegram Bot Status */}
                <div className="p-2.5 bg-slate-50 rounded-lg border border-slate-100 space-y-1">
                  <div className="flex justify-between items-center pb-1 border-b border-slate-200/50">
                    <span className="font-bold text-slate-700 flex items-center gap-1">💬 Kênh Telegram (Báo cáo tức thì)</span>
                    <span className={`px-1.5 py-0.5 rounded text-[9px] font-bold ${smtpInfo.hasTelegram ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-500'}`}>
                      {smtpInfo.hasTelegram ? 'Sẵn sàng' : 'Chưa bật'}
                    </span>
                  </div>
                  {smtpInfo.hasTelegram && (
                    <p className="flex justify-between text-slate-500 text-[11px]">
                      <span>Chat ID:</span>
                      <span className="font-semibold text-slate-700 font-mono">{smtpInfo.telegramChatId}</span>
                    </p>
                  )}
                  <p className="text-[11px] text-slate-500 leading-tight">
                    {smtpInfo.hasTelegram 
                      ? "✓ Gửi tin nhắn tức thì về tài khoản Telegram của bạn khi có đăng ký mới!" 
                      : "Chưa cấu hình TELEGRAM_BOT_TOKEN & TELEGRAM_CHAT_ID."}
                  </p>
                </div>
              </div>
            </div>

            {/* Right Column: Alternative solution tips for Vercel */}
            <div className="space-y-2.5 bg-white p-4 rounded-xl border border-slate-200/50 flex flex-col justify-between">
              <div>
                <span className="text-[10px] uppercase font-extrabold text-amber-600 tracking-wider">Khắc phục lỗi gửi Email trên Vercel:</span>
                <p className="text-[11px] text-slate-600 font-medium leading-relaxed mt-1.5 mb-2">
                  Khi deploy lên <strong className="text-slate-800">Vercel Serverless</strong>, giao thức SMTP thông thường (port 587/465) thường xuyên bị Vercel chặn để ngăn spam. Hệ thống của bạn đã được nâng cấp hỗ trợ <strong className="text-indigo-600">các kênh thay thế tuyệt vời</strong>:
                </p>
                <ul className="list-disc pl-4 space-y-1.5 text-slate-600 font-medium text-[11px] leading-relaxed">
                  <li>
                    <strong className="text-indigo-600">Cách 1: Sử dụng Telegram Bot (Khuyên dùng nhất)</strong> - Nhận kết quả khảo sát siêu tốc ngay trên điện thoại, miễn phí 100%, setup cực dễ không lo bị chặn.
                  </li>
                  <li>
                    <strong className="text-indigo-600">Cách 2: Sử dụng Resend API (HTTP POST)</strong> - Gửi email chính thống thông qua API Web của Resend, vượt qua mọi tường lửa chặn cổng SMTP của Vercel.
                  </li>
                  <li>
                    <strong className="text-indigo-600">Cách 3: Tạo App Password (Nếu vẫn dùng Gmail SMTP)</strong> - Phải sử dụng mật khẩu ứng dụng 16 ký tự của Google chứ không dùng mật khẩu Gmail chính.
                  </li>
                </ul>
              </div>
              <div className="pt-2 border-t border-slate-100">
                <p className="text-[10px] text-slate-400">
                  💡 Tất cả các cấu hình này đều được khai báo cực kỳ an toàn qua các biến môi trường (Environment Variables) trong bảng điều khiển Vercel của bạn.
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Actionable tutorial list */}
        <div className="bg-indigo-50/50 border border-indigo-100 p-4 rounded-xl space-y-2.5 text-xs">
          <span className="font-bold text-indigo-950 flex items-center space-x-1">
            <span>⚙️</span>
            <span>HƯỚNG DẪN THIẾT LẬP CÁC BIẾN MÔI TRƯỜNG TRÊN VERCEL (CHỌN 1 TRONG 3 CÁCH):</span>
          </span>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-1">
            <div className="space-y-1 bg-white p-3 rounded-lg border border-indigo-100/60 shadow-3xs flex flex-col justify-between">
              <div>
                <span className="font-extrabold text-indigo-700 block mb-0.5">💬 Cách 1: Telegram Bot (Nhanh & Tốt nhất)</span>
                <p className="text-[11px] text-slate-500 leading-normal">
                  1. Chat với <code className="bg-slate-100 px-1 rounded font-bold">@BotFather</code> trên Telegram để tạo Bot mới và lấy token.<br/>
                  2. Chat với <code className="bg-slate-100 px-1 rounded font-bold">@userinfobot</code> để lấy Chat ID cá nhân.<br/>
                  3. Thêm vào Vercel 2 biến sau:
                </p>
              </div>
              <div className="text-[10px] font-mono bg-slate-50 p-1.5 rounded text-slate-600 mt-2">
                TELEGRAM_BOT_TOKEN=123:abc...<br/>
                TELEGRAM_CHAT_ID=987654...
              </div>
            </div>
            
            <div className="space-y-1 bg-white p-3 rounded-lg border border-indigo-100/60 shadow-3xs flex flex-col justify-between">
              <div>
                <span className="font-extrabold text-indigo-700 block mb-0.5">🚀 Cách 2: Resend HTTP API (Email)</span>
                <p className="text-[11px] text-slate-500 leading-normal">
                  1. Đăng ký tài khoản miễn phí tại <a href="https://resend.com" target="_blank" rel="noreferrer" className="text-indigo-600 underline font-semibold">resend.com</a>.<br/>
                  2. Tạo một API Key có dạng <code className="bg-slate-100 px-1 rounded font-bold">re_...</code>.<br/>
                  3. Thêm vào Vercel 2 biến sau:
                </p>
              </div>
              <div className="text-[10px] font-mono bg-slate-50 p-1.5 rounded text-slate-600 mt-2">
                RESEND_API_KEY=re_abc123...<br/>
                RECEIVER_EMAIL=hop-thu-nhan-mail@gmail.com
              </div>
            </div>
            
            <div className="space-y-1 bg-white p-3 rounded-lg border border-indigo-100/60 shadow-3xs flex flex-col justify-between">
              <div>
                <span className="font-extrabold text-indigo-700 block mb-0.5">✉️ Cách 3: Cấu hình Gmail SMTP chuẩn</span>
                <p className="text-[11px] text-slate-500 leading-normal">
                  Nếu bạn vẫn muốn dùng SMTP, hãy chắc chắn đã tạo <strong>Mật khẩu ứng dụng 16 ký tự</strong> trong bảo mật Google và nhập các biến sau:
                </p>
              </div>
              <div className="text-[10px] font-mono bg-slate-50 p-1.5 rounded text-slate-600 mt-2">
                SMTP_HOST=smtp.gmail.com<br/>
                SMTP_PORT=587 (hoặc 465)<br/>
                SMTP_USER=email-cua-ban@gmail.com<br/>
                SMTP_PASS=makhongco-khoangtrang-16chu<br/>
                RECEIVER_EMAIL=email-nhan@gmail.com
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Visual Analytics Sections - Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Chart 1: Tech Level Breakdown */}
        <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-xs space-y-4">
          <h3 className="text-sm font-bold text-slate-700 uppercase tracking-wider flex items-center space-x-2">
            <TrendingUp className="w-4 h-4 text-indigo-500" />
            <span>Mức độ Tech & Phân lớp học viên</span>
          </h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={techLevelData} margin={{ top: 10, right: 10, left: -20, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                <XAxis dataKey="name" stroke="#64748b" fontSize={11} tickLine={false} />
                <YAxis stroke="#64748b" fontSize={11} tickLine={false} allowDecimals={false} />
                <Tooltip 
                  contentStyle={{ backgroundColor: 'white', borderRadius: '12px', border: '1px solid #e2e8f0', fontSize: '12px' }} 
                />
                <Bar dataKey="count" name="Số lượng học viên" radius={[4, 4, 0, 0]}>
                  {techLevelData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.fill} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Chart 2: Account Readiness */}
        <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-xs space-y-4">
          <h3 className="text-sm font-bold text-slate-700 uppercase tracking-wider flex items-center space-x-2">
            <UserCheck className="w-4 h-4 text-emerald-500" />
            <span>Chuẩn bị tài khoản thực hành</span>
          </h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={accountData} layout="vertical" margin={{ top: 10, right: 10, left: 10, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                <XAxis type="number" domain={[0, 100]} stroke="#64748b" fontSize={11} unit="%" />
                <YAxis dataKey="name" type="category" stroke="#64748b" fontSize={11} width={100} tickLine={false} />
                <Tooltip 
                  formatter={(value) => [`${value}% Sẵn có`]}
                  contentStyle={{ backgroundColor: 'white', borderRadius: '12px', border: '1px solid #e2e8f0', fontSize: '12px' }} 
                />
                <Bar dataKey="rate" name="Tỷ lệ chuẩn bị" radius={[0, 4, 4, 0]}>
                  {accountData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.fill} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Chart 3: English Difficulty & Devices */}
        <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-xs space-y-4">
          <h3 className="text-sm font-bold text-slate-700 uppercase tracking-wider flex items-center space-x-2">
            <Award className="w-4 h-4 text-amber-500" />
            <span>Trở ngại tiếng Anh & Thiết bị chính</span>
          </h3>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
            {/* English Stats List */}
            <div className="space-y-3 justify-center flex flex-col">
              <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Mức độ tự tin tiếng Anh:</span>
              {[
                { label: 'Không lo ngại', count: engNone, color: 'bg-emerald-500', text: 'text-emerald-700' },
                { label: 'Hơi khó khăn', count: engSome, color: 'bg-blue-500', text: 'text-blue-700' },
                { label: 'Khó khăn lớn', count: engHard, color: 'bg-red-500', text: 'text-red-700' }
              ].map((item, idx) => (
                <div key={idx} className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <span className={`w-2.5 h-2.5 rounded-full ${item.color}`} />
                    <span className="text-xs font-medium text-slate-600">{item.label}</span>
                  </div>
                  <span className={`text-xs font-bold ${item.text}`}>{item.count} ({total ? Math.round((item.count/total)*100) : 0}%)</span>
                </div>
              ))}
            </div>

            {/* Device Stats List */}
            <div className="space-y-3 justify-center flex flex-col">
              <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Thiết bị mang theo học:</span>
              {[
                { label: 'Windows Laptop', count: deviceWindows, pct: total ? Math.round((deviceWindows/total)*100) : 0 },
                { label: 'Macbook Laptop', count: deviceMac, pct: total ? Math.round((deviceMac/total)*100) : 0 },
                { label: 'PC Công ty', count: devicePC, pct: total ? Math.round((devicePC/total)*100) : 0 }
              ].map((item, idx) => (
                <div key={idx} className="space-y-1">
                  <div className="flex justify-between text-xs">
                    <span className="font-medium text-slate-600">{item.label}</span>
                    <span className="font-bold text-slate-800">{item.count} máy ({item.pct}%)</span>
                  </div>
                  <div className="w-full h-1.5 bg-slate-150 rounded-full overflow-hidden">
                    <div className="h-full bg-indigo-500 rounded-full" style={{ width: `${item.pct}%` }} />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Chart 4: AI Tools Familiarity Matrix */}
        <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-xs space-y-4">
          <h3 className="text-sm font-bold text-slate-700 uppercase tracking-wider flex items-center space-x-2">
            <Users className="w-4 h-4 text-violet-500" />
            <span>Mức độ quen thuộc với các công cụ AI</span>
          </h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={toolsData} margin={{ top: 10, right: 10, left: -20, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                <XAxis dataKey="name" stroke="#64748b" fontSize={11} tickLine={false} />
                <YAxis stroke="#64748b" fontSize={11} tickLine={false} allowDecimals={false} />
                <Tooltip 
                  contentStyle={{ backgroundColor: 'white', borderRadius: '12px', border: '1px solid #e2e8f0', fontSize: '12px' }} 
                />
                <Legend iconType="circle" wrapperStyle={{ fontSize: '11px', paddingTop: '5px' }} />
                <Bar dataKey="Chưa từng" fill="#cbd5e1" radius={[4, 4, 0, 0]} />
                <Bar dataKey="Biết qua" fill="#6366f1" radius={[4, 4, 0, 0]} />
                <Bar dataKey="Thường xuyên" fill="#10b981" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Detailed Table / Student List */}
      <div className="bg-white rounded-3xl border border-slate-100 shadow-sm overflow-hidden space-y-4 p-6">
        <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4">
          <div>
            <h3 className="text-base font-bold text-slate-800">Danh sách Phản hồi Chi tiết</h3>
            <p className="text-xs text-slate-500 mt-0.5">Tìm kiếm học viên, phòng ban, và xem chi tiết nhu cầu thực tế.</p>
          </div>

          {/* Search Box */}
          <div className="relative w-full sm:w-64">
            <span className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none text-slate-400">
              <Search className="w-4 h-4" />
            </span>
            <input
              id="dashboard_search_input"
              type="text"
              placeholder="Tìm tên, phòng ban..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-9 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-4 focus:ring-indigo-100 focus:border-indigo-500 text-xs text-slate-800"
            />
          </div>
        </div>

        {/* Responses Grid / List */}
        {filteredResponses.length === 0 ? (
          <div className="py-12 text-center text-xs text-slate-400">
            Không tìm thấy học viên phù hợp với từ khóa "{searchTerm}".
          </div>
        ) : (
          <div className="border border-slate-100 rounded-2xl overflow-hidden divide-y divide-slate-100">
            {/* Header */}
            <div className="grid grid-cols-12 gap-3 p-4 bg-slate-50/50 text-xs font-bold text-slate-500 hidden md:grid">
              <div className="col-span-3">Học viên</div>
              <div className="col-span-3">Số điện thoại</div>
              <div className="col-span-2 text-center">Mức Tech</div>
              <div className="col-span-3">Tài khoản chuẩn bị</div>
              <div className="col-span-1 text-right">Chi tiết</div>
            </div>

            {/* List Rows */}
            {filteredResponses.map((response) => {
              const isExpanded = expandedResponseId === response.id;
              return (
                <div key={response.id} className="transition-all hover:bg-slate-50/20">
                  {/* Row Summary */}
                  <div 
                    onClick={() => toggleRow(response.id)}
                    className="grid grid-cols-1 md:grid-cols-12 gap-3 p-4 items-center cursor-pointer text-xs text-slate-700"
                  >
                    {/* Name */}
                    <div className="col-span-12 md:col-span-3 flex items-center space-x-2">
                      <div className="w-7 h-7 rounded-full bg-indigo-50 text-indigo-700 flex items-center justify-center font-bold text-xs uppercase">
                        {response.fullName.charAt(0)}
                      </div>
                      <div>
                        <span className="font-bold text-slate-800 block">{response.fullName}</span>
                        <span className="text-[10px] text-slate-400 md:hidden">{response.phoneNumber}</span>
                      </div>
                    </div>

                    {/* Phone Number (Hidden on mobile) */}
                    <div className="col-span-3 hidden md:block text-slate-600 font-medium truncate">
                      {response.phoneNumber}
                    </div>

                    {/* Tech Level */}
                    <div className="col-span-6 md:col-span-2 text-left md:text-center">
                      <span className="md:hidden font-semibold text-slate-400 mr-2">Khả năng Tech:</span>
                      <span className={`inline-block px-2.5 py-1 rounded-full font-bold text-[10px] ${
                        response.techLevel === 1 ? 'bg-amber-50 text-amber-700 border border-amber-100' :
                        response.techLevel === 2 ? 'bg-indigo-50 text-indigo-700 border border-indigo-100' :
                        'bg-emerald-50 text-emerald-700 border border-emerald-100'
                      }`}>
                        Mức {response.techLevel}
                      </span>
                    </div>

                    {/* Accounts (Google, Telegram, GitHub) */}
                    <div className="col-span-6 md:col-span-3 text-left">
                      <span className="md:hidden font-semibold text-slate-400 mr-2">Tài khoản:</span>
                      <div className="inline-flex flex-wrap gap-1">
                        {response.accounts.includes('google') && <span className="px-1.5 py-0.5 bg-red-50 text-red-600 rounded text-[9px] font-bold border border-red-100">G</span>}
                        {response.accounts.includes('telegram') && <span className="px-1.5 py-0.5 bg-sky-50 text-sky-600 rounded text-[9px] font-bold border border-sky-100">T</span>}
                        {response.accounts.includes('github') && <span className="px-1.5 py-0.5 bg-slate-50 text-slate-700 rounded text-[9px] font-bold border border-slate-200">Git</span>}
                        {response.accounts.length === 0 && <span className="text-slate-400 text-[10px]">Chưa có</span>}
                      </div>
                    </div>

                    {/* Expand Trigger */}
                    <div className="col-span-12 md:col-span-1 flex justify-between md:justify-end items-center mt-2 md:mt-0 pt-2 md:pt-0 border-t border-slate-100 md:border-none">
                      <span className="md:hidden font-bold text-slate-400">Xem nội dung</span>
                      <button className="p-1 text-slate-400 hover:text-slate-600">
                        {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                      </button>
                    </div>
                  </div>

                  {/* Expanded Content Details */}
                  {isExpanded && (
                    <div className="p-5 bg-slate-50/50 border-t border-slate-100 text-xs text-slate-700 space-y-4">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {/* Left column: Hardware & English & Timestamp */}
                        <div className="space-y-2 bg-white p-4 rounded-xl border border-slate-100">
                          <h4 className="font-bold text-slate-800 border-b border-slate-100 pb-1.5">Chi tiết Kỹ thuật</h4>
                          <p>
                            <span className="font-semibold text-slate-500 mr-1">Thiết bị:</span>
                            <span className="font-medium text-slate-800 capitalize">{response.devices.join(', ')}</span>
                          </p>
                          <p>
                            <span className="font-semibold text-slate-500 mr-1">Tiếng Anh:</span>
                            <span className="font-medium text-slate-800">
                              {response.englishDifficulty === 'none' ? 'Không lo ngại' :
                               response.englishDifficulty === 'some' ? 'Hơi khó khăn' : 'Rất khó khăn'}
                            </span>
                          </p>
                          <p>
                            <span className="font-semibold text-slate-500 mr-1">Thời gian gửi:</span>
                            <span className="text-slate-500 font-mono">{new Date(response.timestamp).toLocaleString('vi-VN')}</span>
                          </p>
                        </div>

                        {/* Right column: AI Tools Familiarity status */}
                        <div className="space-y-2 bg-white p-4 rounded-xl border border-slate-100">
                          <h4 className="font-bold text-slate-800 border-b border-slate-100 pb-1.5">Quen thuộc Công cụ AI</h4>
                          <div className="grid grid-cols-2 gap-2">
                            {Object.entries(response.aiTools).map(([tool, lvl]) => (
                              <div key={tool} className="flex justify-between items-center border-b border-slate-50 pb-1">
                                <span className="font-semibold text-slate-500 capitalize">{tool}:</span>
                                <span className={`font-bold px-2 py-0.5 rounded text-[10px] ${
                                  lvl === 'never' ? 'bg-slate-100 text-slate-500' :
                                  lvl === 'basic' ? 'bg-blue-50 text-blue-600' :
                                  'bg-emerald-50 text-emerald-600'
                                }`}>
                                  {lvl === 'never' ? 'Chưa từng' : lvl === 'basic' ? 'Biết qua' : 'Thường xuyên'}
                                </span>
                              </div>
                            ))}
                          </div>
                        </div>
                      </div>

                      {/* Full Expectations feedback text block */}
                      <div className="bg-white p-4 rounded-xl border border-slate-100 space-y-2">
                        <h4 className="font-bold text-slate-800 border-b border-slate-100 pb-1.5">Kỳ vọng & Nhu cầu thực tế</h4>
                        <p className="text-slate-600 leading-relaxed text-xs italic">
                          "{response.expectations}"
                        </p>
                      </div>

                      {/* Row actions (Delete individual response) */}
                      <div className="flex justify-end pt-1">
                        <button
                          id={`delete_response_btn_${response.id}`}
                          onClick={(e) => {
                            e.stopPropagation();
                            if (confirm(`Bạn có chắc muốn xóa phản hồi của học viên "${response.fullName}" khỏi cơ sở dữ liệu?`)) {
                              onDeleteResponse(response.id);
                            }
                          }}
                          className="px-3 py-1 bg-rose-50 hover:bg-rose-100 border border-rose-100 text-rose-600 font-bold rounded-lg text-[10px] transition-all flex items-center space-x-1 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          <span>Xóa học viên này</span>
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
