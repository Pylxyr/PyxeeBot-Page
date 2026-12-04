/* Reads the public repositories of the account from the GitHub API and writes
   src/data/snapshot.json. Runs before every build. With GITHUB_TOKEN set (a
   Codespace and Actions both have one) the rate limit is not a problem. If the
   API cannot be reached the existing snapshot is kept and the build goes on. */
import { writeFile } from 'node:fs/promises'

const USER = 'Pylxyr'
const OUT = new URL('../src/data/snapshot.json', import.meta.url)
const token = process.env.GITHUB_TOKEN || process.env.GH_TOKEN
const headers = {
  Accept: 'application/vnd.github+json',
  'User-Agent': 'pylxyr-site-snapshot',
  ...(token ? { Authorization: `Bearer ${token}` } : {}),
}

async function get(path, soft = false) {
  const r = await fetch(`https://api.github.com${path}`, { headers })
  if (r.status === 202) return 'pending'
  if (soft && [204, 404, 409].includes(r.status)) return null
  if (!r.ok) throw new Error(`${r.status} on ${path}`)
  return r.json()
}

async function weeks(name) {
  for (let i = 0; i < 3; i++) {
    const d = await get(`/repos/${USER}/${name}/stats/participation`, true)
    if (d !== 'pending') return d?.all ?? null
    await new Promise((ok) => setTimeout(ok, 1500))
  }
  return null
}

try {
  const list = await get(`/users/${USER}/repos?per_page=100&type=owner&sort=pushed`)
  const repos = []
  for (const r of list.filter((x) => !x.fork)) {
    const [commits, rel, w] = await Promise.all([
      get(`/repos/${USER}/${r.name}/commits?per_page=5`, true),
      get(`/repos/${USER}/${r.name}/releases/latest`, true),
      weeks(r.name),
    ])
    const spdx = r.license?.spdx_id
    repos.push({
      name: r.name,
      description: r.description,
      language: r.language,
      topics: r.topics ?? [],
      homepage: r.homepage || null,
      url: r.html_url,
      pushed: r.pushed_at,
      stars: r.stargazers_count,
      archived: r.archived,
      license: spdx && spdx !== 'NOASSERTION' ? spdx : null,
      release: rel && rel !== 'pending' ? { tag: rel.tag_name, url: rel.html_url } : null,
      commits: (Array.isArray(commits) ? commits : []).map((c) => ({ msg: c.commit.message.split('\n')[0], date: c.commit.author?.date })),
      weeks: w,
    })
  }
  await writeFile(OUT, JSON.stringify({ generated: new Date().toISOString(), repos }, null, 1) + '\n')
  console.log(`snapshot: ${repos.length} repositories`)
} catch (e) {
  console.warn(`snapshot skipped, keeping the existing file: ${e.message}`)
}
