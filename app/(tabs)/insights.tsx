import { AvoidKeyboard } from '@/components/ui/avoid-keyboard';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { ScrollView } from '@/components/ui/scroll-view';
import { Text } from '@/components/ui/text';
import { View } from '@/components/ui/view';
import { MINT } from '@/src/constants/colors';
import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { useEffect, useMemo, useState } from 'react';
import { View as RNView } from 'react-native';
import Animated, {
  FadeIn,
  FadeInDown,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';

const STORAGE_KEYS = {
  salary: 'moneydays_salary',
  fixedExpenses: 'moneydays_fixedExpenses',
  targetSavings: 'moneydays_targetSavings',
  currentBalance: 'moneydays_currentBalance',
};

type RiskLevel = 'SAFE' | 'WARNING' | 'DANGER';

const HEALTH_COLORS = {
  Low: '#DC2626',
  Medium: '#D97706',
  Strong: MINT.medium,
};

type HealthLevel = keyof typeof HEALTH_COLORS;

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

function getHealthLevel(savingsRatePct: number): HealthLevel {
  if (savingsRatePct < 10) return 'Low';
  if (savingsRatePct < 25) return 'Medium';
  return 'Strong';
}

const CARD_ENTER = FadeInDown.duration(400).springify().damping(18);

export default function InsightsScreen() {
  const [salary, setSalary] = useState('');
  const [fixedExpenses, setFixedExpenses] = useState('');
  const [targetSavings, setTargetSavings] = useState('');
  const [currentBalance, setCurrentBalance] = useState('');
  const [ready, setReady] = useState(false);

  const burnPct = useSharedValue(0);
  const projectionWidth = useSharedValue(0);
  const healthColor = useSharedValue(HEALTH_COLORS.Medium);
  const survivalSafeWidth = useSharedValue(0);

  useEffect(() => {
    const load = async () => {
      try {
        const [s, f, t, c] = await Promise.all([
          AsyncStorage.getItem(STORAGE_KEYS.salary),
          AsyncStorage.getItem(STORAGE_KEYS.fixedExpenses),
          AsyncStorage.getItem(STORAGE_KEYS.targetSavings),
          AsyncStorage.getItem(STORAGE_KEYS.currentBalance),
        ]);
        if (s != null) setSalary(s);
        if (f != null) setFixedExpenses(f);
        if (t != null) setTargetSavings(t);
        if (c != null) setCurrentBalance(c);
      } finally {
        setReady(true);
      }
    };
    load();
  }, []);

  const result = useMemo(() => {
    const s = parseNum(salary);
    const f = parseNum(fixedExpenses);
    const t = parseNum(targetSavings);
    const c = currentBalance === '' ? null : parseNum(currentBalance);
    return calculate(s, f, t, c);
  }, [salary, fixedExpenses, targetSavings, currentBalance]);

  const salaryNum = parseNum(salary);
  const fixedNum = parseNum(fixedExpenses);
  const targetNum = parseNum(targetSavings);
  const isValid = salaryNum > 0 && salaryNum >= fixedNum + targetNum;

  const burnRatePct = useMemo(() => {
    if (!isValid || result.daysLeft >= 30) return 0;
    return Math.min(100, ((30 - result.daysLeft) / 30) * 100);
  }, [isValid, result.daysLeft]);

  const moneyEndsDay = useMemo(() => {
    if (!isValid) return 30;
    return Math.min(30, Math.ceil(30 - result.daysLeft) || 30);
  }, [isValid, result.daysLeft]);

  const savingsRatePct = useMemo(() => {
    if (salaryNum <= 0) return 0;
    return (targetNum / salaryNum) * 100;
  }, [salaryNum, targetNum]);

  const healthLevel = useMemo(
    () => getHealthLevel(savingsRatePct),
    [savingsRatePct]
  );

  const availableVsFixedRatio =
    fixedNum > 0 ? result.available / fixedNum : 0;

  useEffect(() => {
    if (!ready) return;
    burnPct.value = withTiming(burnRatePct, { duration: 600 });
    projectionWidth.value = withTiming(
      Math.min(100, (moneyEndsDay / 30) * 100),
      { duration: 500 }
    );
    healthColor.value = withTiming(HEALTH_COLORS[healthLevel], {
      duration: 350,
    });
    survivalSafeWidth.value = withTiming(
      (result.daysLeft / 30) * 100,
      { duration: 500 }
    );
  }, [
    ready,
    burnRatePct,
    moneyEndsDay,
    healthLevel,
    result.daysLeft,
    burnPct,
    projectionWidth,
    healthColor,
    survivalSafeWidth,
  ]);

  const burnBarStyle = useAnimatedStyle(() => ({
    width: `${burnPct.value}%`,
  }));

  const projectionBarStyle = useAnimatedStyle(() => ({
    width: `${projectionWidth.value}%`,
  }));

  const healthBadgeStyle = useAnimatedStyle(() => ({
    backgroundColor: healthColor.value,
  }));

  const survivalSafeStyle = useAnimatedStyle(() => ({
    width: `${survivalSafeWidth.value}%`,
  }));

  if (!ready) {
    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: '#fff' }}>
        <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
          <Text variant="caption">Loading…</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: '#fff' }}>
      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={{
          padding: 24,
          paddingBottom: 32,
          flexGrow: 1,
        }}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        <Animated.View
          entering={FadeIn.duration(300)}
          style={{ marginBottom: 24 }}
        >
          <Text variant="heading">Insights</Text>
          <Text variant="caption" style={{ marginTop: 4 }}>
            Financial health and survival analysis
          </Text>
        </Animated.View>

        {!isValid ? (
          <Card style={{ padding: 24 }}>
            <Text variant="body" style={{ textAlign: 'center' }}>
              Enter salary and expenses on the Dashboard to see insights.
            </Text>
          </Card>
        ) : (
          <>
            <Animated.View
              entering={CARD_ENTER.delay(0)}
              style={{ marginBottom: 16 }}
            >
              <Card style={{ padding: 20 }}>
                <CardHeader style={{ marginBottom: 12 }}>
                  <CardTitle>Burn rate</CardTitle>
                </CardHeader>
                <CardContent>
                  <Text variant="title" style={{ marginBottom: 8 }}>
                    {formatNum(burnRatePct)}%
                  </Text>
                  <RNView
                    style={{
                      height: 8,
                      borderRadius: 999,
                      backgroundColor: '#e5e7eb',
                      overflow: 'hidden',
                      width: '100%',
                    }}
                  >
                    <Animated.View
                      style={[
                        burnBarStyle,
                        {
                          height: '100%',
                          borderRadius: 999,
                          backgroundColor: MINT.dark,
                        },
                      ]}
                    />
                  </RNView>
                  <Text variant="caption" style={{ marginTop: 8 }}>
                    You are spending {formatNum(burnRatePct)}% of your usable
                    income over the month.
                  </Text>
                </CardContent>
              </Card>
            </Animated.View>

            <Animated.View
              entering={CARD_ENTER.delay(50)}
              style={{ marginBottom: 16 }}
            >
              <Card style={{ padding: 20 }}>
                <CardHeader style={{ marginBottom: 12 }}>
                  <CardTitle>Monthly projection</CardTitle>
                </CardHeader>
                <CardContent>
                  <Text variant="caption" style={{ marginBottom: 8 }}>
                    Money ends on Day {moneyEndsDay}
                  </Text>
                  <RNView
                    style={{
                      height: 10,
                      borderRadius: 999,
                      backgroundColor: '#e5e7eb',
                      overflow: 'hidden',
                      width: '100%',
                    }}
                  >
                    <Animated.View
                      style={[
                        projectionBarStyle,
                        {
                          height: '100%',
                          borderRadius: 999,
                          backgroundColor: MINT.dark,
                        },
                      ]}
                    />
                  </RNView>
                  <RNView
                    style={{
                      width: '100%',
                      flexDirection: 'row',
                      justifyContent: 'space-between',
                      marginTop: 4,
                    }}
                  >
                    <Text variant="caption">Day 1</Text>
                    <Text variant="caption">Day 30</Text>
                  </RNView>
                </CardContent>
              </Card>
            </Animated.View>

            <Animated.View
              entering={CARD_ENTER.delay(100)}
              style={{ marginBottom: 16 }}
            >
              <Card style={{ padding: 20 }}>
                <CardHeader style={{ marginBottom: 12 }}>
                  <CardTitle>Financial health</CardTitle>
                </CardHeader>
                <CardContent>
                  <View style={{ marginBottom: 12 }}>
                    <Text variant="caption" style={{ marginBottom: 4 }}>
                      Available vs fixed ratio
                    </Text>
                    <Text variant="subtitle">
                      {formatNum(availableVsFixedRatio)}x
                    </Text>
                  </View>
                  <View style={{ marginBottom: 12 }}>
                    <Text variant="caption" style={{ marginBottom: 4 }}>
                      Savings rate
                    </Text>
                    <Text variant="subtitle">
                      {formatNum(savingsRatePct)}%
                    </Text>
                  </View>
                  <View>
                    <Text variant="caption" style={{ marginBottom: 8 }}>
                      Health score
                    </Text>
                    <Animated.View
                      style={[
                        healthBadgeStyle,
                        {
                          paddingHorizontal: 12,
                          paddingVertical: 8,
                          borderRadius: 12,
                          alignSelf: 'flex-start',
                        },
                      ]}
                    >
                      <Text variant="subtitle" style={{ color: '#fff' }}>
                        {healthLevel}
                      </Text>
                    </Animated.View>
                  </View>
                </CardContent>
              </Card>
            </Animated.View>

            <Animated.View entering={CARD_ENTER.delay(150)}>
              <Card style={{ padding: 20 }}>
                <CardHeader style={{ marginBottom: 12 }}>
                  <CardTitle>Survival timeline</CardTitle>
                </CardHeader>
                <CardContent>
                  <Text variant="title" style={{ marginBottom: 12 }}>
                    You can survive {formatNum(result.daysLeft)} days
                  </Text>
                  <RNView
                    style={{
                      height: 12,
                      borderRadius: 4,
                      overflow: 'hidden',
                      flexDirection: 'row',
                      width: '100%',
                    }}
                  >
                    <Animated.View
                    style={[
                      survivalSafeStyle,
                      {
                        height: '100%',
                        backgroundColor: MINT.dark,
                      },
                    ]}
                    />
                    <RNView
                      style={{
                        flex: 1,
                        height: '100%',
                        backgroundColor: MINT.dark,
                      }}
                    />
                  </RNView>
                  <RNView
                    style={{
                      flexDirection: 'row',
                      justifyContent: 'space-between',
                      marginTop: 8,
                    }}
                  >
                    <Text variant="caption">Safe days</Text>
                    <Text variant="caption">Risk days</Text>
                  </RNView>
                </CardContent>
              </Card>
            </Animated.View>
          </>
        )}
        <AvoidKeyboard offset={8} />
      </ScrollView>
    </SafeAreaView>
  );
}
