// Gibt den Tagesplan für die Morgen-Nachricht aus: node tools/tagesplan.mjs [YYYY-MM-DD]
import { readFileSync } from 'node:fs';
const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
const core = html.slice(html.indexOf('// CORE-START'), html.indexOf('// CORE-END'));
const api = new Function(core + '\nreturn {buildPlan, lecturesOn, EXAMS, SUBJECTS, capacity, periodOf, fmtLong, diffDays, BLOCK_MIN};')();
const now = new Date();
const day = process.argv[2] || `${now.getFullYear()}-${String(now.getMonth()+1).padStart(2,'0')}-${String(now.getDate()).padStart(2,'0')}`;
if (day > '2027-02-05') { console.log('SEMESTER_VORBEI'); process.exit(0); }
const blocks = api.buildPlan().filter(b => b.date === day);
const lec = api.lecturesOn(day);
const next = api.EXAMS.filter(e => e.date >= day).sort((a,b) => a.date < b.date ? -1 : 1)[0];
const out = [];
out.push(`Guten Morgen! ${api.fmtLong(day)}${api.periodOf(day) ? ' · ' + api.periodOf(day).label : ''}`);
if (next) { const d = api.diffDays(day, next.date); out.push(d === 0 ? `Heute Klausur: ${api.SUBJECTS[next.subj].name}${next.time ? ' um ' + next.time : ''}. Viel Erfolg!` : `Nächste Klausur: ${api.SUBJECTS[next.subj].short} in ${d} ${d === 1 ? 'Tag' : 'Tagen'}`); }
out.push(lec.length ? 'Vorlesungen: ' + lec.map(l => `${l.from} ${l.name}`).join(', ') : 'Keine Vorlesungen');
if (blocks.length) {
  const m = blocks.length * api.BLOCK_MIN;
  out.push(`Lernen (${Math.floor(m/60)} h${m%60 ? ' ' + m%60 + ' min' : ''}):`);
  blocks.forEach(b => out.push(`• ${api.SUBJECTS[b.subj].short}: ${b.title}`));
} else out.push(api.capacity(day) === 0 ? 'Heute ist lernfrei. Genieß es!' : 'Keine Lernblöcke geplant.');
out.push('Verschobene Blöcke und Rückstand siehst du im Cockpit.');
console.log(out.join('\n'));
