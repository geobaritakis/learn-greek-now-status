// The site-down alarm (agreed 30 November 2026): is the live site there, its server, and its
// database? Fails if any of the three doesn't answer, twice, a minute apart, so a moment's hiccup
// isn't an alarm. A scheduled GitHub workflow runs it every 15 minutes, and GitHub emails the
// owner when a run fails (ops/status-repo/README.md).
//   node check.mjs https://app.learn-greek-now.com <database address> <public key>
// The database address and key are the public ones every visitor's browser has (.env.production).

const [site, database, key] = process.argv.slice(2)
if (!site || !database || !key) throw new Error('Give the site, the database address and its key.')

const WAIT_MS = 20_000

async function check(name, run) {
  try {
    await run()
    return null
  } catch (error) {
    return `${name}: ${error instanceof Error ? error.message : String(error)}`
  }
}

const fetchIn = (url, options = {}) =>
  fetch(url, { ...options, signal: AbortSignal.timeout(WAIT_MS) })

const checks = [
  [
    'the site',
    async () => {
      const response = await fetchIn(site)
      const page = await response.text()
      if (!response.ok || !page.includes('id="root"')) throw new Error(`HTTP ${response.status}`)
    },
  ],
  [
    'the server',
    async () => {
      const response = await fetchIn(new URL('/api/call', site))
      if (!response.ok) throw new Error(`HTTP ${response.status}`)
      await response.json()
    },
  ],
  [
    'the database',
    async () => {
      const response = await fetchIn(new URL('/rest/v1/rpc/ping', database), {
        method: 'POST',
        headers: { apikey: key, 'Content-Type': 'application/json' },
        body: '{}',
      })
      const answer = await response.json().catch(() => null)
      if (!response.ok || answer !== 'ok') throw new Error(`HTTP ${response.status}`)
    },
  ],
]

async function round() {
  const problems = await Promise.all(checks.map(([name, run]) => check(name, run)))
  return problems.filter(Boolean)
}

let problems = await round()
if (problems.length) {
  console.log(`Not answering: ${problems.join('; ')}. Trying again in a minute.`)
  await new Promise((resolve) => setTimeout(resolve, 60_000))
  problems = await round()
}
if (problems.length) {
  console.error(`DOWN: ${problems.join('; ')}`)
  process.exitCode = 1
} else {
  console.log(`${site}: the site, its server and its database all answer.`)
}
