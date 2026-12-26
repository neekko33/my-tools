import assert from 'node:assert/strict'
import test from 'node:test'
import { formatJson } from '../src/lib/json.ts'

test('decodes Unicode in keys and values, including surrogate pairs', () => {
  const source = '{"\\u540d\\u524d":["\\u65e5\\u672c\\u8A9E","\\u4e2d\\u6587","\\ud83c\\udf38"]}'
  const result = formatJson(source)
  assert.equal(result.text, JSON.stringify({ 名前: ['日本語', '中文', '🌸'] }, null, 2))
  assert.equal(result.hasDoubleEscapes, false)
})

test('only decodes literal Unicode escapes on request, keeping JSON valid', () => {
  const source = JSON.stringify({ path: 'C:\\u1234', text: '\\u6771\\u4eac\\u0022\\u000a\\ud83c\\udf38' })
  assert.deepEqual(formatJson(source, 0), { text: source, hasDoubleEscapes: true })
  assert.equal(JSON.parse(formatJson(source, 2, true).text).text, '東京"\n🌸')
})

test('retains number precision, key order and duplicate keys', () => {
  const source = '{ "2":9007199254740993123, "1":1.200e+300, "2":-0 }'
  assert.equal(formatJson(source, 0).text, '{"2":9007199254740993123,"1":1.200e+300,"2":-0}')
})

test('formats nested JSON and top-level primitives without changing string contents', () => {
  for (const indent of [0, 2, 4]) {
    for (const value of [false, 0, null, 'a\tb', [], {}, [{ a: [], b: {} }, [true, null, '":, { }[ ]\\\n\ud800']]]) {
      assert.equal(formatJson(JSON.stringify(value), indent).text, JSON.stringify(value, null, indent))
    }
  }
})

test('accepts a leading BOM without touching it inside strings', () => {
  assert.equal(formatJson('\uFEFF{"text":"\uFEFF"}', 0).text, '{"text":"\uFEFF"}')
})

test('rejects invalid input before formatting', () => {
  for (const source of ['{"key":}', '{"key":"\\uZZZZ"}', '[1,]', 'true false', '']) {
    assert.throws(() => formatJson(source), SyntaxError)
  }
})
