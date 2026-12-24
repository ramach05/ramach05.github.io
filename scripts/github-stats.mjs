// Обновляет github.json реальными числами с API GitHub.
// Файл отдается с сайта, поэтому посетители не ходят в сторонний API и не ловят лимиты.
import { writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const user = 'ramach05';

const headers = { accept: 'application/vnd.github+json' };
if (process.env.GITHUB_TOKEN) {
  headers.authorization = `Bearer ${process.env.GITHUB_TOKEN}`;
}

const profileResponse = await fetch(`https://api.github.com/users/${user}`, { headers });
if (!profileResponse.ok) {
  throw new Error(`github profile: ${profileResponse.status}`);
}
const profile = await profileResponse.json();

const reposResponse = await fetch(`https://api.github.com/users/${user}/repos?per_page=100&sort=pushed`, {
  headers,
});
if (!reposResponse.ok) {
  throw new Error(`github repos: ${reposResponse.status}`);
}
const repos = await reposResponse.json();

const payload = {
  repos: profile.public_repos,
  stars: repos.reduce((sum, repo) => sum + (repo.stargazers_count || 0), 0),
  pushedAt: repos.reduce((latest, repo) => (repo.pushed_at > latest ? repo.pushed_at : latest), ''),
  updatedAt: new Date().toISOString(),
};

writeFileSync(join(root, 'github.json'), JSON.stringify(payload, null, 2) + '\n');
console.log('github.json:', payload);
