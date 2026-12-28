export type ExamTag = 'NEC' | 'Lok Sewa' | 'NTC' | 'NRB' | 'Banks' | 'Sakha Adhikrit';

export interface BankMCQ {
  id: string;
  exam: ExamTag[];
  subject: string;
  priority: 'P1' | 'P2' | 'P3';
  question: string;
  options: [string, string, string, string];
  correctIndex: 0 | 1 | 2 | 3;
  explanation: string;
}

export interface SubjectiveModel {
  id: string;
  exam: ExamTag[];
  subject: string;
  marks: string;
  question: string;
  outline: string;
}
