export interface Student {
  id: string;
  name: string;
  called: boolean;
  duckStyle: number;
}

export type AnswerKey = 'A' | 'B' | 'C';

export interface Question {
  id: string;
  question: string;
  options: Record<AnswerKey, string>;
  correct: AnswerKey;
}

export type GamePhase =
  | 'IDLE'
  | 'SWIMMING'
  | 'PICKED'
  | 'QUIZ'
  | 'QUIZ_DONE'
  | 'ALL_CALLED';

export type ModalType = 'NONE' | 'STUDENTS' | 'TRACKER' | 'CONTROLS';

export interface ConfirmDialogState {
  title: string;
  message: string;
  confirmLabel: string;
  cancelLabel?: string;
  danger?: boolean;
  onConfirm: () => void;
}
