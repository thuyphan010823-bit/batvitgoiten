import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Users,
  ClipboardList,
  Volume2,
  VolumeX,
  SlidersHorizontal,
  Play,
  RotateCcw,
} from 'lucide-react';
import {
  AnswerKey,
  ConfirmDialogState,
  GamePhase,
  ModalType,
  Question,
  Student,
} from './types';
import {
  DEFAULT_QUESTIONS,
  MAX_STUDENTS,
  STORAGE_KEYS,
  createInitialSampleStudents,
  generateId,
  shuffleArray,
} from './data/defaults';
import { soundEngine } from './utils/sound';
import { DuckPond } from './components/DuckPond';
import { PickedStudentModal } from './components/PickedStudentModal';
import { QuizModal } from './components/QuizModal';
import { StudentManagerModal } from './components/StudentManagerModal';
import { TrackerModal } from './components/TrackerModal';
import { TeacherPanel } from './components/TeacherPanel';
import { ConfirmDialog } from './components/ConfirmDialog';
import { ConfettiBurst } from './components/ConfettiBurst';
import { AllCalledModal } from './components/AllCalledModal';

function loadStudents(): Student[] {
  try {
    const initialized = localStorage.getItem(STORAGE_KEYS.INITIALIZED);
    const raw = localStorage.getItem(STORAGE_KEYS.STUDENTS);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        return parsed
          .filter(
            (item): item is Student =>
              item && typeof item.id === 'string' && typeof item.name === 'string'
          )
          .slice(0, MAX_STUDENTS)
          .map((s, idx) => ({
            id: s.id,
            name: s.name.trim(),
            called: Boolean(s.called),
            duckStyle: typeof s.duckStyle === 'number' ? s.duckStyle : idx % 4,
          }));
      }
    }
    if (!initialized) {
      const sample = createInitialSampleStudents();
      localStorage.setItem(STORAGE_KEYS.INITIALIZED, 'true');
      localStorage.setItem(STORAGE_KEYS.STUDENTS, JSON.stringify(sample));
      return sample;
    }
    return [];
  } catch {
    return createInitialSampleStudents();
  }
}

function loadQuestions(): Question[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.QUESTIONS);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) {
        return parsed as Question[];
      }
    }
    localStorage.setItem(STORAGE_KEYS.QUESTIONS, JSON.stringify(DEFAULT_QUESTIONS));
    return DEFAULT_QUESTIONS;
  } catch {
    return DEFAULT_QUESTIONS;
  }
}

function loadUsedQuestionIds(): string[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.USED_QUESTIONS);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        return parsed.filter((id): id is string => typeof id === 'string');
      }
    }
    return [];
  } catch {
    return [];
  }
}

function loadSoundEnabled(): boolean {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.SOUND_ENABLED);
    if (raw === null) return true;
    return raw === 'true';
  } catch {
    return true;
  }
}

