import { useState } from 'react';
import { Calculator, Calendar, Gem, AlertCircle, RotateCcw, Info } from 'lucide-react';
import { estimateCrystals, type CrystalEstimationResult } from '../utils/crystalCalculator';

const INITIAL_FORM = {
  targetDateStr: '',
  currentCrystals: '0',
  timelineReward: '0',
  teamBattleReward: '0',
  otherworldlyReward: '0',
  currentCheckinDay: '1',
};

const INPUT_CLASS =
  'bg-black/40 border border-slate-700 rounded-lg px-4 py-2.5 text-sm text-white focus:border-cyan-500 outline-none transition-all';

const LABEL_CLASS =
  'text-[10px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-1.5';

const InfoTooltip = ({ text }: { text: string }) => (
  <span className="relative group inline-flex items-center">
    <Info
      size={13}
      className="text-slate-500 hover:text-cyan-400 transition-colors cursor-help"
    />
    <span className="pointer-events-none absolute bottom-full left-1/2 -translate-x-1/2 mb-2 w-58 rounded-lg bg-slate-900 border border-slate-700 px-3 py-2 text-[11px] font-medium normal-case tracking-normal text-slate-200 shadow-xl opacity-0 scale-95 group-hover:opacity-100 group-hover:scale-100 transition-all z-20">
      {text}
    </span>
  </span>
);

interface NumberFieldProps {
  label: string;
  value: string;
  onChange: (value: string) => void;
  min?: number;
  max?: number;
  tooltip?: string;
}

const NumberField = ({ label, value, onChange, min = 0, max, tooltip }: NumberFieldProps) => (
  <div className="flex flex-col gap-1.5">
    <label className={LABEL_CLASS}>
      {label}
      {tooltip && <InfoTooltip text={tooltip} />}
    </label>
    <input
      type="number"
      min={min}
      max={max}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className={INPUT_CLASS}
    />
  </div>
);

