import React from 'react';
import {
  X,
  Users,
  ClipboardList,
  Volume2,
  VolumeX,
  RotateCcw,
  Shuffle,
  HelpCircle,
  Play,
} from 'lucide-react';

interface TeacherPanelProps {
  open: boolean;
  soundEnabled: boolean;
  totalStudents: number;
  uncalledCount: number;
  calledCount: number;
  remainingQuestions: number;
  totalQuestions: number;
  canCatch: boolean;
  onClose: () => void;
  onStartCatch: () => void;
  onOpenQuestionPreview: () => void;
  onOpenStudents: () => void;
  onOpenTracker: () => void;
  onToggleSound: () => void;
  onShuffleQuestions: () => void;
  onRequestResetRound: () => void;
}

export const TeacherPanel: React.FC<TeacherPanelProps> = ({
  open,
  soundEnabled,
  totalStudents,
  uncalledCount,
  calledCount,
  remainingQuestions,
  totalQuestions,
  canCatch,
  onClose,
  onStartCatch,
  onOpenQuestionPreview,
  onOpenStudents,
  onOpenTracker,
  onToggleSound,
  onShuffleQuestions,
  onRequestResetRound,
}) => {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-[#062C1E]/45 backdrop-blur-xs" role="dialog" aria-modal="true" aria-labelledby="teacher-panel-title">
      <div className="absolute inset-0" onClick={onClose} />
      <aside className="relative z-10 w-full max-w-sm h-full bg-white border-l-4 border-[#FACC15] shadow-2xl flex flex-col animate-modal-pop">
        {/* Header */}
        <div className="bg-gradient-to-r from-[#F59E0B] to-[#EAB308] px-5 py-4 text-[#451A03] flex items-center justify-between gap-3 shrink-0">
          <div>
            <h2 id="teacher-panel-title" className="font-display text-2xl font-extrabold leading-tight">
              Bảng điều khiển
            </h2>
            <p className="text-xs font-bold text-[#78350F] mt-0.5">
              Dành cho giáo viên trình chiếu
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng bảng điều khiển"
            className="w-10 h-10 rounded-xl bg-white/40 hover:bg-white/60 flex items-center justify-center cursor-pointer transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Summary Snapshot */}
        <div className="p-5 overflow-y-auto custom-scroll flex-1 space-y-5">
          <div className="rounded-2xl bg-[#FEFCE8] border-2 border-[#FDE68A] p-4 space-y-2 text-sm font-bold text-[#78350F] tabular-nums">
            <div className="flex justify-between">
              <span>Tổng số học sinh:</span>
              <span className="font-display text-base font-extrabold">{totalStudents}</span>
            </div>
            <div className="flex justify-between text-[#B45309]">
              <span>Chưa được gọi:</span>
              <span className="font-display text-base font-extrabold">{uncalledCount}</span>
            </div>
            <div className="flex justify-between text-[#15803D]">
              <span>Đã tham gia:</span>
              <span className="font-display text-base font-extrabold">{calledCount}</span>
            </div>
            <div className="pt-2 border-t border-[#FDE68A] flex justify-between text-[#0369A1]">
              <span>Câu hỏi còn lại:</span>
              <span className="font-display text-base font-extrabold">
                {remainingQuestions}/{totalQuestions}
              </span>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="space-y-2.5">
            <p className="text-xs font-extrabold uppercase tracking-wider text-[#64748B]">
              Điều khiển nhanh
            </p>

            <button
              type="button"
              disabled={!canCatch}
              onClick={() => {
                onClose();
                onStartCatch();
              }}
              className="btn-cartoon w-full flex items-center gap-3 px-4 py-3 rounded-2xl bg-gradient-to-b from-[#FACC15] to-[#F59E0B] text-[#78350F] font-display text-lg font-extrabold shadow-[0_4px_0_#B45309] disabled:opacity-45 cursor-pointer"
            >
              <Play className="w-5 h-5 shrink-0 fill-current" />
              <span>BẮT VỊT NGAY!</span>
            </button>

            <button
              type="button"
              onClick={() => {
                onClose();
                onOpenQuestionPreview();
              }}
              className="btn-cartoon w-full flex items-center gap-3 px-4 py-3 rounded-2xl bg-[#E0F2FE] text-[#0369A1] border-2 border-[#7DD3FC] font-display text-base font-extrabold cursor-pointer"
            >
              <HelpCircle className="w-5 h-5 shrink-0" />
              <span>MỞ CÂU HỎI</span>
            </button>

            <button
              type="button"
              onClick={() => {
                onClose();
                onShuffleQuestions();
              }}
              className="btn-cartoon w-full flex items-center gap-3 px-4 py-3 rounded-2xl bg-[#F5F3FF] text-[#6D28D9] border-2 border-[#C4B5FD] font-display text-base font-extrabold cursor-pointer"
            >
              <Shuffle className="w-5 h-5 shrink-0" />
              <span>XÁO TRỘN CÂU HỎI</span>
            </button>
          </div>

          <div className="space-y-2.5 pt-2 border-t border-[#E2E8F0]">
            <p className="text-xs font-extrabold uppercase tracking-wider text-[#64748B]">
              Quản lý lớp học
            </p>

            <button
              type="button"
              onClick={() => {
                onClose();
                onOpenStudents();
              }}
              className="btn-cartoon w-full flex items-center gap-3 px-4 py-3 rounded-2xl bg-[#F0FDF4] text-[#166534] border-2 border-[#86EFAC] font-display text-base font-extrabold cursor-pointer"
            >
              <Users className="w-5 h-5 shrink-0" />
              <span>DANH SÁCH HỌC SINH</span>
            </button>

            <button
              type="button"
              onClick={() => {
                onClose();
                onOpenTracker();
              }}
              className="btn-cartoon w-full flex items-center gap-3 px-4 py-3 rounded-2xl bg-[#F8FAFC] text-[#0F172A] border-2 border-[#CBD5E1] font-display text-base font-extrabold cursor-pointer"
            >
              <ClipboardList className="w-5 h-5 shrink-0" />
              <span>BẢNG THEO DÕI</span>
            </button>

            <button
              type="button"
              onClick={onToggleSound}
              className="btn-cartoon w-full flex items-center gap-3 px-4 py-3 rounded-2xl bg-[#FFF7ED] text-[#9A3412] border-2 border-[#FDBA74] font-display text-base font-extrabold cursor-pointer"
            >
              {soundEnabled ? (
                <>
                  <Volume2 className="w-5 h-5 shrink-0" />
                  <span>ÂM THANH: ĐANG BẬT</span>
                </>
              ) : (
                <>
                  <VolumeX className="w-5 h-5 shrink-0" />
                  <span>ÂM THANH: ĐANG TẮT</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={() => {
                onClose();
                onRequestResetRound();
              }}
              className="btn-cartoon w-full flex items-center gap-3 px-4 py-3 rounded-2xl bg-[#FEF2F2] text-[#B91C1C] border-2 border-[#FCA5A5] font-display text-base font-extrabold cursor-pointer"
            >
              <RotateCcw className="w-5 h-5 shrink-0" />
              <span>CHƠI LẠI TỪ ĐẦU</span>
            </button>
          </div>
        </div>
      </aside>
    </div>
  );
};
