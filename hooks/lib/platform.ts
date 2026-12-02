// Where Claude Code keeps its files, on every platform. Pure: no `$`, no I/O; the caller reads the environment and hands the values in.
//
// Windows sets USERPROFILE and often leaves HOME unset. A path built from an unset HOME reads `undefined/.claude`, which is relative,
// so the plugin's data landed inside whatever folder the session ran in. This module picks the first value that exists and writes
// the path with forward slashes, which Node and the engine's fs accept on every platform.

const clean = (v: unknown): string => (typeof v === 'string' ? v.trim() : '')
const slashes = (p: string) => p.replace(/\\/g, '/').replace(/\/+$/, '')

// configDirOf returns Claude Code's config folder: CLAUDE_CONFIG_DIR, else HOME/.claude, else USERPROFILE/.claude, else null.
// An empty CLAUDE_CONFIG_DIR means the default folder. Null means no folder is known, so the caller must not guess a relative one.
export function configDirOf(env: { CLAUDE_CONFIG_DIR?: unknown; HOME?: unknown; USERPROFILE?: unknown }): string | null {
  const set = clean(env.CLAUDE_CONFIG_DIR)
  if (set) return slashes(set)
  const home = clean(env.HOME) || clean(env.USERPROFILE)
  return home ? `${slashes(home)}/.claude` : null
}
