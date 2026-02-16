import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { useCallback, useEffect, useMemo, useState } from 'react';

const STORAGE_KEYS = {
  salary: 'moneydays_salary',
  fixedExpenses: 'moneydays_fixedExpenses',
  targetSavings: 'moneydays_targetSavings',
  currentBalance: 'moneydays_currentBalance',
};

export type RiskLevel = 'SAFE' | 'WARNING' | 'DANGER';

export interface SalaryResult {
  available: number;
  safeDaily: number;
  daysLeft: number;
  riskLevel: RiskLevel;
}

function getRiskLevel(daysLeft: number): RiskLevel {
  if (!Number.isFinite(daysLeft) || daysLeft < 0) return 'DANGER';
  if (daysLeft < 10) return 'DANGER';
  if (daysLeft < 20) return 'WARNING';
  return 'SAFE';
}

function calculate(
  salary: number,
  fixedExpenses: number,
  targetSavings: number,
  currentBalance: number | null
): SalaryResult {
  const available = Math.max(0, salary - fixedExpenses - targetSavings);
  const safeDaily = available > 0 ? available / 30 : 0;
  const daysLeft =
    safeDaily > 0
      ? currentBalance != null && currentBalance >= 0
        ? currentBalance / safeDaily
        : available / safeDaily
      : 0;
  return {
    available,
    safeDaily,
    daysLeft: Number.isFinite(daysLeft) ? daysLeft : 0,
    riskLevel: getRiskLevel(daysLeft),
  };
}

export interface SalaryContextValue {
  salary: string;
  setSalary: (v: string) => void;
  fixedExpenses: string;
  setFixedExpenses: (v: string) => void;
  targetSavings: string;
  setTargetSavings: (v: string) => void;
  currentBalance: string;
  setCurrentBalance: (v: string) => void;
  result: SalaryResult;
  isValid: boolean;
}

const defaultValue: SalaryContextValue = {
  salary: '',
  setSalary: () => {},
  fixedExpenses: '',
  setFixedExpenses: () => {},
  targetSavings: '',
  setTargetSavings: () => {},
  currentBalance: '',
  setCurrentBalance: () => {},
  result: {
    available: 0,
    safeDaily: 0,
    daysLeft: 0,
    riskLevel: 'SAFE',
  },
  isValid: false,
};

const SalaryContext = React.createContext<SalaryContextValue>(defaultValue);

export function SalaryProvider({ children }: { children: React.ReactNode }) {
  const [salary, setSalaryState] = useState('');
  const [fixedExpenses, setFixedExpensesState] = useState('');
  const [targetSavings, setTargetSavingsState] = useState('');
  const [currentBalance, setCurrentBalanceState] = useState('');
  const [ready, setReady] = useState(false);

  const setSalary = useCallback((v: string) => setSalaryState(v), []);
  const setFixedExpenses = useCallback((v: string) => setFixedExpensesState(v), []);
  const setTargetSavings = useCallback((v: string) => setTargetSavingsState(v), []);
  const setCurrentBalance = useCallback((v: string) => setCurrentBalanceState(v), []);

  useEffect(() => {
    const load = async () => {
      try {
        const [s, f, t, c] = await Promise.all([
          AsyncStorage.getItem(STORAGE_KEYS.salary),
          AsyncStorage.getItem(STORAGE_KEYS.fixedExpenses),
          AsyncStorage.getItem(STORAGE_KEYS.targetSavings),
          AsyncStorage.getItem(STORAGE_KEYS.currentBalance),
        ]);
        if (s != null) setSalaryState(s);
        if (f != null) setFixedExpensesState(f);
        if (t != null) setTargetSavingsState(t);
        if (c != null) setCurrentBalanceState(c);
      } catch {
        // keep defaults
      } finally {
        setReady(true);
      }
    };
    load();
  }, []);

  useEffect(() => {
    if (!ready) return;
    AsyncStorage.setItem(STORAGE_KEYS.salary, salary);
  }, [ready, salary]);

  useEffect(() => {
    if (!ready) return;
    AsyncStorage.setItem(STORAGE_KEYS.fixedExpenses, fixedExpenses);
  }, [ready, fixedExpenses]);

  useEffect(() => {
    if (!ready) return;
    AsyncStorage.setItem(STORAGE_KEYS.targetSavings, targetSavings);
  }, [ready, targetSavings]);

  useEffect(() => {
    if (!ready) return;
    AsyncStorage.setItem(STORAGE_KEYS.currentBalance, currentBalance);
  }, [ready, currentBalance]);

  const result = useMemo(() => {
    const parse = (s: string) => {
      const n = parseFloat(String(s).replace(/,/g, '')) || 0;
      return Number.isNaN(n) ? 0 : Math.max(0, n);
    };
    const s = parse(salary);
    const f = parse(fixedExpenses);
    const t = parse(targetSavings);
    const c = currentBalance === '' ? null : parse(currentBalance);
    return calculate(s, f, t, c);
  }, [salary, fixedExpenses, targetSavings, currentBalance]);

  const isValid = useMemo(() => {
    const parse = (s: string) => {
      const n = parseFloat(String(s).replace(/,/g, '')) || 0;
      return Number.isNaN(n) ? 0 : Math.max(0, n);
    };
    const s = parse(salary);
    const f = parse(fixedExpenses);
    const t = parse(targetSavings);
    return s > 0 && s >= f + t;
  }, [salary, fixedExpenses, targetSavings]);

  const value: SalaryContextValue = useMemo(
    () => ({
      salary,
      setSalary,
      fixedExpenses,
      setFixedExpenses,
      targetSavings,
      setTargetSavings,
      currentBalance,
      setCurrentBalance,
      result,
      isValid,
    }),
    [
      salary,
      setSalary,
      fixedExpenses,
      setFixedExpenses,
      targetSavings,
      setTargetSavings,
      currentBalance,
      setCurrentBalance,
      result,
      isValid,
    ]
  );

  return (
    <SalaryContext.Provider value={value}>
      {children}
    </SalaryContext.Provider>
  );
}

export function useSalary() {
  const ctx = React.useContext(SalaryContext);
  if (ctx === undefined) {
    throw new Error('useSalary must be used within a SalaryProvider');
  }
  return ctx;
}
