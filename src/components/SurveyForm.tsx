import React, { useState } from 'react';
import { SurveyResponse, FamiliarityLevel } from '../types';
import { motion, AnimatePresence } from 'motion/react';
import { 
  User, 
  Phone, 
  Laptop, 
  Cpu, 
  CheckCircle, 
  FileText, 
  Sparkles,
  ArrowRight,
  ArrowLeft,
  Plus,
  HelpCircle,
  Award
} from 'lucide-react';

interface SurveyFormProps {
  onSubmit: (data: Omit<SurveyResponse, 'id' | 'timestamp'>) => void;
  isSubmitting?: boolean;
}

export default function SurveyForm({ onSubmit, isSubmitting = false }: SurveyFormProps) {
  const [currentStep, setCurrentStep] = useState(1);
  const [fullName, setFullName] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [selectedDevices, setSelectedDevices] = useState<string[]>([]);
  const [aiTools, setAiTools] = useState<SurveyResponse['aiTools']>({
    chatgpt: 'never',
    gemini: 'never',
    claude: 'never',
    copilot: 'never'
  });
  const [selectedAccounts, setSelectedAccounts] = useState<string[]>([]);
  const [techLevel, setTechLevel] = useState<1 | 2 | 3 | null>(null);
  const [englishDifficulty, setEnglishDifficulty] = useState<SurveyResponse['englishDifficulty'] | null>(null);
  const [expectations, setExpectations] = useState('');
  
  // Validation Errors
  const [errors, setErrors] = useState<Record<string, string>>({});

  const toggleDevice = (device: string) => {
    setSelectedDevices(prev => 
      prev.includes(device) ? prev.filter(d => d !== device) : [...prev, device]
    );
    if (errors.devices) {
      setErrors(prev => { const { devices, ...r } = prev; return r; });
    }
  };

  const toggleAccount = (account: string) => {
    setSelectedAccounts(prev => 
      prev.includes(account) ? prev.filter(a => a !== account) : [...prev, account]
    );
  };

  const setToolFamiliarity = (tool: keyof SurveyResponse['aiTools'], level: FamiliarityLevel) => {
    setAiTools(prev => ({ ...prev, [tool]: level }));
  };

  // Clickable templates for quick fill in expectations
  const expectationTemplates = [
    "Tôi muốn học cách dùng AI để tự động hóa viết email và báo cáo định kỳ.",
    "Mong muốn ứng dụng AI vào Google Sheets/Excel để xử lý dữ liệu thông minh.",
    "Tôi hy vọng xây dựng được chatbot tự động hỗ trợ chăm sóc khách hàng.",
    "Tôi muốn học tư duy viết Prompt tối ưu để tiết kiệm 2 giờ làm việc mỗi ngày."
  ];

  const handleTemplateClick = (template: string) => {
    setExpectations(prev => {
      const trimmed = prev.trim();
      if (!trimmed) return template;
      if (trimmed.endsWith('.') || trimmed.endsWith('!')) {
        return `${trimmed} ${template}`;
      }
      return `${trimmed}. ${template}`;
    });
  };

  // Step-by-step validation
  const validateStep = (step: number): boolean => {
    const newErrors: Record<string, string> = {};
    if (step === 1) {
      if (!fullName.trim()) newErrors.fullName = "Hãy cho Mentor biết tên đầy đủ của bạn nhé!";
      if (!phoneNumber.trim()) {
        newErrors.phoneNumber = "Hãy điền số điện thoại của bạn nhé!";
      } else if (!/^[0-9+\s().-]{8,20}$/.test(phoneNumber.trim())) {
        newErrors.phoneNumber = "Số điện thoại có vẻ không hợp lệ, bạn kiểm tra lại nhé!";
      }
      if (selectedDevices.length === 0) newErrors.devices = "Vui lòng chọn thiết bị bạn sẽ dùng để thực hành.";
    }
    if (step === 3) {
      if (!techLevel) newErrors.techLevel = "Đừng ngại, hãy chọn một mô tả phù hợp nhất với bản thân!";
      if (!englishDifficulty) newErrors.englishDifficulty = "Hãy chọn mức độ tiếng Anh hiện tại để Mentor biết đường hỗ trợ.";
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return false;
    }
    setErrors({});
    return true;
  };

  const handleNextStep = () => {
    if (validateStep(currentStep)) {
      setCurrentStep(prev => prev + 1);
    }
  };

  const handlePrevStep = () => {
    setCurrentStep(prev => prev - 1);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateStep(3)) {
      setCurrentStep(3);
      return;
    }
    if (!validateStep(1)) {
      setCurrentStep(1);
      return;
    }

    onSubmit({
      fullName,
      phoneNumber,
      devices: selectedDevices,
      aiTools,
      accounts: selectedAccounts,
      techLevel: techLevel as 1 | 2 | 3,
      englishDifficulty: englishDifficulty!,
      expectations: expectations.trim() || "Tôi mong muốn tìm hiểu các ứng dụng thực tiễn của AI."
    });
  };

  // Progress percentage
  const progressPercent = (currentStep / 4) * 100;

  return (
    <div className="bg-slate-50/50 rounded-3xl border border-slate-100 p-4 md:p-8 shadow-xs max-w-3xl mx-auto">
      {/* Game Progress Bar & EXP Counter */}
      <div className="mb-8">
        <div className="flex justify-between items-center text-xs text-slate-500 font-bold uppercase tracking-wider mb-2">
          <span className="flex items-center space-x-1 text-indigo-600">
            <Sparkles className="w-4 h-4 animate-spin-slow" />
            <span>Chặng: {currentStep} trên 4</span>
          </span>
          <span>Tích lũy hoàn thành: {Math.round(progressPercent)}%</span>
        </div>
        <div className="w-full bg-slate-200/60 h-2.5 rounded-full overflow-hidden">
          <motion.div 
            initial={{ width: '25%' }}
            animate={{ width: `${progressPercent}%` }}
            transition={{ duration: 0.3, ease: "easeOut" }}
            className="h-full bg-gradient-to-r from-indigo-500 via-violet-500 to-fuchsia-500 rounded-full"
          />
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <AnimatePresence mode="wait">
          {currentStep === 1 && (
            <motion.div
              key="step1"
              initial={{ opacity: 0, x: 15 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -15 }}
              transition={{ duration: 0.2 }}
              className="space-y-6"
            >
              {/* Mentor Quote */}
              <div className="bg-indigo-50/60 border border-indigo-100/80 rounded-2xl p-3 flex items-center space-x-2.5 text-xs text-indigo-900">
                <span className="text-lg">👨‍🏫</span>
                <p className="font-medium">
                  <strong>Mentor:</strong> "Chào bạn! Hãy giới thiệu tên và thiết bị để chúng ta bắt đầu chuẩn bị công cụ thực chiến phù hợp nhất nhé!"
                </p>
              </div>

              {/* Step 1 Fields */}
              <div className="bg-white rounded-2xl border border-slate-100 p-6 shadow-xs space-y-6">
                {/* Full name */}
                <div id="error-anchor-fullName">
                  <label className="block text-sm font-bold text-slate-800 mb-2 flex items-center">
                    <User className="w-4 h-4 text-indigo-500 mr-2" />
                    1. Bạn tên là gì thế? <span className="text-rose-500 ml-1">*</span>
                  </label>
                  <input
                    id="student_name_input"
                    type="text"
                    placeholder="Ví dụ: Nguyễn Văn Hải"
                    value={fullName}
                    onChange={(e) => {
                      setFullName(e.target.value);
                      if (errors.fullName) setErrors(prev => { const { fullName, ...r } = prev; return r; });
                    }}
                    className={`w-full px-4 py-3 bg-slate-50 border ${errors.fullName ? 'border-rose-400 focus:ring-rose-200' : 'border-slate-200 focus:ring-indigo-100'} rounded-xl focus:bg-white focus:outline-none focus:ring-4 focus:border-indigo-500 transition-all text-slate-800 font-medium placeholder:text-slate-400 text-sm`}
                  />
                  {errors.fullName && (
                    <p className="mt-1.5 text-xs text-rose-500 font-semibold">{errors.fullName}</p>
                  )}
                </div>

                {/* Phone Number */}
                <div id="error-anchor-phoneNumber">
                  <label className="block text-sm font-bold text-slate-800 mb-2 flex items-center">
                    <Phone className="w-4 h-4 text-indigo-500 mr-2" />
                    2. Số điện thoại của bạn là gì? <span className="text-rose-500 ml-1">*</span>
                  </label>
                  <input
                    id="student_phone_input"
                    type="tel"
                    placeholder="Ví dụ: 0912345678"
                    value={phoneNumber}
                    onChange={(e) => {
                      setPhoneNumber(e.target.value);
                      if (errors.phoneNumber) setErrors(prev => { const { phoneNumber, ...r } = prev; return r; });
                    }}
                    className={`w-full px-4 py-3 bg-slate-50 border ${errors.phoneNumber ? 'border-rose-400 focus:ring-rose-200' : 'border-slate-200 focus:ring-indigo-100'} rounded-xl focus:bg-white focus:outline-none focus:ring-4 focus:border-indigo-500 transition-all text-slate-800 font-medium placeholder:text-slate-400 text-sm`}
                  />
                  {errors.phoneNumber && (
                    <p className="mt-1.5 text-xs text-rose-500 font-semibold">{errors.phoneNumber}</p>
                  )}
                </div>

                {/* Devices */}
                <div id="error-anchor-devices">
                  <label className="block text-sm font-bold text-slate-800 mb-1 flex items-center">
                    <Laptop className="w-4 h-4 text-indigo-500 mr-2" />
                    3. Thiết bị học tập bạn mang theo lớp học gồm những gì? <span className="text-rose-500 ml-1">*</span>
                  </label>
                  <p className="text-xs text-slate-400 mb-3">Có thể chọn nhiều mục. Nên chuẩn bị Laptop có kết nối mạng ổn định.</p>
                  
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                    {[
                      { id: 'windows', icon: '💻', name: 'Laptop Windows', desc: 'Hỗ trợ phần lớn phần mềm' },
                      { id: 'mac', icon: '🍏', name: 'MacBook (MacOS)', desc: 'Cực kỳ tối ưu, mượt mà' },
                      { id: 'pc', icon: '🖥️', name: 'Máy tính bảng / Điện thoại', desc: 'Công cụ tra cứu bổ trợ' }
                    ].map((item) => {
                      const isSelected = selectedDevices.includes(item.id);
                      return (
                        <button
                          key={item.id}
                          id={`device_btn_${item.id}`}
                          type="button"
                          onClick={() => toggleDevice(item.id)}
                          className={`flex flex-col p-4 rounded-xl border text-left transition-all h-full cursor-pointer ${
                            isSelected 
                              ? 'border-indigo-500 bg-indigo-50/20 text-indigo-950 shadow-sm ring-1 ring-indigo-500' 
                              : 'border-slate-200 hover:border-slate-300 bg-white text-slate-700'
                          }`}
                        >
                          <div className="flex items-center justify-between w-full mb-1">
                            <span className="text-sm font-bold flex items-center space-x-1.5">
                              <span>{item.icon}</span>
                              <span>{item.name}</span>
                            </span>
                            {isSelected ? (
                              <div className="w-5 h-5 rounded-full bg-indigo-600 flex items-center justify-center text-white">
                                <CheckCircle className="w-3.5 h-3.5" />
                              </div>
                            ) : (
                              <div className="w-5 h-5 rounded-full border border-slate-300 bg-slate-50" />
                            )}
                          </div>
                          <span className="text-xs text-slate-400 mt-1 leading-relaxed">{item.desc}</span>
                        </button>
                      );
                    })}
                  </div>
                  {errors.devices && (
                    <p className="mt-1.5 text-xs text-rose-500 font-semibold">{errors.devices}</p>
                  )}
                </div>
              </div>
            </motion.div>
          )}

          {currentStep === 2 && (
            <motion.div
              key="step2"
              initial={{ opacity: 0, x: 15 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -15 }}
              transition={{ duration: 0.2 }}
              className="space-y-6"
            >
              {/* Mentor Quote */}
              <div className="bg-emerald-50/60 border border-emerald-100/80 rounded-2xl p-3 flex items-center space-x-2.5 text-xs text-emerald-900">
                <span className="text-lg">👨‍🏫</span>
                <p className="font-medium">
                  <strong>Mentor:</strong> "Tuyệt vời! Bạn đã bao giờ trải nghiệm những người bạn đồng hành AI siêu việt này chưa?"
                </p>
              </div>

              {/* Step 2 Fields */}
              <div className="bg-white rounded-2xl border border-slate-100 p-6 shadow-xs space-y-6">
                <div>
                  <label className="block text-sm font-bold text-slate-800 mb-1">
                    4. Mức độ quen thuộc của bạn với các công cụ AI hiện nay?
                  </label>
                  <p className="text-xs text-slate-400 mb-4">(Click chọn mức độ phù hợp nhất cho từng công cụ dưới đây)</p>

                  <div className="space-y-4">
                    {[
                      { id: 'chatgpt', name: 'ChatGPT (OpenAI)', logo: '💬', desc: 'Trợ lý thông minh viết lách, giải đáp ý tưởng' },
                      { id: 'gemini', name: 'Gemini (Google)', logo: '✨', desc: 'Phân tích dữ liệu, tích hợp các công cụ Google' },
                      { id: 'claude', name: 'Claude (Anthropic)', logo: '🧠', desc: 'Văn phong tự nhiên, lập luận logic và code xuất sắc' },
                      { id: 'copilot', name: 'Copilot (Microsoft)', logo: '🚀', desc: 'Duyệt web trực quan, hỗ trợ tác vụ Office tiện lợi' }
                    ].map((tool) => (
                      <div key={tool.id} className="p-4 rounded-xl border border-slate-100 bg-slate-50/50 flex flex-col md:flex-row justify-between items-start md:items-center gap-3">
                        <div>
                          <div className="flex items-center space-x-2">
                            <span className="text-lg">{tool.logo}</span>
                            <h4 className="font-bold text-slate-800 text-sm">{tool.name}</h4>
                          </div>
                          <p className="text-xs text-slate-400 ml-7">{tool.desc}</p>
                        </div>

                        <div className="flex items-center bg-white border border-slate-200 rounded-lg p-1 w-full md:w-auto">
                          {[
                            { value: 'never', label: 'Chưa từng' },
                            { value: 'basic', label: 'Biết qua' },
                            { value: 'frequent', label: 'Dùng thường' }
                          ].map((lvl) => {
                            const isSelected = aiTools[tool.id as keyof SurveyResponse['aiTools']] === lvl.value;
                            let activeStyles = '';
                            if (lvl.value === 'never') activeStyles = 'bg-slate-100 text-slate-700 font-medium';
                            if (lvl.value === 'basic') activeStyles = 'bg-indigo-50 text-indigo-700 font-bold border border-indigo-200';
                            if (lvl.value === 'frequent') activeStyles = 'bg-emerald-50 text-emerald-700 font-bold border border-emerald-200';

                            return (
                              <button
                                key={lvl.value}
                                id={`ai_tool_${tool.id}_${lvl.value}`}
                                type="button"
                                onClick={() => setToolFamiliarity(tool.id as keyof SurveyResponse['aiTools'], lvl.value as FamiliarityLevel)}
                                className={`flex-1 md:flex-initial text-xs px-3 py-1.5 rounded-md text-center transition-all cursor-pointer ${
                                  isSelected 
                                    ? activeStyles 
                                    : 'text-slate-400 hover:text-slate-700 font-medium'
                                }`}
                              >
                                {lvl.label}
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </motion.div>
          )}

          {currentStep === 3 && (
            <motion.div
              key="step3"
              initial={{ opacity: 0, x: 15 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -15 }}
              transition={{ duration: 0.2 }}
              className="space-y-6"
            >
              {/* Mentor Quote */}
              <div className="bg-amber-50/60 border border-amber-100/80 rounded-2xl p-3 flex items-center space-x-2.5 text-xs text-amber-900">
                <span className="text-lg">👨‍🏫</span>
                <p className="font-medium">
                  <strong>Mentor:</strong> "Đừng lo lắng về kinh nghiệm công nghệ hay tiếng Anh nhé. Hãy chọn mức độ tự tin hiện tại để mình tinh chỉnh bài học phù hợp nhất!"
                </p>
              </div>

              {/* Step 3 Fields */}
              <div className="bg-white rounded-2xl border border-slate-100 p-6 shadow-xs space-y-6">
                {/* Tech Level selection */}
                <div id="error-anchor-techLevel">
                  <label className="block text-sm font-bold text-slate-800 mb-1">
                    5. Bạn đánh giá nền tảng công nghệ (Tech-savvy) hiện tại của mình ở mức nào? <span className="text-rose-500">*</span>
                  </label>
                  <p className="text-xs text-slate-400 mb-3">Chọn mô tả đúng nhất với bạn ở thời điểm hiện tại.</p>

                  <div className="space-y-3">
                    {[
                      { 
                        val: 1, 
                        title: '🍀 Mức 1: Nhà du hành khởi đầu (Beginner)', 
                        desc: 'Tôi hoàn toàn chưa rành công nghệ, thỉnh thoảng dùng máy tính xử lý văn bản cơ bản.' 
                      },
                      { 
                        val: 2, 
                        title: '⚡ Mức 2: Chiến sĩ thực chiến (Intermediate)', 
                        desc: 'Tôi biết dùng phím tắt, biết tra cứu Google, thỉnh thoảng nhờ AI viết nội dung.' 
                      },
                      { 
                        val: 3, 
                        title: '🔥 Mức 3: Pháp sư giải pháp (Advanced User)', 
                        desc: 'Tôi có tư duy logic cao, thích tối ưu hóa và liên kết phần mềm, biết Excel nâng cao hoặc hàm Google Sheets phức tạp.' 
                      }
                    ].map((item) => {
                      const isSelected = techLevel === item.val;
                      return (
                        <button
                          key={item.val}
                          id={`tech_level_${item.val}`}
                          type="button"
                          onClick={() => {
                            setTechLevel(item.val as 1 | 2 | 3);
                            if (errors.techLevel) setErrors(prev => { const { techLevel, ...r } = prev; return r; });
                          }}
                          className={`w-full text-left p-4 rounded-xl border transition-all flex items-start space-x-3.5 cursor-pointer ${
                            isSelected 
                              ? 'border-amber-500 bg-amber-50/20 shadow-xs ring-1 ring-amber-500' 
                              : 'border-slate-200 hover:border-slate-300 bg-white'
                          }`}
                        >
                          <div className="mt-0.5 flex-shrink-0">
                            {isSelected ? (
                              <div className="w-5 h-5 rounded-full border-4 border-amber-500 bg-amber-500" />
                            ) : (
                              <div className="w-5 h-5 rounded-full border border-slate-300 bg-slate-50" />
                            )}
                          </div>
                          <div>
                            <h4 className={`text-sm font-bold ${isSelected ? 'text-amber-900' : 'text-slate-800'}`}>
                              {item.title}
                            </h4>
                            <p className="text-xs text-slate-500 mt-1 leading-relaxed">
                              {item.desc}
                            </p>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                  {errors.techLevel && (
                    <p className="mt-1.5 text-xs text-rose-500 font-semibold">{errors.techLevel}</p>
                  )}
                </div>

                {/* English difficulty */}
                <div id="error-anchor-englishDifficulty">
                  <label className="block text-sm font-bold text-slate-800 mb-1">
                    6. Mức độ tiếng Anh có làm bạn ngần ngại khi sử dụng các phần mềm nước ngoài? <span className="text-rose-500">*</span>
                  </label>
                  <p className="text-xs text-slate-400 mb-3">(Nhiều công cụ tự động hóa hàng đầu thế giới hiện nay chỉ có giao diện tiếng Anh)</p>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                    {[
                      { val: 'none', label: '🚀 Khá tự tin', desc: 'Đọc hiểu giao diện và tài liệu ổn thỏa' },
                      { val: 'some', label: '🧭 Hơi bối rối', desc: 'Cần có dịch thuật hoặc hướng dẫn từng nút bấm' },
                      { val: 'hard', label: '🛑 Rất ngại', desc: 'Chỉ thích dùng các phần mềm giao diện tiếng Việt hoàn toàn' }
                    ].map((item) => {
                      const isSelected = englishDifficulty === item.val;
                      return (
                        <button
                          key={item.val}
                          id={`english_diff_${item.val}`}
                          type="button"
                          onClick={() => {
                            setEnglishDifficulty(item.val as SurveyResponse['englishDifficulty']);
                            if (errors.englishDifficulty) setErrors(prev => { const { englishDifficulty, ...r } = prev; return r; });
                          }}
                          className={`flex flex-col p-4 rounded-xl border text-left transition-all h-full cursor-pointer ${
                            isSelected 
                              ? 'border-amber-500 bg-amber-50/20 text-amber-950 shadow-sm ring-1 ring-amber-500' 
                              : 'border-slate-200 hover:border-slate-300 bg-white text-slate-700'
                          }`}
                        >
                          <div className="flex items-center justify-between w-full mb-1">
                            <span className="text-sm font-bold">{item.label}</span>
                            {isSelected ? (
                              <div className="w-5 h-5 rounded-full border-4 border-amber-500 bg-amber-500" />
                            ) : (
                              <div className="w-5 h-5 rounded-full border border-slate-300 bg-slate-50" />
                            )}
                          </div>
                          <span className="text-xs text-slate-400 mt-1 leading-relaxed">{item.desc}</span>
                        </button>
                      );
                    })}
                  </div>
                  {errors.englishDifficulty && (
                    <p className="mt-1.5 text-xs text-rose-500 font-semibold">{errors.englishDifficulty}</p>
                  )}
                </div>

                {/* Account list check */}
                <div>
                  <label className="block text-sm font-bold text-slate-800 mb-1">
                    7. Tài khoản công nghệ bạn đã sở hữu sẵn:
                  </label>
                  <p className="text-xs text-slate-400 mb-3">(Nếu có, hãy tick chọn để Mentor lược bỏ phần hướng dẫn đăng ký tài khoản cho bạn)</p>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                    {[
                      { id: 'google', label: 'Tài khoản Google (Gmail)', desc: 'Yêu cầu cơ bản nhất' },
                      { id: 'telegram', label: 'Tài khoản Telegram', desc: 'Dùng tạo bot và nhận alert' },
                      { id: 'github', label: 'Tài khoản GitHub', desc: 'Dành cho bài tập nâng cao' }
                    ].map((acc) => {
                      const isSelected = selectedAccounts.includes(acc.id);
                      return (
                        <button
                          key={acc.id}
                          id={`account_btn_${acc.id}`}
                          type="button"
                          onClick={() => toggleAccount(acc.id)}
                          className={`flex flex-col p-4 rounded-xl border text-left transition-all h-full cursor-pointer ${
                            isSelected 
                              ? 'border-emerald-500 bg-emerald-50/20 text-emerald-950 shadow-xs ring-1 ring-emerald-500' 
                              : 'border-slate-200 hover:border-slate-300 bg-white text-slate-700'
                          }`}
                        >
                          <div className="flex items-center justify-between w-full mb-1">
                            <span className="text-sm font-bold">{acc.label}</span>
                            {isSelected ? (
                              <div className="w-5 h-5 rounded-full bg-emerald-600 flex items-center justify-center text-white">
                                <CheckCircle className="w-3.5 h-3.5" />
                              </div>
                            ) : (
                              <div className="w-5 h-5 rounded-full border border-slate-300 bg-slate-50" />
                            )}
                          </div>
                          <span className="text-xs text-slate-400 mt-1 leading-normal">{acc.desc}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            </motion.div>
          )}

          {currentStep === 4 && (
            <motion.div
              key="step4"
              initial={{ opacity: 0, x: 15 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -15 }}
              transition={{ duration: 0.2 }}
              className="space-y-6"
            >
              {/* Mentor Quote */}
              <div className="bg-violet-50/60 border border-violet-100/80 rounded-2xl p-3 flex items-center space-x-2.5 text-xs text-violet-900">
                <span className="text-lg">👨‍🏫</span>
                <p className="font-medium">
                  <strong>Mentor:</strong> "Bạn mong muốn AI hỗ trợ giải quyết công việc cụ thể nào nhất sau buổi học này? Mình sẽ trực tiếp thiết kế bài giải cho bạn!"
                </p>
              </div>

              {/* Step 4 Fields */}
              <div className="bg-white rounded-2xl border border-slate-100 p-6 shadow-xs space-y-6">
                <div>
                  <label className="block text-sm font-bold text-slate-800 mb-2">
                    8. Kỳ vọng cụ thể của bạn đối với chương trình đào tạo thực chiến?
                  </label>
                  
                  <textarea
                    id="student_expectations_textarea"
                    rows={4}
                    placeholder="Hãy ghi chi tiết công việc hoặc mong muốn của bạn..."
                    value={expectations}
                    onChange={(e) => setExpectations(e.target.value)}
                    className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-4 focus:ring-violet-100 focus:border-violet-500 transition-all text-slate-800 font-medium placeholder:text-slate-400 text-sm"
                  />
                  
                  <div className="flex justify-between items-center mt-2 text-[11px] text-slate-400">
                    <span>Càng cụ thể, Mentor chuẩn bị giáo án càng sát sườn cho bạn.</span>
                    <span className="font-semibold">{expectations.length} ký tự</span>
                  </div>
                </div>

                {/* Templates buttons */}
                <div>
                  <span className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2 flex items-center">
                    ✨ Gợi ý nhanh (Bấm để điền mẫu):
                  </span>
                  <div className="flex flex-col gap-2">
                    {expectationTemplates.map((template, idx) => (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => handleTemplateClick(template)}
                        className="text-left text-xs bg-slate-50 hover:bg-violet-50 text-slate-600 hover:text-violet-700 px-3.5 py-2.5 rounded-xl border border-slate-200 hover:border-violet-200 transition-all cursor-pointer flex items-center space-x-2 w-full"
                      >
                        <Plus className="w-3.5 h-3.5 text-violet-500 flex-shrink-0" />
                        <span className="line-clamp-1">{template}</span>
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Stepper Controllers */}
        <div className="flex justify-between items-center pt-4 border-t border-slate-100">
          {currentStep > 1 ? (
            <button
              type="button"
              onClick={handlePrevStep}
              className="px-5 py-3 border border-slate-200 hover:border-slate-300 rounded-xl text-slate-600 hover:text-slate-800 font-bold text-xs transition-all flex items-center space-x-2 cursor-pointer bg-white"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Quay lại</span>
            </button>
          ) : (
            <div />
          )}

          {currentStep < 4 ? (
            <button
              type="button"
              onClick={handleNextStep}
              className="px-6 py-3.5 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-xl text-xs transition-all shadow-sm flex items-center space-x-2 cursor-pointer"
            >
              <span>Tiếp tục hành trình</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          ) : (
            <motion.button
              id="submit_survey_btn"
              type="submit"
              disabled={isSubmitting}
              whileHover={{ scale: isSubmitting ? 1 : 1.02 }}
              whileTap={{ scale: isSubmitting ? 1 : 0.98 }}
              className={`px-8 py-3.5 bg-gradient-to-r from-indigo-600 via-violet-600 to-fuchsia-600 text-white font-bold rounded-xl text-xs shadow-md flex items-center space-x-2 ${isSubmitting ? 'opacity-70 cursor-not-allowed' : 'cursor-pointer'}`}
            >
              <span>{isSubmitting ? 'Đang Khởi Tạo Nhân Vật...' : 'Gửi Khảo Sát & Hoàn Thành'}</span>
              {isSubmitting ? (
                <svg className="animate-spin h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
              ) : (
                <CheckCircle className="w-4 h-4" />
              )}
            </motion.button>
          )}
        </div>
      </form>
    </div>
  );
}
