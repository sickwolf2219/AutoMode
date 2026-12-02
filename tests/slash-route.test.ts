// config.json `slashRoute`: a slash command the person listed is routed like a prompt, even as the first prompt of a
// session. Every other slash command stays outside the router, as before.
import { describe, expect } from 'claude-code/testing'
import { test } from './harness.ts'
import { harness, judge } from './harness.ts'

const setup = (slashRoute: string[]) => ({ policy: 'auto', judge: judge({ tier: 'T1' }), config: { activation: 'always', slashRoute } })

describe('slashRoute', () => {
  test('a listed slash command is the first prompt: the judge is asked', async ($, on) => {
    const h = harness(on, setup(['code-review']))
    await h.start($)
    await h.submit($, '/code-review src/parser.go')
    await h.step($)
    expect(h.judged.length).toBeGreaterThan(0)
    expect(h.judged.join('\n')).toContain('/code-review src/parser.go')
  })

  test('the plugin prefix is optional in the list', async ($, on) => {
    const h = harness(on, setup(['caveman-review']))
    await h.start($)
    await h.submit($, '/caveman:caveman-review the diff')
    expect(h.judged.length).toBeGreaterThan(0)
  })

  test('a slash command that is not listed is left alone', async ($, on) => {
    const h = harness(on, setup(['code-review']))
    await h.start($)
    await h.submit($, '/compact keep the parser notes')
    expect(h.judged).toHaveLength(0)
  })

  test('an empty list keeps every slash command out of the router', async ($, on) => {
    const h = harness(on, setup([]))
    await h.start($)
    await h.submit($, '/code-review src/parser.go')
    expect(h.judged).toHaveLength(0)
  })

  test('a plain prompt is still judged when the list is set', async ($, on) => {
    const h = harness(on, setup(['code-review']))
    await h.start($)
    await h.submit($, 'add a flag to the importer')
    expect(h.judged.length).toBeGreaterThan(0)
  })
})
