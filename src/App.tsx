/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect, useCallback, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Settings, 
  User, 
  Search, 
  Plus, 
  Trash2, 
  X, 
  CheckCircle2, 
  Volume2, 
  Lock,
  ArrowLeft
} from 'lucide-react';

// --- Types ---
interface Teacher {
  id: string;
  name: string;
  subject: string;
}

const DEFAULT_TEACHERS: Teacher[] = [
  { id: '1', name: '김철수', subject: '정보' },
  { id: '2', name: '이영희', subject: '수학' },
  { id: '3', name: '박지민', subject: '영어' },
  { id: '4', name: '최다은', subject: '과학' },
  { id: '5', name: '정우성', subject: '사회' },
  { id: '6', name: '강동원', subject: '체육' },
  { id: '7', name: '한효주', subject: '미술' },
  { id: '8', name: '공유', subject: '음악' },
  { id: '9', name: '송혜교', subject: '도덕' },
  { id: '10', name: '조인성', subject: '한문' },
  { id: '11', name: '손예진', subject: '기술가정' },
  { id: '12', name: '현빈', subject: '정보' },
  { id: '13', name: '전지현', subject: '일본어' },
  { id: '14', name: '유해진', subject: '중국어' },
  { id: '15', name: '마동석', subject: '생활교육' },
  { id: '16', name: '김희애', subject: '진로' },
  { id: '17', name: '조승우', subject: '상담' },
  { id: '18', name: '고현정', subject: '연구' },
  { id: '19', name: '박보검', subject: '교무' },
  { id: '20', name: '유재석', subject: '학년부' },
];

const ADMIN_PASSWORD = '1234';

