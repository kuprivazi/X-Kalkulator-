import { useState } from 'react';
import { View, Text, Pressable, StyleSheet, StatusBar } from 'react-native';

const ROWS = [
  ['C', '⌫', '%', '÷'],
  ['7', '8', '9', '×'],
  ['4', '5', '6', '−'],
  ['1', '2', '3', '+'],
  ['±', '0', '.', '='],
];
const OPS = ['÷', '×', '−', '+'];

const calc = (a, b, op) => {
  const x = parseFloat(a);
  const y = parseFloat(b);
  let r = 0;
  if (op === '+') r = x + y;
  if (op === '−') r = x - y;
  if (op === '×') r = x * y;
  if (op === '÷') {
    if (y === 0) return 'Error';
    r = x / y;
  }
  return String(parseFloat(r.toPrecision(12)));
};

export default function App() {
  const [cur, setCur] = useState('0');
  const [prev, setPrev] = useState(null);
  const [op, setOp] = useState(null);
  const [fresh, setFresh] = useState(false);

  const reset = () => {
    setCur('0');
    setPrev(null);
    setOp(null);
    setFresh(false);
  };

  const press = (k) => {
    if (k === 'C') return reset();
    if (cur === 'Error') return;

    if (/\d/.test(k)) {
      if (fresh || cur === '0') {
        setCur(k);
        setFresh(false);
      } else if (cur.length < 12) {
        setCur(cur + k);
      }
    } else if (k === '.') {
      if (fresh) {
        setCur('0.');
        setFresh(false);
      } else if (!cur.includes('.')) {
        setCur(cur + '.');
      }
    } else if (k === '⌫') {
      if (!fresh) setCur(cur.length > 1 ? cur.slice(0, -1) : '0');
    } else if (k === '±') {
      if (cur !== '0') setCur(cur.startsWith('-') ? cur.slice(1) : '-' + cur);
    } else if (k === '%') {
      setCur(String(parseFloat(cur) / 100));
    } else if (OPS.includes(k)) {
      if (op && !fresh) {
        const r = calc(prev, cur, op);
        setCur(r);
        setPrev(r);
      } else {
        setPrev(cur);
      }
      setOp(k);
      setFresh(true);
    } else if (k === '=') {
      if (op) {
        setCur(calc(prev, cur, op));
        setPrev(null);
        setOp(null);
        setFresh(true);
      }
    }
  };

  return (
    <View style={s.container}>
      <StatusBar barStyle="dark-content" />
      <View style={s.display}>
        <Text style={s.sub}>{prev && op ? `${prev} ${op}` : ' '}</Text>
        <Text style={s.main} numberOfLines={1} adjustsFontSizeToFit>
          {cur}
        </Text>
      </View>
      <View style={s.pad}>
        {ROWS.map((row, i) => (
          <View key={i} style={s.row}>
            {row.map((k) => {
              const isOp = OPS.includes(k);
              const isEq = k === '=';
              return (
                <Pressable
                  key={k}
                  onPress={() => press(k)}
                  style={({ pressed }) => [
                    s.btn,
                    isEq && s.btnEq,
                    pressed && { opacity: 0.55 },
                  ]}
                >
                  <Text style={[s.btnText, isOp && s.opText, isEq && s.eqText]}>
                    {k}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        ))}
      </View>
    </View>
  );
}

const s = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F7F7F5' },
  display: {
    flex: 1,
    justifyContent: 'flex-end',
    alignItems: 'flex-end',
    paddingHorizontal: 28,
    paddingBottom: 24,
  },
  sub: { fontSize: 20, color: '#9A9A95', marginBottom: 4 },
  main: { fontSize: 72, fontWeight: '300', color: '#111' },
  pad: { paddingHorizontal: 24, paddingBottom: 40, gap: 12 },
  row: { flexDirection: 'row', justifyContent: 'space-between' },
  btn: {
    width: 62,
    height: 62,
    borderRadius: 31,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#ECECE8',
  },
  btnEq: { backgroundColor: '#111' },
  btnText: { fontSize: 22, color: '#111' },
  opText: { color: '#E8590C' },
  eqText: { color: '#fff' },
});
