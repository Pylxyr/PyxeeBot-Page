/* Reads the public repositories of the account from the GitHub API and writes
   src/data/snapshot.json: the single data source of the site. The browser never
   calls the API. Runs before every build. With GITHUB_TOKEN set (Actions and a
   Codespace both have one) the rate limit is not a problem. If the API cannot be
   reached, or answers with nothing, the existing snapshot is kept and the build goes on. */
import { writeFile } from 'node:fs/promises'

const USER = 'Pylxyr'
const COMMITS = 30
const NOTES_MAX = 6000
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

/* Commits per week for the last 52 weeks (oldest first, weeks start on Sunday). */
async function weeks(name) {
  for (let i = 0; i < 3; i++) {
    const d = await get(`/repos/${USER}/${name}/stats/participation`, true)
    if (d !== 'pending') return d?.all ?? null
    await new Promise((ok) => setTimeout(ok, 1500))
  }
  return null
}

/* The latest release. "latest" ignores pre-releases, so fall back to the newest one of any kind. */
async function latestRelease(name) {
  let rel = await get(`/repos/${USER}/${name}/releases/latest`, true)
  if (!rel || rel === 'pending') {
    const list = await get(`/repos/${USER}/${name}/releases?per_page=1`, true)
    rel = Array.isArray(list) ? list[0] : null
  }
  if (!rel) return null
  return {
    tag: rel.tag_name,
    name: rel.name || null,
    url: rel.html_url,
    published: rel.published_at || rel.created_at || null,
    prerelease: Boolean(rel.prerelease),
    body: rel.body ? rel.body.replace(/\r\n/g, '\n').slice(0, NOTES_MAX) : null,
  }
}

try {
  const list = await get(`/users/${USER}/repos?per_page=100&type=owner&sort=pushed`)
  const repos = []
  for (const r of list.filter((x) => !x.fork)) {
    const [commits, release, w] = await Promise.all([
      get(`/repos/${USER}/${r.name}/commits?per_page=${COMMITS}`, true),
      latestRelease(r.name),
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
      release,
      commits: (Array.isArray(commits) ? commits : []).map((c) => ({
        sha: c.sha.slice(0, 7),
        msg: c.commit.message.split('\n')[0],
        date: c.commit.author?.date ?? c.commit.committer?.date ?? null,
        url: c.html_url,
      })),
      weeks: w,
    })
  }
  if (!repos.length) throw new Error('the API listed no public repositories')
  await writeFile(OUT, JSON.stringify({ generated: new Date().toISOString(), repos }, null, 1) + '\n')
  console.log(`snapshot: ${repos.length} repositories`)
} catch (e) {
  console.warn(`snapshot skipped, keeping the existing file: ${e.message}`)
}
