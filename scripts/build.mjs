// Zero-dependency build: templates/index.template.html + content/*.json -> index.html
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const read = (p) => readFileSync(join(root, p), 'utf8');
const esc = (s) =>
  String(s ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;');

const site = JSON.parse(read('content/site.json'));
const questions = JSON.parse(read('content/questions.json')).items;
const books = JSON.parse(read('content/books.json')).books;

const questionsHtml = questions
  .map(
    (q, i) => `      <li>
        <span class="q-no">Q.${i + 1}</span>
        <div>
          <h3>${esc(q.question)}</h3>
          <p>${esc(q.explanation)}</p>
        </div>
      </li>`,
  )
  .join('\n');

const booksJs = books.map((b) => {
  const o = { t: b.title };
  if (b.author) o.a = b.author;
  o.c = b.category;
  o.b = b.blurb;
  if (b.take) o.take = b.take;
  if (b.take_label) o.takeLabel = b.take_label;
  if (b.report && b.report.length) o.report = b.report;
  return o;
});
const booksJson = JSON.stringify(booksJs, null, 2).replaceAll('</script', '<\\/script');

let html = read('templates/index.template.html');
html = html
  .replaceAll('{{site.title}}', esc(site.title))
  .replaceAll('{{site.byline_html}}', site.byline_html)
  .replaceAll('{{site.intro}}', esc(site.intro))
  .replaceAll('{{questions}}', questionsHtml)
  .replaceAll('{{books_json}}', booksJson);
if (html.includes('{{')) throw new Error('Unreplaced template placeholder remains');
writeFileSync(join(root, 'index.html'), html);

console.log(`Built index.html (${questions.length} questions, ${books.length} books)`);