export default function App() {
  const [students, setStudents] = useState<Student[]>(loadStudents);
  const [questions] = useState<Question[]>(loadQuestions);
  const [usedQuestionIds, setUsedQuestionIds] = useState<string[]>(loadUsedQuestionIds);
  const [soundEnabled, setSoundEnabled] = useState<boolean>(loadSoundEnabled);

  const [phase, setPhase] = useState<GamePhase>('IDLE');
  const [activeModal, setActiveModal] = useState<ModalType>('NONE');
  const [pickedStudentId, setPickedStudentId] = useState<string | null>(null);
  const [currentQuestionId, setCurrentQuestionId] = useState<string | null>(null);
  const [selectedAnswer, setSelectedAnswer] = useState<AnswerKey | null>(null);
  const [isAnswerChecked, setIsAnswerChecked] = useState(false);

  const [confirmDialog, setConfirmDialog] = useState<ConfirmDialogState | null>(null);
  const [confettiKey, setConfettiKey] = useState(0);
  const [confettiActive, setConfettiActive] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  const swimTimeoutRef = useRef<number | null>(null);
  const suspenseTimeoutRef = useRef<number | null>(null);
  const toastTimeoutRef = useRef<number | null>(null);
  const studentsRef = useRef<Student[]>(students);
  studentsRef.current = students;

  // Sync sound engine with state
  useEffect(() => {
    soundEngine.setEnabled(soundEnabled);
    try {
      localStorage.setItem(STORAGE_KEYS.SOUND_ENABLED, String(soundEnabled));
    } catch {
      // ignore storage errors
    }
  }, [soundEnabled]);

  // Persist students to localStorage
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.INITIALIZED, 'true');
      localStorage.setItem(STORAGE_KEYS.STUDENTS, JSON.stringify(students));
    } catch {
      // ignore storage errors
    }
  }, [students]);

  // Persist used question ids to localStorage
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.USED_QUESTIONS, JSON.stringify(usedQuestionIds));
    } catch {
      // ignore storage errors
    }
  }, [usedQuestionIds]);

  // Cleanup timers and audio on unmount
  useEffect(() => {
    return () => {
      if (swimTimeoutRef.current !== null) window.clearTimeout(swimTimeoutRef.current);
      if (suspenseTimeoutRef.current !== null) window.clearTimeout(suspenseTimeoutRef.current);
      if (toastTimeoutRef.current !== null) window.clearTimeout(toastTimeoutRef.current);
      soundEngine.stopSwimMusic();
    };
  }, []);

  const uncalledStudents = useMemo(() => students.filter((s) => !s.called), [students]);
  const calledCount = students.length - uncalledStudents.length;

  const pickedStudent = useMemo(
    () => students.find((s) => s.id === pickedStudentId) ?? null,
    [students, pickedStudentId]
  );

  const currentQuestion = useMemo(
    () => questions.find((q) => q.id === currentQuestionId) ?? null,
    [questions, currentQuestionId]
  );

  const remainingQuestions = useMemo(
    () => questions.filter((q) => !usedQuestionIds.includes(q.id)),
    [questions, usedQuestionIds]
  );

  const triggerConfetti = useCallback(() => {
    setConfettiKey((k) => k + 1);
    setConfettiActive(true);
  }, []);

  const showToast = useCallback((message: string) => {
    setToast(message);
    if (toastTimeoutRef.current !== null) window.clearTimeout(toastTimeoutRef.current);
    toastTimeoutRef.current = window.setTimeout(() => setToast(null), 3200);
  }, []);

  const handleToggleSound = () => {
    setSoundEnabled((prev) => {
      const next = !prev;
      if (next) {
        soundEngine.setEnabled(true);
        soundEngine.playClick();
      }
      return next;
    });
  };

  /** Start catching a random duck! */
  const handleStartCatch = () => {
    if (phase === 'SWIMMING') return;

    if (students.length === 0) {
      showToast('Danh sách học sinh đang trống! Hãy thêm học sinh trước khi bắt vịt.');
      setActiveModal('STUDENTS');
      return;
    }

    if (uncalledStudents.length === 0) {
      soundEngine.playAllDone();
      triggerConfetti();
      setPhase('ALL_CALLED');
      return;
    }

    // Clear any leftover timers
    if (swimTimeoutRef.current !== null) window.clearTimeout(swimTimeoutRef.current);
    if (suspenseTimeoutRef.current !== null) window.clearTimeout(suspenseTimeoutRef.current);

    // Random duration between 3.4 and 4.4 seconds for thrilling classroom suspense
    const durationMs = 3400 + Math.floor(Math.random() * 1000);

    setPickedStudentId(null);
    setCurrentQuestionId(null);
    setSelectedAnswer(null);
    setIsAnswerChecked(false);
    setPhase('SWIMMING');
    soundEngine.startSwimMusic(durationMs);

    swimTimeoutRef.current = window.setTimeout(() => {
      soundEngine.stopSwimMusic();
      const pool = studentsRef.current.filter((s) => !s.called);
      if (pool.length === 0) {
        setPhase('ALL_CALLED');
        return;
      }
      const winner = pool[Math.floor(Math.random() * pool.length)];
      setPickedStudentId(winner.id);
      setPhase('PICKED');
      soundEngine.playVictoryFanfare();
      triggerConfetti();
    }, durationMs);
  };

  /** Draw a random unused question and open Quiz view */
  const drawNextQuestion = useCallback(
    (overrideUsedIds?: string[]) => {
      const used = overrideUsedIds ?? usedQuestionIds;
      const available = questions.filter((q) => !used.includes(q.id));

      setSelectedAnswer(null);
      setIsAnswerChecked(false);

      if (available.length === 0) {
        setCurrentQuestionId(null);
        setPhase('QUIZ_DONE');
        return;
      }

      const shuffled = shuffleArray(available);
      const nextQ = shuffled[0];
      setCurrentQuestionId(nextQ.id);
      setUsedQuestionIds((prev) => (overrideUsedIds ? [...overrideUsedIds, nextQ.id] : [...prev, nextQ.id]));
      setPhase('QUIZ');
    },
    [questions, usedQuestionIds]
  );

  const handleOpenQuestion = () => {
    soundEngine.playClick();
    // If currently looking at a picked student, draw an unused question
    drawNextQuestion();
  };

  const handleSelectAnswer = (key: AnswerKey) => {
    if (isAnswerChecked) return;
    soundEngine.playClick();
    setSelectedAnswer(key);
  };

  const handleCheckAnswer = () => {
    if (!currentQuestion || !selectedAnswer || isAnswerChecked) return;
    setIsAnswerChecked(true);
    if (selectedAnswer === currentQuestion.correct) {
      soundEngine.playCorrect();
      triggerConfetti();
    } else {
      soundEngine.playWrong();
    }
  };

  const handleNextQuestion = () => {
    soundEngine.playClick();
    drawNextQuestion();
  };

  const handleShuffleQuestions = () => {
    soundEngine.playClick();
    setUsedQuestionIds([]);
    if (phase === 'QUIZ' || phase === 'QUIZ_DONE') {
      drawNextQuestion([]);
    } else {
      showToast('Đã xáo trộn lại cả 4 câu hỏi ôn tập!');
    }
  };

  /** Confirm student as called (ONLY moment status changes to called!) */
  const handleConfirmCalled = () => {
    if (!pickedStudentId) {
      setPhase('IDLE');
      return;
    }

    soundEngine.playClick();
    const updated = students.map((s) =>
      s.id === pickedStudentId ? { ...s, called: true } : s
    );
    setStudents(updated);
    const confirmedName = pickedStudent?.name ?? 'học sinh';
    setPickedStudentId(null);
    setCurrentQuestionId(null);
    setSelectedAnswer(null);
    setIsAnswerChecked(false);

    const remainingUncalled = updated.filter((s) => !s.called).length;
    if (remainingUncalled === 0 && updated.length > 0) {
      setPhase('ALL_CALLED');
      soundEngine.playAllDone();
      triggerConfetti();
    } else {
      setPhase('IDLE');
      showToast(`Đã xác nhận bạn ${confirmedName} tham gia!`);
    }
  };

  /** Re-pick: leave student UNCALLED and return to the pond without auto-picking */
  const handleRepick = () => {
    soundEngine.playClick();
    const name = pickedStudent?.name;
    setPickedStudentId(null);
    setCurrentQuestionId(null);
    setSelectedAnswer(null);
    setIsAnswerChecked(false);
    setPhase('IDLE');
    if (name) {
      showToast(`Bạn ${name} vẫn được giữ trong danh sách chưa được gọi.`);
    }
  };

  // Student CRUD Handlers
  const handleAddStudent = (name: string) => {
    setStudents((prev) => {
      if (prev.length >= MAX_STUDENTS) return prev;
      return [
        ...prev,
        {
          id: generateId('hs'),
          name,
          called: false,
          duckStyle: prev.length % 4,
        },
      ];
    });
  };

  const handleBulkAdd = (names: string[]) => {
    let added = 0;
    let skipped = 0;
    let limitReached = false;

    setStudents((prev) => {
      const existingLower = new Set(prev.map((s) => s.name.toLowerCase()));
      const next = [...prev];
      for (const rawName of names) {
        const clean = rawName.trim();
        if (!clean) continue;
        if (next.length >= MAX_STUDENTS) {
          limitReached = true;
          skipped += 1;
          continue;
        }
        if (existingLower.has(clean.toLowerCase())) {
          skipped += 1;
          continue;
        }
        existingLower.add(clean.toLowerCase());
        next.push({
          id: generateId('hs'),
          name: clean,
          called: false,
          duckStyle: next.length % 4,
        });
        added += 1;
      }
      return next;
    });

    return { added, skipped, limitReached };
  };

  const handleEditStudent = (id: string, newName: string) => {
    setStudents((prev) => prev.map((s) => (s.id === id ? { ...s, name: newName } : s)));
  };

  const handleDeleteStudent = (id: string) => {
    setStudents((prev) => prev.filter((s) => s.id !== id));
    if (pickedStudentId === id) {
      setPickedStudentId(null);
      if (phase === 'PICKED') setPhase('IDLE');
    }
  };

  const handleToggleStudentStatus = (id: string) => {
    soundEngine.playClick();
    setStudents((prev) =>
      prev.map((s) => (s.id === id ? { ...s, called: !s.called } : s))
    );
  };

  const requestClearAllStudents = () => {
    setConfirmDialog({
      title: 'Xóa toàn bộ danh sách?',
      message: `Bạn có chắc muốn xóa tất cả ${students.length} học sinh khỏi danh sách không? Hành động này không thể hoàn tác.`,
      confirmLabel: 'Xóa tất cả',
      cancelLabel: 'Giữ lại',
      danger: true,
      onConfirm: () => {
        setStudents([]);
        setPickedStudentId(null);
        setPhase('IDLE');
        showToast('Đã xóa toàn bộ danh sách học sinh.');
      },
    });
  };

  const requestResetSample = () => {
    setConfirmDialog({
      title: 'Nạp danh sách mẫu 10 học sinh?',
      message: 'Danh sách hiện tại sẽ được thay thế bằng 10 tên học sinh mẫu để thầy cô chạy thử trò chơi.',
      confirmLabel: 'Nạp mẫu',
      cancelLabel: 'Hủy bỏ',
      danger: false,
      onConfirm: () => {
        setStudents(createInitialSampleStudents());
        setPickedStudentId(null);
        setPhase('IDLE');
        showToast('Đã nạp danh sách mẫu 10 học sinh.');
      },
    });
  };

  const requestResetRound = () => {
    setConfirmDialog({
      title: 'Chơi lại từ đầu?',
      message:
        'Tất cả học sinh sẽ quay về trạng thái chưa được gọi và bộ 4 câu hỏi sẽ được xáo trộn lại.',
      confirmLabel: 'Chơi lại từ đầu',
      cancelLabel: 'Hủy bỏ',
      danger: false,
      onConfirm: () => {
        soundEngine.playClick();
        setStudents((prev) => prev.map((s) => ({ ...s, called: false })));
        setUsedQuestionIds([]);
        setPickedStudentId(null);
        setCurrentQuestionId(null);
        setSelectedAnswer(null);
        setIsAnswerChecked(false);
        setPhase('IDLE');
        showToast('Đã đặt lại vòng chơi mới! Sẵn sàng bắt vịt!');
      },
    });
  };

  const currentQuestionNumber = currentQuestion
    ? Math.max(1, usedQuestionIds.indexOf(currentQuestion.id) + 1)
    : Math.min(usedQuestionIds.length, questions.length);

  return (
    <div
      className="min-h-screen w-full flex flex-col relative overflow-x-hidden"
      style={{
        background:
          'linear-gradient(180deg, #E0F2FE 0%, #ECFDF5 32%, #DCFCE7 78%, #BBF7D0 100%)',
      }}
    >
      {/* Decorative soft sky clouds at the top */}
      <div className="absolute top-3 left-6 pointer-events-none opacity-80 animate-cloud-drift hidden sm:block">
        <svg width="110" height="44" viewBox="0 0 110 44" fill="none" aria-hidden="true">
          <path
            d="M22 36 H88 C98 36 104 29 102 21 C100 14 93 11 86 12 C82 4 71 0 61 4 C54 6 50 11 48 15 C42 13 35 15 32 20 C24 19 16 24 16 30 C16 34 18 36 22 36 Z"
            fill="#FFFFFF"
          />
        </svg>
      </div>
      <div
        className="absolute top-6 right-12 pointer-events-none opacity-75 animate-cloud-drift hidden md:block"
        style={{ animationDelay: '2.5s' }}
      >
        <svg width="96" height="38" viewBox="0 0 110 44" fill="none" aria-hidden="true">
          <path
            d="M22 36 H88 C98 36 104 29 102 21 C100 14 93 11 86 12 C82 4 71 0 61 4 C54 6 50 11 48 15 C42 13 35 15 32 20 C24 19 16 24 16 30 C16 34 18 36 22 36 Z"
            fill="#FFFFFF"
          />
        </svg>
      </div>

      {/* Main Content Container */}
      <div className="relative z-10 w-full max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 pt-4 pb-6 flex-1 flex flex-col">
        {/* Top Header: Title + Quiet Lesson Info + Compact Utility Controls */}
        <header className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3 mb-4">
          <div className="text-center lg:text-left">
            <h1
              className="font-display text-3xl sm:text-4xl lg:text-[42px] font-extrabold tracking-tight text-[#0F5132] leading-none"
              style={{
                textShadow: '0 2px 0 rgba(255,255,255,0.9)',
                textWrap: 'balance',
              }}
            >
              BẮT VỊT – BẠN NÀO MAY MẮN?
            </h1>
            <p className="mt-1.5 text-sm sm:text-base font-bold text-[#1E6B47]">
              “Cùng bắt một chú vịt để xem bạn nào sẽ được thử sức nhé!”
            </p>
          </div>

          {/* Utility Toolbar (single-line, high-contrast buttons for classroom projector) */}
          <nav
            aria-label="Công cụ giáo viên"
            className="flex flex-wrap items-center justify-center lg:justify-end gap-2 shrink-0"
          >
            <button
              type="button"
              onClick={() => {
                soundEngine.playClick();
                setActiveModal('STUDENTS');
              }}
              className="btn-cartoon inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white text-[#166534] border-2 border-[#86EFAC] shadow-[0_3px_0_#4ADE80] font-display text-sm sm:text-base font-bold cursor-pointer whitespace-nowrap shrink-0"
            >
              <Users className="w-4 h-4 shrink-0" />
              <span>Danh sách</span>
            </button>

            <button
              type="button"
              onClick={() => {
                soundEngine.playClick();
                setActiveModal('TRACKER');
              }}
              className="btn-cartoon inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white text-[#0369A1] border-2 border-[#7DD3FC] shadow-[0_3px_0_#38BDF8] font-display text-sm sm:text-base font-bold cursor-pointer whitespace-nowrap shrink-0"
            >
              <ClipboardList className="w-4 h-4 shrink-0" />
              <span>Theo dõi</span>
            </button>

            <button
              type="button"
              onClick={handleToggleSound}
              aria-label={soundEnabled ? 'Tắt âm thanh' : 'Bật âm thanh'}
              title={soundEnabled ? 'Tắt âm thanh' : 'Bật âm thanh'}
              className={`btn-cartoon inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border-2 font-display text-sm sm:text-base font-bold cursor-pointer whitespace-nowrap shrink-0 ${
                soundEnabled
                  ? 'bg-[#FFFBEB] text-[#B45309] border-[#FCD34D] shadow-[0_3px_0_#F59E0B]'
                  : 'bg-[#F1F5F9] text-[#64748B] border-[#CBD5E1] shadow-[0_3px_0_#94A3B8]'
              }`}
            >
              {soundEnabled ? (
                <Volume2 className="w-4 h-4 shrink-0" />
              ) : (
                <VolumeX className="w-4 h-4 shrink-0" />
              )}
              <span>{soundEnabled ? 'Âm thanh' : 'Đã tắt'}</span>
            </button>

            <button
              type="button"
              onClick={() => {
                soundEngine.playClick();
                setActiveModal('CONTROLS');
              }}
              className="btn-cartoon inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#FEF3C7] text-[#92400E] border-2 border-[#F59E0B] shadow-[0_3px_0_#D97706] font-display text-sm sm:text-base font-bold cursor-pointer whitespace-nowrap shrink-0"
            >
              <SlidersHorizontal className="w-4 h-4 shrink-0" />
              <span>Điều khiển</span>
            </button>
          </nav>
        </header>

        {/* Main Centerpiece: Lush Animated Duck Pond */}
        <main className="flex-1 flex flex-col justify-center">
          <DuckPond
            uncalledStudents={uncalledStudents}
            isSwimming={phase === 'SWIMMING'}
            onStartCatch={handleStartCatch}
            totalStudents={students.length}
          />

          {/* Bottom Control Area: Big Primary CTA + Unboxed Clean Counts */}
          <section className="mt-5 flex flex-col sm:flex-row items-center justify-between gap-4 px-1">
            {/* Unboxed summary metadata */}
            <div className="flex items-center gap-3 text-base sm:text-lg font-extrabold text-[#163A2A] tabular-nums order-2 sm:order-1">
              <span>
                Chưa được gọi:{' '}
                <span className="font-display text-2xl text-[#B45309]">
                  {uncalledStudents.length}
                </span>
              </span>
              <span className="text-[#16A34A]/50" aria-hidden="true">·</span>
              <span>
                Đã tham gia:{' '}
                <span className="font-display text-2xl text-[#15803D]">
                  {calledCount}
                </span>
              </span>
            </div>

            {/* Huge Prominent Catch Duck Button */}
            <button
              type="button"
              disabled={phase === 'SWIMMING'}
              onClick={handleStartCatch}
              className={`btn-cartoon order-1 sm:order-2 w-full sm:w-auto inline-flex items-center justify-center gap-3 px-10 sm:px-14 py-4 sm:py-5 rounded-3xl bg-gradient-to-b from-[#FDE047] via-[#FACC15] to-[#F59E0B] text-[#78350F] border-4 border-[#FFFFFF]/90 font-display text-2xl sm:text-4xl font-extrabold tracking-wide shadow-[0_8px_0_#B45309,0_18px_32px_rgba(180,83,9,0.28)] cursor-pointer disabled:opacity-75 disabled:cursor-wait whitespace-nowrap ${
                phase === 'IDLE' && uncalledStudents.length > 0 ? 'animate-cta-float' : ''
              }`}
            >
              <Play className="w-7 h-7 sm:w-8 sm:h-8 fill-[#78350F] shrink-0" />
              <span>{phase === 'SWIMMING' ? 'ĐANG BẮT VỊT...' : 'BẮT VỊT NGAY!'}</span>
            </button>

            {/* Right quick status & reset round */}
            <div className="flex items-center gap-3 text-sm sm:text-base font-bold text-[#0369A1] order-3 tabular-nums">
              <span>
                Câu hỏi: {remainingQuestions.length}/{questions.length}
              </span>
              <span className="text-[#0369A1]/40" aria-hidden="true">·</span>
              <button
                type="button"
                onClick={requestResetRound}
                className="inline-flex items-center gap-1 text-[#92400E] hover:text-[#78350F] underline decoration-[#F59E0B] decoration-2 underline-offset-4 cursor-pointer whitespace-nowrap"
              >
                <RotateCcw className="w-4 h-4 shrink-0" />
                <span>Chơi lại</span>
              </button>
            </div>
          </section>
        </main>
      </div>

      {/* Transient friendly toast notification */}
      {toast && (
        <div className="fixed bottom-5 left-1/2 -translate-x-1/2 z-[110] px-6 py-3 rounded-2xl bg-[#163A2A] text-white font-bold text-sm sm:text-base shadow-xl animate-modal-pop max-w-[92vw] text-center">
          {toast}
        </div>
      )}

      {/* Celebratory Canvas Confetti */}
      <ConfettiBurst active={confettiActive} burstKey={confettiKey} />

      {/* Picked Student Overlay */}
      {phase === 'PICKED' && pickedStudent && (
        <PickedStudentModal
          student={pickedStudent}
          onOpenQuestion={handleOpenQuestion}
          onConfirmCalled={handleConfirmCalled}
          onRepick={handleRepick}
          remainingQuestions={remainingQuestions.length}
        />
      )}

      {/* Interactive Quiz Overlay */}
      {(phase === 'QUIZ' || phase === 'QUIZ_DONE') && (
        <QuizModal
          student={pickedStudent}
          question={currentQuestion}
          questionNumber={currentQuestionNumber}
          totalQuestions={questions.length}
          allQuestionsUsed={phase === 'QUIZ_DONE'}
          selectedAnswer={selectedAnswer}
          isChecked={isAnswerChecked}
          onSelectAnswer={handleSelectAnswer}
          onCheckAnswer={handleCheckAnswer}
          onNextQuestion={handleNextQuestion}
          onShuffleQuestions={handleShuffleQuestions}
          onConfirmCalled={handleConfirmCalled}
          onRepick={handleRepick}
          onClose={() => {
            soundEngine.playClick();
            setPhase(pickedStudent ? 'PICKED' : 'IDLE');
          }}
        />
      )}

      {/* All Students Called Celebration Modal */}
      <AllCalledModal
        open={phase === 'ALL_CALLED'}
        totalStudents={students.length}
        onClose={() => setPhase('IDLE')}
        onRequestResetRound={requestResetRound}
        onOpenTracker={() => setActiveModal('TRACKER')}
      />

      {/* Student List Manager */}
      <StudentManagerModal
        open={activeModal === 'STUDENTS'}
        students={students}
        onClose={() => setActiveModal('NONE')}
        onAddStudent={handleAddStudent}
        onBulkAdd={handleBulkAdd}
        onEditStudent={handleEditStudent}
        onDeleteStudent={handleDeleteStudent}
        onRequestClearAll={requestClearAllStudents}
        onRequestResetSample={requestResetSample}
      />

      {/* Tracking Board */}
      <TrackerModal
        open={activeModal === 'TRACKER'}
        students={students}
        onClose={() => setActiveModal('NONE')}
        onToggleStatus={handleToggleStudentStatus}
        onRequestResetRound={requestResetRound}
      />

      {/* Teacher Control Drawer */}
      <TeacherPanel
        open={activeModal === 'CONTROLS'}
        soundEnabled={soundEnabled}
        totalStudents={students.length}
        uncalledCount={uncalledStudents.length}
        calledCount={calledCount}
        remainingQuestions={remainingQuestions.length}
        totalQuestions={questions.length}
        canCatch={phase !== 'SWIMMING'}
        onClose={() => setActiveModal('NONE')}
        onStartCatch={handleStartCatch}
        onOpenQuestionPreview={handleOpenQuestion}
        onOpenStudents={() => setActiveModal('STUDENTS')}
        onOpenTracker={() => setActiveModal('TRACKER')}
        onToggleSound={handleToggleSound}
        onShuffleQuestions={handleShuffleQuestions}
        onRequestResetRound={requestResetRound}
      />

      {/* Custom In-App Confirmation Dialog */}
      <ConfirmDialog
        dialog={confirmDialog}
        onClose={() => setConfirmDialog(null)}
      />
    </div>
  );
}
