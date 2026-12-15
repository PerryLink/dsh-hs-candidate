import test from 'node:test'
import assert from 'node:assert/strict'
import { createTools } from '../lib/plugin/tools.js'
class T { map=new Map(); get(k){return this.map.get(k)}; entries(){return this.map.entries()}; get size(){return this.map.size}; async put(k,v){this.map.set(k,v)} }
test('RVC simple ratio', async () => {
  const tools = createTools({ classifications: new T() })
  const rvc = tools.find((tool) => tool.name === 'hs_rvc_check')
  const result = await rvc.execute({ value_cents: 10000, materials: [{ origin: 'CN', value_cents: 5000 }, { origin: 'US', value_cents: 5000 }] }, { callId: 'rvc' })
  assert.equal(result.rvc_pct, 50)
  assert.equal(result.qualifies, true)
})

test('RVC rejects negative/missing material values and accepts normalized domestic origins', async () => {
  const tools = createTools({ classifications: new T() })
  const rvc = tools.find((tool) => tool.name === 'hs_rvc_check')
  await assert.rejects(() => rvc.execute({ value_cents: 10000, materials: [{ origin: 'CN', value_cents: -1 }] }, { callId: 'rvc' }), /E_HS_RVC_INVALID/)
  await assert.rejects(() => rvc.execute({ value_cents: 10000, materials: [{ origin: 'CN', value_cents: 9000 }, { origin: 'US', value_cents: 2000 }] }, { callId: 'rvc' }), /E_HS_RVC_INVALID/)
  const r = await rvc.execute({ value_cents: 100, materials: [{ origin: '中国', value_cents: 50 }] }, { callId: 'rvc' })
  assert.equal(r.rvc_pct, 50)
})
test('hs_rvc_report does not report meets_threshold for negative values', async () => {
  const tools = createTools({ classifications: new T() })
  const report = tools.find((tool) => tool.name === 'hs_rvc_report')
  const r = await report.execute({ fob_cents: 100, non_originating_cents: -1, domestic_value_cents: 50 }, { callId: 'rvc' })
  assert.equal(r.meets_threshold, false)
})

test('domestic_origins can be configured for a non-China agreement', async () => {
  const tools = createTools({ classifications: new T() })
  const rvc = tools.find((tool) => tool.name === 'hs_rvc_check')
  const r = await rvc.execute({ value_cents: 100, materials: [{ origin: 'US', value_cents: 50 }, { origin: 'CA', value_cents: 50 }], domestic_origins: ['US'] }, { callId: 'rvc' })
  assert.equal(r.rvc_pct, 50)
  await assert.rejects(() => rvc.execute({ value_cents: 100, materials: [{ origin: 'US', value_cents: 50 }], domestic_origins: [] }, { callId: 'rvc' }), /E_HS_RVC_INVALID/)
})
