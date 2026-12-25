import React, { useState } from 'react';
import {
  X,
  UserPlus,
  Trash2,
  Pencil,
  Check,
  Upload,
  RotateCcw,
} from 'lucide-react';
import { Student } from '../types';
import { MAX_STUDENTS } from '../data/defaults';

interface StudentManagerModalProps {
  open: boolean;
  students: Student[];
  onClose: () => void;
  onAddStudent: (name: string) => void;
  onBulkAdd: (names: string[]) => { added: number; skipped: number; limitReached: boolean };
  onEditStudent: (id: string, newName: string) => void;
  onDeleteStudent: (id: string) => void;
  onRequestClearAll: () => void;
  onRequestResetSample: () => void;
}

export const StudentManagerModal: React.FC<StudentManagerModalProps> = ({
  open,
  students,
  onClose,
  onAddStudent,
  onBulkAdd,
  onEditStudent,
  onDeleteStudent,
  onRequestClearAll,
  onRequestResetSample,
}) => {
  const [newName, setNewName] = useState('');
  const [bulkText, setBulkText] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingValue, setEditingValue] = useState('');
  const [feedback, setFeedback] = useState<string | null>(null);

  if (!open) return null;

  const calledCount = students.filter((s) => s.called).length;
  const uncalledCount = students.length - calledCount;
  const isFull = students.length >= MAX_STUDENTS;

  const showFeedback = (msg: string) => {
    setFeedback(msg);
    window.setTimeout(() => setFeedback(null), 3500);
  };

  const handleAddSingle = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newName.trim();
    if (!trimmed) return;
    if (isFull) {
      showFeedback(`Đã đạt tối đa ${MAX_STUDENTS} học sinh.`);
      return;
    }
    onAddStudent(trimmed);
    setNewName('');
    showFeedback(`Đã thêm "${trimmed}" vào danh sách.`);
  };

  const handleBulkImport = () => {
    const lines = bulkText
      .split(/\r?\n/)
      .map((line) => line.trim())
      .filter((line) => line.length > 0);
    if (lines.length === 0) {
      showFeedback('Vui lòng dán ít nhất một tên học sinh (mỗi tên một dòng).');
      return;
    }
    const result = onBulkAdd(lines);
    setBulkText('');
    if (result.limitReached) {
      showFeedback(
        `Đã thêm ${result.added} học sinh. Đã đạt giới hạn tối đa ${MAX_STUDENTS} học sinh (bỏ qua ${result.skipped}).`
      );
    } else if (result.skipped > 0) {
      showFeedback(`Đã thêm ${result.added} học sinh (bỏ qua ${result.skipped} dòng trùng).`);
    } else {
      showFeedback(`Đã thêm thành công ${result.added} học sinh!`);
    }
  };

  const startEdit = (student: Student) => {
    setEditingId(student.id);
    setEditingValue(student.name);
  };

  const commitEdit = () => {
    if (!editingId) return;
    const trimmed = editingValue.trim();
    if (trimmed) {
      onEditStudent(editingId, trimmed);
    }
    setEditingId(null);
    setEditingValue('');
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-[#062C1E]/55 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="student-manager-title"
    >
      <div className="w-full max-w-3xl max-h-[90vh] flex flex-col rounded-[32px] bg-white border-4 border-[#22C55E] shadow-2xl overflow-hidden animate-modal-pop">
        {/* Header */}
        <div className="bg-gradient-to-r from-[#16A34A] to-[#0D9488] px-6 py-4 text-white flex items-center justify-between gap-4 shrink-0">
          <div>
            <h2
              id="student-manager-title"
              className="font-display text-2xl sm:text-3xl font-extrabold leading-tight"
            >
              Danh sách học sinh
            </h2>
            <p className="text-sm text-emerald-100 font-semibold mt-0.5 tabular-nums">
              Tổng: {students.length}/{MAX_STUDENTS} · Chưa được gọi: {uncalledCount} · Đã tham gia: {calledCount}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng bảng danh sách"
            className="w-11 h-11 rounded-2xl bg-white/20 hover:bg-white/30 flex items-center justify-center transition-colors cursor-pointer shrink-0"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* Body */}
        <div className="p-5 sm:p-6 overflow-y-auto custom-scroll flex-1 space-y-5">
          {feedback && (
            <div className="rounded-2xl bg-[#ECFDF5] border-2 border-[#34D399] text-[#065F46] px-4 py-2.5 text-sm sm:text-base font-bold">
              {feedback}
            </div>
          )}

          {/* Add single student */}
          <form onSubmit={handleAddSingle} className="flex flex-col sm:flex-row gap-2.5">
            <input
              type="text"
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              placeholder="Nhập tên học sinh mới..."
              maxLength={60}
              className="flex-1 px-4 py-3 rounded-2xl border-2 border-[#CBD5E1] focus:border-[#16A34A] focus:outline-none text-base font-semibold text-[#163A2A] placeholder:text-[#94A3B8]"
            />
            <button
              type="submit"
              disabled={!newName.trim() || isFull}
              className="btn-cartoon inline-flex items-center justify-center gap-2 px-5 py-3 rounded-2xl bg-[#16A34A] text-white font-display text-lg font-bold shadow-[0_4px_0_#15803D] disabled:opacity-45 disabled:shadow-none cursor-pointer whitespace-nowrap"
            >
              <UserPlus className="w-5 h-5 shrink-0" />
              <span>Thêm bạn</span>
            </button>
          </form>

          {/* Bulk paste box */}
          <div className="rounded-2xl bg-[#F0FDF4] border-2 border-[#BBF7D0] p-4">
            <label
              htmlFor="bulk-student-input"
              className="block font-display text-lg font-bold text-[#14532D] mb-1.5"
            >
              Dán nhanh nhiều tên (mỗi tên một dòng)
            </label>
            <textarea
              id="bulk-student-input"
              rows={4}
              value={bulkText}
              onChange={(e) => setBulkText(e.target.value)}
              placeholder={'Ví dụ:\nNguyễn Văn An\nTrần Thị Bình\nLê Hoàng Nam'}
              className="w-full px-3.5 py-2.5 rounded-xl border-2 border-[#86EFAC] bg-white focus:border-[#16A34A] focus:outline-none text-base font-semibold text-[#163A2A] resize-y"
            />
            <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs sm:text-sm font-semibold text-[#166534]">
                Hỗ trợ tối đa {MAX_STUDENTS} học sinh · Tự động lưu trên trình duyệt
              </span>
              <button
                type="button"
                onClick={handleBulkImport}
                disabled={isFull}
                className="btn-cartoon inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#0284C7] text-white font-display text-base font-bold shadow-[0_4px_0_#0369A1] disabled:opacity-45 cursor-pointer whitespace-nowrap"
              >
                <Upload className="w-4 h-4 shrink-0" />
                <span>Thêm danh sách</span>
              </button>
            </div>
          </div>

          {/* Current Student List */}
          <div>
            <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
              <h3 className="font-display text-xl font-extrabold text-[#163A2A]">
                Các bạn trong lớp ({students.length})
              </h3>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={onRequestResetSample}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#FEF3C7] text-[#92400E] hover:bg-[#FDE68A] text-sm font-bold transition-colors cursor-pointer whitespace-nowrap"
                >
                  <RotateCcw className="w-4 h-4 shrink-0" />
                  <span>Nạp mẫu 10 bạn</span>
                </button>
                <button
                  type="button"
                  disabled={students.length === 0}
                  onClick={onRequestClearAll}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#FEE2E2] text-[#B91C1C] hover:bg-[#FECACA] disabled:opacity-40 text-sm font-bold transition-colors cursor-pointer whitespace-nowrap"
                >
                  <Trash2 className="w-4 h-4 shrink-0" />
                  <span>Xóa danh sách</span>
                </button>
              </div>
            </div>

            {students.length === 0 ? (
              <div className="rounded-2xl border-2 border-dashed border-[#CBD5E1] py-8 text-center text-[#64748B] font-semibold">
                Chưa có học sinh nào. Hãy thêm tên ở ô phía trên nhé!
              </div>
            ) : (
              <ul className="divide-y divide-[#E2E8F0] rounded-2xl border-2 border-[#E2E8F0] overflow-hidden bg-white">
                {students.map((s, idx) => (
                  <li
                    key={s.id}
                    className="flex items-center gap-3 px-4 py-2.5 hover:bg-[#F8FAFC] transition-colors"
                  >
                    <span className="w-8 text-sm font-extrabold text-[#64748B] tabular-nums shrink-0">
                      {idx + 1}.
                    </span>

                    {editingId === s.id ? (
                      <div className="flex-1 flex items-center gap-2 min-w-0">
                        <input
                          type="text"
                          value={editingValue}
                          onChange={(e) => setEditingValue(e.target.value)}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') commitEdit();
                            if (e.key === 'Escape') setEditingId(null);
                          }}
                          autoFocus
                          maxLength={60}
                          className="flex-1 px-3 py-1.5 rounded-xl border-2 border-[#16A34A] focus:outline-none text-base font-bold text-[#163A2A]"
                        />
                        <button
                          type="button"
                          onClick={commitEdit}
                          aria-label="Lưu tên"
                          className="w-9 h-9 rounded-xl bg-[#16A34A] text-white flex items-center justify-center cursor-pointer shrink-0"
                        >
                          <Check className="w-5 h-5" />
                        </button>
                      </div>
                    ) : (
                      <>
                        <span className="flex-1 text-base sm:text-lg font-bold text-[#163A2A] truncate">
                          {s.name}
                        </span>
                        <span
                          className={`text-xs font-extrabold whitespace-nowrap shrink-0 ${
                            s.called ? 'text-[#047857]' : 'text-[#B45309]'
                          }`}
                        >
                          {s.called ? 'Đã tham gia' : 'Chưa được gọi'}
                        </span>
                        <button
                          type="button"
                          onClick={() => startEdit(s)}
                          aria-label={`Sửa tên ${s.name}`}
                          className="w-9 h-9 rounded-xl text-[#0284C7] hover:bg-[#E0F2FE] flex items-center justify-center transition-colors cursor-pointer shrink-0"
                        >
                          <Pencil className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => onDeleteStudent(s.id)}
                          aria-label={`Xóa ${s.name}`}
                          className="w-9 h-9 rounded-xl text-[#DC2626] hover:bg-[#FEE2E2] flex items-center justify-center transition-colors cursor-pointer shrink-0"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </>
                    )}
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="px-6 py-4 bg-[#F8FAFC] border-t border-[#E2E8F0] flex justify-end shrink-0">
          <button
            type="button"
            onClick={onClose}
            className="btn-cartoon px-7 py-2.5 rounded-2xl bg-[#16A34A] text-white font-display text-lg font-bold shadow-[0_4px_0_#15803D] cursor-pointer whitespace-nowrap"
          >
            Xong
          </button>
        </div>
      </div>
    </div>
  );
};
