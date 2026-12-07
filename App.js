import { useState, useRef } from 'react';
import {
  View,
  Text,
  Pressable,
  ScrollView,
  StyleSheet,
  StatusBar,
} from 'react-native';

const ROWS = [
  ['C', '⌫', '%', '÷'],
  ['7', '8', '9', '×'],
  ['4', '5', '6', '−'],
  ['1', '2', '3', '+'],
  ['±', '0', ',', '='],
];
const OPS = ['÷', '×', '−', '+'];
const isOp = (c) => OPS.includes(c);

// angka -> teks (maks 15 digit penting), null jika terlalu besar
const fmt = (n) => {
  if (!Number.isFinite(n) || Math.abs(n) >= 1e15) return null;
  let s = parseFloat(n.toPrecision(15)).toString();
  if (/e/i.test(s)) s = n.toFixed(10).replace(/\.?0+$/, '');
  return s;
};

// "1234567.5" -> "1.234.567,5"
const fmtNum = (s) => {
  const neg = s.startsWith('-');
  const body = neg ? s.slice(1) : s;
  const [int, dec] = body.split('.');
  const dots = int.replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  return (neg ? '-' : '') + dots + (dec !== undefined ? ',' + dec : '');
};

// ekspresi -> teks tampilan
const show = (e) =>
  e.replace(/-?\d+\.?\d*/g, (m) => fmtNum(m)).replace(/-/g, '−');

const evaluate = (e) => {
  const tokens = e.match(/-?\d+\.?\d*|[+−×÷]/g);
  if (!tokens) return null;
  const out = [];
  for (let i = 0; i < tokens.length; i++) {
    const t = tokens[i];
    if (t === '×' || t === '÷') {
      const a = parseFloat(out.pop());
      const b = parseFloat(tokens[++i]);
      if (t === '÷' && b === 0) return 'Error';
      out.push(String(t === '×' ? a * b : a / b));
    } else {
      out.push(t);
    }
  }
  let r = parseFloat(out[0]);
  for (let i = 1; i < out.length; i += 2) {
    const b = parseFloat(out[i + 1]);
    r = out[i] === '+' ? r + b : r - b;
  }
  if (!Number.isFinite(r)) return 'Error';
  const f = fmt(r);
  return f === null ? 'Error' : f;
};

const preview = (expr) => {
  let e = expr;
  while (e && isOp(e.slice(-1))) e = e.slice(0, -1);
  if (!/[+−×÷]/.test(e)) return null;
  return evaluate(e);
};

export default function App() {
  const [expr, setExpr] = useState('');
  const [history, setHistory] = useState([]);
  const [last, setLast] = useState(null);
  const scrollRef = useRef(null);

  const res = preview(expr);

  const useResult = (val) => {
    setLast(null);
    if (expr === '' || isOp(expr.slice(-1))) setExpr(expr + val);
  };

  const press = (k) => {
    if (k === 'C') {
      setExpr('');
      setLast(null);
      setHistory([]);
      return;
    }

    if (k === '=') {
      if (res !== null && res !== 'Error') {
        let e = expr;
        while (e && isOp(e.slice(-1))) e = e.slice(0, -1);
        e = e.replace(/\.$/, '');
        setHistory([...history, { expr: e, result: res }]);
        setLast(res);
        setExpr('');
      }
      return;
    }

    if (isOp(k)) {
      if (expr === '') {
        if (last !== null) setExpr(last + k);
        else if (k === '−') setExpr('-');
        return;
      }
      if (expr === '-') return;
      let e = expr;
      if (e.endsWith('.')) e = e.slice(0, -1);
      if (isOp(e.slice(-1))) e = e.slice(0, -1);
      setExpr(e + k);
      setLast(null);
      return;
    }

    setLast(null);

    if (k === '⌫') {
      setExpr(expr.slice(0, -1));
      return;
    }

    if (expr.length >= 60) return;

    if (/\d/.test(k)) {
      const seg = expr.match(/[\d.]*$/)[0];
      if (seg.replace('.', '').length >= 15) return;
      if (seg === '0') setExpr(expr.slice(0, -1) + k);
      else setExpr(expr + k);
      return;
    }

    if (k === ',') {
      const seg = expr.match(/[\d.]*$/)[0];
      if (seg === '') setExpr(expr + '0.');
      else if (!seg.includes('.')) setExpr(expr + '.');
      return;
    }

    if (k === '±') {
      const m = expr.match(/-?\d+\.?\d*$/);
      if (m) {
        const n = m[0];
        const t = n.startsWith('-') ? n.slice(1) : '-' + n;
        setExpr(expr.slice(0, expr.length - n.length) + t);
      }
      return;
    }

    if (k === '%') {
      const m = expr.match(/-?\d+\.?\d*$/);
      if (m) {
        const n = m[0];
        const p = fmt(parseFloat(n) / 100);
        if (p !== null) setExpr(expr.slice(0, expr.length - n.length) + p);
      }
      return;
    }
  };

  return (
    <View style={s.container}>
      <StatusBar barStyle="dark-content" />

      <ScrollView
        ref={scrollRef}
        style={s.historyBox}
        contentContainerStyle={s.historyContent}
        onContentSizeChange={() =>
          scrollRef.current && scrollRef.current.scrollToEnd({ animated: true })
        }
      >
        {history.map((h, i) => (
          <View key={i} style={s.hItem}>
            <Text style={s.hText}>{show(h.expr)}</Text>
            <Pressable
              onPress={() => useResult(h.result)}
              hitSlop={10}
              style={({ pressed }) => pressed && { opacity: 0.5 }}
            >
              <Text style={[s.hText, s.hResult]}>= {fmtNum(h.result)}</Text>
            </Pressable>
          </View>
        ))}
      </ScrollView>

      {history.length > 0 && <View style={s.line} />}

      <View style={s.current}>
        <Text
          style={s.expr}
          numberOfLines={1}
          adjustsFontSizeToFit
          minimumFontScale={0.4}
        >
          {show(expr) || '0'}
        </Text>
        <Text style={s.res}>
          {res !== null ? `= ${res === 'Error' ? res : fmtNum(res)}` : ' '}
        </Text>
      </View>

      <View style={s.pad}>
        {ROWS.map((row, i) => (
          <View key={i} style={s.row}>
            {row.map((k) => {
              const op = OPS.includes(k);
              const eq = k === '=';
              return (
                <Pressable
                  key={k}
                  onPress={() => press(k)}
                  style={({ pressed }) => [
                    s.btn,
                    eq && s.btnEq,
                    pressed && { opacity: 0.55 },
                  ]}
                >
                  <Text style={[s.btnText, op && s.opText, eq && s.eqText]}>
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
  historyBox: { flex: 1 },
  historyContent: {
    flexGrow: 1,
    justifyContent: 'flex-end',
    paddingHorizontal: 28,
    paddingTop: 48,
    paddingBottom: 12,
  },
  hItem: { alignItems: 'flex-end', marginBottom: 14 },
  hText: { fontSize: 22, color: '#B5B5B0' },
  hResult: { color: '#9A9A95' },
  line: {
    height: 1,
    backgroundColor: '#E4E4E0',
    marginHorizontal: 28,
  },
  current: {
    paddingHorizontal: 28,
    paddingTop: 16,
    paddingBottom: 20,
    alignItems: 'flex-end',
  },
  expr: {
    alignSelf: 'stretch',
    textAlign: 'right',
    fontSize: 56,
    fontWeight: '400',
    color: '#111',
  },
  res: { fontSize: 26, fontWeight: '300', color: '#8A8A85', marginTop: 4 },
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
