import { test, expect } from '@playwright/test';
import { writeFileSync } from 'fs';

test('Advanced GitHub repository extraction', async ({ page }) => {
  await page.goto('https://github.com/swarpya?tab=repositories');
  
  // Wait for content to load
  await page.waitForSelector('[data-testid="repos-container"]');
  
  // Extract detailed repository information
  const repositories = await page.$$eval('div[data-testid="repos-container"] li', (repos) => {
    return repos.map((repo) => {
      // Repository name and URL
      const nameLink = repo.querySelector('h3 a');
      const name = nameLink?.textContent?.trim() || '';
      const url = nameLink?.getAttribute('href') || '';
      
      // Description
      const description = repo.querySelector('p')?.textContent?.trim() || '';
      
      // Programming language
      const language = repo.querySelector('[itemprop="programmingLanguage"]')?.textContent?.trim() || '';
      
      // Repository stats
      const starsLink = repo.querySelector('a[href*="/stargazers"]');
      const forksLink = repo.querySelector('a[href*="/forks"]');
      const stars = starsLink?.textContent?.trim() || '0';
      const forks = forksLink?.textContent?.trim() || '0';
      
      // Last updated
      const updatedTime = repo.querySelector('relative-time');
      const lastUpdated = updatedTime?.getAttribute('datetime') || '';
      const updatedText = updatedTime?.textContent?.trim() || '';
      
      // Repository visibility (public/private)
      const visibilitySpan = repo.querySelector('span[title]');
      const visibility = visibilitySpan?.getAttribute('title') || 'Public';
      
      // Repository topics/tags
      const topics = Array.from(repo.querySelectorAll('a[data-ga-click*="topic"]')).map(
        topic => topic.textContent?.trim() || ''
      );
      
      return {
        name,
        fullUrl: `https://github.com${url}`,
        description,
        language,
        stars: parseInt(stars.replace(/[^\d]/g, '')) || 0,
        forks: parseInt(forks.replace(/[^\d]/g, '')) || 0,
        lastUpdated,
        lastUpdatedText: updatedText,
        visibility,
        topics
      };
    });
  });
  
  // Sort repositories by stars (descending)
  const sortedRepos = repositories.sort((a, b) => b.stars - a.stars);
  
  console.log(`Found ${repositories.length} repositories:`);
  sortedRepos.forEach((repo, index) => {
    console.log(`${index + 1}. ${repo.name}`);
    console.log(`   Description: ${repo.description}`);
    console.log(`   Language: ${repo.language}`);
    console.log(`   Stars: ${repo.stars}, Forks: ${repo.forks}`);
    console.log(`   Last Updated: ${repo.lastUpdatedText}`);
    console.log(`   Topics: ${repo.topics.join(', ')}`);
    console.log('---');
  });
  
  // Save to JSON file
  writeFileSync('github-repositories.json', JSON.stringify(sortedRepos, null, 2));
  
  // Assertions
  expect(repositories.length).toBeGreaterThan(0);
  expect(sortedRepos[0].name).toBeTruthy();
});
