import { Question, Student } from '../types';

export const MAX_STUDENTS = 50;

export const STORAGE_KEYS = {
  STUDENTS: 'batvit_students_v1',
  QUESTIONS: 'batvit_questions_v1',
  USED_QUESTIONS: 'batvit_used_questions_v1',
  SOUND_ENABLED: 'batvit_sound_enabled_v1',
  INITIALIZED: 'batvit_initialized_v1',
} as const;

export const DEFAULT_QUESTIONS: Question[] = [
  {
    id: 'q1',
    question: 'Máy tính để bàn có những bộ phận cơ bản nào?',
    options: {
      A: 'Màn hình, bàn phím, thân máy và chuột.',
      B: 'Màn hình, máy in, loa và bàn.',
      C: 'Thân máy, loa, bàn và máy in.',
    },
    correct: 'A',
  },
  {
    id: 'q2',
    question: 'Bộ phận nào của máy tính dùng để nhập thông tin?',
    options: {
      A: 'Màn hình.',
      B: 'Bàn phím.',
      C: 'Thân máy.',
    },
    correct: 'B',
  },
  {
    id: 'q3',
    question: 'Màn hình cảm ứng của điện thoại thông minh có thể dùng để làm gì?',
    options: {
      A: 'Chỉ để xem hình ảnh.',
      B: 'Chỉ để nghe âm thanh.',
      C: 'Đưa thông tin vào máy bằng cách chạm tay.',
    },
    correct: 'C',
  },
  {
    id: 'q4',
    question: 'Khi phát hiện dây điện của máy tính bị hở, em nên làm gì?',
    options: {
      A: 'Tự sửa dây điện.',
      B: 'Thông báo cho người lớn.',
      C: 'Tiếp tục sử dụng máy tính.',
    },
    correct: 'B',
  },
];

const SAMPLE_STUDENT_NAMES = [
  'Nguyễn Minh An',
  'Trần Bảo Châu',
  'Lê Gia Huy',
  'Phạm Ngọc Hân',
  'Hoàng Đức Anh',
  'Vũ Thảo Vy',
  'Đặng Tuấn Kiệt',
  'Bùi Khánh Linh',
  'Đỗ Quang Minh',
  'Ngô Phương Nhi',
];

export function createInitialSampleStudents(): Student[] {
  return SAMPLE_STUDENT_NAMES.map((name, idx) => ({
    id: `sample-${idx + 1}`,
    name,
    called: false,
    duckStyle: idx % 4,
  }));
}

export function generateId(prefix: string): string {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

export function shuffleArray<T>(items: T[]): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}
