import React from 'react';
import { RotateCcw, ClipboardList, Star } from 'lucide-react';
import { DUCK_IMAGES_3D, DuckImage3D } from './DuckImage3D';

interface AllCalledModalProps {
  open: boolean;
  totalStudents: number;
  onClose: () => void;
  onRequestResetRound: () => void;
  onOpenTracker: () => void;
}

export const AllCalledModal: React.FC<AllCalledModalProps> = ({
  open,
  totalStudents,
  onClose,
  onRequestResetRound,
  onOpenTracker,
}) => {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#062C1E]/60 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
    >
      <div className="relative w-full max-w-xl rounded-[36px] bg-gradient-to-b from-[#FFFBEB] via-white to-[#ECFDF5] border-[6px] border-[#FACC15] shadow-2xl p-7 sm:p-9 text-center animate-modal-pop">
        <Star className="absolute top-6 left-7 w-8 h-8 text-[#F59E0B] fill-[#FDE047] animate-star-pop" />
        <Star
          className="absolute top-7 right-7 w-8 h-8 text-[#FB7185] fill-[#FDA4AF] animate-star-pop"
          style={{ animationDelay: '0.4s' }}
        />

        <div className="w-40 h-40 mx-auto mb-4 rounded-[32px] overflow-hidden border-[5px] border-white shadow-xl ring-4 ring-[#FDE047]/70 animate-duck-jump-joy">
          <DuckImage3D
            src={DUCK_IMAGES_3D.happy}
            alt="Chú vịt vàng hoạt hình 3D ăn mừng tất cả học sinh đã tham gia"
            fallbackMood="happy"
            styleVariant={2}
            className="w-full h-full"
          />
        </div>

        <h2 className="font-display text-3xl sm:text-4xl font-extrabold text-[#15803D] leading-tight">
          HOAN HÔ! TẤT CẢ CÁC BẠN ĐÃ ĐƯỢC THAM GIA!
        </h2>
        <p className="mt-3 text-lg font-bold text-[#365D4B] tabular-nums">
          Cả {totalStudents} bạn trong lớp đều đã có một lượt bắt vịt thật vui!
        </p>

        <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            onClick={onRequestResetRound}
            className="btn-cartoon inline-flex items-center gap-2 px-7 py-3.5 rounded-2xl bg-gradient-to-b from-[#FACC15] to-[#F59E0B] text-[#78350F] font-display text-xl font-extrabold shadow-[0_6px_0_#B45309] cursor-pointer whitespace-nowrap"
          >
            <RotateCcw className="w-6 h-6 shrink-0" />
            <span>CHƠI LẠI TỪ ĐẦU</span>
          </button>
          <button
            type="button"
            onClick={() => {
              onClose();
              onOpenTracker();
            }}
            className="btn-cartoon inline-flex items-center gap-2 px-5 py-3.5 rounded-2xl bg-[#0284C7] text-white font-display text-lg font-bold shadow-[0_5px_0_#0369A1] cursor-pointer whitespace-nowrap"
          >
            <ClipboardList className="w-5 h-5 shrink-0" />
            <span>BẢNG THEO DÕI</span>
          </button>
        </div>

        <button
          type="button"
          onClick={onClose}
          className="mt-4 text-sm font-bold text-[#64748B] hover:text-[#163A2A] underline underline-offset-4 cursor-pointer"
        >
          Quay về ao vịt
        </button>
      </div>
    </div>
  );
};
