import { AvoidKeyboard } from '@/components/ui/avoid-keyboard';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  Combobox,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxItem,
  ComboboxList,
  ComboboxTrigger,
  ComboboxValue,
  type OptionType,
} from '@/components/ui/combobox';
import { Picker, type PickerSection } from '@/components/ui/picker';
import { ScrollView } from '@/components/ui/scroll-view';
import { Text } from '@/components/ui/text';
import { View } from '@/components/ui/view';
import { MINT } from '@/src/constants/colors';
import AsyncStorage from '@react-native-async-storage/async-storage';
import Constants from 'expo-constants';
import React, { useCallback, useEffect, useState } from 'react';
import {
  Modal,
  Pressable,
  View as RNView,
  Switch,
  TextInput,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

const SETTINGS_KEYS = {
  currency: 'moneydays_settings_currency',
  animationEnabled: 'moneydays_settings_animationEnabled',
  salaryCycleDay: 'moneydays_settings_salaryCycleDay',
  survivalListType: 'moneydays_settings_survivalListType',
  reportType: 'moneydays_settings_reportType',
};

const FINANCIAL_KEYS = [
  'moneydays_salary',
  'moneydays_fixedExpenses',
  'moneydays_targetSavings',
  'moneydays_currentBalance',
];

const CURRENCIES = [
  { symbol: '৳', label: 'BDT' },
  { symbol: '$', label: 'USD' },
  { symbol: '€', label: 'EUR' },
] as const;

type CurrencyKey = (typeof CURRENCIES)[number]['symbol'];

const SURVIVAL_LIST_SECTIONS: PickerSection[] = [
  {
    title: 'By risk level',
    options: [
      { label: 'Safe', value: 'safe', description: '20+ days left' },
      { label: 'Warning', value: 'warning', description: '10–20 days left' },
      { label: 'Danger', value: 'danger', description: 'Under 10 days' },
    ],
  },
  {
    title: 'By focus',
    options: [
      { label: 'Standard', value: 'standard', description: 'Days and daily spend' },
      { label: 'Detailed', value: 'detailed', description: 'Burn rate and projection' },
      { label: 'Minimal', value: 'minimal', description: 'Survival days only' },
    ],
  },
  {
    title: 'By timeline',
    options: [
      { label: '30-day view', value: '30day', description: 'Full month projection' },
      { label: '14-day view', value: '14day', description: 'Two-week window' },
      { label: '7-day view', value: '7day', description: 'One week ahead' },
    ],
  },
];

interface ReportOption extends OptionType {
  searchValue: string;
}

const REPORT_OPTIONS: ReportOption[] = [
  { value: 'summary', label: 'Summary', searchValue: 'summary overview' },
  { value: 'detailed', label: 'Detailed', searchValue: 'detailed full' },
  { value: 'minimal', label: 'Minimal', searchValue: 'minimal compact' },
  { value: 'monthly', label: 'Monthly', searchValue: 'monthly 30 days' },
  { value: 'biweekly', label: 'Bi-weekly', searchValue: 'bi-weekly 14 days' },
  { value: 'weekly', label: 'Weekly', searchValue: 'weekly 7 days' },
  {
    value: 'risk',
    label: 'Risk focus',
    searchValue: 'risk level danger warning',
  },
  {
    value: 'timeline',
    label: 'Timeline focus',
    searchValue: 'timeline days survival',
  },
  { value: 'spend', label: 'Spend focus', searchValue: 'spend daily budget' },
];

const DEFAULT_REPORT_OPTION: OptionType = { value: 'summary', label: 'Summary' };

export default function SettingsScreen() {
  const [currency, setCurrency] = useState<CurrencyKey>('৳');
  const [animationEnabled, setAnimationEnabled] = useState(true);
  const [salaryCycleDay, setSalaryCycleDay] = useState('1');
  const [survivalListType, setSurvivalListType] = useState('standard');
  const [reportType, setReportType] = useState<OptionType | null>(DEFAULT_REPORT_OPTION);
  const [ready, setReady] = useState(false);
  const [resetModalVisible, setResetModalVisible] = useState(false);

  const loadSettings = useCallback(async () => {
    try {
      const [c, a, s, surv, report] = await Promise.all([
        AsyncStorage.getItem(SETTINGS_KEYS.currency),
        AsyncStorage.getItem(SETTINGS_KEYS.animationEnabled),
        AsyncStorage.getItem(SETTINGS_KEYS.salaryCycleDay),
        AsyncStorage.getItem(SETTINGS_KEYS.survivalListType),
        AsyncStorage.getItem(SETTINGS_KEYS.reportType),
      ]);
      if (c != null && (c === '৳' || c === '$' || c === '€')) setCurrency(c);
      if (a != null) setAnimationEnabled(a === 'true');
      if (s != null) setSalaryCycleDay(s);
      if (surv != null) setSurvivalListType(surv);
      if (report != null) {
        const found = [
          { value: 'summary', label: 'Summary' },
          { value: 'detailed', label: 'Detailed' },
          { value: 'minimal', label: 'Minimal' },
          { value: 'monthly', label: 'Monthly' },
          { value: 'biweekly', label: 'Bi-weekly' },
          { value: 'weekly', label: 'Weekly' },
          { value: 'risk', label: 'Risk focus' },
          { value: 'timeline', label: 'Timeline focus' },
          { value: 'spend', label: 'Spend focus' },
        ].find((o) => o.value === report);
        if (found) setReportType(found);
      }
    } catch {
      // keep defaults
    } finally {
      setReady(true);
    }
  }, []);

  useEffect(() => {
    loadSettings();
  }, [loadSettings]);

  useEffect(() => {
    if (!ready) return;
    AsyncStorage.setItem(SETTINGS_KEYS.currency, currency);
  }, [ready, currency]);

  useEffect(() => {
    if (!ready) return;
    AsyncStorage.setItem(SETTINGS_KEYS.animationEnabled, String(animationEnabled));
  }, [ready, animationEnabled]);

  useEffect(() => {
    if (!ready) return;
    const day = salaryCycleDay.trim();
    if (day !== '') {
      AsyncStorage.setItem(SETTINGS_KEYS.salaryCycleDay, day);
    }
  }, [ready, salaryCycleDay]);

  useEffect(() => {
    if (!ready) return;
    AsyncStorage.setItem(SETTINGS_KEYS.survivalListType, survivalListType);
  }, [ready, survivalListType]);

  useEffect(() => {
    if (!ready) return;
    AsyncStorage.setItem(SETTINGS_KEYS.reportType, reportType?.value ?? 'summary');
  }, [ready, reportType]);

  const handleCurrencySelect = (sym: CurrencyKey) => {
    setCurrency(sym);
  };

  const handleSalaryCycleChange = (text: string) => {
    const num = text.replace(/\D/g, '');
    if (num === '') {
      setSalaryCycleDay('');
      return;
    }
    const n = parseInt(num, 10);
    if (n >= 1 && n <= 31) setSalaryCycleDay(String(n));
    else if (num.length <= 2) setSalaryCycleDay(num);
  };

  const openResetModal = () => setResetModalVisible(true);
  const closeResetModal = () => setResetModalVisible(false);

  const handleResetFinancialData = async () => {
    try {
      await Promise.all(FINANCIAL_KEYS.map((k) => AsyncStorage.removeItem(k))); 
    } catch {
      // ignore
    }
    closeResetModal();
  };

  const appVersion =
    Constants.expoConfig?.version ?? Constants.manifest?.version ?? '1.0.0';

  if (!ready) {
    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: '#fff' }}>
        <RNView style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
          <Text variant="caption">Loading…</Text>
        </RNView>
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
        <View style={{ marginBottom: 24 }}>
          <Text variant="heading">Settings</Text>
          <Text variant="caption" style={{ marginTop: 4 }}>
            Preferences and data
          </Text>
        </View>

        <View style={{ marginBottom: 16 }}>
          <Card style={{ padding: 20 }}>
            <CardHeader style={{ marginBottom: 12 }}>
              <CardTitle>Preferences</CardTitle>
              <CardDescription>Currency, survival list, report type, animations, salary cycle</CardDescription>
            </CardHeader>
            <CardContent>
              <View style={{ marginBottom: 16 }}>
                <Text variant="caption" style={{ marginBottom: 8 }}>
                  Currency
                </Text>
                <RNView style={{ flexDirection: 'row', gap: 12 }}>
                  {CURRENCIES.map(({ symbol, label }) => (
                    <Pressable
                      key={symbol}
                      onPress={() => handleCurrencySelect(symbol)}
                      style={({ pressed }) => ({
                        paddingVertical: 10,
                        paddingHorizontal: 16,
                        borderRadius: 12,
                        borderWidth: 2,
                        borderColor: currency === symbol ? MINT.dark : '#e5e7eb',
                        backgroundColor:
                          currency === symbol ? '#fff' : 'transparent',
                        opacity: pressed ? 0.8 : 1,
                      })}
                    >
                      <Text variant="subtitle">
                        {symbol} ({label})
                      </Text>
                    </Pressable>
                  ))}
                </RNView>
              </View>

              <View style={{ marginBottom: 16 }}>
                <Text variant="caption" style={{ marginBottom: 8 }}>
                  Survival list type
                </Text>
                <Picker
                  sections={SURVIVAL_LIST_SECTIONS}
                  value={survivalListType}
                  onValueChange={setSurvivalListType}
                  placeholder="Choose display type..."
                  searchable
                  searchPlaceholder="Search survival list types..."
                  modalTitle="Survival list type"
                  variant="outline"
                />
              </View>

              <View style={{ marginBottom: 16 }}>
                <Text variant="caption" style={{ marginBottom: 8 }}>
                  Report type (searchable)
                </Text>
                <Combobox value={reportType} onValueChange={setReportType}>
                  <ComboboxTrigger>
                    <ComboboxValue placeholder="Select report type..." />
                  </ComboboxTrigger>
                  <ComboboxContent maxHeight={360}>
                    <ComboboxInput placeholder="Search report types..." />
                    <ComboboxList>
                      <ComboboxEmpty>No report types match your search.</ComboboxEmpty>
                      {REPORT_OPTIONS.map((option) => (
                        <ComboboxItem
                          key={option.value}
                          value={option.value}
                          searchValue={option.searchValue}
                        >
                          {option.label}
                        </ComboboxItem>
                      ))}
                    </ComboboxList>
                  </ComboboxContent>
                </Combobox>
              </View>

              <RNView
                style={{
                  flexDirection: 'row',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  marginBottom: 16,
                }}
              >
                <View>
                  <Text variant="body">Animations</Text>
                  <Text variant="caption">Enable UI animations</Text>
                </View>
                <Switch
                  value={animationEnabled}
                  onValueChange={setAnimationEnabled}
                  trackColor={{ false: '#e5e7eb', true: MINT.dark }}
                  thumbColor="#fff"
                />
              </RNView>

              <View>
                <Text variant="caption" style={{ marginBottom: 8 }}>
                  Salary cycle day (1–31)
                </Text>
                <TextInput
                  value={salaryCycleDay}
                  onChangeText={handleSalaryCycleChange}
                  placeholder="1"
                  keyboardType="number-pad"
                  maxLength={2}
                  style={{
                    borderWidth: 1,
                    borderColor: MINT.dark,
                    borderRadius: 12,
                    paddingHorizontal: 16,
                    paddingVertical: 12,
                    fontSize: 17,
                    color: MINT.dark,
                    backgroundColor: '#fff',
                  }}
                />
              </View>
            </CardContent>
          </Card>
        </View>

        <View style={{ marginBottom: 16 }}>
          <Card style={{ padding: 20 }}>
            <CardHeader style={{ marginBottom: 12 }}>
              <CardTitle>Data control</CardTitle>
              <CardDescription>Clear financial input only</CardDescription>
            </CardHeader>
            <CardContent>
              <Button variant="destructive" onPress={openResetModal}>
                Reset financial data
              </Button>
            </CardContent>
          </Card>
        </View>

        <View>
          <Card style={{ padding: 20 }}>
            <CardHeader style={{ marginBottom: 12 }}>
              <CardTitle>About</CardTitle>
            </CardHeader>
            <CardContent>
              <Text variant="caption" style={{ marginBottom: 4 }}>
                Version {appVersion}
              </Text>
              <Text variant="body" style={{ marginBottom: 12 }}>
                MoneyDays helps you understand your financial survival window.
              </Text>
              <Text variant="caption">Built for Bangladeshi users.</Text>
            </CardContent>
          </Card>
        </View>
        <AvoidKeyboard offset={8} />
      </ScrollView>

      <Modal
        visible={resetModalVisible}
        transparent
        animationType="fade"
        onRequestClose={closeResetModal}
      >
        <Pressable
          style={{
            flex: 1,
            backgroundColor: 'rgba(0,0,0,0.5)',
            justifyContent: 'center',
            alignItems: 'center',
            padding: 24,
          }}
          onPress={closeResetModal}
        >
          <Pressable
            style={{
              width: '100%',
              maxWidth: 340,
              backgroundColor: '#fff',
              borderRadius: 20,
              padding: 24,
              shadowColor: '#000',
              shadowOffset: { width: 0, height: 4 },
              shadowOpacity: 0.15,
              shadowRadius: 12,
              elevation: 8,
            }}
            onPress={(e) => e.stopPropagation()}
          >
            <Text variant="title" style={{ marginBottom: 8 }}>
              Reset financial data?
            </Text>
            <Text variant="caption" style={{ marginBottom: 20 }}>
              This will clear salary, expenses, savings, and balance. Settings
              will not be affected.
            </Text>
            <RNView style={{ flexDirection: 'row', gap: 12 }}>
              <Button
                variant="secondary"
                onPress={closeResetModal}
                style={{ flex: 1 }}
              >
                Cancel
              </Button>
              <Button
                variant="destructive"
                onPress={handleResetFinancialData}
                style={{ flex: 1 }}
              >
                Reset
              </Button>
            </RNView>
          </Pressable>
        </Pressable>
      </Modal>
    </SafeAreaView>
  );
}
