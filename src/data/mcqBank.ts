import { CORE_MCQS } from './mcqBankCore';
import { NEPAL_MCQS } from './mcqBankNepal';
import { COMPUTED_MCQS } from './mcqBankDrills';
import type { BankMCQ } from './mcqBankTypes';

export type { BankMCQ, ExamTag, SubjectiveModel } from './mcqBankTypes';

export const ALL_MCQS: BankMCQ[] = [
  ...CORE_MCQS,
  ...NEPAL_MCQS,
  ...COMPUTED_MCQS,
];

export const ALL_MCQ_SUBJECTS: string[] = [
  'All',
  ...Array.from(new Set(ALL_MCQS.map((q) => q.subject))).sort(),
];