export const CrystalCalculatorPage = () => {
  const [form, setForm] = useState(INITIAL_FORM);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<CrystalEstimationResult | null>(null);

  const updateField = (field: keyof typeof INITIAL_FORM, value: string) => {
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  const handleCalculate = (e: React.FormEvent) => {
    e.preventDefault();
    const { result: nextResult, error: nextError } = estimateCrystals({
      targetDateStr: form.targetDateStr,
      currentCrystals: Number(form.currentCrystals) || 0,
      timelineReward: Number(form.timelineReward) || 0,
      teamBattleReward: Number(form.teamBattleReward) || 0,
      otherworldlyReward: Number(form.otherworldlyReward) || 0,
      currentCheckinDay: Number(form.currentCheckinDay) || 1,
    });

    setError(nextError ?? null);
    setResult(nextResult ?? null);
  };

  const handleReset = () => {
    setForm(INITIAL_FORM);
    setError(null);
    setResult(null);
  };

  const breakdownItems = result
    ? [
        ['Daily Challenges (Base 25/day)', result.dailyBaseTotal],
        ['Daily Challenges (Thursdays +30)', result.thursdayExtraTotal],
        ['Timeline Battle (Thursdays)', result.timelineTotal],
        ['Team Battle Arena (Biweekly Thursdays)', result.teamBattleTotal],
        ['Zombie Survival (Saturdays)', result.zombieTotal],
        ['Otherworldly Battle (Seasonal 56 days)', result.otherworldlyTotal],
        ['Monthly Check-in (Days 10, 18 & 24)', result.monthlyCheckinTotal],
      ]
    : [];

  return (
    <main className="p-6 no-scrollbar bg-slate-950">
      <header className="max-w-6xl mx-auto mb-10 border-b border-slate-800 pb-6">
        <h1 className="text-3xl font-black text-cyan-500 tracking-tighter uppercase italic">
          Crystal Calculator
        </h1>
        <div className="flex items-center gap-4 mt-2">
          <p className="text-slate-400 text-sm">
            Estimate how many crystals you will have by a target date.
          </p>
        </div>
      </header>

      <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-6 pb-24">
        <form
          onSubmit={handleCalculate}
          className="bg-slate-900/40 border border-slate-800 rounded-xl p-6 flex flex-col gap-5"
        >
          <h2 className="text-lg font-black uppercase tracking-tighter italic border-l-4 border-cyan-500 pl-3">
            Parameters
          </h2>

          <div className="flex flex-col gap-1.5">
            <label className={`${LABEL_CLASS} flex items-center gap-2`}>
              <Calendar size={14} className="text-cyan-500" />
              Target Date
            </label>
            <input
              type="date"
              value={form.targetDateStr}
              onChange={(e) => updateField('targetDateStr', e.target.value)}
              className={`${INPUT_CLASS} scheme-dark`}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <NumberField
              label="Current Crystals"
              value={form.currentCrystals}
              onChange={(v) => updateField('currentCrystals', v)}
            />
            <NumberField
              label="Check-in Day (1–28)"
              min={1}
              max={28}
              value={form.currentCheckinDay}
              onChange={(v) => updateField('currentCheckinDay', v)}
              tooltip="Your current day on the 28-day monthly check-in board."
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <NumberField
              label="Timeline Battle (Weekly)"
              value={form.timelineReward}
              onChange={(v) => updateField('timelineReward', v)}
              tooltip="Crystals earned every Thursday based on your Timeline Battle rank."
            />
            <NumberField
              label="Team Battle Arena (Biweekly)"
              value={form.teamBattleReward}
              onChange={(v) => updateField('teamBattleReward', v)}
              tooltip="Crystals earned every two weeks on Thursday based on your Team Battle Arena rank."
            />
          </div>

          <NumberField
            label="Otherworldly Battle (Every 56 days)"
            value={form.otherworldlyReward}
            onChange={(v) => updateField('otherworldlyReward', v)}
            tooltip="Seasonal crystals earned every 56 days based on your Otherworldly Battle rank."
          />

          {error && (
            <div className="flex items-center gap-2 bg-red-950/40 border border-red-500/50 text-red-400 text-sm px-4 py-3 rounded-lg">
              <AlertCircle size={18} className="shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <div className="flex gap-3 mt-2">
            <button
              type="submit"
              className="flex-1 bg-cyan-600 hover:bg-cyan-500 text-white font-black uppercase tracking-widest text-xs py-3 rounded-lg transition-all flex items-center justify-center gap-2 cursor-pointer shadow-[0_0_15px_rgba(6,182,212,0.3)]"
            >
              <Calculator size={16} />
              Estimate Crystals
            </button>
            <button
              type="button"
              onClick={handleReset}
              className="bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-300 px-4 py-3 rounded-lg transition-all flex items-center justify-center cursor-pointer"
              title="Reset"
            >
              <RotateCcw size={16} />
            </button>
          </div>
        </form>

        <section className="bg-slate-900/40 border border-slate-800 rounded-xl p-6 flex flex-col gap-5">
          <h2 className="text-lg font-black uppercase tracking-tighter italic border-l-4 border-yellow-500 pl-3">
            Estimation Breakdown
          </h2>

          {!result ? (
            <div className="flex-1 flex flex-col items-center justify-center text-slate-500 text-sm gap-3 py-12">
              <Gem size={36} className="opacity-30" />
              <p>Fill in the parameters and click estimate to see the projection.</p>
            </div>
          ) : (
            <div className="flex flex-col gap-4">
              <div className="bg-black/30 border border-slate-800 rounded-lg p-4 flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-widest text-slate-400">
                  Days Elapsed
                </span>
                <span className="text-lg font-black text-white">{result.days}</span>
              </div>

              <ul className="divide-y divide-slate-800/70 text-sm">
                {breakdownItems.map(([label, value]) => (
                  <li key={label} className="py-2.5 flex justify-between">
                    <span className="text-slate-400">{label}</span>
                    <span className="font-bold text-slate-100">+{value}</span>
                  </li>
                ))}
              </ul>

              <div className="border-t border-slate-700 pt-4 flex flex-col gap-2">
                <div className="flex justify-between text-sm">
                  <span className="font-bold uppercase tracking-widest text-slate-400">
                    Total Crystals Gained
                  </span>
                  <span className="font-black text-cyan-400">+{result.totalGained}</span>
                </div>
                <div className="flex justify-between items-center bg-cyan-950/30 border border-cyan-500/40 rounded-lg px-4 py-3 mt-1">
                  <span className="text-xs font-black uppercase tracking-widest text-cyan-300">
                    Estimated Total Crystals
                  </span>
                  <span className="text-2xl font-black text-white">
                    {result.finalCrystalCount.toLocaleString()}
                  </span>
                </div>
              </div>
            </div>
          )}
        </section>
      </div>
    </main>
  );
};
