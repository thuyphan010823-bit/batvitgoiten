import React from 'react';
import { HelpCircle, RotateCcw, CheckCircle2, Star } from 'lucide-react';
import { Student } from '../types';
import { DUCK_IMAGES_3D, DuckImage3D } from './DuckImage3D';

interface PickedStudentModalProps {
  student: Student;
  onOpenQuestion: () => void;
  onConfirmCalled: () => void;
  onRepick: () => void;
  remainingQuestions: number;
}

export const PickedStudentModal: React.FC<PickedStudentModalProps> = ({
  student,
  onOpenQuestion,
  onConfirmCalled,
  onRepick,
  remainingQuestions,
}) => {
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-[#062C1E]/55 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="picked-student-title"
    >
      <div className="relative w-full max-w-2xl rounded-[36px] bg-gradient-to-b from-[#FFFBEB] via-[#FFFFFF] to-[#ECFDF5] border-[6px] border-[#FACC15] shadow-[0_26px_70px_-14px_rgba(6,44,30,0.45)] p-6 sm:p-9 text-center animate-modal-pop">
        {/* Decorative twinkling stars */}
        <Star
          className="absolute top-6 left-7 w-8 h-8 text-[#F59E0B] fill-[#FDE047] animate-star-pop"
          aria-hidden="true"
        />
        <Star
          className="absolute top-8 right-8 w-7 h-7 text-[#F97316] fill-[#FDE047] animate-star-pop"
          style={{ animationDelay: '0.45s' }}
          aria-hidden="true"
        />
        <Star
          className="absolute bottom-24 left-6 w-6 h-6 text-[#FB7185] fill-[#FDA4AF] animate-star-pop"
          style={{ animationDelay: '0.9s' }}
          aria-hidden="true"
        />

        {/* Generated 3D cartoon jumping duckling */}
        <div className="relative mx-auto w-44 h-44 sm:w-48 sm:h-48 mb-3 animate-duck-hop-entry">
          <div className="w-full h-full rounded-[32px] overflow-hidden border-[5px] border-white shadow-[0_14px_30px_rgba(245,158,11,0.35)] ring-4 ring-[#FDE047]/70 animate-duck-jump-joy">
            <DuckImage3D
              src={DUCK_IMAGES_3D.jump}
              alt="Chú vịt vàng hoạt hình 3D nhảy lên bờ chúc mừng"
              fallbackMood="excited"
              styleVariant={student.duckStyle}
              className="w-full h-full"
            />
          </div>
        </div>

        {/* Congratulation heading */}
        <p className="font-display text-lg sm:text-xl font-bold text-[#0F766E] tracking-wide">
          Chúc mừng! Chú vịt đã nhảy lên bờ!
        </p>

        {/* Big projected student name */}
        <div className="my-4 px-5 py-5 rounded-3xl bg-gradient-to-r from-[#FEF3C7] via-[#FDE68A] to-[#FEF3C7] border-4 border-[#F59E0B]/70 shadow-inner animate-name-zoom">
          <h2
            id="picked-student-title"
            className="font-display text-3xl sm:text-5xl font-extrabold text-[#92400E] leading-tight break-words"
          >
            {student.name}
          </h2>
        </div>

        <p className="text-lg sm:text-xl font-bold text-[#163A2A]">
          Chúc mừng! Bạn{' '}
          <span className="text-[#B45309] underline decoration-[#FACC15] decoration-4 underline-offset-4">
            {student.name}
          </span>{' '}
          đã được bắt vịt!
        </p>

        <p className="mt-2 text-sm text-[#4B6B5C] font-semibold">
          Lưu ý: Bạn vẫn ở trạng thái chưa được gọi cho đến khi thầy cô nhấn xác nhận.
        </p>

        {/* Primary Action: Open Question */}
        <div className="mt-6 flex flex-col gap-3 items-center">
          <button
            type="button"
            onClick={onOpenQuestion}
            className="btn-cartoon w-full sm:w-auto inline-flex items-center justify-center gap-3 px-9 py-4 rounded-2xl bg-gradient-to-b from-[#38BDF8] to-[#0284C7] text-white font-display text-2xl sm:text-3xl font-extrabold shadow-[0_7px_0_#0369A1,0_14px_24px_rgba(2,132,199,0.3)] cursor-pointer whitespace-nowrap"
          >
            <HelpCircle className="w-7 h-7 shrink-0" />
            <span>MỞ CÂU HỎI</span>
          </button>

          {remainingQuestions === 0 && (
            <p className="text-xs font-bold text-[#B45309]">
              Bộ câu hỏi đã dùng hết 4 câu — nhấn để xáo trộn và chơi tiếp!
            </p>
          )}

          {/* Secondary Teacher Actions */}
          <div className="w-full flex flex-wrap items-center justify-center gap-3 pt-2">
            <button
              type="button"
              onClick={onConfirmCalled}
              className="btn-cartoon inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-[#16A34A] text-white font-display text-lg font-bold shadow-[0_5px_0_#15803D] cursor-pointer whitespace-nowrap"
            >
              <CheckCircle2 className="w-5 h-5 shrink-0" />
              <span>XÁC NHẬN ĐÃ GỌI</span>
            </button>
            <button
              type="button"
              onClick={onRepick}
              className="btn-cartoon inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-[#F1F5F9] text-[#334155] border-2 border-[#CBD5E1] font-display text-lg font-bold shadow-[0_4px_0_#CBD5E1] cursor-pointer whitespace-nowrap"
            >
              <RotateCcw className="w-5 h-5 shrink-0" />
              <span>CHỌN LẠI</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
