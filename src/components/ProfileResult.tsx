import { useState, useEffect } from 'react';
import { SurveyResponse, StudentProfile } from '../types';
import { getStudentProfile } from '../profileHelper';
import { motion } from 'motion/react';
import { 
  CheckCircle, 
  Sparkles, 
  BookOpen, 
  Award, 
  ArrowLeft, 
  Printer, 
  CheckSquare, 
  Square,
  ArrowRight
} from 'lucide-react';

interface ProfileResultProps {
  response: Omit<SurveyResponse, 'id' | 'timestamp'>;
  onReset: () => void;
  emailSendResult?: { success: boolean; reason?: string } | null;
}

export default function ProfileResult({ response, onReset, emailSendResult }: ProfileResultProps) {
  const profile = getStudentProfile(response);
  
  // Interactive checklist state
  const [checkedTasks, setCheckedTasks] = useState<Record<number, boolean>>({});

  useEffect(() => {
    // Scroll to top on load
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const toggleTask = (index: number) => {
    setCheckedTasks(prev => ({
      ...prev,
      [index]: !prev[index]
    }));
  };

  const totalTasks = profile.recommendations.length;
  const completedTasks = Object.values(checkedTasks).filter(Boolean).length;
  const progressPercent = Math.round((completedTasks / totalTasks) * 100);

  const handlePrint = () => {
    window.print();
  };

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-8 print:p-0"
    >
      {/* Banner Thành Công */}
      <div className="bg-emerald-50 border border-emerald-100 rounded-3xl p-6 flex flex-col md:flex-row items-center md:items-start space-y-4 md:space-y-0 md:space-x-5 shadow-sm print:hidden">
        <div className="p-3 bg-emerald-500 rounded-2xl text-white flex-shrink-0 animate-bounce">
          <CheckCircle className="w-8 h-8" />
        </div>
        <div className="text-center md:text-left flex-1">
          <h3 className="text-lg font-bold text-emerald-950">Gửi Khảo Sát Thành Công!</h3>
          <p className="text-sm text-emerald-800 leading-relaxed mt-1">
            Cảm ơn bạn, <span className="font-semibold text-emerald-950">{response.fullName}</span>. Ý kiến của bạn đã được ghi nhận thành công và chuyển tới Ban tổ chức lớp học. Dưới đây là Hồ sơ AI ước tính dựa trên câu trả lời của bạn.
          </p>

          {/* Email status indicator */}
          {emailSendResult && (
            <div className={`mt-3 p-3 rounded-xl border text-xs font-semibold flex items-start space-x-2 ${
              emailSendResult.success 
                ? 'bg-emerald-100/50 border-emerald-200 text-emerald-800' 
                : 'bg-amber-50 border-amber-200 text-amber-800'
            }`}>
              <span className="mt-0.5">{emailSendResult.success ? '📨' : '⚠️'}</span>
              <div>
                <strong className="block">{emailSendResult.success ? 'Đã gửi email thành công!' : 'Chưa gửi được email thông báo'}</strong>
                <span className="font-medium text-slate-600 block mt-0.5">
                  {emailSendResult.success 
                    ? 'Bản sao phiếu khảo sát của học viên đã được tự động gửi về địa chỉ hòm thư BTC.' 
                    : `Lý do: ${emailSendResult.reason || 'Lỗi kết nối SMTP máy chủ.'}`}
                </span>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Profile Card */}
      <div className="bg-white rounded-3xl border border-slate-100 shadow-md overflow-hidden relative print:border-none print:shadow-none">
        {/* Top Decorative gradient banner */}
        <div className="h-4 bg-gradient-to-r from-indigo-500 via-violet-500 to-emerald-500" />
        
        <div className="p-6 md:p-8 space-y-8">
          <div className="flex flex-col md:flex-row md:justify-between md:items-start gap-4 pb-6 border-b border-slate-100">
            <div>
              <div className="flex items-center space-x-2 text-indigo-600 mb-1">
                <Sparkles className="w-5 h-5" />
                <span className="text-xs font-bold uppercase tracking-wider">Hồ Sơ AI Cá Nhân</span>
              </div>
              <h2 className="text-2xl md:text-3xl font-extrabold text-slate-800">{profile.title}</h2>
              <span className="inline-block mt-2 px-3 py-1 bg-indigo-50 text-indigo-700 text-xs font-bold rounded-full">
                {profile.levelName}
              </span>
            </div>

            <div className="flex space-x-2 print:hidden">
              <button
                id="print_profile_btn"
                onClick={handlePrint}
                className="p-3 bg-slate-50 hover:bg-slate-100 border border-slate-200 text-slate-600 rounded-xl transition-all cursor-pointer flex items-center space-x-1.5 text-xs font-semibold"
                title="In hồ sơ hoặc lưu PDF"
              >
                <Printer className="w-4 h-4" />
                <span className="hidden sm:inline">In hồ sơ / PDF</span>
              </button>
            </div>
          </div>

          {/* Description */}
          <div className="space-y-4">
            <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider flex items-center space-x-1.5">
              <BookOpen className="w-4 h-4 text-slate-400" />
              <span>Đặc điểm cá nhân</span>
            </h4>
            <p className="text-slate-600 leading-relaxed text-sm md:text-base">
              {profile.description}
            </p>

            {/* Badges */}
            <div className="flex flex-wrap gap-2 pt-2">
              {profile.badges.map((badge, idx) => (
                <div 
                  key={idx}
                  className="px-3 py-1.5 bg-gradient-to-r from-slate-50 to-slate-100 text-slate-700 text-xs font-medium rounded-xl border border-slate-150 flex items-center space-x-1"
                >
                  <Award className="w-3.5 h-3.5 text-indigo-500" />
                  <span>{badge}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Checklist / Recommendations */}
          <div className="bg-slate-50/50 rounded-2xl border border-slate-100 p-5 md:p-6 space-y-6">
            <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-3">
              <div>
                <h4 className="text-sm font-bold text-slate-800">Lộ trình chuẩn bị trước giờ học</h4>
                <p className="text-xs text-slate-500 mt-0.5">Lớp học sẽ đạt hiệu quả 200% nếu bạn hoàn thành các bước dưới đây:</p>
              </div>
              
              {/* Circular or bar progress */}
              <div className="flex items-center space-x-3 bg-white border border-slate-100 px-3 py-1.5 rounded-xl print:hidden">
                <div className="text-right">
                  <div className="text-xs font-bold text-slate-700">{progressPercent}% Hoàn thành</div>
                  <div className="text-[10px] text-slate-400 font-medium">{completedTasks}/{totalTasks} nhiệm vụ</div>
                </div>
                <div className="w-10 h-1.5 bg-slate-100 rounded-full overflow-hidden">
                  <div 
                    className="h-full bg-emerald-500 transition-all duration-300" 
                    style={{ width: `${progressPercent}%` }}
                  />
                </div>
              </div>
            </div>

            {/* Recommendations checklist */}
            <div className="space-y-3">
              {profile.recommendations.map((recommendation, idx) => {
                const isChecked = !!checkedTasks[idx];
                return (
                  <button
                    key={idx}
                    id={`prep_task_btn_${idx}`}
                    type="button"
                    onClick={() => toggleTask(idx)}
                    className={`w-full text-left p-4 rounded-xl border transition-all flex items-start space-x-3 cursor-pointer ${
                      isChecked 
                        ? 'bg-emerald-50/30 border-emerald-200 text-slate-600' 
                        : 'bg-white border-slate-200 hover:border-slate-300 text-slate-700 shadow-xs'
                    }`}
                  >
                    <div className="mt-0.5 flex-shrink-0">
                      {isChecked ? (
                        <CheckSquare className="w-5 h-5 text-emerald-600" />
                      ) : (
                        <Square className="w-5 h-5 text-slate-400 hover:text-slate-500" />
                      )}
                    </div>
                    <div className="flex-1">
                      <p className={`text-sm ${isChecked ? 'line-through text-slate-400' : 'font-medium'}`}>
                        {recommendation}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Nút quay lại */}
      <div className="flex justify-center print:hidden">
        <button
          id="retake_survey_btn"
          onClick={onReset}
          className="px-6 py-2.5 bg-slate-50 hover:bg-slate-150 border border-slate-200 text-slate-600 font-semibold rounded-xl text-sm transition-all cursor-pointer flex items-center space-x-2"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Làm lại khảo sát</span>
        </button>
      </div>
    </motion.div>
  );
}
