import { test } from 'node:test'
import assert from 'node:assert/strict'

import { configDirOf } from '../hooks/lib/platform.ts'

test('CLAUDE_CONFIG_DIR wins, and its backslashes and trailing slash go', () => {
  assert.equal(configDirOf({ CLAUDE_CONFIG_DIR: 'C:\\Users\\a\\.claude\\', HOME: '/h', USERPROFILE: 'C:\\u' }), 'C:/Users/a/.claude')
})

test('HOME gives HOME/.claude', () => {
  assert.equal(configDirOf({ HOME: '/home/a' }), '/home/a/.claude')
})

test('Windows: no HOME falls back to USERPROFILE, never to a relative undefined/.claude', () => {
  assert.equal(configDirOf({ USERPROFILE: 'C:\\Users\\a' }), 'C:/Users/a/.claude')
  assert.equal(configDirOf({ HOME: undefined, USERPROFILE: 'C:\\Users\\a' }), 'C:/Users/a/.claude')
})

test('an empty CLAUDE_CONFIG_DIR means the default folder', () => {
  assert.equal(configDirOf({ CLAUDE_CONFIG_DIR: '', HOME: '/home/a' }), '/home/a/.claude')
  assert.equal(configDirOf({ CLAUDE_CONFIG_DIR: '  ', USERPROFILE: 'C:/u' }), 'C:/u/.claude')
})

test('nothing known gives null, not a guessed relative path', () => {
  assert.equal(configDirOf({}), null)
  assert.equal(configDirOf({ HOME: '', USERPROFILE: null }), null)
})