export default function App() {
  // --- States ---
  const [teachers, setTeachers] = useState<Teacher[]>([]);
  const [studentName, setStudentName] = useState('');
  const [isAdmin, setIsAdmin] = useState(false);
  const [showPasswordModal, setShowPasswordModal] = useState(false);
  const [passwordInput, setPasswordInput] = useState('');
  const [callingTeacher, setCallingTeacher] = useState<Teacher | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  
  // Admin Edit States
  const [editingTeacher, setEditingTeacher] = useState<Partial<Teacher> | null>(null);

  // --- Initial Loading ---
  useEffect(() => {
    const saved = localStorage.getItem('kiosk_teachers');
    if (saved) {
      setTeachers(JSON.parse(saved));
    } else {
      setTeachers(DEFAULT_TEACHERS);
      localStorage.setItem('kiosk_teachers', JSON.stringify(DEFAULT_TEACHERS));
    }
  }, []);

  const saveTeachers = (newTeachers: Teacher[]) => {
    setTeachers(newTeachers);
    localStorage.setItem('kiosk_teachers', JSON.stringify(newTeachers));
  };

  // --- TTS Logic ---
  const announce = useCallback((teacherName: string, student: string) => {
    if (!('speechSynthesis' in window)) return;
    
    // Stop any ongoing speech
    window.speechSynthesis.cancel();

    const name = student.trim() || '익명의';
    const text = `${teacherName} 선생님, ${name} 학생이 밖에서 기다리고 있습니다.`;
    
    const msg = new SpeechSynthesisUtterance(text);
    msg.lang = 'ko-KR';
    msg.rate = 1.0;
    msg.pitch = 1.0;

    // Try to find a natural Korean voice
    const voices = window.speechSynthesis.getVoices();
    const koVoice = voices.find(v => v.lang.includes('KR') || v.lang.includes('ko'));
    if (koVoice) msg.voice = koVoice;

    window.speechSynthesis.speak(msg);
  }, []);

  // --- Handlers ---
  const handleTeacherClick = (teacher: Teacher) => {
    setCallingTeacher(teacher);
    announce(teacher.name, studentName);
    
    // Auto close calling modal after 5 seconds
    setTimeout(() => {
      setCallingTeacher(null);
    }, 5000);
  };

  const handleAdminAccess = () => {
    if (isAdmin) {
      setIsAdmin(false);
    } else {
      setShowPasswordModal(true);
    }
  };

  const verifyPassword = () => {
    if (passwordInput === ADMIN_PASSWORD) {
      setIsAdmin(true);
      setShowPasswordModal(false);
      setPasswordInput('');
    } else {
      alert('비밀번호가 틀렸습니다.');
      setPasswordInput('');
    }
  };

  const filteredTeachers = useMemo(() => {
    return [...teachers]
      .filter(t => 
        t.name.includes(searchQuery) || t.subject.includes(searchQuery)
      )
      .sort((a, b) => a.name.localeCompare(b.name, 'ko'));
  }, [teachers, searchQuery]);

  // --- Admin Funcs ---
  const addOrUpdateTeacher = () => {
    if (!editingTeacher?.name || !editingTeacher?.subject) return;

    if (editingTeacher.id) {
      // Update
      const updated = teachers.map(t => t.id === editingTeacher.id ? (editingTeacher as Teacher) : t);
      saveTeachers(updated);
    } else {
      // Add
      const newTeacher: Teacher = {
        id: Date.now().toString(),
        name: editingTeacher.name,
        subject: editingTeacher.subject
      };
      saveTeachers([...teachers, newTeacher]);
    }
    setEditingTeacher(null);
  };

  const deleteTeacher = (id: string) => {
    if (window.confirm('정말 삭제하시겠습니까?')) {
      saveTeachers(teachers.filter(t => t.id !== id));
    }
  };

  return (
    <div className="min-h-screen bg-[#FFF5F7] text-[#4A373B] font-sans selection:bg-pink-100">
      
      {/* --- Main Header --- */}
      <header className="bg-white shadow-sm border-b border-pink-100 px-6 py-4 flex justify-between items-center sticky top-0 z-40">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 bg-pink-500 rounded-2xl flex items-center justify-center text-white shadow-lg shadow-pink-200">
            <Volume2 size={28} />
          </div>
          <div>
            <h1 className="text-xl font-bold text-gray-800 tracking-tight">선생님 호출 키오스크</h1>
            <p className="text-sm text-pink-400 font-medium">교무실 밖 복도 대기 전용</p>
          </div>
        </div>

        <button 
          onClick={handleAdminAccess}
          className="p-3 text-gray-400 hover:text-pink-500 hover:bg-pink-50 rounded-full transition-colors"
          id="admin-btn"
        >
          {isAdmin ? <ArrowLeft size={24} /> : <Settings size={24} />}
        </button>
      </header>

      <main className="max-w-6xl mx-auto p-6 md:p-8">
        
        {isAdmin ? (
          /* --- ADMIN VIEW --- */
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-6"
          >
            <div className="flex justify-between items-center">
              <h2 className="text-2xl font-bold">선생님 목록 관리</h2>
              <button 
                onClick={() => setEditingTeacher({})}
                className="bg-pink-600 text-white px-5 py-2.5 rounded-xl font-medium flex items-center gap-2 hover:bg-pink-700 transition-all shadow-md active:scale-95"
              >
                <Plus size={20} />
                선생님 추가
              </button>
            </div>

            <div className="bg-white rounded-3xl shadow-xl overflow-hidden border border-pink-50">
              <table className="w-full text-left">
                <thead className="bg-pink-50/50 border-b border-pink-50">
                  <tr>
                    <th className="px-6 py-4 font-semibold text-pink-700">이름</th>
                    <th className="px-6 py-4 font-semibold text-pink-700">담당/과목</th>
                    <th className="px-6 py-4 font-semibold text-pink-700 text-right">관리</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-pink-50">
                  {[...teachers].sort((a,b) => a.name.localeCompare(b.name, 'ko')).map(teacher => (
                    <tr key={teacher.id} className="hover:bg-pink-50/30 transition-colors">
                      <td className="px-6 py-4 font-medium text-gray-800">{teacher.name}</td>
                      <td className="px-6 py-4 text-gray-500">{teacher.subject}</td>
                      <td className="px-6 py-4 text-right space-x-2">
                        <button 
                          onClick={() => setEditingTeacher(teacher)}
                          className="p-2 text-pink-500 hover:bg-pink-100 rounded-lg transition-colors"
                        >
                          편집
                        </button>
                        <button 
                          onClick={() => deleteTeacher(teacher.id)}
                          className="p-2 text-rose-500 hover:bg-rose-50 rounded-lg transition-colors"
                        >
                          <Trash2 size={18} />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {teachers.length === 0 && (
                <div className="p-12 text-center text-gray-400">
                  등록된 선생님이 없습니다.
                </div>
              )}
            </div>
          </motion.div>
        ) : (
          /* --- KIOSK VIEW --- */
          <div className="space-y-10">
            
            {/* Name Input Section */}
            <motion.div 
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="bg-white p-8 rounded-[2.5rem] shadow-2xl shadow-pink-200/20 border border-white flex flex-col items-center gap-6"
            >
              <label className="text-xl font-bold flex items-center gap-2 text-gray-700">
                <User size={24} className="text-pink-500" />
                학생의 이름을 입력해주세요
              </label>
              <div className="w-full max-w-xl relative">
                <input 
                  type="text" 
                  value={studentName}
                  onChange={(e) => setStudentName(e.target.value)}
                  placeholder="예: 홍길동"
                  className="w-full text-center text-3xl font-bold py-6 px-10 rounded-2xl bg-pink-50/50 border-4 border-transparent focus:border-pink-300 focus:bg-white outline-none transition-all placeholder:text-pink-200"
                />
              </div>
            </motion.div>

            {/* Teacher Selection Section */}
            <div className="space-y-6">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <h2 className="text-2xl font-bold flex items-center gap-2">
                   호출할 선생님을 선택하세요
                </h2>
                <div className="relative">
                  <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-pink-300" size={20} />
                  <input 
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="선생님 이름으로 검색..."
                    className="pl-12 pr-6 py-3 rounded-2xl bg-white border border-pink-100 outline-none focus:border-pink-400 focus:ring-4 focus:ring-pink-100 transition-all w-full md:w-80"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
                {filteredTeachers.map((teacher, index) => (
                  <motion.button
                    key={teacher.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.03 }}
                    whileHover={{ scale: 1.05, y: -5 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={() => handleTeacherClick(teacher)}
                    className="bg-white p-6 rounded-3xl shadow-lg border border-transparent hover:border-pink-200 flex flex-col items-center gap-2 group transition-all"
                  >
                    <div className="w-16 h-16 bg-pink-50 text-pink-500 rounded-full flex items-center justify-center text-xl font-bold group-hover:bg-pink-500 group-hover:text-white transition-colors">
                      {teacher.name[0]}
                    </div>
                    <div className="text-center">
                      <p className="text-lg font-bold text-gray-800">{teacher.name}</p>
                      <p className="text-xs font-semibold text-pink-400 uppercase tracking-widest">{teacher.subject}</p>
                    </div>
                  </motion.button>
                ))}
              </div>

              {filteredTeachers.length === 0 && (
                <div className="text-center py-20 bg-white/50 rounded-3xl border-2 border-dashed border-pink-200 text-gray-400">
                  <p className="text-lg">찾으시는 선생님이 없습니다.</p>
                </div>
              )}
            </div>
          </div>
        )}
      </main>

      <footer className="py-12 text-center text-pink-300 text-sm font-medium">
        <p>&copy; {new Date().getFullYear()} 학교 선생님 호출 시스템</p>
      </footer>

      {/* --- MODALS --- */}

      {/* Password Modal */}
      <AnimatePresence>
        {showPasswordModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-6">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowPasswordModal(false)}
              className="absolute inset-0 bg-pink-900/20 backdrop-blur-sm"
            />
            <motion.div 
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="relative bg-white p-8 rounded-[2rem] shadow-2xl w-full max-w-sm flex flex-col items-center gap-6"
            >
              <div className="w-16 h-16 bg-pink-50 text-pink-500 rounded-full flex items-center justify-center">
                <Lock size={32} />
              </div>
              <h3 className="text-xl font-bold text-gray-800">관리자 암호 입력</h3>
              <input 
                type="password"
                value={passwordInput}
                onChange={(e) => setPasswordInput(e.target.value)}
                autoFocus
                onKeyDown={(e) => e.key === 'Enter' && verifyPassword()}
                className="w-full text-center text-2xl tracking-[0.5em] py-4 rounded-xl bg-pink-50 border-2 border-transparent focus:border-pink-400 outline-none transition-all"
                placeholder="****"
              />
              <div className="flex w-full gap-3">
                <button 
                  onClick={() => setShowPasswordModal(false)}
                  className="flex-1 py-3 text-gray-500 font-medium hover:bg-gray-100 rounded-xl transition-colors"
                >
                  취소
                </button>
                <button 
                  onClick={verifyPassword}
                  className="flex-1 py-3 bg-pink-500 text-white font-bold rounded-xl shadow-lg shadow-pink-200 hover:bg-pink-600 transition-all active:scale-95"
                >
                  확인
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Calling Modal */}
      <AnimatePresence>
        {callingTeacher && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-6 pointer-events-none">
            <motion.div 
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.8 }}
              className="bg-white p-10 rounded-[3rem] shadow-2xl border-4 border-pink-400 flex flex-col items-center gap-6 text-center"
            >
              <motion.div
                animate={{ scale: [1, 1.2, 1] }}
                transition={{ repeat: Infinity, duration: 1 }}
                className="text-pink-500"
              >
                <Volume2 size={80} />
              </motion.div>
              <div>
                <h4 className="text-4xl font-black text-gray-800 mb-2">
                  <span className="text-pink-600">{callingTeacher.name}</span> 선생님 호출 중
                </h4>
                <p className="text-xl text-gray-500 font-medium">잠시만 기다려 주세요...</p>
              </div>
              <div className="w-full bg-pink-50 h-2 rounded-full overflow-hidden mt-4">
                <motion.div 
                  initial={{ width: "0%" }}
                  animate={{ width: "100%" }}
                  transition={{ duration: 5 }}
                  className="bg-pink-500 h-full"
                />
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Admin Edit/Add Modal */}
      <AnimatePresence>
        {editingTeacher && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-6">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setEditingTeacher(null)}
              className="absolute inset-0 bg-pink-900/20 backdrop-blur-sm"
            />
            <motion.div 
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="relative bg-white p-8 rounded-[2rem] shadow-2xl w-full max-w-md"
            >
              <div className="flex justify-between items-center mb-6">
                <h3 className="text-xl font-bold text-gray-800">{editingTeacher.id ? '교사 정보 수정' : '새 교사 등록'}</h3>
                <button onClick={() => setEditingTeacher(null)} className="p-2 hover:bg-gray-100 rounded-full transition-colors">
                  <X />
                </button>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-semibold text-gray-600 mb-1">이름</label>
                  <input 
                    type="text"
                    value={editingTeacher.name || ''}
                    onChange={e => setEditingTeacher({...editingTeacher, name: e.target.value})}
                    placeholder="선생님 성함"
                    className="w-full px-4 py-3 rounded-xl bg-pink-50/30 border border-pink-100 focus:border-pink-400 outline-none transition-all"
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-600 mb-1">담당 과목/부서</label>
                  <input 
                    type="text"
                    value={editingTeacher.subject || ''}
                    onChange={e => setEditingTeacher({...editingTeacher, subject: e.target.value})}
                    placeholder="예: 국어, 1학년부"
                    className="w-full px-4 py-3 rounded-xl bg-pink-50/30 border border-pink-100 focus:border-pink-400 outline-none transition-all"
                  />
                </div>
              </div>

              <div className="flex gap-3 mt-8">
                <button 
                  onClick={() => setEditingTeacher(null)}
                  className="flex-1 py-4 text-gray-500 font-medium hover:bg-gray-100 rounded-xl transition-colors"
                >
                  취소
                </button>
                <button 
                  onClick={addOrUpdateTeacher}
                  className="flex-1 py-4 bg-pink-600 text-white font-bold rounded-xl shadow-lg shadow-pink-200 hover:bg-pink-700 transition-all"
                >
                  저장하기
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
}
