import React, { useState } from 'react';
import { X, CheckCircle2, Clock, RotateCcw } from 'lucide-react';
import { Student } from '../types';

interface TrackerModalProps {
  open: boolean;
  students: Student[];
  onClose: () => void;
  onToggleStatus: (id: string) => void;
  onRequestResetRound: () => void;
}

type FilterMode = 'all' | 'uncalled' | 'called';

export const TrackerModal: React.FC<TrackerModalProps> = ({
  open,
  students,
  onClose,
  onToggleStatus,
  onRequestResetRound,
}) => {
  const [filter, setFilter] = useState<FilterMode>('all');

  if (!open) return null;

  const total = students.length;
  const called = students.filter((s) => s.called).length;
  const uncalled = total - called;
  const percent = total === 0 ? 0 : Math.round((called / total) * 100);

  const filtered = students.filter((s) => {
    if (filter === 'uncalled') return !s.called;
    if (filter === 'called') return s.called;
    return true;
  });

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-[#062C1E]/55 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="tracker-modal-title"
    >
      <div className="w-full max-w-3xl max-h-[90vh] flex flex-col rounded-[32px] bg-white border-4 border-[#0EA5E9] shadow-2xl overflow-hidden animate-modal-pop">
        {/* Header */}
        <div className="bg-gradient-to-r from-[#0284C7] to-[#0D9488] px-6 py-4 text-white flex items-center justify-between gap-4 shrink-0">
          <div>
            <h2
              id="tracker-modal-title"
              className="font-display text-2xl sm:text-3xl font-extrabold leading-tight"
            >
              Bảng theo dõi học sinh
            </h2>
            <p className="text-sm text-sky-100 font-semibold mt-0.5">
              Theo dõi tiến độ tham gia trả lời câu hỏi của cả lớp
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng bảng theo dõi"
            className="w-11 h-11 rounded-2xl bg-white/20 hover:bg-white/30 flex items-center justify-center transition-colors cursor-pointer shrink-0"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* Body */}
        <div className="p-5 sm:p-6 overflow-y-auto custom-scroll flex-1 space-y-5">
          {/* Summary Table matching specification */}
          <div className="rounded-2xl border-2 border-[#E2E8F0] overflow-hidden">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-[#F1F5F9] text-[#334155] text-sm font-extrabold">
                  <th className="px-4 py-2.5 border-b border-[#E2E8F0]">Nội dung</th>
                  <th className="px-4 py-2.5 border-b border-[#E2E8F0] text-right">Thông tin</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E2E8F0] text-base font-bold">
                <tr>
                  <td className="px-4 py-2.5 text-[#334155]">Tổng số học sinh</td>
                  <td className="px-4 py-2.5 text-right text-[#0F172A] tabular-nums">{total}</td>
                </tr>
                <tr className="bg-[#F0FDF4]">
                  <td className="px-4 py-2.5 text-[#166534]">Đã được gọi</td>
                  <td className="px-4 py-2.5 text-right text-[#15803D] tabular-nums">{called}</td>
                </tr>
                <tr className="bg-[#FFFBEB]">
                  <td className="px-4 py-2.5 text-[#92400E]">Chưa được gọi</td>
                  <td className="px-4 py-2.5 text-right text-[#B45309] tabular-nums">{uncalled}</td>
                </tr>
                <tr>
                  <td className="px-4 py-3 text-[#334155]">Tiến độ tham gia</td>
                  <td className="px-4 py-3">
                    <div className="flex items-center justify-end gap-3">
                      <div className="w-32 sm:w-48 h-4 rounded-full bg-[#E2E8F0] overflow-hidden">
                        <div
                          className="h-full rounded-full bg-gradient-to-r from-[#22C55E] to-[#0EA5E9] transition-all duration-300"
                          style={{ width: `${percent}%` }}
                        />
                      </div>
                      <span className="font-display text-lg font-extrabold text-[#0284C7] tabular-nums w-12 text-right">
                        {percent}%
                      </span>
                    </div>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>

          {/* Segmented filter tabs */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="inline-flex items-center gap-1 p-1 rounded-xl bg-[#F1F5F9]">
              {[
                { key: 'all' as FilterMode, label: `Tất cả (${total})` },
                { key: 'uncalled' as FilterMode, label: `Chưa được gọi (${uncalled})` },
                { key: 'called' as FilterMode, label: `Đã tham gia (${called})` },
              ].map((tab) => (
                <button
                  key={tab.key}
                  type="button"
                  onClick={() => setFilter(tab.key)}
                  className={`px-3.5 py-1.5 rounded-lg text-sm font-bold transition-colors cursor-pointer whitespace-nowrap ${
                    filter === tab.key
                      ? 'bg-white text-[#0F172A] shadow-xs'
                      : 'text-[#64748B] hover:text-[#0F172A]'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <button
              type="button"
              disabled={called === 0}
              onClick={onRequestResetRound}
              className="btn-cartoon inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#FEF3C7] text-[#92400E] border-2 border-[#F59E0B] font-display text-base font-bold disabled:opacity-45 cursor-pointer whitespace-nowrap"
            >
              <RotateCcw className="w-4 h-4 shrink-0" />
              <span>CHƠI LẠI TỪ ĐẦU</span>
            </button>
          </div>

          {/* Student participation list */}
          {filtered.length === 0 ? (
            <div className="rounded-2xl border-2 border-dashed border-[#CBD5E1] py-8 text-center text-[#64748B] font-semibold">
              Không có học sinh nào trong mục này.
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {filtered.map((s) => (
                <div
                  key={s.id}
                  className={`flex items-center justify-between gap-3 px-4 py-3 rounded-2xl border-2 transition-colors ${
                    s.called
                      ? 'bg-[#F0FDF4] border-[#86EFAC]'
                      : 'bg-[#FFFBEB] border-[#FDE68A]'
                  }`}
                >
                  <div className="min-w-0">
                    <p className="text-base font-extrabold text-[#163A2A] truncate">
                      {s.name}
                    </p>
                    <div
                      className={`inline-flex items-center gap-1 text-xs font-bold mt-0.5 ${
                        s.called ? 'text-[#15803D]' : 'text-[#B45309]'
                      }`}
                    >
                      {s.called ? (
                        <>
                          <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                          <span>Đã tham gia</span>
                        </>
                      ) : (
                        <>
                          <Clock className="w-3.5 h-3.5 shrink-0" />
                          <span>Chưa được gọi</span>
                        </>
                      )}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => onToggleStatus(s.id)}
                    title={s.called ? 'Chuyển về chưa được gọi' : 'Đánh dấu đã tham gia'}
                    className={`px-3 py-1.5 rounded-xl text-xs font-extrabold cursor-pointer transition-colors whitespace-nowrap shrink-0 ${
                      s.called
                        ? 'bg-white text-[#92400E] border border-[#FCD34D] hover:bg-[#FEF3C7]'
                        : 'bg-[#16A34A] text-white hover:bg-[#15803D]'
                    }`}
                  >
                    {s.called ? 'Hoàn tác' : 'Đánh dấu'}
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-6 py-4 bg-[#F8FAFC] border-t border-[#E2E8F0] flex justify-end shrink-0">
          <button
            type="button"
            onClick={onClose}
            className="btn-cartoon px-7 py-2.5 rounded-2xl bg-[#0284C7] text-white font-display text-lg font-bold shadow-[0_4px_0_#0369A1] cursor-pointer whitespace-nowrap"
          >
            Đóng
          </button>
        </div>
      </div>
    </div>
  );
};
