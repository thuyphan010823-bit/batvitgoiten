import React from 'react';
import {
  CheckCircle2,
  ArrowRight,
  RotateCcw,
  Sparkles,
  Shuffle,
  HelpCircle,
  XCircle,
  X,
} from 'lucide-react';
import { AnswerKey, Question, Student } from '../types';
import { DUCK_IMAGES_3D, DuckImage3D } from './DuckImage3D';

interface QuizModalProps {
  student: Student | null;
  question: Question | null;
  questionNumber: number;
  totalQuestions: number;
  allQuestionsUsed: boolean;
  selectedAnswer: AnswerKey | null;
  isChecked: boolean;
  onSelectAnswer: (key: AnswerKey) => void;
  onCheckAnswer: () => void;
  onNextQuestion: () => void;
  onShuffleQuestions: () => void;
  onConfirmCalled: () => void;
  onRepick: () => void;
  onClose: () => void;
}

const OPTION_STYLES: Record<
  AnswerKey,
  {
    base: string;
    badge: string;
    selected: string;
  }
> = {
  A: {
    base: 'bg-[#EFF6FF] border-[#60A5FA] text-[#1E3A8A] shadow-[0_5px_0_#3B82F6]',
    badge: 'bg-[#2563EB] text-white',
    selected: 'bg-[#DBEAFE] border-[#1D4ED8] ring-4 ring-[#60A5FA]/50 scale-[1.01]',
  },
  B: {
    base: 'bg-[#FFF7ED] border-[#FB923C] text-[#7C2D12] shadow-[0_5px_0_#EA580C]',
    badge: 'bg-[#EA580C] text-white',
    selected: 'bg-[#FFEDD5] border-[#C2410C] ring-4 ring-[#FB923C]/50 scale-[1.01]',
  },
  C: {
    base: 'bg-[#F5F3FF] border-[#A78BFA] text-[#4C1D95] shadow-[0_5px_0_#7C3AED]',
    badge: 'bg-[#7C3AED] text-white',
    selected: 'bg-[#EDE9FE] border-[#6D28D9] ring-4 ring-[#A78BFA]/50 scale-[1.01]',
  },
};

