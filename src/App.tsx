import React, { useState, useEffect, useRef } from 'react';
import { 
  Cpu, 
  Wrench, 
  Code, 
  Zap, 
  Camera, 
  FileText, 
  CheckCircle, 
  Clock, 
  AlertTriangle, 
  Send, 
  MessageSquare, 
  Settings, 
  Edit3, 
  Save, 
  RotateCcw, 
  Download, 
  ChevronRight, 
  Star, 
  Users, 
  BookOpen, 
  Sparkles, 
  Layers, 
  Heart, 
  X, 
  Eye, 
  Play, 
  Plus, 
  Trash2, 
  Menu
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { ProjectData, Member, TimelineStep, RoleAssignment } from './types';
import { defaultProjectData } from './defaultData';

export default function App() {
  // Load data from localStorage or use defaults
  const [project, setProject] = useState<ProjectData>(() => {
    const saved = localStorage.getItem('walle_project_data');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        // Merge with defaultProjectData to ensure new fields are populated if they don't exist in saved local storage
        const merged = { ...defaultProjectData, ...parsed };
        if (!merged.imageUrlFinished) merged.imageUrlFinished = defaultProjectData.imageUrlFinished;
        if (!merged.imageUrlAssembly) merged.imageUrlAssembly = defaultProjectData.imageUrlAssembly;
        if (!merged.rolesAssignment || !Array.isArray(merged.rolesAssignment)) {
          merged.rolesAssignment = defaultProjectData.rolesAssignment;
        }
        if (!merged.members || !Array.isArray(merged.members)) {
          merged.members = defaultProjectData.members;
        }
        if (!merged.steps || !Array.isArray(merged.steps)) {
          merged.steps = defaultProjectData.steps;
        }
        return merged;
      } catch (e) {
        return defaultProjectData;
      }
    }
    return defaultProjectData;
  });

  // Edit Mode state
  const [isEditMode, setIsEditMode] = useState(false);
  
  // Active states for interactive elements
  const [activeStepId, setActiveStepId] = useState<number>(1);
  const [selectedMember, setSelectedMember] = useState<Member | null>(null);
  
  // Feedback Board states
  const [feedbacks, setFeedbacks] = useState<Array<{ name: string; class: string; score: number; comment: string; date: string }>>(() => {
    const saved = localStorage.getItem('walle_feedbacks');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) return parsed;
      } catch (e) { }
    }
    return [
      { name: "Thầy Nguyễn Văn Thành", class: "Giáo viên STEM", score: 5, comment: "Dự án rất xuất sắc! Việc kết hợp in 3D và vật liệu tái chế cùng mạch cảm biến siêu âm hoạt động cực kỳ mượt mà. Đánh giá 10 điểm tuyệt đối cho cả nhóm!", date: "2026-06-23" },
      { name: "Lê Mỹ Linh", class: "Bạn học lớp 12A2", score: 5, comment: "Chú robot cưng xỉu luôn! Mắt gập xuống gập lên nhìn ngơ ngác đáng yêu dã man. Thích nhất tiếng còi kêu chíp chíp!", date: "2026-06-24" }
    ];
  });
  const [newFeedback, setNewFeedback] = useState({ name: '', class: '', score: 5, comment: '' });
  const [showFeedbackForm, setShowFeedbackForm] = useState(false);

  // Chatbot states
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [chatHistory, setChatHistory] = useState<Array<{ role: 'user' | 'model'; content: string }>>([
    { role: 'model', content: "**Wall-Eeee!** 👋 *Beep boop whirrr...* Chào mừng bạn! Tớ là robot Wall-E phiên bản học sinh đây! Bên cạnh tớ còn có EVE tinh nghịch nữa. Bạn có câu hỏi nào về bản thiết kế 3D, cách nhóm tớ lập trình Arduino hay mạch điện của tớ không? Cứ hỏi tớ nha! 🤖⚙️" }
  ]);
  const [chatInput, setChatInput] = useState('');
  const [isChatLoading, setIsChatLoading] = useState(false);
  const chatEndRef = useRef<HTMLDivElement>(null);

  // Mobile menu
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  // Save project data to localStorage whenever it changes
  useEffect(() => {
    localStorage.setItem('walle_project_data', JSON.stringify(project));
  }, [project]);

  // Save feedbacks to localStorage
  useEffect(() => {
    localStorage.setItem('walle_feedbacks', JSON.stringify(feedbacks));
  }, [feedbacks]);

  // Auto-scroll chat to bottom
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chatHistory, isChatLoading]);

  // Reset to default data
  const handleResetData = () => {
    if (window.confirm("Bạn có chắc chắn muốn khôi phục toàn bộ nội dung dự án về mặc định ban đầu không? Mọi chỉnh sửa của bạn sẽ bị xóa.")) {
      setProject(defaultProjectData);
      setIsEditMode(false);
    }
  };

  // Export current configuration to JSON file
  const handleExportData = () => {
    const dataStr = JSON.stringify(project, null, 2);
    const blob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `walle_project_data_${project.className.replace(/\s+/g, '_')}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  // Quick preset questions for Chatbot
  const quickQuestions = [
    { text: "Linh kiện gồm những gì?", label: "🛠️ Linh kiện" },
    { text: "Giải thuật tránh vật cản?", label: "🧠 Thuật toán" },
    { text: "Bản vẽ 3D ở đâu?", label: "📐 Bản vẽ 3D" },
    { text: "Wall-E ơi hãy kêu đi!", label: "🔊 Beep Boop!" }
  ];

  const handleSendChat = async (text: string) => {
    if (!text.trim()) return;
    const userMessage = text;
    setChatInput('');
    setChatHistory(prev => [...prev, { role: 'user', content: userMessage }]);
    setIsChatLoading(true);

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          message: userMessage,
          history: chatHistory
        })
      });

      if (!response.ok) {
        throw new Error('Yêu cầu không thành công');
      }

      const data = await response.json();
      setChatHistory(prev => [...prev, { role: 'model', content: data.text }]);
    } catch (error) {
      console.error(error);
      setChatHistory(prev => [...prev, { 
        role: 'model', 
        content: "**EVE [Hệ thống báo lỗi]:** Kết nối truyền tin tới Wall-E bị gián đoạn. *bzzz* Nhưng đừng lo lắng, có vẻ mạch nạp đang bận! Bạn có thể thử hỏi các câu về in 3D, Arduino hoặc mạch nguồn nha! 🤖🔌" 
      }]);
    } finally {
      setIsChatLoading(false);
    }
  };

  const handleAddFeedback = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newFeedback.name.trim() || !newFeedback.comment.trim()) return;
    
    const feedbackToAdd = {
      name: newFeedback.name,
      class: newFeedback.class || "Khách truy cập",
      score: newFeedback.score,
      comment: newFeedback.comment,
      date: new Date().toISOString().split('T')[0]
    };

    setFeedbacks(prev => [feedbackToAdd, ...prev]);
    setNewFeedback({ name: '', class: '', score: 5, comment: '' });
    setShowFeedbackForm(false);
  };

  const handleUpdateMember = (id: number, key: keyof Member, value: any) => {
    setProject(prev => ({
      ...prev,
      members: prev.members.map(m => m.id === id ? { ...m, [key]: value } : m)
    }));
  };

  const handleUpdateStep = (id: number, key: keyof TimelineStep, value: any) => {
    setProject(prev => ({
      ...prev,
      steps: prev.steps.map(s => s.id === id ? { ...s, [key]: value } : s)
    }));
  };

  const handleUpdateRole = (id: number, memberName: string) => {
    setProject(prev => ({
      ...prev,
      rolesAssignment: prev.rolesAssignment.map(r => r.id === id ? { ...r, memberName } : r)
    }));
  };

  const activeStep = project.steps.find(s => s.id === activeStepId) || project.steps[0];

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100 font-sans selection:bg-amber-500 selection:text-black border-t-4 border-amber-500">
      
      {/* BACKGROUND EFFECTS */}
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#1f293708_1px,transparent_1px),linear-gradient(to_bottom,#1f293708_1px,transparent_1px)] bg-[size:4rem_4rem] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_0%,#000_70%,transparent_100%)] pointer-events-none" />
      <div className="absolute top-0 right-1/4 w-96 h-96 bg-amber-500/5 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute top-1/3 left-1/4 w-96 h-96 bg-yellow-600/5 rounded-full blur-3xl pointer-events-none" />

      {/* EDITING INDICATOR & BAR */}
      <AnimatePresence>
        {isEditMode && (
          <motion.div 
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="sticky top-0 z-50 bg-amber-500 text-black font-semibold text-center px-4 py-2 flex items-center justify-between shadow-lg"
          >
            <div className="flex items-center gap-2 text-sm sm:text-base">
              <span className="inline-block w-2.5 h-2.5 rounded-full bg-red-600 animate-ping" />
              <span>Chế độ chỉnh sửa đang hoạt động! Bạn có thể thay đổi trực tiếp bất cứ thông tin nào trên trang web.</span>
            </div>
            <div className="flex items-center gap-3">
              <button 
                onClick={handleExportData}
                title="Tải cấu hình JSON"
                className="bg-zinc-950 text-white hover:bg-zinc-900 transition-colors rounded px-3 py-1 text-xs flex items-center gap-1.5 font-medium"
              >
                <Download size={14} />
                <span className="hidden md:inline">Tải cấu hình</span>
              </button>
              <button 
                onClick={handleResetData}
                className="bg-red-700 text-white hover:bg-red-800 transition-colors rounded px-3 py-1 text-xs flex items-center gap-1.5 font-medium"
              >
                <RotateCcw size={14} />
                <span className="hidden md:inline">Khôi phục mặc định</span>
              </button>
              <button 
                onClick={() => setIsEditMode(false)}
                className="bg-black text-white hover:bg-zinc-800 transition-colors rounded px-3.5 py-1 text-xs flex items-center gap-1.5 font-bold"
              >
                <Save size={14} />
                <span>Hoàn tất</span>
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* FIXED NAVBAR */}
      <header className={`backdrop-blur-md border-b border-zinc-800 sticky ${isEditMode ? 'top-10' : 'top-0'} z-40 transition-all duration-300 bg-zinc-950/90`}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-500 font-mono font-black shadow-[0_0_15px_rgba(245,158,11,0.15)]">
                W·E
              </div>
              <div>
                <span className="font-mono text-xs text-amber-500 tracking-wider font-semibold uppercase block">Dự án chế tạo</span>
                <div className="flex items-center gap-1.5">
                  <span className="font-black text-lg tracking-tight text-white uppercase">Robot Wall-E</span>
                  {isEditMode ? (
                    <input
                      type="text"
                      value={project.className}
                      onChange={(e) => setProject(prev => ({ ...prev, className: e.target.value }))}
                      className="bg-zinc-900 border border-amber-500/50 rounded px-1.5 py-0.5 text-xs text-amber-400 font-bold w-24 focus:outline-none focus:ring-1 focus:ring-amber-500"
                    />
                  ) : (
                    <span className="text-xs bg-amber-500/20 text-amber-400 font-extrabold px-2 py-0.5 rounded-full border border-amber-500/30">
                      {project.className}
                    </span>
                  )}
                </div>
              </div>
            </div>

            {/* Desktop Navigation Links */}
            <nav className="hidden lg:flex items-center gap-6">
              <a href="#intro" className="text-zinc-400 hover:text-white text-sm transition-colors font-medium">Giới thiệu</a>
              <a href="#members" className="text-zinc-400 hover:text-white text-sm transition-colors font-medium">Nhóm thực hiện</a>
              <a href="#process" className="text-zinc-400 hover:text-white text-sm transition-colors font-medium">Quy trình</a>
              <a href="#roles" className="text-zinc-400 hover:text-white text-sm transition-colors font-medium">Phân công</a>
              <a href="#finished" className="text-zinc-400 hover:text-white text-sm transition-colors font-medium">Thành phẩm</a>
              <a href="#feedbacks" className="text-zinc-400 hover:text-white text-sm transition-colors font-medium">Đánh giá</a>
            </nav>

            <div className="flex items-center gap-3">
              {/* Edit Mode Trigger Button */}
              <button
                onClick={() => setIsEditMode(!isEditMode)}
                className={`px-4 py-1.5 rounded-full text-xs font-semibold flex items-center gap-1.5 transition-all shadow-md ${
                  isEditMode 
                    ? 'bg-zinc-800 border border-amber-500/50 text-amber-400' 
                    : 'bg-amber-500 hover:bg-amber-400 text-black hover:scale-105'
                }`}
              >
                {isEditMode ? <Eye size={14} /> : <Edit3 size={14} />}
                <span>{isEditMode ? 'Chế độ xem' : 'Chỉnh sửa'}</span>
              </button>

              <button
                onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                className="lg:hidden p-2 text-zinc-400 hover:text-white focus:outline-none"
              >
                <Menu size={20} />
              </button>
            </div>
          </div>
        </div>

        {/* Mobile Navigation Menu */}
        <AnimatePresence>
          {isMobileMenuOpen && (
            <motion.div 
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="lg:hidden border-t border-zinc-900 bg-zinc-950 px-4 py-4 space-y-3"
            >
              <a href="#intro" onClick={() => setIsMobileMenuOpen(false)} className="block text-zinc-400 hover:text-white text-sm transition-colors py-1.5 font-medium">Giới thiệu</a>
              <a href="#members" onClick={() => setIsMobileMenuOpen(false)} className="block text-zinc-400 hover:text-white text-sm transition-colors py-1.5 font-medium">Nhóm thực hiện</a>
              <a href="#process" onClick={() => setIsMobileMenuOpen(false)} className="block text-zinc-400 hover:text-white text-sm transition-colors py-1.5 font-medium">Quy trình</a>
              <a href="#roles" onClick={() => setIsMobileMenuOpen(false)} className="block text-zinc-400 hover:text-white text-sm transition-colors py-1.5 font-medium">Phân công</a>
              <a href="#finished" onClick={() => setIsMobileMenuOpen(false)} className="block text-zinc-400 hover:text-white text-sm transition-colors py-1.5 font-medium">Thành phẩm</a>
              <a href="#feedbacks" onClick={() => setIsMobileMenuOpen(false)} className="block text-zinc-400 hover:text-white text-sm transition-colors py-1.5 font-medium">Đánh giá</a>
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      {/* HERO SECTION */}
      <section className="relative pt-12 pb-24 md:py-32 overflow-hidden border-b border-zinc-900">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid lg:grid-cols-12 gap-12 lg:gap-8 items-center">
            
            {/* HERO LEFT CONTENT */}
            <div className="lg:col-span-7 space-y-6 text-center lg:text-left">
              <div className="inline-flex items-center gap-2 bg-amber-500/10 border border-amber-500/20 rounded-full px-3.5 py-1 text-xs text-amber-400 font-mono font-medium tracking-wide">
                <Sparkles size={12} />
                <span>DỰ ÁN SÁNG TẠO KHOA HỌC KỸ THUẬT & STEM</span>
              </div>
              
              <div className="space-y-2">
                <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black tracking-tight text-white leading-tight uppercase font-sans">
                  {isEditMode ? (
                    <input
                      type="text"
                      value={project.introTitle}
                      onChange={(e) => setProject(prev => ({ ...prev, introTitle: e.target.value }))}
                      className="bg-zinc-900 border-2 border-amber-500 rounded p-2 text-white font-black w-full text-center lg:text-left focus:outline-none"
                    />
                  ) : (
                    <>
                      {project.introTitle.split(' ').slice(0, -1).join(' ')}{' '}
                      <span className="text-amber-500 drop-shadow-[0_0_20px_rgba(245,158,11,0.2)]">
                        {project.introTitle.split(' ').slice(-1)}
                      </span>
                    </>
                  )}
                </h1>
                <p className="font-mono text-zinc-500 text-sm sm:text-base tracking-wide uppercase">
                  Nhóm thực hiện: 5 thành viên • {project.className} • Bản mẫu cơ khí 3D tự hành
                </p>
              </div>

              <div className="text-zinc-400 leading-relaxed text-sm sm:text-base max-w-2xl mx-auto lg:mx-0">
                {isEditMode ? (
                  <textarea
                    value={project.introDesc}
                    onChange={(e) => setProject(prev => ({ ...prev, introDesc: e.target.value }))}
                    rows={5}
                    className="bg-zinc-900 border-2 border-amber-500 rounded p-2 text-zinc-200 text-sm w-full focus:outline-none"
                  />
                ) : (
                  project.introDesc
                )}
              </div>

              {/* Action Buttons */}
              <div className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-4 pt-4">
                <a 
                  href="#process" 
                  className="w-full sm:w-auto px-6 py-3 bg-amber-500 hover:bg-amber-400 text-black font-extrabold rounded-xl transition-all shadow-lg hover:shadow-amber-500/10 flex items-center justify-center gap-2 group text-sm"
                >
                  <span>Xem quy trình chế tạo</span>
                  <ChevronRight size={16} className="transform group-hover:translate-x-1 transition-transform" />
                </a>
                <button 
                  onClick={() => setIsChatOpen(true)}
                  className="w-full sm:w-auto px-6 py-3 bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 text-white font-semibold rounded-xl transition-all flex items-center justify-center gap-2 text-sm"
                >
                  <MessageSquare size={16} className="text-amber-500" />
                  <span>Trò chuyện cùng Robot AI</span>
                </button>
              </div>

              {/* Simple Tech Stats */}
              <div className="pt-6 grid grid-cols-3 gap-4 max-w-md mx-auto lg:mx-0 border-t border-zinc-900 font-mono">
                <div>
                  <span className="text-amber-500 text-lg md:text-xl font-bold block">100%</span>
                  <span className="text-zinc-500 text-[10px] md:text-xs uppercase">Nhựa sinh học in 3D</span>
                </div>
                <div>
                  <span className="text-amber-500 text-lg md:text-xl font-bold block">SG90 x2</span>
                  <span className="text-zinc-500 text-[10px] md:text-xs uppercase">Khớp servo cổ xoay</span>
                </div>
                <div>
                  <span className="text-amber-500 text-lg md:text-xl font-bold block">Arduino</span>
                  <span className="text-zinc-500 text-[10px] md:text-xs uppercase">Chip điều khiển chính</span>
                </div>
              </div>

            </div>

            {/* HERO RIGHT MEDIA */}
            <div className="lg:col-span-5 relative flex justify-center">
              <div className="relative w-full max-w-[420px]">
                
                {/* Tech Frame Decoration */}
                <div className="absolute inset-0 bg-gradient-to-tr from-amber-500 to-yellow-600 rounded-3xl opacity-10 blur-xl animate-pulse" />
                <div className="absolute -inset-1 border border-zinc-800 rounded-3xl pointer-events-none" />
                <div className="absolute -inset-4 border border-dashed border-amber-500/15 rounded-[36px] pointer-events-none" />
                
                {/* Visual corners */}
                <div className="absolute top-0 left-0 w-8 h-8 border-t-2 border-l-2 border-amber-500 rounded-tl-2xl" />
                <div className="absolute top-0 right-0 w-8 h-8 border-t-2 border-r-2 border-amber-500 rounded-tr-2xl" />
                <div className="absolute bottom-0 left-0 w-8 h-8 border-b-2 border-l-2 border-amber-500 rounded-bl-2xl" />
                <div className="absolute bottom-0 right-0 w-8 h-8 border-b-2 border-r-2 border-amber-500 rounded-br-2xl" />

                {/* Main Hero Image */}
                <div className="relative overflow-hidden rounded-2xl bg-zinc-900 border border-zinc-800 p-3 aspect-square shadow-[0_20px_50px_rgba(0,0,0,0.5)]">
                  <img 
                    src={project.imageUrlFinished} 
                    alt="Finished Wall-E Robot Project" 
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover rounded-xl grayscale-[20%] hover:grayscale-0 transition-all duration-700"
                  />
                  <div className="absolute bottom-6 left-6 right-6 bg-zinc-950/80 backdrop-blur-sm border border-zinc-800 rounded-lg p-3 text-xs flex items-center justify-between">
                    <div>
                      <span className="text-zinc-400 font-mono text-[10px] uppercase block">Dòng sản phẩm</span>
                      <span className="text-white font-bold tracking-wide">Mẫu Wall-E Hoàn Thiện</span>
                    </div>
                    <span className="px-2 py-1 bg-green-500/20 text-green-400 border border-green-500/30 rounded text-[10px] font-mono font-extrabold uppercase animate-pulse">
                      Live Test OK
                    </span>
                  </div>
                </div>

                {/* Sub info badge */}
                <div className="absolute -bottom-6 -right-4 bg-zinc-900 border border-zinc-800 p-3.5 rounded-xl text-left shadow-lg hidden sm:block max-w-xs">
                  <div className="flex items-center gap-2 mb-1.5">
                    <span className="p-1 bg-amber-500/20 rounded text-amber-500"><Cpu size={14} /></span>
                    <span className="text-[11px] text-zinc-400 font-mono uppercase font-bold tracking-wider">Thông số kỹ thuật</span>
                  </div>
                  <p className="text-white text-xs font-semibold">Tự động tránh vật cản & lắc đầu biểu cảm tò mò</p>
                </div>

                {/* Optional Custom Image URL input in Edit Mode */}
                {isEditMode && (
                  <div className="absolute -top-16 left-0 right-0 bg-zinc-900 border border-amber-500 rounded-xl p-3 shadow-lg z-20 text-xs">
                    <label className="block text-amber-500 font-bold mb-1">Đường dẫn ảnh hoàn thành (Finished Image URL):</label>
                    <input
                      type="text"
                      value={project.imageUrlFinished}
                      onChange={(e) => setProject(prev => ({ ...prev, imageUrlFinished: e.target.value }))}
                      className="bg-zinc-950 border border-zinc-800 rounded px-2 py-1 w-full text-zinc-100 focus:outline-none"
                      placeholder="Dán link ảnh robot hoàn thiện vào đây"
                    />
                  </div>
                )}

              </div>
            </div>

          </div>
        </div>
      </section>

      {/* GENERAL INTRO / CONCEPT */}
      <section id="intro" className="py-20 border-b border-zinc-900 bg-zinc-950/50 relative">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          
          <div className="text-center max-w-3xl mx-auto space-y-4 mb-16">
            <span className="font-mono text-xs text-amber-500 uppercase tracking-wider font-semibold block">// Nguồn cảm hứng & Mục tiêu</span>
            <h2 className="text-3xl md:text-4xl font-extrabold text-white uppercase tracking-tight">Ý tưởng hồi sinh huyền thoại Wall-E</h2>
            <div className="h-1.5 w-16 bg-amber-500 mx-auto rounded-full" />
            <p className="text-zinc-400 text-sm md:text-base">
              Chúng mình lấy cảm hứng từ chú robot dọn rác đơn độc mang trái tim ấm áp trong bộ phim cùng tên của hãng Pixar. Dự án được triển khai nhằm kết hợp hoàn hảo các kiến thức liên môn STEM.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            
            {/* Concept Card 1 */}
            <div className="bg-zinc-900/60 border border-zinc-800 p-8 rounded-2xl hover:border-amber-500/20 transition-all duration-300 relative group">
              <div className="absolute top-0 right-0 w-16 h-16 bg-amber-500/5 rounded-tr-2xl rounded-bl-[100px] transition-all group-hover:bg-amber-500/10 pointer-events-none" />
              <div className="w-12 h-12 rounded-xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-500 mb-6">
                <Layers size={22} />
              </div>
              <h3 className="text-lg font-bold text-white mb-3 uppercase tracking-wide">Thiết kế Xanh & Tái chế</h3>
              <p className="text-zinc-400 text-sm leading-relaxed">
                Tận dụng các mẩu rác nhựa thừa từ các xưởng gia công mica, các bo mạch hỏng để làm linh kiện chống đỡ, giúp lan tỏa thông điệp giảm thải rác bừa bãi và tái chế đồ điện tử cũ.
              </p>
            </div>

            {/* Concept Card 2 */}
            <div className="bg-zinc-900/60 border border-zinc-800 p-8 rounded-2xl hover:border-amber-500/20 transition-all duration-300 relative group">
              <div className="absolute top-0 right-0 w-16 h-16 bg-amber-500/5 rounded-tr-2xl rounded-bl-[100px] transition-all group-hover:bg-amber-500/10 pointer-events-none" />
              <div className="w-12 h-12 rounded-xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-500 mb-6">
                <Cpu size={22} />
              </div>
              <h3 className="text-lg font-bold text-white mb-3 uppercase tracking-wide">Kỹ thuật Điều khiển</h3>
              <p className="text-zinc-400 text-sm leading-relaxed">
                Trang bị bộ xử lý vi điều khiển Arduino, điều phối nhịp nhàng động cơ servo SG90 giúp Wall-E xoay cổ tò mò và gật đầu biểu cảm hệt như có linh hồn sống động.
              </p>
            </div>

            {/* Concept Card 3 */}
            <div className="bg-zinc-900/60 border border-zinc-800 p-8 rounded-2xl hover:border-amber-500/20 transition-all duration-300 relative group">
              <div className="absolute top-0 right-0 w-16 h-16 bg-amber-500/5 rounded-tr-2xl rounded-bl-[100px] transition-all group-hover:bg-amber-500/10 pointer-events-none" />
              <div className="w-12 h-12 rounded-xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-500 mb-6">
                <Code size={22} />
              </div>
              <h3 className="text-lg font-bold text-white mb-3 uppercase tracking-wide">Lập trình Thuật toán</h3>
              <p className="text-zinc-400 text-sm leading-relaxed">
                Tích hợp cảm biến siêu âm thu phát sóng phản xạ, lập trình thuật toán đo khoảng cách và tránh vật cản tự động theo thời gian thực (Real-time obstacle avoidance).
              </p>
            </div>

          </div>

        </div>
      </section>

      {/* TEAM MEMBERS SECTION (5 CARDS) */}
      <section id="members" className="py-20 border-b border-zinc-900">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          
          <div className="flex flex-col md:flex-row md:items-end justify-between mb-16 gap-6">
            <div className="space-y-3">
              <span className="font-mono text-xs text-amber-500 uppercase tracking-wider font-semibold block">// Đội ngũ chế tạo</span>
              <h2 className="text-3xl md:text-4xl font-extrabold text-white uppercase tracking-tight">Nhóm thực hiện dự án</h2>
              <div className="h-1.5 w-16 bg-amber-500 rounded-full" />
            </div>
            <p className="text-zinc-400 text-sm max-w-md">
              Sự phối hợp chặt chẽ giữa 5 thành viên là chìa khóa then chốt để đưa Wall-E từ bản vẽ lý thuyết thành một chú robot chuyển động hoàn chỉnh.
            </p>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-5 gap-6">
            {project.members.map((member) => (
              <div 
                key={member.id}
                onClick={() => !isEditMode && setSelectedMember(member)}
                className={`bg-zinc-900 border ${
                  selectedMember?.id === member.id ? 'border-amber-500 shadow-[0_0_20px_rgba(245,158,11,0.1)]' : 'border-zinc-800'
                } p-6 rounded-2xl transition-all duration-300 hover:border-amber-500 hover:-translate-y-1 cursor-pointer relative flex flex-col justify-between`}
              >
                
                {/* Avatar & Edit Info */}
                <div>
                  <div className="flex justify-between items-start mb-4">
                    {isEditMode ? (
                      <input
                        type="text"
                        value={member.avatar}
                        onChange={(e) => handleUpdateMember(member.id, 'avatar', e.target.value)}
                        className="bg-zinc-950 border border-amber-500/50 rounded w-10 text-center text-lg focus:outline-none"
                        title="Đổi Emoji"
                      />
                    ) : (
                      <div className="w-12 h-12 rounded-xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-2xl shadow-inner">
                        {member.avatar}
                      </div>
                    )}
                    <span className="font-mono text-[10px] text-zinc-600 font-bold">MEMBER 0{member.id}</span>
                  </div>

                  <div className="space-y-1.5">
                    {isEditMode ? (
                      <div className="space-y-1">
                        <input
                          type="text"
                          value={member.name}
                          onChange={(e) => handleUpdateMember(member.id, 'name', e.target.value)}
                          placeholder="Tên thành viên"
                          className="bg-zinc-950 border border-amber-500/50 rounded p-1 text-white text-xs font-bold w-full focus:outline-none"
                        />
                        <input
                          type="text"
                          value={member.role}
                          onChange={(e) => handleUpdateMember(member.id, 'role', e.target.value)}
                          placeholder="Vai trò"
                          className="bg-zinc-950 border border-amber-500/50 rounded p-1 text-amber-400 text-[10px] font-bold w-full focus:outline-none"
                        />
                      </div>
                    ) : (
                      <>
                        <h4 className="font-extrabold text-white text-base tracking-tight">{member.name}</h4>
                        <span className="text-amber-500 text-xs font-semibold block">{member.role}</span>
                      </>
                    )}
                  </div>

                  <p className="text-zinc-400 text-xs mt-3 leading-relaxed">
                    {isEditMode ? (
                      <textarea
                        value={member.desc}
                        onChange={(e) => handleUpdateMember(member.id, 'desc', e.target.value)}
                        placeholder="Mô tả công việc"
                        rows={3}
                        className="bg-zinc-950 border border-amber-500/50 rounded p-1 text-zinc-300 text-[10px] w-full focus:outline-none"
                      />
                    ) : (
                      member.desc.length > 80 ? `${member.desc.slice(0, 80)}...` : member.desc
                    )}
                  </p>
                </div>

                {!isEditMode && (
                  <div className="text-[10px] text-amber-500 font-bold font-mono uppercase tracking-wider mt-4 flex items-center gap-1 group-hover:text-white transition-colors">
                    <span>Chi tiết đóng góp</span>
                    <ChevronRight size={10} />
                  </div>
                )}
              </div>
            ))}
          </div>

          {/* Member detail modal (only active when not in edit mode) */}
          <AnimatePresence>
            {selectedMember && (
              <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm"
                onClick={() => setSelectedMember(null)}
              >
                <motion.div 
                  initial={{ scale: 0.95, y: 20 }}
                  animate={{ scale: 1, y: 0 }}
                  exit={{ scale: 0.95, y: 20 }}
                  className="bg-zinc-900 border border-zinc-800 rounded-2xl max-w-md w-full overflow-hidden shadow-2xl relative p-6"
                  onClick={(e) => e.stopPropagation()}
                >
                  <button 
                    onClick={() => setSelectedMember(null)}
                    className="absolute top-4 right-4 text-zinc-500 hover:text-white"
                  >
                    <X size={18} />
                  </button>

                  <div className="flex items-center gap-4 mb-6">
                    <div className="w-16 h-16 rounded-2xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-3xl shadow-md">
                      {selectedMember.avatar}
                    </div>
                    <div>
                      <span className="text-[10px] font-mono text-amber-500 uppercase tracking-widest font-bold">Thành viên nhóm</span>
                      <h3 className="text-xl font-extrabold text-white">{selectedMember.name}</h3>
                      <p className="text-sm text-zinc-400 font-semibold">{selectedMember.role}</p>
                    </div>
                  </div>

                  <div className="space-y-4">
                    <div>
                      <h4 className="text-xs font-mono uppercase text-zinc-500 font-bold mb-1.5">// Nhiệm vụ & Đóng góp chi tiết:</h4>
                      <p className="text-zinc-300 text-sm leading-relaxed bg-zinc-950/50 p-3.5 rounded-xl border border-zinc-800">
                        {selectedMember.desc}
                      </p>
                    </div>

                    <div className="pt-2 flex items-center justify-between text-xs font-mono text-zinc-500 border-t border-zinc-800">
                      <span>Dự án Robot Wall-E</span>
                      <span>Lớp {project.className}</span>
                    </div>
                  </div>
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>

        </div>
      </section>

      {/* PROCESS TIMELINE SECTION */}
      <section id="process" className="py-20 border-b border-zinc-900 bg-zinc-950/30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          
          <div className="text-center max-w-3xl mx-auto space-y-4 mb-16">
            <span className="font-mono text-xs text-amber-500 uppercase tracking-wider font-semibold block">// Hành trình 5 tuần chế tạo</span>
            <h2 className="text-3xl md:text-4xl font-extrabold text-white uppercase tracking-tight">Quy trình thực hiện dự án</h2>
            <div className="h-1.5 w-16 bg-amber-500 mx-auto rounded-full" />
            <p className="text-zinc-400 text-sm">
              Từng bước một, nhóm đã hiện thực hóa từ phác thảo ý tưởng thiết kế tới lúc nạp code tinh chỉnh thuật toán tự hành cuối cùng. Click từng bước để xem chi tiết!
            </p>
          </div>

          {/* Interactive Steps Layout */}
          <div className="grid lg:grid-cols-12 gap-8 items-start">
            
            {/* Steps Navigation Tabs (Left 5 cols) */}
            <div className="lg:col-span-5 space-y-3.5">
              {project.steps.map((step, idx) => {
                const isActive = step.id === activeStepId;
                const iconMap = [Layers, Wrench, Cpu, Zap, Code];
                const StepIcon = iconMap[idx] || Code;

                return (
                  <button
                    key={step.id}
                    onClick={() => setActiveStepId(step.id)}
                    className={`w-full text-left p-4.5 rounded-xl transition-all border flex items-center justify-between group ${
                      isActive 
                        ? 'bg-zinc-900 border-amber-500 shadow-md shadow-amber-500/5 text-white' 
                        : 'bg-zinc-950/60 border-zinc-850 hover:border-zinc-700 text-zinc-400 hover:text-white'
                    }`}
                  >
                    <div className="flex items-center gap-3.5">
                      <div className={`w-10 h-10 rounded-lg flex items-center justify-center font-bold text-sm border transition-colors ${
                        isActive 
                          ? 'bg-amber-500 text-black border-amber-400' 
                          : 'bg-zinc-900 text-zinc-400 border-zinc-800 group-hover:text-amber-400 group-hover:border-amber-500/30'
                      }`}>
                        <StepIcon size={18} />
                      </div>
                      <div>
                        <span className="font-mono text-[10px] text-zinc-500 font-extrabold block uppercase">
                          {step.duration} • {step.status}
                        </span>
                        {isEditMode ? (
                          <input
                            type="text"
                            value={step.title}
                            onClick={(e) => e.stopPropagation()}
                            onChange={(e) => handleUpdateStep(step.id, 'title', e.target.value)}
                            className="bg-zinc-950 border border-amber-500/50 rounded px-1.5 py-0.5 text-xs text-white font-bold tracking-tight w-48 focus:outline-none"
                          />
                        ) : (
                          <h4 className="font-bold text-sm sm:text-base tracking-tight">{step.title}</h4>
                        )}
                      </div>
                    </div>
                    <ChevronRight size={16} className={`transform transition-transform ${isActive ? 'translate-x-1 text-amber-500' : 'text-zinc-600'}`} />
                  </button>
                );
              })}
            </div>

            {/* Step Detail Card (Right 7 cols) */}
            <div className="lg:col-span-7">
              <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-6 md:p-8 relative overflow-hidden shadow-xl min-h-[420px] flex flex-col justify-between">
                
                {/* Visual grid accent */}
                <div className="absolute top-0 right-0 w-32 h-32 bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-amber-500/10 via-transparent to-transparent pointer-events-none" />

                <div>
                  <div className="flex items-center justify-between border-b border-zinc-800 pb-4 mb-6">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-xs bg-amber-500/10 text-amber-400 border border-amber-500/20 px-2.5 py-0.5 rounded-full font-extrabold uppercase">
                        {activeStep.duration}
                      </span>
                      <span className="font-mono text-xs text-zinc-500 uppercase">Công đoạn thực hiện</span>
                    </div>
                    <div className="flex items-center gap-1 text-green-400 text-xs font-mono font-bold">
                      <CheckCircle size={14} />
                      <span>{activeStep.status}</span>
                    </div>
                  </div>

                  <h3 className="text-xl md:text-2xl font-extrabold text-white mb-4 uppercase tracking-tight">
                    {activeStep.title}
                  </h3>

                  <div className="text-zinc-300 text-sm md:text-base leading-relaxed mb-6">
                    {isEditMode ? (
                      <textarea
                        value={activeStep.desc}
                        onChange={(e) => handleUpdateStep(activeStep.id, 'desc', e.target.value)}
                        rows={4}
                        className="bg-zinc-950 border border-amber-500/50 rounded p-2 text-zinc-200 text-xs md:text-sm w-full focus:outline-none"
                      />
                    ) : (
                      <p>{activeStep.desc}</p>
                    )}
                  </div>

                  {/* Materials & Components used */}
                  <div className="mb-6 space-y-2">
                    <h5 className="text-xs font-mono uppercase text-zinc-500 font-bold">// Công cụ / Vật liệu sử dụng:</h5>
                    <div className="flex flex-wrap gap-2">
                      {activeStep.materials.map((m, idx) => (
                        <span key={idx} className="bg-zinc-950 border border-zinc-800 text-zinc-300 rounded-lg px-3 py-1 text-xs font-mono">
                          {m}
                        </span>
                      ))}
                    </div>
                  </div>

                  {/* Challenge details */}
                  <div className="bg-amber-500/5 border border-amber-500/10 rounded-xl p-4 space-y-1.5">
                    <div className="flex items-center gap-1.5 text-amber-500 text-xs font-bold uppercase font-mono">
                      <AlertTriangle size={14} />
                      <span>Khó khăn chính & Khắc phục:</span>
                    </div>
                    <p className="text-zinc-400 text-xs leading-relaxed italic">
                      {isEditMode ? (
                        <textarea
                          value={activeStep.challenge}
                          onChange={(e) => handleUpdateStep(activeStep.id, 'challenge', e.target.value)}
                          rows={2}
                          className="bg-zinc-950 border border-amber-500/50 rounded p-1.5 text-zinc-300 text-xs w-full focus:outline-none"
                        />
                      ) : (
                        `"${activeStep.challenge}"`
                      )}
                    </p>
                  </div>
                </div>

                {/* Assembly Photo Preview specifically for Step 3/4 */}
                {(activeStep.id === 3 || activeStep.id === 4) && (
                  <div className="mt-6 border border-zinc-800 rounded-xl overflow-hidden aspect-[16/7] relative">
                    <img 
                      src={project.imageUrlAssembly} 
                      alt="Assembly workspace photo" 
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent flex items-end p-3">
                      <p className="font-mono text-[10px] text-zinc-300 uppercase tracking-wide">
                        📷 Ảnh chụp thực tế: Bàn chế tạo cơ điện tử của nhóm
                      </p>
                    </div>
                  </div>
                )}

              </div>
            </div>

          </div>
        </div>
      </section>

      {/* ROLE ALLOCATION SECTION */}
      <section id="roles" className="py-20 border-b border-zinc-900">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          
          <div className="flex flex-col md:flex-row md:items-end justify-between mb-16 gap-6">
            <div className="space-y-3">
              <span className="font-mono text-xs text-amber-500 uppercase tracking-wider font-semibold block">// Sự phối hợp chuyên nghiệp</span>
              <h2 className="text-3xl md:text-4xl font-extrabold text-white uppercase tracking-tight">Bảng phân công chi tiết</h2>
              <div className="h-1.5 w-16 bg-amber-500 rounded-full" />
            </div>
            <p className="text-zinc-400 text-sm max-w-md">
              Mỗi vị trí đóng vai trò mấu chốt cấu thành hiệu quả của toàn bộ dây chuyền sản xuất robot học đường.
            </p>
          </div>

          {/* Visual Role Allocation Grid */}
          <div className="bg-zinc-900 border border-zinc-800 rounded-2xl overflow-hidden shadow-xl">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse font-sans text-sm">
                <thead>
                  <tr className="bg-zinc-950 border-b border-zinc-800 font-mono text-xs uppercase text-zinc-400">
                    <th className="p-4 pl-6 md:p-5">Vai trò thành viên</th>
                    <th className="p-4 md:p-5">Mô tả công việc phân công</th>
                    <th className="p-4 pr-6 md:p-5">Người đảm nhận</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-800/50">
                  {project.rolesAssignment.map((assignment, index) => {
                    // Match person name to get emoji
                    const matchedMember = project.members.find(m => assignment.memberName.includes(m.name));
                    const avatarEmoji = matchedMember ? matchedMember.avatar : "🔧";
                    
                    return (
                      <tr key={assignment.id} className="hover:bg-zinc-900/40 transition-colors">
                        
                        {/* Role Name */}
                        <td className="p-4 pl-6 md:p-5 font-bold text-white flex items-center gap-2">
                          <span className="text-amber-500 flex-shrink-0">
                            {index % 3 === 0 ? <Camera size={14} /> : index % 3 === 1 ? <Code size={14} /> : <Wrench size={14} />}
                          </span>
                          <span>{assignment.roleName}</span>
                        </td>

                        {/* Description (static reference) */}
                        <td className="p-4 md:p-5 text-zinc-400 text-xs md:text-sm">
                          {assignment.roleName.includes("chụp ảnh") && "Ghi lại hình ảnh, video chất lượng cao mọi lúc, chế tác các thước phim phóng sự tiến trình dự án."}
                          {assignment.roleName.includes("viết bài") && "Tổng hợp các số liệu kỹ thuật, biên tập kịch bản lắp ráp chi tiết phục vụ trang thuyết trình và website."}
                          {assignment.roleName.includes("in 3D") && "Hiệu chỉnh máy in, theo dõi và gia công các mô hình 3D kết cấu chịu lực, sườn rác, chi tiết biểu cảm mắt."}
                          {assignment.roleName.includes("lắp ráp") && "Lắp bánh cơ học, liên kết cánh tay kẹp rác, khớp gối, lắp motor giảm tốc xích và cơ cấu gập nghiêng mắt."}
                          {assignment.roleName.includes("thuyết trình") && "Soạn slide báo cáo, chuẩn bị tài liệu phản biện kỹ thuật, trình bày sinh động dự án trước lớp học."}
                          {assignment.roleName.includes("lập trình") && "Lập trình ngôn ngữ C++ thông minh, tối ưu cảm biến sóng âm siêu âm, hiệu chuẩn động cơ bước và servo."}
                          {assignment.roleName.includes("mạch điện") && "Thiết kế sơ đồ dây, kiểm soát nguồn pin cấp cho Arduino và L298N tránh chạm chập nổ nguồn."}
                        </td>

                        {/* Member Assigned */}
                        <td className="p-4 pr-6 md:p-5 text-zinc-300 font-medium">
                          {isEditMode ? (
                            <select
                              value={assignment.memberName}
                              onChange={(e) => handleUpdateRole(assignment.id, e.target.value)}
                              className="bg-zinc-950 border border-amber-500/50 rounded px-2 py-1 text-xs text-amber-400 focus:outline-none focus:ring-1 focus:ring-amber-500"
                            >
                              {project.members.map(m => (
                                <option key={m.id} value={m.name}>{m.name}</option>
                              ))}
                              <option value="Cả nhóm">Cả nhóm phối hợp</option>
                            </select>
                          ) : (
                            <div className="flex items-center gap-2">
                              <span className="w-6 h-6 rounded-full bg-zinc-950 flex items-center justify-center text-xs border border-zinc-800">
                                {avatarEmoji}
                              </span>
                              <span className="text-zinc-100 font-semibold">{assignment.memberName}</span>
                            </div>
                          )}
                        </td>

                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

        </div>
      </section>

      {/* RESULT SHOWCASE SECTION */}
      <section id="finished" className="py-20 border-b border-zinc-900 bg-zinc-950/20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            
            {/* Left text feedback/emotion */}
            <div className="space-y-6">
              <span className="font-mono text-xs text-amber-500 uppercase tracking-wider font-semibold block">// Thành phẩm hoàn thiện</span>
              <h2 className="text-3xl md:text-4xl font-extrabold text-white uppercase tracking-tight">Thành quả & Cảm xúc của nhóm</h2>
              <div className="h-1.5 w-16 bg-amber-500 rounded-full" />
              
              <div className="text-zinc-300 leading-relaxed text-sm sm:text-base italic bg-zinc-900/40 p-6 rounded-2xl border border-zinc-800 relative">
                <span className="text-5xl text-amber-500/20 font-serif absolute -top-1 -left-1">“</span>
                <p className="relative z-10 pt-4">
                  {isEditMode ? (
                    <textarea
                      value={project.resultText}
                      onChange={(e) => setProject(prev => ({ ...prev, resultText: e.target.value }))}
                      rows={6}
                      className="bg-zinc-950 border border-amber-500/50 rounded p-2 text-zinc-200 text-xs sm:text-sm w-full focus:outline-none"
                    />
                  ) : (
                    project.resultText
                  )}
                </p>
              </div>

              {/* Award / Milestone Badges */}
              <div className="grid grid-cols-2 gap-4">
                <div className="bg-zinc-900/60 border border-zinc-850 p-4 rounded-xl flex items-center gap-3">
                  <div className="p-2 bg-amber-500/10 border border-amber-500/20 text-amber-500 rounded-lg">
                    <Star size={18} />
                  </div>
                  <div>
                    <h5 className="font-bold text-white text-xs uppercase tracking-wide">Đánh giá xuất sắc</h5>
                    <p className="text-[10px] text-zinc-500">Thầy cô chấm điểm tối đa</p>
                  </div>
                </div>
                <div className="bg-zinc-900/60 border border-zinc-850 p-4 rounded-xl flex items-center gap-3">
                  <div className="p-2 bg-green-500/10 border border-green-500/20 text-green-500 rounded-lg">
                    <Heart size={18} />
                  </div>
                  <div>
                    <h5 className="font-bold text-white text-xs uppercase tracking-wide">Yêu thích nhất lớp</h5>
                    <p className="text-[10px] text-zinc-500">Các bạn bầu chọn</p>
                  </div>
                </div>
              </div>

            </div>

            {/* Right Interactive Image Slider/Showcase */}
            <div className="space-y-4">
              <div className="relative rounded-2xl overflow-hidden aspect-[4/3] bg-zinc-900 border border-zinc-800 shadow-xl group">
                <img 
                  src={project.imageUrlFinished} 
                  alt="Wall-E Finished model detail" 
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent flex flex-col justify-end p-6">
                  <span className="text-[10px] font-mono text-amber-400 font-extrabold uppercase mb-1">// SẢN PHẨM KHỎE MẠNH</span>
                  <h4 className="text-white font-extrabold text-lg uppercase tracking-wide">Chú bé dọn rác xanh của 12A1</h4>
                  <p className="text-zinc-400 text-xs">Phần mắt gập xệ xuống biểu cảm rụt rè đặc trưng.</p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="relative rounded-xl overflow-hidden aspect-[4/3] bg-zinc-900 border border-zinc-850 group">
                  <img 
                    src={project.imageUrlAssembly} 
                    alt="Assembly process workbench" 
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/90 to-transparent flex flex-col justify-end p-3">
                    <h5 className="text-white font-bold text-xs">Quá trình lắp ráp</h5>
                    <p className="text-zinc-500 text-[9px] font-mono">Động cơ cơ điện tử DC</p>
                  </div>
                </div>
                <div className="relative rounded-xl overflow-hidden aspect-[4/3] bg-zinc-900 border border-zinc-850 group flex flex-col items-center justify-center p-4 text-center border-dashed border-zinc-700">
                  <Cpu size={24} className="text-amber-500/60 mb-1.5 animate-bounce" />
                  <span className="text-zinc-200 font-bold text-xs uppercase">Tùy biến dự án?</span>
                  <p className="text-zinc-500 text-[10px] mt-1">Bấm nút Chỉnh sửa ở trên để thay tên cả nhóm nha!</p>
                </div>
              </div>
            </div>

          </div>
        </div>
      </section>

      {/* CLASS FEEDBACK & INTERACTION BOARD */}
      <section id="feedbacks" className="py-20 border-b border-zinc-900">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          
          <div className="flex flex-col md:flex-row md:items-end justify-between mb-12 gap-6">
            <div className="space-y-3">
              <span className="font-mono text-xs text-amber-500 uppercase tracking-wider font-semibold block">// Ý kiến từ tập thể lớp</span>
              <h2 className="text-3xl md:text-4xl font-extrabold text-white uppercase tracking-tight">Nhận xét & Góp ý</h2>
              <div className="h-1.5 w-16 bg-amber-500 rounded-full" />
            </div>
            <button
              onClick={() => setShowFeedbackForm(!showFeedbackForm)}
              className="bg-amber-500 hover:bg-amber-400 text-black font-extrabold px-5 py-2.5 rounded-xl text-xs transition-transform hover:scale-105 flex items-center gap-1.5 self-start"
            >
              <Plus size={14} />
              <span>Gửi lời chúc / Đánh giá</span>
            </button>
          </div>

          {/* New Feedback Form Overlay / Collapse */}
          <AnimatePresence>
            {showFeedbackForm && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className="overflow-hidden mb-8"
              >
                <form onSubmit={handleAddFeedback} className="bg-zinc-900 border border-amber-500/30 rounded-2xl p-6 space-y-4 max-w-xl">
                  <h4 className="font-extrabold text-white text-base flex items-center gap-2">
                    <Star className="text-amber-500" size={16} />
                    <span>Gửi lời nhận xét dự án Wall-E</span>
                  </h4>
                  
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <label className="text-zinc-400 text-xs font-semibold block">Họ và Tên của bạn:</label>
                      <input
                        type="text"
                        required
                        value={newFeedback.name}
                        onChange={(e) => setNewFeedback(prev => ({ ...prev, name: e.target.value }))}
                        className="bg-zinc-950 border border-zinc-800 rounded px-3 py-2 text-sm w-full text-zinc-200 focus:outline-none focus:border-amber-500"
                        placeholder="Ví dụ: Nguyễn Văn A"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-zinc-400 text-xs font-semibold block">Lớp / Đơn vị:</label>
                      <input
                        type="text"
                        value={newFeedback.class}
                        onChange={(e) => setNewFeedback(prev => ({ ...prev, class: e.target.value }))}
                        className="bg-zinc-950 border border-zinc-800 rounded px-3 py-2 text-sm w-full text-zinc-200 focus:outline-none focus:border-amber-500"
                        placeholder="Ví dụ: Lớp 12A2, Thầy cô giáo..."
                      />
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-zinc-400 text-xs font-semibold block">Cho điểm dự án:</label>
                    <div className="flex items-center gap-2">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <button
                          key={star}
                          type="button"
                          onClick={() => setNewFeedback(prev => ({ ...prev, score: star }))}
                          className="text-amber-500 hover:scale-110 transition-transform"
                        >
                          <Star size={20} fill={star <= newFeedback.score ? '#f59e0b' : 'none'} />
                        </button>
                      ))}
                      <span className="text-xs text-zinc-500 ml-1">({newFeedback.score} / 5 sao)</span>
                    </div>
                  </div>

                  <div className="space-y-1">
                    <label className="text-zinc-400 text-xs font-semibold block">Lời chúc / Nhận xét chi tiết:</label>
                    <textarea
                      required
                      value={newFeedback.comment}
                      onChange={(e) => setNewFeedback(prev => ({ ...prev, comment: e.target.value }))}
                      rows={3}
                      className="bg-zinc-950 border border-zinc-800 rounded px-3 py-2 text-sm w-full text-zinc-200 focus:outline-none focus:border-amber-500"
                      placeholder="Nhập cảm xúc hoặc lời khuyên nâng cấp robot vào đây..."
                    />
                  </div>

                  <div className="flex items-center gap-3 justify-end">
                    <button
                      type="button"
                      onClick={() => setShowFeedbackForm(false)}
                      className="text-zinc-400 hover:text-white text-xs font-semibold px-4 py-2"
                    >
                      Hủy bỏ
                    </button>
                    <button
                      type="submit"
                      className="bg-amber-500 hover:bg-amber-400 text-black font-bold text-xs px-5 py-2.5 rounded-lg transition-transform"
                    >
                      Gửi nhận xét
                    </button>
                  </div>
                </form>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Feedbacks Grid */}
          <div className="grid md:grid-cols-2 gap-6">
            {feedbacks.map((fb, idx) => (
              <div key={idx} className="bg-zinc-900 border border-zinc-800 p-6 rounded-2xl relative space-y-3">
                <div className="flex items-center justify-between">
                  <div>
                    <h5 className="font-extrabold text-white text-sm">{fb.name}</h5>
                    <span className="text-zinc-500 text-[10px] font-mono">{fb.class} • {fb.date}</span>
                  </div>
                  <div className="flex items-center text-amber-500 gap-0.5">
                    {Array.from({ length: fb.score }).map((_, i) => (
                      <Star key={i} size={12} fill="#f59e0b" />
                    ))}
                  </div>
                </div>
                <p className="text-zinc-300 text-xs md:text-sm leading-relaxed bg-zinc-950/25 p-3 rounded-lg border border-zinc-850">
                  {fb.comment}
                </p>
              </div>
            ))}
          </div>

        </div>
      </section>

      {/* INTERACTIVE CHATBOT PANEL (WALL-E & EVE) */}
      <div className="fixed bottom-6 right-6 z-50">
        
        {/* Toggle chat button */}
        <button
          onClick={() => setIsChatOpen(!isChatOpen)}
          className="w-14 h-14 rounded-full bg-amber-500 hover:bg-amber-400 text-black shadow-lg flex items-center justify-center hover:scale-105 transition-all relative group"
          title="Trò chuyện với Wall-E & EVE"
        >
          {isChatOpen ? <X size={24} /> : <MessageSquare size={24} />}
          {!isChatOpen && (
            <span className="absolute -top-1 -right-1 flex h-3 w-3">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-3 w-3 bg-red-500"></span>
            </span>
          )}
          
          {/* Tooltip on hover */}
          {!isChatOpen && (
            <span className="absolute right-16 bg-zinc-900 border border-zinc-800 text-white text-[10px] font-bold px-2.5 py-1.5 rounded-lg whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none uppercase tracking-wider font-mono">
              💬 Trò chuyện với Robot
            </span>
          )}
        </button>

        {/* Floating Chat Container */}
        <AnimatePresence>
          {isChatOpen && (
            <motion.div
              initial={{ opacity: 0, y: 50, scale: 0.9 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 50, scale: 0.9 }}
              className="absolute bottom-16 right-0 w-[350px] sm:w-[400px] h-[500px] bg-zinc-900 border border-zinc-800 rounded-2xl overflow-hidden shadow-2xl flex flex-col justify-between"
            >
              
              {/* Chat Header */}
              <div className="bg-zinc-950 border-b border-zinc-800 p-4 flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <div className="w-9 h-9 rounded-full bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-500">
                    <Cpu size={18} />
                  </div>
                  <div>
                    <div className="flex items-center gap-1.5">
                      <h4 className="font-extrabold text-white text-xs uppercase tracking-wide">Bộ đôi trợ lý Wall-E & EVE</h4>
                      <span className="inline-block w-2 h-2 rounded-full bg-green-500 animate-pulse" />
                    </div>
                    <span className="text-[10px] text-zinc-500 block">AI điều khiển thông minh • Sẵn sàng</span>
                  </div>
                </div>
                <button 
                  onClick={() => setIsChatOpen(false)}
                  className="text-zinc-500 hover:text-white"
                >
                  <X size={16} />
                </button>
              </div>

              {/* Chat Message Window */}
              <div className="flex-1 p-4 overflow-y-auto space-y-4 bg-zinc-950/20 scrollbar-thin scrollbar-thumb-zinc-800">
                {chatHistory.map((msg, idx) => (
                  <div 
                    key={idx}
                    className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
                  >
                    <div className={`max-w-[85%] rounded-xl p-3 text-xs md:text-sm leading-relaxed ${
                      msg.role === 'user' 
                        ? 'bg-amber-500 text-black font-semibold rounded-br-none' 
                        : 'bg-zinc-900 border border-zinc-850 text-zinc-200 rounded-bl-none'
                    }`}>
                      {msg.role === 'model' ? (
                        <div className="whitespace-pre-line prose prose-invert prose-xs">
                          {msg.content}
                        </div>
                      ) : (
                        msg.content
                      )}
                    </div>
                  </div>
                ))}

                {isChatLoading && (
                  <div className="flex justify-start">
                    <div className="bg-zinc-900 border border-zinc-850 text-zinc-200 rounded-xl rounded-bl-none p-3.5 flex items-center gap-2 text-xs">
                      <span className="inline-block w-1.5 h-1.5 bg-amber-500 rounded-full animate-bounce delay-100" />
                      <span className="inline-block w-1.5 h-1.5 bg-amber-500 rounded-full animate-bounce delay-200" />
                      <span className="inline-block w-1.5 h-1.5 bg-amber-500 rounded-full animate-bounce delay-300" />
                      <span className="text-zinc-500 font-mono text-[10px] ml-1">Wall-E đang gõ...</span>
                    </div>
                  </div>
                )}
                <div ref={chatEndRef} />
              </div>

              {/* Chat Suggestion chips */}
              <div className="p-2 border-t border-zinc-900 bg-zinc-950/40 flex flex-wrap gap-1.5">
                {quickQuestions.map((qq, idx) => (
                  <button
                    key={idx}
                    onClick={() => handleSendChat(qq.text)}
                    className="bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 text-[10px] text-zinc-300 rounded-full px-2.5 py-1 text-left font-medium"
                  >
                    {qq.label}
                  </button>
                ))}
              </div>

              {/* Chat Input form */}
              <form 
                onSubmit={(e) => {
                  e.preventDefault();
                  handleSendChat(chatInput);
                }}
                className="p-3 border-t border-zinc-800 bg-zinc-950 flex items-center gap-2"
              >
                <input
                  type="text"
                  value={chatInput}
                  onChange={(e) => setChatInput(e.target.value)}
                  placeholder="Hỏi Wall-E về cách nối mạch, code, in 3D..."
                  className="bg-zinc-900 border border-zinc-800 rounded-xl px-3 py-2 text-xs flex-1 text-zinc-200 focus:outline-none focus:border-amber-500"
                />
                <button
                  type="submit"
                  disabled={!chatInput.trim() || isChatLoading}
                  className="p-2 bg-amber-500 hover:bg-amber-400 disabled:opacity-50 text-black rounded-xl transition-all"
                >
                  <Send size={14} />
                </button>
              </form>

            </motion.div>
          )}
        </AnimatePresence>

      </div>

      {/* FOOTER */}
      <footer className="bg-zinc-950 border-t border-zinc-900 py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid md:grid-cols-4 gap-8 mb-8">
            <div className="space-y-3">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-500 font-mono font-black text-xs">
                  W·E
                </div>
                <span className="font-extrabold text-base text-white tracking-tight uppercase">Dự án Robot Wall-E</span>
              </div>
              <p className="text-zinc-500 text-xs leading-relaxed">
                Một sản phẩm giáo dục STEM sáng tạo hướng đến môi trường xanh của tập thể nhóm học sinh lớp {project.className}.
              </p>
            </div>

            <div>
              <h6 className="font-mono text-[10px] text-zinc-400 font-bold uppercase tracking-wider mb-3">Linh kiện chính</h6>
              <ul className="space-y-1.5 text-xs text-zinc-500">
                <li>• Board Arduino Uno R3</li>
                <li>• Động cơ bánh xích DC</li>
                <li>• Khớp xoay Servo SG90</li>
                <li>• Cảm biến siêu âm HC-SR04</li>
              </ul>
            </div>

            <div>
              <h6 className="font-mono text-[10px] text-zinc-400 font-bold uppercase tracking-wider mb-3">Bản quyền & Phát triển</h6>
              <ul className="space-y-1.5 text-xs text-zinc-500">
                <li>• Ý tưởng: Pixels Pixar</li>
                <li>• Chế tác: 5 thành viên nhóm</li>
                <li>• Nguồn mở: Thư viện Arduino</li>
                <li>• Bản thiết kế: Tinkercad DIY</li>
              </ul>
            </div>

            <div>
              <h6 className="font-mono text-[10px] text-zinc-400 font-bold uppercase tracking-wider mb-3">Cứu lấy Trái Đất</h6>
              <p className="text-zinc-500 text-xs leading-relaxed italic">
                "Hãy chung tay phân loại rác thải nhựa, tái sinh các linh kiện điện tử cũ để bảo vệ mái nhà chung xanh tươi!" 🌿🌍
              </p>
            </div>
          </div>

          <div className="pt-8 border-t border-zinc-900 flex flex-col sm:flex-row items-center justify-between text-[11px] text-zinc-600 font-mono">
            <p>© 2026 Nhóm Dự án Wall-E - Lớp {project.className}. Bảo lưu mọi quyền tự hào.</p>
            <p>Phát triển với tình yêu khoa học kỹ thuật & môi trường 🧡</p>
          </div>
        </div>
      </footer>

    </div>
  );
}
