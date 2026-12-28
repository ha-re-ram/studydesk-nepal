import React, { useEffect, useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { CheckCircle2, GraduationCap, IdCard, Save, ShieldCheck, Target, User } from 'lucide-react';
import { db, setSetting } from '../../db/database';
import { ProgressRing } from '../ProgressRing';

interface ProfileData {
  fullName: string;
  degree: string;
  college: string;
  graduationYear: string;
  cgpaCredits: string;
  homeDistrict: string;
  dailyGoalHours: string;
  ugcNumber: string;
  necLicenseNumber: string;
  pscMasterId: string;
  nrbPortalId: string;
  ntcPortalId: string;
  quotaStatus: 'Pending' | 'Ward Sifaris Done' | 'DAO Certificate Ready';
  targetExams: string[];
}

const DEFAULT_PROFILE: ProfileData = {
  fullName: 'Hareram Kushwaha',
  degree: 'B.E. / B.Tech Computer Science & Engineering',
  college: 'KPRIET / Anna University, Chennai',
  graduationYear: '2027',
  cgpaCredits: '7.9 CGPA • 165 Credits',
  homeDistrict: 'Parsa (Birgunj / Bahudarmai)',
  dailyGoalHours: '4.5',
  ugcNumber: '',
  necLicenseNumber: '',
  pscMasterId: '',
  nrbPortalId: '',
  ntcPortalId: '',
  quotaStatus: 'Pending',
  targetExams: [
    'NEC License (ACtE)',
    'Lok Sewa Computer Engineer',
    'Lok Sewa Computer Officer',
    'NTC Telecom Engineer (L7)',
    'NRB Asst Director (IT)',
    'Govt Banks (RBB/ADBL/NBL)',
    'Sakha Adhikrit',
  ],
};

const ALL_TARGET_EXAMS = [
  'NEC License (ACtE)',
  'Lok Sewa Computer Engineer',
  'Lok Sewa Computer Officer',
  'NTC Telecom Engineer (L7)',
  'NRB Asst Director (IT)',
  'NEA Computer Engineer (L7)',
  'Govt Banks (RBB/ADBL/NBL)',
  'Sakha Adhikrit',
  'Pararashtra (Foreign Affairs)',
  'Nepal Police Tech Inspector',
  'Private / Remote USD Tech',
];

interface ProfileSectionProps {
  overallReadiness: number;
  masteredCount: number;
  totalMcqs: number;
  totalHours: number;
  streak: number;
}

export const ProfileSection: React.FC<ProfileSectionProps> = ({
  overallReadiness,
  masteredCount,
  totalMcqs,
  totalHours,
  streak,
}) => {
  const savedRow = useLiveQuery(() => db.settings.get('userProfile'), []);
  const [form, setForm] = useState<ProfileData>(DEFAULT_PROFILE);
  const [savedMsg, setSavedMsg] = useState(false);

  useEffect(() => {
    if (savedRow?.value && typeof savedRow.value === 'object') {
      setForm({ ...DEFAULT_PROFILE, ...(savedRow.value as Partial<ProfileData>) });
    }
  }, [savedRow]);

  const updateField = <K extends keyof ProfileData>(key: K, value: ProfileData[K]) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    setSavedMsg(false);
  };

  const toggleExam = (exam: string) => {
    setForm((prev) => ({
      ...prev,
      targetExams: prev.targetExams.includes(exam)
        ? prev.targetExams.filter((e) => e !== exam)
        : [...prev.targetExams, exam],
    }));
    setSavedMsg(false);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    await setSetting('userProfile', form);
    setSavedMsg(true);
    window.setTimeout(() => setSavedMsg(false), 2200);
  };

  const initials = form.fullName
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase())
    .join('') || 'SD';

  const idsCompleted = [
    form.ugcNumber,
    form.necLicenseNumber,
    form.pscMasterId,
    form.nrbPortalId,
    form.ntcPortalId,
  ].filter((v) => v.trim().length > 0).length;

  return (
    <form onSubmit={handleSave} className="space-y-6 animate-paper-turn">
      {/* Header Card */}
      <div className="flex flex-col gap-4 rounded-2xl border border-[#E5DFD3] bg-[#FCF9F4] p-5 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-4 min-w-0">
          <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-[#3A6B5C] font-serif text-[22px] font-semibold text-[#FAF7F2]">
            {initials}
          </div>
          <div className="min-w-0">
            <h2 className="truncate font-serif text-[24px] font-semibold text-[#2B2D2F] leading-tight">
              {form.fullName || 'Candidate Profile'}
            </h2>
            <p className="truncate text-[13px] text-[#66696C]">{form.degree}</p>
            <p className="text-[12px] text-[#8A857C]">
              {form.college} • Class of {form.graduationYear}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-3 shrink-0">
          <ProgressRing value={overallReadiness} size={68} strokeWidth={6} sublabel="ready" />
          <div className="text-[12px] space-y-0.5 text-[#5C5F62]">
            <div><strong className="font-mono text-[#2B2D2F]">{masteredCount}</strong>/{totalMcqs} MCQs</div>
            <div><strong className="font-mono text-[#2B2D2F]">{totalHours.toFixed(1)}h</strong> logged</div>
            <div><strong className="font-mono text-[#C86D51]">{streak}d</strong> streak</div>
          </div>
        </div>
      </div>

      {/* Personal & Academic Details */}
      <div className="rounded-2xl border border-[#E5DFD3] bg-[#FCF9F4] p-4 space-y-3">
        <h3 className="flex items-center gap-1.5 font-serif text-[18px] font-semibold text-[#2B2D2F]">
          <GraduationCap className="h-4 w-4 text-[#C86D51]" />
          Academic &amp; Personal Details
        </h3>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <label className="text-[12px] text-[#5C5F62]">
            Full Name (match Citizenship &amp; +2)
            <input
              value={form.fullName}
              onChange={(e) => updateField('fullName', e.target.value)}
              className="mt-1 w-full rounded-lg border border-[#DCD5C7] bg-[#FAF7F2] px-3 py-1.5 text-[13px] text-[#2B2D2F]"
            />
          </label>
          <label className="text-[12px] text-[#5C5F62]">
            Degree / Program
            <input
              value={form.degree}
              onChange={(e) => updateField('degree', e.target.value)}
              className="mt-1 w-full rounded-lg border border-[#DCD5C7] bg-[#FAF7F2] px-3 py-1.5 text-[13px] text-[#2B2D2F]"
            />
          </label>
          <label className="text-[12px] text-[#5C5F62]">
            College / University
            <input
              value={form.college}
              onChange={(e) => updateField('college', e.target.value)}
              className="mt-1 w-full rounded-lg border border-[#DCD5C7] bg-[#FAF7F2] px-3 py-1.5 text-[13px] text-[#2B2D2F]"
            />
          </label>
          <div className="grid grid-cols-2 gap-2.5">
            <label className="text-[12px] text-[#5C5F62]">
              Grad Year
              <input
                value={form.graduationYear}
                onChange={(e) => updateField('graduationYear', e.target.value)}
                className="mt-1 w-full rounded-lg border border-[#DCD5C7] bg-[#FAF7F2] px-3 py-1.5 font-mono text-[13px]"
              />
            </label>
            <label className="text-[12px] text-[#5C5F62]">
              Daily Goal (hrs)
              <input
                type="number"
                step="0.5"
                min="1"
                value={form.dailyGoalHours}
                onChange={(e) => updateField('dailyGoalHours', e.target.value)}
                className="mt-1 w-full rounded-lg border border-[#DCD5C7] bg-[#FAF7F2] px-3 py-1.5 font-mono text-[13px]"
              />
            </label>
          </div>
          <label className="text-[12px] text-[#5C5F62]">
            CGPA &amp; Total Credits
            <input
              value={form.cgpaCredits}
              onChange={(e) => updateField('cgpaCredits', e.target.value)}
              className="mt-1 w-full rounded-lg border border-[#DCD5C7] bg-[#FAF7F2] px-3 py-1.5 text-[13px] text-[#2B2D2F]"
            />
          </label>
          <label className="text-[12px] text-[#5C5F62]">
            Home District / Ward
            <input
              value={form.homeDistrict}
              onChange={(e) => updateField('homeDistrict', e.target.value)}
              className="mt-1 w-full rounded-lg border border-[#DCD5C7] bg-[#FAF7F2] px-3 py-1.5 text-[13px] text-[#2B2D2F]"
            />
          </label>
        </div>
      </div>

      {/* Official Registration & License Vault */}
      <div className="rounded-2xl border border-[#E5DFD3] bg-[#FCF9F4] p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="flex items-center gap-1.5 font-serif text-[18px] font-semibold text-[#2B2D2F]">
            <IdCard className="h-4 w-4 text-[#3A6B5C]" />
            Credential &amp; Portal ID Tracker (Stored Offline)
          </h3>
          <span className="rounded-md bg-[#E8F0ED] px-2 py-0.5 font-mono text-[11px] font-semibold text-[#3A6B5C]">
            {idsCompleted}/5 IDs recorded
          </span>
        </div>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <label className="text-[12px] text-[#5C5F62]">
            UGC Equivalence Certificate #
            <input
              value={form.ugcNumber}
              onChange={(e) => updateField('ugcNumber', e.target.value)}
              placeholder="Not received yet"
              className="mt-1 w-full rounded-lg border border-[#DCD5C7] bg-[#FAF7F2] px-3 py-1.5 font-mono text-[12.5px]"
            />
          </label>
          <label className="text-[12px] text-[#5C5F62]">
            NEC License # (Category A)
            <input
              value={form.necLicenseNumber}
              onChange={(e) => updateField('necLicenseNumber', e.target.value)}
              placeholder="Pending exam"
              className="mt-1 w-full rounded-lg border border-[#DCD5C7] bg-[#FAF7F2] px-3 py-1.5 font-mono text-[12.5px]"
            />
          </label>
          <label className="text-[12px] text-[#5C5F62]">
            Federal PSC Master Profile ID
            <input
              value={form.pscMasterId}
              onChange={(e) => updateField('pscMasterId', e.target.value)}
              placeholder="psconline1.psc.gov.np"
              className="mt-1 w-full rounded-lg border border-[#DCD5C7] bg-[#FAF7F2] px-3 py-1.5 font-mono text-[12.5px]"
            />
          </label>
          <label className="text-[12px] text-[#5C5F62]">
            NRB Recruitment ID
            <input
              value={form.nrbPortalId}
              onChange={(e) => updateField('nrbPortalId', e.target.value)}
              placeholder="jobs.nrb.org.np"
              className="mt-1 w-full rounded-lg border border-[#DCD5C7] bg-[#FAF7F2] px-3 py-1.5 font-mono text-[12.5px]"
            />
          </label>
          <label className="text-[12px] text-[#5C5F62]">
            NTC Portal Username / ID
            <input
              value={form.ntcPortalId}
              onChange={(e) => updateField('ntcPortalId', e.target.value)}
              placeholder="recruit.ntc.net.np"
              className="mt-1 w-full rounded-lg border border-[#DCD5C7] bg-[#FAF7F2] px-3 py-1.5 font-mono text-[12.5px]"
            />
          </label>
          <label className="text-[12px] text-[#5C5F62]">
            Madhesi Quota Certificate Status
            <select
              value={form.quotaStatus}
              onChange={(e) => updateField('quotaStatus', e.target.value as ProfileData['quotaStatus'])}
              className="mt-1 w-full rounded-lg border border-[#DCD5C7] bg-[#FAF7F2] px-3 py-1.5 text-[12.5px]"
            >
              <option value="Pending">Pending</option>
              <option value="Ward Sifaris Done">Ward Sifaris Done</option>
              <option value="DAO Certificate Ready">DAO Certificate Ready</option>
            </select>
          </label>
        </div>
        <div className="flex items-center gap-1.5 text-[11px] text-[#8A857C]">
          <ShieldCheck className="h-3.5 w-3.5 text-[#3A6B5C]" />
          Stored privately in IndexedDB on your device (never store passwords here).
        </div>
      </div>

      {/* Target Exams */}
      <div className="rounded-2xl border border-[#E5DFD3] bg-[#FCF9F4] p-4 space-y-3">
        <h3 className="flex items-center gap-1.5 font-serif text-[18px] font-semibold text-[#2B2D2F]">
          <Target className="h-4 w-4 text-[#C86D51]" />
          Active Target Exams ({form.targetExams.length})
        </h3>
        <div className="flex flex-wrap gap-2">
          {ALL_TARGET_EXAMS.map((exam) => {
            const active = form.targetExams.includes(exam);
            return (
              <button
                key={exam}
                type="button"
                onClick={() => toggleExam(exam)}
                className={`rounded-xl border px-3 py-1.5 text-[12px] font-medium transition-colors cursor-pointer ${
                  active
                    ? 'border-[#3A6B5C] bg-[#E8F0ED] text-[#20453A]'
                    : 'border-[#E5DFD3] bg-[#FAF7F2] text-[#66696C] hover:border-[#C8BFA9]'
                }`}
              >
                {active ? '✓ ' : ''}{exam}
              </button>
            );
          })}
        </div>
      </div>

      {/* Save bar */}
      <div className="flex flex-wrap items-center gap-3">
        <button
          type="submit"
          className="inline-flex items-center gap-1.5 rounded-xl bg-[#3A6B5C] px-4 py-2 text-[13px] font-medium text-[#FAF7F2] hover:bg-[#315C4F] cursor-pointer"
        >
          <Save className="h-4 w-4" />
          Save Profile
        </button>
        {savedMsg && (
          <span className="inline-flex items-center gap-1 text-[12.5px] font-medium text-[#3A6B5C]">
            <CheckCircle2 className="h-4 w-4" />
            Profile saved locally to your device!
          </span>
        )}
        <span className="ml-auto inline-flex items-center gap-1 text-[11.5px] text-[#8A857C]">
          <User className="h-3.5 w-3.5" /> Included in JSON Backup
        </span>
      </div>
    </form>
  );
};
