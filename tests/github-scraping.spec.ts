import { test, expect } from '@playwright/test';
import fs from 'fs';

test('Extract GitHub repository info and save', async ({ page }) => {
  await page.goto('https://github.com/swarpya?tab=repositories');
  await page.waitForSelector('li[itemprop="owns"], li.public', { timeout: 15000 });

  const repositories = await page.evaluate(() => {
    const repoNodes = Array.from(document.querySelectorAll('li[itemprop="owns"], li.public'));
    return repoNodes.map(li => {
      const nameAnchor = li.querySelector('a[itemprop="name codeRepository"]');
      const name = nameAnchor?.textContent?.trim() || '';
      const url = nameAnchor ? 'https://github.com' + nameAnchor.getAttribute('href') : '';
      const description = li.querySelector('p[itemprop="description"]')?.textContent?.trim() || '';
      const language = li.querySelector('[itemprop="programmingLanguage"]')?.textContent?.trim() || '';
      const stars = li.querySelector('a[href$="/stargazers"]')?.textContent?.trim() || '0';
      const updatedTime = li.querySelector('relative-time')?.getAttribute('datetime') || '';
      return { name, url, description, language, stars, updatedTime };
    });
  });

  // Save to JSON
  fs.writeFileSync('repositories.json', JSON.stringify(repositories, null, 2));

  // Save to text
  const repoText = repositories.map(repo =>
    `Name: ${repo.name}\nURL: ${repo.url}\nDescription: ${repo.description}\nLanguage: ${repo.language}\nStars: ${repo.stars}\nUpdated: ${repo.updatedTime}\n---\n`
  ).join('');
  fs.writeFileSync('repositories.txt', repoText);

  expect(repositories.length).toBeGreaterThan(0);
});
