import { useState, useEffect } from 'react';
import { SurveyResponse } from './types';
import SurveyForm from './components/SurveyForm';
import ProfileResult from './components/ProfileResult';
import DashboardView from './components/DashboardView';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Sparkles, 
  Flame, 
  GraduationCap, 
  Clock, 
  ShieldCheck,
  HelpCircle
} from 'lucide-react';

export default function App() {
  const [responses, setResponses] = useState<SurveyResponse[]>([]);
  const [activeTab, setActiveTab] = useState<'survey' | 'dashboard'>('survey');
  const [currentSubmission, setCurrentSubmission] = useState<SurveyResponse | null>(null);
  const [emailSendResult, setEmailSendResult] = useState<{ success: boolean; reason?: string } | null>(null);
  const [smtpConfigured, setSmtpConfigured] = useState(false);
  const [smtpInfo, setSmtpInfo] = useState<any>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Load responses on mount from backend API
  const loadResponses = async () => {
    const stored = localStorage.getItem('ai_course_survey_responses');
    let localList: SurveyResponse[] = [];
    if (stored) {
      try {
        localList = JSON.parse(stored);
      } catch (err) {
        console.error("Lỗi parse LocalStorage:", err);
      }
    }

    try {
      const res = await fetch('/api/surveys');
      if (res.ok) {
        const data = await res.json();
        setSmtpConfigured(data.smtpConfigured);
        setSmtpInfo(data.smtpInfo);

        const backendList: SurveyResponse[] = data.responses || [];
        const mergedMap = new Map<string, SurveyResponse>();
        
        // Add local responses first
        localList.forEach(r => mergedMap.set(r.id, r));
        // Add/Overwrite with backend responses
        backendList.forEach(r => mergedMap.set(r.id, r));

        const mergedList = Array.from(mergedMap.values()).sort((a, b) => 
          new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
        );

        setResponses(mergedList);
        localStorage.setItem('ai_course_survey_responses', JSON.stringify(mergedList));
      } else {
        setResponses(localList);
      }
    } catch (e) {
      console.error("Lỗi đọc dữ liệu từ backend API, sử dụng LocalStorage:", e);
      setResponses(localList);
    }
  };

  useEffect(() => {
    loadResponses();
  }, []);

  const handleFormSubmit = async (data: Omit<SurveyResponse, 'id' | 'timestamp'>) => {
    setIsSubmitting(true);
    setEmailSendResult(null);

    const newId = `resp-${Date.now()}-${Math.random().toString(36).substring(2, 9)}`;
    const newResponse: SurveyResponse = {
      ...data,
      id: newId,
      timestamp: new Date().toISOString()
    };

    // Save locally first for instant visual feedback and 100% offline persistence
    const updated = [newResponse, ...responses];
    setResponses(updated);
    localStorage.setItem('ai_course_survey_responses', JSON.stringify(updated));
    setCurrentSubmission(newResponse);

    try {
      const res = await fetch('/api/surveys', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newResponse),
      });
      if (res.ok) {
        const result = await res.json();
        setEmailSendResult(result.emailResult || { success: false, reason: "Không nhận được trạng thái gửi từ máy chủ." });
        loadResponses();
      } else {
        throw new Error("Máy chủ phản hồi lỗi.");
      }
    } catch (e: any) {
      console.error("Lỗi gửi khảo sát lên server, đang chạy ở chế độ offline máy khách:", e);
      setEmailSendResult({ 
        success: false, 
        reason: "Không kết nối được server. Đã lưu kết quả an toàn trên máy khách (LocalStorage)." 
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleAddSeedData = async (seedData: SurveyResponse[]) => {
    try {
      const res = await fetch('/api/surveys/seed', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ seed: seedData }),
      });
      if (res.ok) {
        loadResponses();
      }
    } catch (e) {
      console.error("Lỗi gửi dữ liệu mẫu lên server:", e);
    }
  };

  const handleClearAll = async () => {
    try {
      const res = await fetch('/api/surveys/clear', { method: 'POST' });
      if (res.ok) {
        setResponses([]);
        localStorage.removeItem('ai_course_survey_responses');
        setCurrentSubmission(null);
      }
    } catch (e) {
      console.error("Lỗi xóa dữ liệu trên server:", e);
      setResponses([]);
      localStorage.removeItem('ai_course_survey_responses');
      setCurrentSubmission(null);
    }
  };

  const handleDeleteResponse = async (id: string) => {
    try {
      const res = await fetch(`/api/surveys/${id}`, { method: 'DELETE' });
      if (res.ok) {
        loadResponses();
        if (currentSubmission?.id === id) {
          setCurrentSubmission(null);
        }
      }
    } catch (e) {
      console.error("Lỗi xóa phản hồi cá nhân:", e);
      const updated = responses.filter(r => r.id !== id);
      setResponses(updated);
      localStorage.setItem('ai_course_survey_responses', JSON.stringify(updated));
      if (currentSubmission?.id === id) {
        setCurrentSubmission(null);
      }
    }
  };

  const handleResetSurvey = () => {
    setCurrentSubmission(null);
    setEmailSendResult(null);
    setActiveTab('survey');
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 font-sans flex flex-col antialiased">
      {/* Background ambient mesh gradients */}
      <div className="absolute top-0 left-0 right-0 h-96 bg-gradient-to-b from-indigo-50/70 via-slate-50/10 to-transparent pointer-events-none -z-10" />
      
      {/* Container */}
      <main className="flex-1 w-full max-w-4xl mx-auto px-4 py-8 md:py-12 space-y-8">
        
        {/* Header Section */}
        <header className="text-center space-y-4">
          <div className="inline-flex items-center space-x-2 px-3 py-1 bg-indigo-50 border border-indigo-100 rounded-full text-indigo-700 text-xs font-bold uppercase tracking-wider">
            <Flame className="w-3.5 h-3.5 text-indigo-600 fill-indigo-600 animate-pulse" />
            <span>Đồng Hành Cùng Mentor AI</span>
          </div>

          <div className="space-y-1.5">
            <h1 className="text-2xl md:text-3.5xl font-extrabold tracking-tight text-slate-900 leading-tight">
              BẠN ĐANG Ở ĐÂU TRÊN <br className="hidden sm:inline" />
              <span className="bg-gradient-to-r from-indigo-600 via-violet-600 to-fuchsia-600 bg-clip-text text-transparent">
                BẢN ĐỒ NĂNG LỰC AI?
              </span>
            </h1>
            <p className="text-xs md:text-sm text-slate-500 max-w-xl mx-auto font-medium">
              Làm thử trắc nghiệm nhanh 3 phút để khám phá "Hệ nhân vật" và nhận lộ trình nâng cấp năng lực thực tế.
            </p>
          </div>

          {/* Curiosity Teaser Deck */}
          <div className="max-w-2xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-3 pt-2">
            {[
              { 
                class: "🧭 Tân Binh Khám Phá", 
                badge: "Level 1", 
                borderColor: "hover:border-indigo-300", 
                textColor: "text-indigo-600 bg-indigo-50/50" 
              },
              { 
                class: "⚔️ Chiến Binh Thực Chiến", 
                badge: "Level 2", 
                borderColor: "hover:border-emerald-300", 
                textColor: "text-emerald-700 bg-emerald-50/50" 
              },
              { 
                class: "🧙‍♂️ Pháp Sư Tự Động Hóa", 
                badge: "Level 3", 
                borderColor: "hover:border-amber-300", 
                textColor: "text-amber-700 bg-amber-50/50" 
              }
            ].map((item, idx) => (
              <div 
                key={idx}
                className={`p-3 bg-white rounded-2xl border border-slate-100 shadow-2xs text-left flex flex-col justify-between transition-all duration-300 transform hover:-translate-y-0.5 ${item.borderColor}`}
              >
                <div className="flex justify-between items-center mb-1">
                  <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${item.textColor}`}>
                    {item.badge}
                  </span>
                  <span className="text-slate-300 text-xs font-mono font-bold">??</span>
                </div>
                <h4 className="text-xs font-bold text-slate-700 line-clamp-1">{item.class}</h4>
                <p className="text-[10px] text-slate-400 mt-1 leading-normal">
                  Điểm số AI Index sẽ mở khóa bộ kỹ năng của nhóm này.
                </p>
              </div>
            ))}
          </div>
        </header>

        {/* Dynamic Display Area based on submissions */}
        <div className="relative">
          <AnimatePresence mode="wait">
            {activeTab === 'survey' ? (
              currentSubmission ? (
                <motion.div
                  key="result"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.2 }}
                >
                  <ProfileResult 
                    response={currentSubmission} 
                    onReset={handleResetSurvey} 
                    emailSendResult={emailSendResult}
                  />
                </motion.div>
              ) : (
                <motion.div
                  key="survey-form"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.2 }}
                >
                  <SurveyForm onSubmit={handleFormSubmit} isSubmitting={isSubmitting} />
                </motion.div>
              )
            ) : (
              <motion.div
                key="dashboard-view"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.2 }}
              >
                <div className="mb-4 flex justify-between items-center bg-indigo-50 border border-indigo-100 p-3 rounded-xl">
                  <p className="text-xs text-indigo-800 font-semibold">
                    🔑 Chế độ giảng viên (Thống kê và quản lý thực tế lớp học)
                  </p>
                  <button 
                    onClick={() => setActiveTab('survey')}
                    className="text-xs font-bold text-indigo-700 hover:underline px-3 py-1 bg-white border border-indigo-200 rounded-lg cursor-pointer"
                  >
                    Quay lại trang khảo sát
                  </button>
                </div>
                <DashboardView 
                  responses={responses} 
                  onClearAll={handleClearAll}
                  onDeleteResponse={handleDeleteResponse}
                  smtpInfo={smtpInfo}
                />
              </motion.div>
            )}
          </AnimatePresence>
        </div>

      </main>

      {/* Footer */}
      <footer className="w-full bg-white border-t border-slate-100 py-6 mt-12 text-center text-xs text-slate-400 print:hidden">
        <div className="max-w-4xl mx-auto px-4 space-y-1.5">
          <div className="flex items-center justify-center space-x-1.5 font-bold text-slate-500">
            <GraduationCap className="w-4 h-4 text-indigo-500" />
            <span>AI Thực Tế Cho Người Mới – Đồng hành từ những click chuột đầu tiên</span>
          </div>
          <p>© 2026 Ban Tổ Chức Training Program. Mọi thông tin phản hồi đều được bảo mật tuyệt đối.</p>
          <div className="pt-2">
            <button 
              onClick={() => setActiveTab(activeTab === 'dashboard' ? 'survey' : 'dashboard')}
              className="text-slate-400 hover:text-indigo-600 transition-colors text-[11px] font-semibold flex items-center space-x-1 mx-auto bg-slate-50 border border-slate-100 hover:border-indigo-100 hover:bg-indigo-50/30 px-2.5 py-1 rounded-md cursor-pointer"
            >
              <span>⚙️ Dashboard Giảng viên ({responses.length} khảo sát)</span>
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
}
