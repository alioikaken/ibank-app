import React, { useMemo, useState } from 'react';
import { ActivityIndicator, Image, Pressable, TextInput, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Svg, { Path, Rect } from 'react-native-svg';
import { Art, Button, Card, OptionModal, Screen, T } from '../components/ui';
import { art, bankBranches, flags, interestRates, rates } from '../data';
import { colors, fonts } from '../theme';
import { convert, useExchangeRates } from '../api/exchangeRates';

/* ─────────── Branch search (map + list) ─────────── */
function FakeMap() {
  const pins = [
    { x: 24, y: 24 }, { x: 205, y: 56 }, { x: 28, y: 180 }, { x: 160, y: 168 }, { x: 258, y: 214 },
  ];
  return (
    <View style={{ height: 300, backgroundColor: '#EEEEEE', overflow: 'hidden' }}>
      <Svg width="100%" height="100%" viewBox="0 0 375 300" preserveAspectRatio="xMidYMid slice">
        <Rect width={375} height={300} fill="#EDEDED" />
        <Path d="M0 120 C 80 90, 140 150, 230 110 S 330 90, 375 130 L 375 300 L 0 300 Z" fill="#F7F7F7" />
        <Path d="M0 60 L 375 90" stroke="#fff" strokeWidth={6} />
        <Path d="M60 0 L 120 300" stroke="#fff" strokeWidth={5} />
        <Path d="M230 0 L 200 300" stroke="#fff" strokeWidth={5} />
        <Path d="M0 200 L 375 170" stroke="#fff" strokeWidth={4} />
        <Path d="M300 0 L 340 300" stroke="#fff" strokeWidth={3} />
        <Path d="M20 20 C 90 30 150 100 250 180" stroke="#DCDCDC" strokeWidth={10} fill="none" />
      </Svg>
      {pins.map((p, i) => (
        <Ionicons key={i} name="location-sharp" size={22} color={colors.primary} style={{ position: 'absolute', left: p.x, top: p.y }} />
      ))}
      <Ionicons name="navigate" size={22} color={colors.red} style={{ position: 'absolute', left: 150, top: 118 }} />
    </View>
  );
}

export function BranchScreen() {
  const [q, setQ] = useState('Bank');
  const list = bankBranches.filter((b) => b.name.toLowerCase().includes(q.toLowerCase()));
  return (
    <Screen title="Branch" scroll={false} contentStyle={{ padding: 0 }}>
      <FakeMap />
      <View style={{ flex: 1, marginTop: -16, backgroundColor: '#fff', borderTopLeftRadius: 18, borderTopRightRadius: 18, paddingHorizontal: 20, paddingTop: 10 }}>
        <View style={{ alignSelf: 'center', width: 36, height: 3, borderRadius: 2, backgroundColor: colors.line, marginBottom: 12 }} />
        <View style={{ flexDirection: 'row', alignItems: 'center', borderWidth: 1, borderColor: colors.line, borderRadius: 8, paddingHorizontal: 12, height: 40 }}>
          <Ionicons name="search" size={16} color={colors.text} />
          <TextInput value={q} onChangeText={setQ} placeholder="Search" placeholderTextColor={colors.border} style={{ flex: 1, marginLeft: 10, fontFamily: fonts.regular, fontSize: 13 }} />
          {q ? (
            <Pressable onPress={() => setQ('')} hitSlop={10}>
              <Ionicons name="close" size={16} color={colors.border} />
            </Pressable>
          ) : null}
        </View>
        <View style={{ marginTop: 10 }}>
          {list.map((b, i) => (
            <View key={i} style={{ flexDirection: 'row', alignItems: 'center', height: 46, borderBottomWidth: 1, borderBottomColor: colors.line }}>
              <Ionicons name="location-sharp" size={18} color={colors.primary} />
              <T style={{ flex: 1, marginLeft: 10, fontSize: 14 }}>{b.name}</T>
              <T style={{ fontSize: 10, color: colors.grey }}>{b.dist}</T>
            </View>
          ))}
        </View>
      </View>
    </Screen>
  );
}

/* ─────────── Interest rate ─────────── */
export function InterestRateScreen() {
  return (
    <Screen title="Interest rate" contentStyle={{ paddingTop: 6 }}>
      <View style={{ flexDirection: 'row', height: 40, alignItems: 'center' }}>
        <T style={{ flex: 1, fontSize: 13, color: colors.grey }}>Interest kind</T>
        <T style={{ width: 64, fontSize: 13, color: colors.grey }}>Deposit</T>
        <T style={{ width: 52, fontSize: 13, color: colors.grey, textAlign: 'right' }}>Rate</T>
      </View>
      {interestRates.map((r, i) => (
        <View key={i} style={{ flexDirection: 'row', height: 55, alignItems: 'center' }}>
          <T style={{ flex: 1, fontSize: 14 }}>{r[0]}</T>
          <T style={{ width: 64, fontSize: 13 }}>{r[1]}</T>
          <T style={{ width: 52, fontSize: 14, color: colors.primary, fontFamily: fonts.medium, textAlign: 'right' }}>{r[2]}</T>
        </View>
      ))}
    </Screen>
  );
}

/* ─────────── Exchange rate (live, base KZT) ─────────── */
const LIVE_CODES: { code: string; country: string; flag?: string }[] = [
  { code: 'USD', country: 'United States', flag: 'EN' },
  { code: 'EUR', country: 'Eurozone', flag: 'FR' },
  { code: 'RUB', country: 'Russia', flag: 'RU' },
  { code: 'CNY', country: 'China', flag: 'CN' },
  { code: 'JPY', country: 'Japan', flag: 'JP' },
  { code: 'KRW', country: 'Korea', flag: 'KR' },
  { code: 'VND', country: 'Vietnam', flag: 'VN' },
  { code: 'GBP', country: 'United Kingdom' },
  { code: 'AED', country: 'UAE' },
  { code: 'TRY', country: 'Turkey' },
];

export function ExchangeRateScreen() {
  const { data, loading, error, reload } = useExchangeRates();
  // 1 foreign unit = 1 / rate KZT
  const fmt = (code: string) => {
    const r = data?.rates[code];
    return r ? (1 / r).toLocaleString('en-US', { maximumFractionDigits: 2 }) : '—';
  };
  return (
    <Screen title="Exchange rate" contentStyle={{ paddingTop: 6 }}>
      <View style={{ flexDirection: 'row', height: 40, alignItems: 'center' }}>
        <T style={{ flex: 1, fontSize: 13, color: colors.grey }}>Currency</T>
        <T style={{ width: 90, fontSize: 13, color: colors.grey, textAlign: 'right' }}>Rate (KZT)</T>
      </View>
      {loading && !data ? <ActivityIndicator color={colors.primary} style={{ marginTop: 24 }} /> : null}
      {error ? (
        <Pressable onPress={reload} style={{ paddingVertical: 12 }}>
          <T style={{ fontSize: 13, color: colors.red }}>Failed to load rates. Tap to retry.</T>
        </Pressable>
      ) : null}
      {data
        ? LIVE_CODES.map((r) => (
            <View key={r.code} style={{ flexDirection: 'row', height: 56, alignItems: 'center', borderBottomWidth: 1, borderBottomColor: colors.line }}>
              {r.flag ? <Image source={flags[r.flag]} style={{ width: 32, height: 32 }} resizeMode="contain" /> : <View style={{ width: 32 }} />}
              <T style={{ flex: 1, marginLeft: 12, fontSize: 14 }}>{`${r.country} (${r.code})`}</T>
              <T style={{ width: 90, fontSize: 14, textAlign: 'right' }}>{fmt(r.code)}</T>
            </View>
          ))
        : null}
      {data ? <T style={{ fontSize: 11, color: colors.grey, marginTop: 12 }}>Updated: {data.updatedAt}</T> : null}
    </Screen>
  );
}

/* ─────────── Exchange ─────────── */
const CURRENCIES: { code: string; name: string }[] = [
  { code: 'KZT', name: 'Tenge' },
  { code: 'USD', name: 'Dollar' },
  { code: 'EUR', name: 'Euro' },
  { code: 'RUB', name: 'Russian Ruble' },
  { code: 'CNY', name: 'Yuan' },
  { code: 'KRW', name: 'Korean Won' },
  { code: 'VND', name: 'Viet Nam Dong' },
  { code: 'JPY', name: 'Yen' },
];
const label = (c: { code: string; name: string }) => `${c.code} ( ${c.name} )`;

export function ExchangeScreen() {
  const [amount, setAmount] = useState('');
  const [from, setFrom] = useState(CURRENCIES[1]);
  const [to, setTo] = useState(CURRENCIES[0]);
  const { data: live, loading, error } = useExchangeRates();
  const [picker, setPicker] = useState<null | 'from' | 'to'>(null);
  const [done, setDone] = useState(false);
  const rate = live ? convert(live.rates, from.code, to.code, 1) : null;
  const result = useMemo(() => {
    const n = parseFloat(amount);
    return isFinite(n) && rate !== null ? (n * rate).toLocaleString('en-US', { maximumFractionDigits: 2 }) : '';
  }, [amount, rate]);

  const box = (children: React.ReactNode, code: string, onPick: () => void) => (
    <View style={{ flexDirection: 'row', borderWidth: 1, borderColor: colors.border, borderRadius: 8, height: 38, alignItems: 'center' }}>
      <View style={{ flex: 1 }}>{children}</View>
      <Pressable onPress={onPick} style={{ flexDirection: 'row', alignItems: 'center', borderLeftWidth: 1, borderLeftColor: colors.border, height: '100%', paddingHorizontal: 12, width: 96, justifyContent: 'space-between' }}>
        <T style={{ fontSize: 13, color: colors.grey, fontFamily: fonts.medium }}>{code}</T>
        <Ionicons name="swap-vertical" size={16} color={colors.grey} />
      </Pressable>
    </View>
  );

  return (
    <Screen title="Exchange">
      <Art source={art.exchange} style={{ marginBottom: 14 }} />
      <Card>
        <T style={{ fontSize: 11, color: colors.grey, fontFamily: fonts.medium, marginBottom: 6 }}>From</T>
        {box(
          <TextInput value={amount} onChangeText={setAmount} placeholder="Amount" placeholderTextColor={colors.border} keyboardType="decimal-pad" style={{ paddingHorizontal: 10, fontFamily: fonts.regular, fontSize: 13 }} />,
          from.code,
          () => setPicker('from'),
        )}
        <Pressable
          onPress={() => { setFrom(to); setTo(from); }}
          style={{ flexDirection: 'row', alignSelf: 'center', marginVertical: 18 }}
        >
          <Ionicons name="arrow-down" size={22} color={colors.primary} />
          <Ionicons name="arrow-up" size={22} color={colors.red} />
        </Pressable>
        <T style={{ fontSize: 11, color: colors.grey, fontFamily: fonts.medium, marginBottom: 6 }}>To</T>
        {box(
          <T style={{ paddingHorizontal: 10, fontSize: 13, color: result ? colors.text : colors.border }}>{result || 'Amount'}</T>,
          to.code,
          () => setPicker('to'),
        )}
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginTop: 10, marginBottom: 14 }}>
          <T style={{ color: colors.primary, fontSize: 11, fontFamily: fonts.medium }}>Currency rate</T>
          {loading ? <ActivityIndicator size="small" color={colors.primary} /> : (
            <T style={{ fontSize: 11, fontFamily: fonts.medium }}>
              {rate !== null ? `1 ${from.code} = ${rate.toLocaleString('en-US', { maximumFractionDigits: 4 })} ${to.code}` : error ? 'Rates unavailable' : '—'}
            </T>
          )}
        </View>
        {done ? <T style={{ color: colors.primary, fontSize: 12, textAlign: 'center', marginBottom: 10 }}>Exchanged {amount} {from.code} → {result} {to.code}</T> : null}
        <Button title="Exchange" disabled={!result} onPress={() => setDone(true)} />
      </Card>
      <OptionModal
        visible={picker !== null}
        title="Select the currency"
        options={CURRENCIES.map(label)}
        selected={picker === 'from' ? label(from) : picker === 'to' ? label(to) : undefined}
        onSelect={(v) => {
          const c = CURRENCIES.find((x) => label(x) === v)!;
          if (picker === 'from') setFrom(c); else setTo(c);
          setDone(false);
        }}
        onClose={() => setPicker(null)}
      />
    </Screen>
  );
}