export const QuizModal: React.FC<QuizModalProps> = ({
  student,
  question,
  questionNumber,
  totalQuestions,
  allQuestionsUsed,
  selectedAnswer,
  isChecked,
  onSelectAnswer,
  onCheckAnswer,
  onNextQuestion,
  onShuffleQuestions,
  onConfirmCalled,
  onRepick,
  onClose,
}) => {
  const isCorrect = isChecked && question !== null && selectedAnswer === question.correct;
  const isWrong = isChecked && question !== null && selectedAnswer !== question.correct;

  // All questions completed view
  if (allQuestionsUsed || !question) {
    return (
      <div
        className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-[#062C1E]/60 backdrop-blur-xs"
        role="dialog"
        aria-modal="true"
      >
        <div className="w-full max-w-2xl rounded-[36px] bg-gradient-to-b from-[#FFFBEB] to-[#FFFFFF] border-[6px] border-[#FACC15] shadow-2xl p-7 sm:p-10 text-center animate-modal-pop">
          <div className="w-36 h-36 mx-auto mb-4 rounded-[28px] overflow-hidden border-4 border-white shadow-xl ring-4 ring-[#FDE047]/60 animate-duck-jump-joy">
            <DuckImage3D
              src={DUCK_IMAGES_3D.happy}
              alt="Chú vịt vàng hoạt hình 3D chúc mừng hoàn thành câu hỏi"
              fallbackMood="happy"
              styleVariant={student?.duckStyle ?? 1}
              className="w-full h-full"
            />
          </div>
          <h2 className="font-display text-3xl sm:text-4xl font-extrabold text-[#15803D]">
            Hoàn thành cả {totalQuestions} câu hỏi ôn tập!
          </h2>
          <p className="mt-3 text-lg sm:text-xl font-semibold text-[#365D4B]">
            Cả lớp giỏi quá! Thầy cô có thể xáo trộn bộ câu hỏi để chơi tiếp cùng các bạn còn lại.
          </p>

          <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={onShuffleQuestions}
              className="btn-cartoon inline-flex items-center gap-2.5 px-7 py-3.5 rounded-2xl bg-gradient-to-b from-[#FACC15] to-[#F59E0B] text-[#78350F] font-display text-xl font-extrabold shadow-[0_6px_0_#B45309] cursor-pointer whitespace-nowrap"
            >
              <Shuffle className="w-6 h-6 shrink-0" />
              <span>XÁO TRỘN CÂU HỎI</span>
            </button>

            {student ? (
              <>
                <button
                  type="button"
                  onClick={onConfirmCalled}
                  className="btn-cartoon inline-flex items-center gap-2 px-6 py-3.5 rounded-2xl bg-[#16A34A] text-white font-display text-lg font-bold shadow-[0_5px_0_#15803D] cursor-pointer whitespace-nowrap"
                >
                  <CheckCircle2 className="w-5 h-5 shrink-0" />
                  <span>XÁC NHẬN ĐÃ GỌI</span>
                </button>
                <button
                  type="button"
                  onClick={onRepick}
                  className="btn-cartoon inline-flex items-center gap-2 px-5 py-3.5 rounded-2xl bg-[#F1F5F9] text-[#334155] border-2 border-[#CBD5E1] font-display text-lg font-bold shadow-[0_4px_0_#CBD5E1] cursor-pointer whitespace-nowrap"
                >
                  <RotateCcw className="w-5 h-5 shrink-0" />
                  <span>CHỌN LẠI</span>
                </button>
              </>
            ) : (
              <button
                type="button"
                onClick={onClose}
                className="btn-cartoon inline-flex items-center gap-2 px-6 py-3.5 rounded-2xl bg-[#F1F5F9] text-[#334155] border-2 border-[#CBD5E1] font-display text-lg font-bold shadow-[0_4px_0_#CBD5E1] cursor-pointer whitespace-nowrap"
              >
                <span>Quay về ao vịt</span>
              </button>
            )}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-[#062C1E]/60 backdrop-blur-xs overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="quiz-question-text"
    >
      <div className="relative w-full max-w-4xl my-auto rounded-[32px] sm:rounded-[38px] bg-[#FFFFFF] border-[5px] border-[#38BDF8] shadow-[0_26px_70px_-14px_rgba(3,105,161,0.45)] overflow-hidden animate-modal-pop">
        {/* Top colorful header bar */}
        <div className="bg-gradient-to-r from-[#0EA5E9] via-[#0284C7] to-[#0EA5E9] px-5 sm:px-8 py-4 text-white flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <span className="font-display text-lg sm:text-xl font-extrabold whitespace-nowrap">
              Câu hỏi ôn tập
            </span>
            <span className="text-sky-200 hidden sm:inline" aria-hidden="true">·</span>
            <span className="font-display text-base sm:text-lg font-bold text-sky-100 whitespace-nowrap tabular-nums">
              Câu {questionNumber}/{totalQuestions}
            </span>
          </div>

          <div className="flex items-center gap-3 min-w-0">
            {student && (
              <div className="flex items-center gap-2 text-base sm:text-lg font-bold text-[#FEF08A] truncate max-w-full">
                <span>Lượt của bạn:</span>
                <span className="font-display text-lg sm:text-xl text-white underline decoration-[#FDE047] decoration-2 underline-offset-4 truncate">
                  {student.name}
                </span>
              </div>
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label="Đóng câu hỏi và quay về ao vịt"
              title="Quay về ao vịt"
              className="w-10 h-10 rounded-xl bg-white/20 hover:bg-white/30 flex items-center justify-center transition-colors cursor-pointer shrink-0"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Main quiz body */}
        <div className="p-5 sm:p-8">
          {/* Duck mascot + question board */}
          <div className="flex flex-col sm:flex-row items-center gap-4 sm:gap-6 mb-6">
            <div className="w-32 h-32 sm:w-40 sm:h-40 shrink-0">
              {isCorrect ? (
                <div className="w-full h-full rounded-[28px] overflow-hidden border-4 border-white shadow-xl ring-4 ring-[#4ADE80]/60 animate-duck-jump-joy">
                  <DuckImage3D
                    src={DUCK_IMAGES_3D.happy}
                    alt="Chú vịt vàng 3D ăn mừng trả lời đúng"
                    fallbackMood="happy"
                    styleVariant={student?.duckStyle ?? 0}
                    className="w-full h-full"
                  />
                </div>
              ) : isWrong ? (
                <div className="w-full h-full rounded-[28px] overflow-hidden border-4 border-white shadow-xl ring-4 ring-[#FCD34D]/70 animate-duck-comfort">
                  <DuckImage3D
                    src={DUCK_IMAGES_3D.comfort}
                    alt="Chú vịt vàng 3D động viên ấm áp"
                    fallbackMood="comfort"
                    styleVariant={student?.duckStyle ?? 0}
                    className="w-full h-full"
                  />
                </div>
              ) : (
                <div className="w-full h-full rounded-[28px] overflow-hidden border-4 border-white shadow-xl ring-4 ring-[#7DD3FC]/70 animate-duck-bob">
                  <DuckImage3D
                    src={DUCK_IMAGES_3D.quiz}
                    alt="Chú vịt vàng 3D cầm bảng câu hỏi"
                    fallbackMood="holding-board"
                    styleVariant={student?.duckStyle ?? 0}
                    className="w-full h-full"
                  />
                </div>
              )}
            </div>

            <div className="flex-1 w-full rounded-3xl bg-[#FEFCE8] border-[3px] border-[#FACC15] px-5 sm:px-7 py-4 sm:py-5 shadow-xs">
              <h2
                id="quiz-question-text"
                className="font-display text-2xl sm:text-3xl md:text-[32px] font-extrabold text-[#163A2A] leading-snug"
              >
                {question.question}
              </h2>
            </div>
          </div>

          {/* 3 Big Colorful Answer Options */}
          <div className="grid grid-cols-1 gap-3.5 sm:gap-4">
            {(['A', 'B', 'C'] as AnswerKey[]).map((key) => {
              const isSelected = selectedAnswer === key;
              const isCorrectOption = key === question.correct;

              let cardClasses = OPTION_STYLES[key].base;
              let badgeClasses = OPTION_STYLES[key].badge;

              if (isChecked) {
                if (isCorrectOption) {
                  cardClasses =
                    'bg-[#DCFCE7] border-[#16A34A] text-[#14532D] shadow-[0_5px_0_#15803D] ring-4 ring-[#4ADE80]/50';
                  badgeClasses = 'bg-[#16A34A] text-white';
                } else if (isSelected && !isCorrectOption) {
                  cardClasses =
                    'bg-[#FEE2E2] border-[#EF4444] text-[#7F1D1D] shadow-[0_5px_0_#DC2626]';
                  badgeClasses = 'bg-[#DC2626] text-white';
                } else {
                  cardClasses =
                    'bg-[#F8FAFC] border-[#CBD5E1] text-[#64748B] opacity-65 shadow-none';
                  badgeClasses = 'bg-[#94A3B8] text-white';
                }
              } else if (isSelected) {
                cardClasses = `${OPTION_STYLES[key].selected} shadow-[0_6px_0_rgba(15,23,42,0.2)]`;
              }

              return (
                <button
                  key={key}
                  type="button"
                  disabled={isChecked}
                  onClick={() => onSelectAnswer(key)}
                  className={`btn-cartoon w-full flex items-center gap-4 px-5 py-4 rounded-2xl border-[3px] text-left cursor-pointer disabled:cursor-default ${cardClasses}`}
                >
                  <span
                    className={`w-12 h-12 sm:w-14 sm:h-14 rounded-2xl font-display text-2xl sm:text-3xl font-extrabold flex items-center justify-center shrink-0 ${badgeClasses}`}
                  >
                    {key}
                  </span>
                  <span className="text-xl sm:text-2xl font-bold leading-snug flex-1">
                    {question.options[key]}
                  </span>
                  {isChecked && isCorrectOption && (
                    <CheckCircle2 className="w-8 h-8 text-[#16A34A] shrink-0" aria-label="Đáp án đúng" />
                  )}
                  {isChecked && isSelected && !isCorrectOption && (
                    <XCircle className="w-8 h-8 text-[#DC2626] shrink-0" aria-label="Chưa đúng" />
                  )}
                  {!isChecked && isSelected && (
                    <span className="text-sm font-extrabold uppercase tracking-wide shrink-0 px-3 py-1 rounded-full bg-white/80 text-[#0F172A]">
                      Đã chọn
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          {/* Result feedback banner (only after KIỂM TRA ĐÁP ÁN) */}
          {isCorrect && (
            <div className="mt-5 rounded-2xl bg-gradient-to-r from-[#DCFCE7] via-[#BBF7D0] to-[#DCFCE7] border-[3px] border-[#16A34A] px-6 py-4 flex items-center justify-center gap-3 text-center animate-name-zoom">
              <Sparkles className="w-8 h-8 text-[#15803D] shrink-0" />
              <span className="font-display text-2xl sm:text-3xl font-extrabold text-[#14532D]">
                CHÍNH XÁC! GIỎI LẮM!
              </span>
              <Sparkles className="w-8 h-8 text-[#15803D] shrink-0" />
            </div>
          )}

          {isWrong && (
            <div className="mt-5 rounded-2xl bg-gradient-to-r from-[#FEF3C7] via-[#FFEDD5] to-[#FEF3C7] border-[3px] border-[#F59E0B] px-6 py-4 text-center animate-modal-pop">
              <p className="font-display text-2xl sm:text-3xl font-extrabold text-[#9A3412]">
                CHƯA CHÍNH XÁC! CỐ GẮNG LẦN SAU NHÉ!
              </p>
              <p className="mt-1 text-base sm:text-lg font-bold text-[#14532D]">
                Đáp án đúng là: <span className="font-display text-xl text-[#15803D]">{question.correct}</span> — {question.options[question.correct]}
              </p>
            </div>
          )}

          {/* Teacher Control Buttons */}
          <div className="mt-6 pt-5 border-t-2 border-dashed border-[#CBD5E1] flex flex-wrap items-center justify-center gap-3">
            {!isChecked ? (
              <button
                type="button"
                disabled={!selectedAnswer}
                onClick={onCheckAnswer}
                className="btn-cartoon inline-flex items-center justify-center gap-2.5 px-8 py-3.5 rounded-2xl bg-gradient-to-b from-[#FACC15] to-[#F59E0B] text-[#78350F] font-display text-xl sm:text-2xl font-extrabold shadow-[0_6px_0_#B45309] disabled:opacity-45 disabled:shadow-none disabled:cursor-not-allowed cursor-pointer whitespace-nowrap"
              >
                <HelpCircle className="w-6 h-6 shrink-0" />
                <span>KIỂM TRA ĐÁP ÁN</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={onNextQuestion}
                className="btn-cartoon inline-flex items-center justify-center gap-2.5 px-7 py-3.5 rounded-2xl bg-gradient-to-b from-[#38BDF8] to-[#0284C7] text-white font-display text-xl font-extrabold shadow-[0_6px_0_#0369A1] cursor-pointer whitespace-nowrap"
              >
                <span>CÂU HỎI TIẾP THEO</span>
                <ArrowRight className="w-6 h-6 shrink-0" />
              </button>
            )}

            {student && (
              <>
                <button
                  type="button"
                  onClick={onConfirmCalled}
                  className="btn-cartoon inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-2xl bg-[#16A34A] text-white font-display text-lg sm:text-xl font-extrabold shadow-[0_5px_0_#15803D] cursor-pointer whitespace-nowrap"
                >
                  <CheckCircle2 className="w-5 h-5 shrink-0" />
                  <span>XÁC NHẬN ĐÃ GỌI</span>
                </button>

                <button
                  type="button"
                  onClick={onRepick}
                  className="btn-cartoon inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-2xl bg-[#F1F5F9] text-[#334155] border-2 border-[#CBD5E1] font-display text-lg font-bold shadow-[0_4px_0_#CBD5E1] cursor-pointer whitespace-nowrap"
                >
                  <RotateCcw className="w-5 h-5 shrink-0" />
                  <span>CHỌN LẠI</span>
                </button>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
