// A question about current or external facts needs a web search: never T0, never Haiku, and the task text is the person's own words.
import test from 'node:test'
import assert from 'node:assert/strict'
import { JUDGE_SYSTEM, JUDGE_SYSTEM_V3, JUDGE_SYSTEM_V4, parseJudge, stripInjected } from '../hooks/lib/classify.ts'
import { eligibilityOf } from '../hooks/lib/auto.ts'
import { newEnvelope, summaryOf, headline } from '../hooks/lib/envelope.ts'

const verdict = (extra: Record<string, unknown> = {}) => JSON.stringify({ tier: 'T0', complexity: 'trivial', risk: 'none', riskWhy: '', strategy: 'direct', newTask: true, effort: 'low', unsure: false, why: 'lookup', ...extra })

test('every judge contract asks for needsWeb', () => {
  for (const s of [JUDGE_SYSTEM, JUDGE_SYSTEM_V3, JUDGE_SYSTEM_V4]) assert.ok(s.includes('needsWeb') && s.includes('web search'))
})

test('parseJudge: needsWeb lifts T0 to T1 and is kept', () => {
  const a = parseJudge(verdict({ needsWeb: true }))!
  assert.equal(a.tier, 'T1')
  assert.equal(a.needsWeb, true)
  const b = parseJudge(verdict())!
  assert.equal(b.tier, 'T0')
  assert.equal(b.needsWeb, undefined)
})

test('eligibility: Haiku is out when the judge says the answer needs the web', () => {
  const need = { model: 'haiku', effort: 'low', why: '' } as any
  const base = { need, floors: { because: [] }, reachHaiku: true, current: null } as any
  const plain = parseJudge(verdict())!
  const web = parseJudge(verdict({ needsWeb: true }))!
  assert.equal(eligibilityOf('haiku', { ...base, hm: plain }).eligibility, 'eligible')
  assert.equal(eligibilityOf('haiku', { ...base, hm: web }).eligibility, 'ineligible')
  assert.equal(eligibilityOf('sonnet', { ...base, hm: web }).eligibility, 'eligible')
})

test('task envelope: injected reminders never become the headline or the acceptance criteria', () => {
  const raw = '<system-reminder>\n- /home/x/code/A\n- you must follow this\n</system-reminder>\ncan I use Claude Motion with my plan?'
  const text = stripInjected(raw)
  assert.equal(headline(text), 'can I use Claude Motion with my plan?')
  const env = newEnvelope('t', 'p', text, 0, 'standard', { level: 'none', reasons: [], source: 'text' } as any)
  assert.ok(summaryOf(env).startsWith('Task: can I use Claude Motion with my plan?'))
  assert.equal(env.acceptance.length, 0)
  assert.equal(stripInjected('<system-reminder>only setup</system-reminder>'), '')
})
