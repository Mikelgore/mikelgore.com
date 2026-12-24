// Zero-dependency build: templates/index.template.html + content/*.json -> index.html
// Every visible section is rendered from a content file so Decap CMS can edit it.
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const read = (p) => readFileSync(join(root, p), 'utf8');
const json = (name) => JSON.parse(read(`content/${name}.json`));
const esc = (s) =>
  String(s ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;');
const attr = (s) => esc(s).replaceAll('"', '&quot;');

const site = json('site');
const opening = json('opening');
const questionsFile = json('questions');
const questions = questionsFile.items;
const scientists = json('scientists');
const projects = json('projects');
const booksFile = json('books');
const books = booksFile.books;
const cyber = json('cyber');
const layers = json('layers');
const oscal = json('oscal');
const rmf = json('rmf');
const aiml = json('aiml');
const holes = json('holes');
const constellation = json('constellation');

const head = (no, d) =>
  `\n    <div class="sec-head"><span class="sec-no">${no}</span><h2>${esc(d.heading)}</h2></div>\n    <p class="sec-sub">${d.sub_html}</p>\n`;

const ledger = (items) =>
  items
    .map((it) => {
      const tail = it.link_url
        ? `<a class="go" href="${attr(it.link_url)}" target="_blank" rel="noopener">${esc(it.link_label)}</a>`
        : `<span class="nolink">${esc(it.nolink)}</span>`;
      return `      <li>\n        <span class="kind">${esc(it.kind)}</span>\n        <div>\n          <h3>${esc(it.title)}</h3>\n          <p>${esc(it.body)}</p>\n        </div>\n        ${tail}\n      </li>`;
    })
    .join('\n');

const directory = (links) =>
  links
    .map(
      (l) =>
        `      <li>\n        <a href="${attr(l.url)}" target="_blank" rel="noopener">\n          <span class="site">${esc(l.name)}</span>\n          <span class="what">${esc(l.what)}</span>\n          <span class="addr">${esc(l.addr)}</span>\n        </a>\n      </li>`,
    )
    .join('\n');

const points = (items) =>
  items
    .map(
      (p) =>
        `      <li><span class="pno">${esc(p.label)}</span><h3>${esc(p.title)}</h3>\n        <p>${esc(p.body)}</p></li>`,
    )
    .join('\n');

const sections = {
  epigraph: `    <blockquote class="epigraph">\n      <p>${esc(opening.epigraph)}</p>\n      <footer>${opening.epigraph_attribution_html}</footer>\n    </blockquote>`,
  opening_note: `    <div class="note">\n      <p>${esc(opening.note)}</p>\n      <p class="aside">${esc(opening.aside)}</p>\n    </div>`,
  section_questions:
    head('I.', questionsFile) +
    `    <ol class="questions">\n` +
    questions
      .map(
        (q, i) =>
          `      <li>\n        <span class="q-no">Q.${i + 1}</span>\n        <div>\n          <h3>${esc(q.question)}</h3>\n          <p>${esc(q.explanation)}</p>\n        </div>\n      </li>`,
      )
      .join('\n') +
    `\n    </ol>\n  `,
  section_scientists:
    head('II.', scientists) +
    `    <ul class="principles">\n` +
    scientists.principles_html.map((p) => `      <li>${p}</li>`).join('\n') +
    `\n    </ul>\n    <p class="attrib">${scientists.attribution_html}</p>\n  `,
  section_projects:
    head('III.', projects) + `    <ul class="ledger">\n${ledger(projects.items)}\n    </ul>\n  `,
  section_books:
    head('IV.', booksFile) +
    `\n    <div class="filters" role="group" aria-label="Filter books by shelf">\n      <button type="button" data-filter="all" aria-pressed="true">All shelves</button>\n      <button type="button" data-filter="war" aria-pressed="false">War &amp; strategy</button>\n      <button type="button" data-filter="agents" aria-pressed="false">AI &amp; agents</button>\n      <button type="button" data-filter="mgmt" aria-pressed="false">Management &amp; systems</button>\n      <button type="button" data-filter="craft" aria-pressed="false">Craft &amp; tools</button>\n    </div>\n    <p class="count" id="count" aria-live="polite"></p>\n\n    <div class="shelf" id="shelf"></div>\n    <button type="button" class="showall" id="books-toggle" aria-expanded="false" aria-controls="shelf"></button>\n  `,
  section_cyber:
    head('V.', cyber) +
    `\n    <div class="pin">\n      <span class="tag">${esc(cyber.pin.tag)}</span>\n      <h3><a href="${attr(cyber.pin.url)}" target="_blank" rel="noopener">${esc(cyber.pin.title)} ↗</a></h3>\n      <p>${esc(cyber.pin.body)}</p>\n    </div>\n\n    <p class="subhead">${esc(cyber.tracking_heading)}</p>\n    <ul class="directory">\n${directory(cyber.tracking)}\n    </ul>\n\n    <p class="subhead">${cyber.github_heading_html}</p>\n    <ul class="repos">\n` +
    cyber.repos
      .map((r) => {
        const name = r.url
          ? `<a class="rname" href="${attr(r.url)}" target="_blank" rel="noopener">${esc(r.name)} ↗</a>`
          : `<span class="rname">${esc(r.name)}</span>`;
        const badge = `<span class="badge ${r.visibility === 'Private' ? 'priv' : 'pub'}">${esc(r.visibility)}</span>`;
        const desc = r.desc ? `<span class="rdesc">${esc(r.desc)}</span>` : '';
        return `      <li>${name}${badge}${desc}</li>`;
      })
      .join('\n') +
    `\n    </ul>\n  `,
  section_layers:
    head('VI.', layers) +
    `\n    <div class="thesis">\n      <p>${esc(layers.thesis)}</p>\n      <p class="src">${esc(layers.thesis_source)}</p>\n    </div>\n\n    <ol class="phases">\n${points(layers.phases)}\n    </ol>\n\n    <p class="subhead">${esc(layers.strands_heading)}</p>\n    <ul class="strands">\n` +
    layers.strands_html.map((s) => `      <li>${s}</li>`).join('\n') +
    `\n    </ul>\n    <p class="formula">${esc(layers.formula)}</p>\n  `,
  section_oscal:
    head('VII.', oscal) +
    `\n    <ol class="points">\n${points(oscal.points)}\n    </ol>\n\n    <p class="subhead">${esc(oscal.resources_heading)}</p>\n    <div class="reslinks">\n` +
    oscal.resources
      .map((r) => `      <a href="${attr(r.url)}" target="_blank" rel="noopener">${esc(r.label)} ↗</a>`)
      .join('\n') +
    `\n    </div>\n  `,
  section_rmf:
    head('VIII.', rmf) +
    `\n    <div class="conops">\n` +
    rmf.cards
      .map(
        (c) =>
          `      <article>\n        <span class="date">${esc(c.date)}</span>\n        <h3>${esc(c.title)}</h3>\n        <p>${esc(c.body)}</p>\n        <ul>\n` +
          c.bullets_html.map((b) => `          <li>${b}</li>`).join('\n') +
          `\n        </ul>\n        <a class="go" href="${attr(c.link_url)}" target="_blank" rel="noopener">${esc(c.link_label)}</a>\n      </article>`,
      )
      .join('\n') +
    `\n    </div>\n    <p class="sec-sub" style="margin-top:24px">${esc(rmf.closing)}</p>\n  `,
  section_aiml:
    head('IX.', aiml) +
    `\n    <ul class="ledger">\n${ledger(aiml.items)}\n    </ul>\n\n    <p class="subhead">${esc(aiml.strategy_heading)}</p>\n    <p style="max-width:760px; color:var(--soft); margin:0">${aiml.strategy_html}</p>\n\n    <p class="subhead">${esc(aiml.courses_heading)}</p>\n    <ul class="chips">\n` +
    aiml.courses.map((c) => `      <li>${esc(c)}</li>`).join('\n') +
    `\n    </ul>\n  `,
  section_holes:
    head('X.', holes) +
    `    <div class="hole-search">\n      <input type="search" id="hole-q" placeholder="Search the rabbit holes…" aria-label="Search the 50 rabbit-hole links">\n      <span class="hole-count" id="hole-count" aria-live="polite"></span>\n    </div>\n    <ol class="holes" id="holes-list">\n` +
    holes.links
      .map(
        (l, i) =>
          `      <li><a href="${attr(l.url)}" target="_blank" rel="noopener"><span class="n">${i + 1}.</span><span class="d">${esc(l.domain)}</span><span class="w">${esc(l.what)}</span></a></li>`,
      )
      .join('\n') +
    `\n    </ol>\n    <button type="button" class="showall" id="holes-toggle" aria-expanded="false" aria-controls="holes-list"></button>\n  `,
  section_links:
    head('XI.', constellation) +
    `    <ul class="directory">\n${directory(constellation.links)}\n    </ul>\n  `,
  footer_line: `<p class="line">${esc(constellation.footer_line)}</p>`,
  footer_small: `<p class="small">${constellation.footer_small_html}</p>`,
};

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
  .replaceAll('{{books_json}}', booksJson);
for (const [key, value] of Object.entries(sections)) {
  html = html.replaceAll(`{{${key}}}`, value);
}
if (html.includes('{{')) throw new Error('Unreplaced template placeholder remains');
writeFileSync(join(root, 'index.html'), html);
console.log(`Built index.html (${questions.length} questions, ${books.length} books, ${holes.links.length} rabbit holes)`);
