// Run once from this folder to copy the app's text into data/*.json:
//   node export-app-text.mjs /path/to/forevergerman
import { writeFile } from 'node:fs/promises';
const app = process.argv[2] ?? '../forevergerman';
const legal = await import(`${app}/src/content/legal.ts`);
const help = await import(`${app}/src/content/help.ts`);
await writeFile('data/legal.json', JSON.stringify({ updated: legal.LEGAL_UPDATED, privacy: legal.privacyPolicy(), terms: legal.termsOfUse() }, null, 2));
await writeFile('data/help.json', JSON.stringify(help.HELP_GROUPS, null, 2));
console.log('ok');
