import React from 'react';
import { AlertTriangle } from 'lucide-react';
import { ConfirmDialogState } from '../types';

interface ConfirmDialogProps {
  dialog: ConfirmDialogState | null;
  onClose: () => void;
}

export const ConfirmDialog: React.FC<ConfirmDialogProps> = ({ dialog, onClose }) => {
  if (!dialog) return null;

  return (
    <div
      className="fixed inset-0 z-[90] flex items-center justify-center p-4 bg-[#062C1E]/60 backdrop-blur-xs"
      role="alertdialog"
      aria-modal="true"
      aria-labelledby="confirm-dialog-title"
    >
      <div className="w-full max-w-md rounded-3xl bg-white border-4 border-[#F59E0B] shadow-2xl p-6 sm:p-7 text-center animate-modal-pop">
        <div
          className={`w-14 h-14 mx-auto mb-3 rounded-2xl flex items-center justify-center ${
            dialog.danger ? 'bg-[#FEE2E2] text-[#DC2626]' : 'bg-[#FEF3C7] text-[#B45309]'
          }`}
        >
          <AlertTriangle className="w-8 h-8" />
        </div>
        <h3
          id="confirm-dialog-title"
          className="font-display text-2xl font-extrabold text-[#163A2A]"
        >
          {dialog.title}
        </h3>
        <p className="mt-2 text-base font-semibold text-[#475569] leading-relaxed">
          {dialog.message}
        </p>

        <div className="mt-6 flex items-center justify-center gap-3">
          <button
            type="button"
            onClick={onClose}
            className="btn-cartoon px-5 py-2.5 rounded-xl bg-[#F1F5F9] text-[#334155] border-2 border-[#CBD5E1] font-display text-lg font-bold cursor-pointer whitespace-nowrap"
          >
            {dialog.cancelLabel ?? 'Hủy bỏ'}
          </button>
          <button
            type="button"
            onClick={() => {
              dialog.onConfirm();
              onClose();
            }}
            className={`btn-cartoon px-5 py-2.5 rounded-xl text-white font-display text-lg font-bold cursor-pointer whitespace-nowrap ${
              dialog.danger
                ? 'bg-[#DC2626] shadow-[0_4px_0_#991B1B]'
                : 'bg-[#16A34A] shadow-[0_4px_0_#15803D]'
            }`}
          >
            {dialog.confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
};
