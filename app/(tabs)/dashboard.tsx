import { AvoidKeyboard } from '@/components/ui/avoid-keyboard';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { ScrollView } from '@/components/ui/scroll-view';
import { Text } from '@/components/ui/text';
import { View } from '@/components/ui/view';
import { MINT } from '@/src/constants/colors';
import React, { useMemo, useState } from 'react';
import { View as RNView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

type RiskLevel = 'SAFE' | 'WARNING' | 'DANGER';

const RISK_COLORS: Record<RiskLevel, string> = {
  SAFE: MINT.medium,
  WARNING: '#D97706',
  DANGER: '#DC2626',
};

function parseNum(s: string): number {
  const n = parseFloat(String(s).replace(/,/g, '')) || 0;
  return Number.isNaN(n) ? 0 : Math.max(0, n);
}

function formatNum(n: number): string {
  if (!Number.isFinite(n) || n < 0) return '0';
  return Math.round(n).toLocaleString('en-BD');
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
) {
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

function clampProgress(daysLeft: number): number {
  return Math.min(100, Math.max(0, (daysLeft / 30) * 100));
}

export default function DashboardScreen() {
  const [salary, setSalary] = useState('');
  const [fixedExpenses, setFixedExpenses] = useState('');
  const [targetSavings, setTargetSavings] = useState('');
  const [currentBalance, setCurrentBalance] = useState('');

  const result = useMemo(() => {
    const s = parseNum(salary);
    const f = parseNum(fixedExpenses);
    const t = parseNum(targetSavings);
    const c = currentBalance === '' ? null : parseNum(currentBalance);
    return calculate(s, f, t, c);
  }, [salary, fixedExpenses, targetSavings, currentBalance]);

  const isValid = useMemo(() => {
    const s = parseNum(salary);
    const f = parseNum(fixedExpenses);
    const t = parseNum(targetSavings);
    return s > 0 && s >= f + t;
  }, [salary, fixedExpenses, targetSavings]);

  const progressPct = clampProgress(result.daysLeft);

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: '#fff' }}>
      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={{ padding: 24, paddingBottom: 32 }}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
          <View style={{ marginBottom: 24 }}>
            <Text variant="heading">Salary Survival</Text>
            <Text variant="caption" style={{ marginTop: 4 }}>
              See how long your money can last
            </Text>
          </View>

          <View style={{ marginBottom: 16 }}>
            <Card>
              <CardHeader>
                <CardTitle>Monthly Salary (৳)</CardTitle>
              </CardHeader>
              <CardContent>
                <Input
                  placeholder="0"
                  value={salary}
                  onChangeText={setSalary}
                  keyboardType="numeric"
                  variant="outline"
                />
              </CardContent>
            </Card>
          </View>

          <View style={{ marginBottom: 16 }}>
            <Card>
              <CardHeader>
                <CardTitle>Fixed Expenses (৳)</CardTitle>
              </CardHeader>
              <CardContent>
                <Input
                  placeholder="0"
                  value={fixedExpenses}
                  onChangeText={setFixedExpenses}
                  keyboardType="numeric"
                  variant="outline"
                />
              </CardContent>
            </Card>
          </View>

          <View style={{ marginBottom: 16 }}>
            <Card>
              <CardHeader>
                <CardTitle>Target Savings (৳)</CardTitle>
              </CardHeader>
              <CardContent>
                <Input
                  placeholder="0"
                  value={targetSavings}
                  onChangeText={setTargetSavings}
                  keyboardType="numeric"
                  variant="outline"
                />
              </CardContent>
            </Card>
          </View>

          <View style={{ marginBottom: 16 }}>
            <Card>
              <CardHeader>
                <CardTitle>Current Balance (৳) — optional</CardTitle>
              </CardHeader>
              <CardContent>
                <Input
                  placeholder="0"
                  value={currentBalance}
                  onChangeText={setCurrentBalance}
                  keyboardType="numeric"
                  variant="outline"
                />
              </CardContent>
            </Card>
          </View>

          {isValid && (
            <View>
              <Card style={{ padding: 24 }}>
                <CardHeader style={{ marginBottom: 16 }}>
                  <CardTitle>Results</CardTitle>
                </CardHeader>
                <CardContent>
                  <View style={{ marginBottom: 16 }}>
                    <Text variant="caption" style={{ marginBottom: 4 }}>
                      Available Money
                    </Text>
                    <Text variant="title">৳{formatNum(result.available)}</Text>
                  </View>
                  <View style={{ marginBottom: 16 }}>
                    <Text variant="caption" style={{ marginBottom: 4 }}>
                      Safe Daily Spending
                    </Text>
                    <Text variant="subtitle">৳{formatNum(result.safeDaily)}</Text>
                  </View>
                  <View style={{ marginBottom: 16 }}>
                    <Text variant="caption" style={{ marginBottom: 4 }}>
                      Survival Days
                    </Text>
                    <Text variant="subtitle">
                      {formatNum(result.daysLeft)} days
                    </Text>
                  </View>
                  <View style={{ marginBottom: 16 }}>
                    <Text variant="caption" style={{ marginBottom: 8 }}>
                      Risk
                    </Text>
                    <View
                      style={{
                        paddingHorizontal: 12,
                        paddingVertical: 8,
                        borderRadius: 12,
                        alignSelf: 'flex-start',
                        backgroundColor: RISK_COLORS[result.riskLevel],
                      }}
                    >
                      <Text variant="subtitle" style={{ color: '#fff' }}>
                        {result.riskLevel}
                      </Text>
                    </View>
                  </View>
                  <View>
                    <Text variant="caption" style={{ marginBottom: 8 }}>
                      Burn progress (days left vs 30)
                    </Text>
                    <RNView
                      style={{
                        height: 12,
                        overflow: 'hidden',
                        borderRadius: 999,
                        backgroundColor: '#e5e7eb',
                        width: '100%',
                      }}
                    >
                      <RNView
                        style={{
                          width: `${progressPct}%`,
                          height: '100%',
                          borderRadius: 999,
                          backgroundColor: MINT.dark,
                        }}
                      />
                    </RNView>
                  </View>
                </CardContent>
              </Card>
            </View>
          )}
        <AvoidKeyboard offset={8} />
      </ScrollView>
    </SafeAreaView>
  );
}
