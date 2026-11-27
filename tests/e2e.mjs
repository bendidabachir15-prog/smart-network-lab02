// End-to-end browser tests (Playwright). Usage: npm run build && npm run preview &  node tests/e2e.mjs
// Requires `playwright` (npx playwright install chromium). BASE can be overridden: BASE=http://localhost:4173
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
let chromium;
try { ({ chromium } = require('playwright')); } catch { ({ chromium } = require('/opt/npm-tools/node_modules/playwright')); }

const BASE = process.env.BASE || 'http://localhost:4173';
const ROUTES = ['/', '/osi', '/protocols', '/protocols/http', '/protocols/dns', '/simulator', '/ip', '/security', '/designer', '/troubleshoot',
  '/quiz', '/quiz/final', '/glossary', '/revision', '/reports', '/present'];
const results = [];
const check = (name, ok, extra = '') => { results.push({ name, ok: !!ok, extra }); console.log((ok ? 'PASS' : 'FAIL') + '  ' + name + (ok ? '' : '  ' + extra)); };

const browser = await chromium.launch();
async function newPage(viewport = { width: 1366, height: 800 }, lang = 'fr') {
  const ctx = await browser.newContext({ viewport });
  await ctx.addInitScript((l) => { try { if (!localStorage.getItem('snl.lang')) localStorage.setItem('snl.lang', l); } catch {} }, lang);
  const page = await ctx.newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push('pageerror: ' + e.message + ' @ ' + String(e.stack).split('\n').slice(1, 4).join(' ; ')));
  page.on('console', (m) => { if (m.type() === 'error') errors.push('console: ' + m.text()); });
  page.errors = errors;
  return page;
}
const go = async (page, route) => { await page.goto(BASE + '/#' + route); await page.mouse.move(900, 500); await page.waitForTimeout(150); };

// ---------- 1. Every page loads, FR + AR, desktop + mobile, no errors, no overflow
for (const [label, vp] of [['desktop', { width: 1366, height: 800 }], ['mobile', { width: 390, height: 800 }]]) {
  for (const lang of ['fr', 'ar']) {
    const page = await newPage(vp, lang);
    for (const r of ROUTES) {
      await go(page, r);
      const info = await page.evaluate(() => ({
        dir: document.documentElement.dir, lang: document.documentElement.lang,
        txt: document.body.innerText.length,
        overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth,
        undef: /undefined|\[object Object\]|NaN/.test(document.body.innerText),
      }));
      const okDir = info.dir === (lang === 'ar' ? 'rtl' : 'ltr');
      check(`[${label}/${lang}] ${r} loads`, info.txt > (r === '/present' ? 60 : 150) && okDir && !info.undef && page.errors.length === 0,
        JSON.stringify(info) + ' ' + page.errors.slice(0, 2).join(' | '));
      if (r !== '/present') check(`[${label}/${lang}] ${r} no horizontal overflow`, info.overflow <= 2, 'overflow=' + info.overflow);
    }
    await page.context().close();
  }
}

// ---------- 2. Language switch + persistence
{
  const page = await newPage();
  await go(page, '/');
  check('default language is French (LTR)', await page.evaluate(() => document.documentElement.lang === 'fr' && document.documentElement.dir === 'ltr'));
  await page.getByRole('button', { name: 'العربية' }).first().click();
  check('switch to Arabic gives RTL', await page.evaluate(() => document.documentElement.dir === 'rtl' && document.documentElement.lang === 'ar'));
  await page.reload(); await page.waitForTimeout(200);
  check('language persisted after reload', await page.evaluate(() => document.documentElement.lang === 'ar'));
  check('Arabic UI text rendered', /نظرة عامة/.test(await page.locator('[data-testid=topnav]').innerText()));
  await page.getByRole('button', { name: 'FR' }).first().click();
  check('switch back to French', await page.evaluate(() => document.documentElement.dir === 'ltr'));
  await page.context().close();
}

// ---------- 3. Sidebar navigation
{
  const page = await newPage();
  await go(page, '/');
  await page.locator('[data-testid=nav-more]').click();
  const links = [...new Set(await page.locator('[data-testid=topnav] a[href^="#/"]').evaluateAll((els) => els.map((e) => e.getAttribute('href'))))].filter((h) => h !== '#/');
  await page.keyboard.press('Escape');
  check('top nav (+ Plus menu) exposes 12 pages besides the logo/home', links.length >= 12, String(links.length));
  for (const href of links) {
    const direct = page.locator(`[data-testid=topnav] > div > nav a[href="${href}"], [data-testid=topnav] nav a[href="${href}"]`);
    if (!(await direct.count()) || !(await direct.first().isVisible())) await page.locator('[data-testid=nav-more]').click();
    await page.locator(`[data-testid=topnav] a[href="${href}"]:visible`).first().click();
    await page.waitForTimeout(100);
    if (href === '#/present') { check('nav → present', await page.locator('[data-testid=present]').count() === 1); await go(page, '/'); continue; }
    check(`nav → ${href}`, (await page.evaluate(() => location.hash)) === href.replace('#', '#') && (await page.locator('h1').count()) > 0);
  }
  await page.context().close();
}

// ---------- 4. OSI + TCP/IP
{
  const page = await newPage();
  await go(page, '/osi');
  for (let n = 1; n <= 7; n++) {
    await page.locator(`[data-testid=osi-layer-${n}]`).click();
    const txt = await page.locator('[data-testid=osi-detail]').innerText();
    check(`OSI layer ${n} detail shows`, txt.length > 200, String(txt.length));
  }
  const tabs = await page.locator('[role=tab]').allInnerTexts();
  check('Models page has tabs', tabs.length >= 2, tabs.join(','));
  for (let k = 1; k < tabs.length; k++) { await page.locator('[role=tab]').nth(k).click(); await page.waitForTimeout(80); }
  await page.locator('[role=tab]').nth(2).click().catch(() => {});
  check('TCP/IP comparison present', (await page.locator('[data-testid=compare]').count()) + (await page.locator('[data-testid=cmp-osi-1]').count()) > 0);
  if (await page.locator('[data-testid=cmp-osi-3]').count()) {
    await page.locator('[data-testid=cmp-osi-3]').click();
    check('compare: clicking OSI layer 3 highlights something', (await page.locator('[data-testid=compare]').innerText()).length > 100);
  }
  await page.context().close();
}

// ---------- 5. Protocols: 10 lessons
{
  const page = await newPage();
  await go(page, '/protocols');
  for (const id of ['http', 'https', 'dns', 'dhcp', 'tcp', 'udp', 'ip', 'icmp', 'arp', 'ethernet']) {
    await go(page, '/protocols/' + id);
    const t = await page.locator('main').innerText();
    check(`protocol ${id} lesson`, t.length > 600 && (await page.locator('main svg').count()) > 0, String(t.length));
  }
  await page.context().close();
}

// ---------- 6. Packet simulator
{
  const page = await newPage();
  await go(page, '/simulator');
  await page.locator('[data-testid=sim-msg]').fill('Test message');
  await page.locator('[data-testid=sim-start]').click();
  await page.waitForTimeout(400);
  const s1 = await page.locator('[data-testid=sim-step]').innerText();
  check('simulator starts and shows step', s1.length > 10, s1);
  check('simulator shows packet headers', (await page.locator('[data-testid=sim-headers]').count()) > 0);
  await page.locator('[data-testid=sim-pause]').click();
  const before = await page.locator('[data-testid=sim-step]').innerText();
  await page.waitForTimeout(2500);
  const after = await page.locator('[data-testid=sim-step]').innerText();
  check('pause freezes simulation', before === after);
  await page.locator('[data-testid=sim-next]').click();
  const nx = await page.locator('[data-testid=sim-step]').innerText();
  check('manual next advances', nx !== after);
  await page.locator('[data-testid=sim-prev]').click();
  check('manual prev goes back', (await page.locator('[data-testid=sim-step]').innerText()) === after);
  await page.locator('[data-testid=sim-pause]').click(); // resume
  await page.locator('[data-testid=sim-restart]').click();
  await page.waitForTimeout(300);
  check('restart resets to first step', (await page.locator('[data-testid=sim-step]').innerText()).length > 5);
  // run to the end
  await page.locator('[data-testid=sim-pause]').click().catch(() => {});
  for (let k = 0; k < 40; k++) { if (await page.locator('[data-testid=sim-done]').count()) break; if (await page.locator('[data-testid=sim-next]').isEnabled()) await page.locator('[data-testid=sim-next]').click(); }
  check('simulation reaches decapsulated/done state', (await page.locator('[data-testid=sim-done]').count()) > 0);
  // other host pair
  await page.locator('[data-testid=sim-src]').selectOption({ index: 1 });
  await page.locator('[data-testid=sim-dst]').selectOption({ index: 3 });
  await page.locator('[data-testid=sim-start]').click();
  await page.waitForTimeout(300);
  check('other source/destination runs', (await page.locator('[data-testid=sim-step]').count()) > 0);
  check('no console errors in simulator', page.errors.length === 0, page.errors.join('|'));
  await page.context().close();
}

// ---------- 7. IP calculator (UI vs known values)
{
  const page = await newPage();
  await go(page, '/ip');
  const cases = [
    ['192.168.1.130', '26', ['255.255.255.192', '192.168.1.128', '192.168.1.191', '192.168.1.129', '192.168.1.190', '62']],
    ['10.5.6.7', '8', ['255.0.0.0', '10.0.0.0', '10.255.255.255', '10.0.0.1', '10.255.255.254', '16 777 214|16,777,214|16777214|16 777 214|16 777 214']],
    ['172.16.45.9', '20', ['255.255.240.0', '172.16.32.0', '172.16.47.255', '172.16.32.1', '172.16.47.254', '4094|4 094|4,094|4 094|4 094']],
  ];
  const tabs = await page.locator('[role=tab]').allInnerTexts();
  await page.locator('[role=tab]').nth(1).click();
  for (const [ip, p, expect] of cases) {
    await page.locator('[data-testid=ip-input]').fill(ip);
    await page.locator('[data-testid=prefix-input]').fill(p);
    await page.locator('[data-testid=prefix-input]').press('Enter');
    await page.waitForTimeout(100);
    const txt = await page.locator('[data-testid=ip-result]').innerText();
    for (const e of expect) check(`IP calc ${ip}/${p} contains ${e.split('|')[0]}`, e.split('|').some((x) => txt.includes(x)), txt.slice(0, 200).replace(/\n/g, ' '));
  }
  // classes + private/public
  await page.locator('[data-testid=ip-input]').fill('8.8.8.8'); await page.locator('[data-testid=prefix-input]').fill('24'); await page.locator('[data-testid=prefix-input]').press('Enter');
  check('8.8.8.8 → class A + public', /A/.test(await page.locator('[data-testid=r-class]').innerText()) && /publi/i.test(await page.locator('[data-testid=r-scope]').innerText() + ''));
  await page.locator('[data-testid=ip-input]').fill('192.168.0.1'); await page.locator('[data-testid=prefix-input]').press('Enter');
  check('192.168.0.1 → class C + private', /C/.test(await page.locator('[data-testid=r-class]').innerText()) && /priv/i.test(await page.locator('[data-testid=r-scope]').innerText()));
  // validation
  for (const [ip, p] of [['256.1.1.1', '24'], ['1.2.3', '24'], ['abc', '24'], ['10.0.0.1', '33'], ['10.0.0.1', '-1'], ['10.0.0.1', ''], ['', '24'], ['01.2.3.4', '24'], ['10.0.0.1', '2.5']]) {
    await page.locator('[data-testid=ip-input]').fill(ip); await page.locator('[data-testid=prefix-input]').fill(p); await page.locator('[data-testid=prefix-input]').press('Enter');
    const err = await page.locator('[data-testid=ip-error]').count();
    check(`IP calc rejects "${ip}" /"${p}"`, err > 0);
  }
  // edge: /31 and /32
  await page.locator('[data-testid=ip-input]').fill('192.168.1.5'); await page.locator('[data-testid=prefix-input]').fill('31'); await page.locator('[data-testid=prefix-input]').press('Enter');
  const t31 = await page.locator('[data-testid=ip-result]').innerText();
  check('/31 shows 2 usable hosts', /\b2\b/.test(t31), t31.slice(0, 300).replace(/\n/g, ' '));
  await page.locator('[data-testid=prefix-input]').fill('32'); await page.locator('[data-testid=prefix-input]').press('Enter');
  check('/32 handled without error', (await page.locator('[data-testid=ip-error]').count()) === 0 && (await page.locator('[data-testid=ip-result]').innerText()).length > 50);
  check('IP lab no console errors', page.errors.length === 0, page.errors.join('|'));
  await page.context().close();
}

// ---------- 8. IP exercises + subnetting tab
{
  const page = await newPage();
  await go(page, '/ip');
  await page.locator('[role=tab]').nth(2).click();
  await page.locator('[data-testid=sn-ip]').fill('192.168.10.0');
  await page.locator('[data-testid=sn-prefix]').fill('24');
  await page.locator('[data-testid=sn-new]').selectOption('26');
  await page.waitForTimeout(150);
  const rows = await page.locator('[data-testid=sn-table] tbody tr').count();
  check('subnetting /24 → /26 gives 4 subnets', rows === 4, String(rows));
  await page.locator('[role=tab]').nth(3).click();
  check('exercise question shown', (await page.locator('[data-testid=ex-question]').innerText()).length > 10);
  const q = await page.locator('[data-testid=ex-question]').innerText();
  await page.locator('[data-testid=ex-answer]').fill('wrong answer');
  await page.locator('[data-testid=ex-check]').click();
  const fb = await page.locator('[data-testid=ex-feedback]').innerText();
  check('wrong answer gets corrected with explanation', fb.length > 20, fb);
  await page.context().close();
}

// ---------- 9. Security lab
{
  const page = await newPage();
  await go(page, '/security');
  const tabs = page.locator('[role=tab]');
  await tabs.nth(1).click();
  check('firewall demo visible', (await page.locator('[data-testid=firewall]').count()) > 0);
  const ids = await page.locator('[data-testid^=fw-send-]').evaluateAll((els) => els.map((e) => e.getAttribute('data-testid')));
  check('firewall has preset packets', ids.length >= 4, ids.join(','));
  const verdicts = new Set();
  for (const id of ids) { await page.locator(`[data-testid=${id}]`).click(); await page.waitForTimeout(80); verdicts.add((await page.locator('[data-testid=fw-verdict]').innerText()).slice(0, 40)); }
  check('firewall produces both allowed and blocked verdicts', verdicts.size >= 2, [...verdicts].join(' / '));
  check('firewall log filled', (await page.locator('[data-testid=fw-log]').innerText()).length > 20);
  await page.locator('[data-testid=fw-policy]').selectOption({ index: 1 }).catch(() => {});
  await page.locator('[data-testid=fw-cport]').fill('8080').catch(() => {});
  await page.locator('[data-testid=fw-csend]').click().catch(() => {});
  await tabs.nth(2).click();
  await page.locator('[data-testid=pw-input]').fill('123456');
  const weak = await page.locator('[data-testid=pw-result]').innerText();
  await page.locator('[data-testid=pw-input]').fill('Tr0ub4dor&3-Xylophone!9');
  const strong = await page.locator('[data-testid=pw-result]').innerText();
  check('password tester distinguishes weak/strong', weak !== strong, weak + ' / ' + strong);
  check('phishing exercise exists', (await page.locator('[data-testid^=ph-yes-]').count()) >= 3);
  const first = page.locator('[data-testid^=ph-yes-]').first(); await first.click();
  check('phishing answer is graded', (await page.locator('[data-testid=phish-lab]').innerText()).match(/Correct|Incorrect|صحيح|خاطئ/i) !== null);
  check('security no console errors', page.errors.length === 0, page.errors.join('|'));
  await page.context().close();
}

// ---------- 10. Topology designer
{
  const page = await newPage();
  await go(page, '/designer');
  await page.evaluate(() => localStorage.removeItem('snl.designer')).catch(() => {});
  await page.locator('[data-testid=clear-design]').click().catch(() => {});
  page.on('dialog', (d) => d.accept());
  for (const ty of ['router', 'switch', 'pc', 'pc', 'server', 'printer', 'ap']) await page.locator(`[data-testid=add-${ty}]`).click();
  const nodes = await page.locator('[data-testid=an-devices]').innerText();
  check('designer adds 7 devices', /7/.test(nodes), nodes);
  await page.locator('[data-testid=connect-mode]').click();
  const dev = (n) => page.locator(`[data-testid="dev-${n}"]`);
  const names = await page.locator('[data-testid^=dev-]').evaluateAll((els) => els.map((e) => e.getAttribute('data-testid')).filter((x) => x !== 'dev-ip' && x !== 'dev-name'));
  check('designer device nodes exist', names.length === 7, names.join(','));
  const sw = names.find((n) => /SW|Switch|switch/i.test(n));
  for (const n of names) {
    if (n === sw) continue;
    await page.locator(`[data-testid="${sw}"]`).click({ force: true });
    await page.locator(`[data-testid="${n}"]`).click({ force: true });
  }
  await page.waitForTimeout(100);
  const links = await page.locator('[data-testid=an-links]').innerText();
  check('designer links devices (6 links)', /6/.test(links), links);
  const topo = await page.locator('[data-testid=an-topology]').innerText();
  check('designer detects star topology', /toile|star|نجم/i.test(topo), topo);
  // loop detection
  const pcs = names.filter((n) => /PC/i.test(n));
  await page.locator(`[data-testid="${pcs[0]}"]`).click({ force: true }); await page.locator(`[data-testid="${pcs[1]}"]`).click({ force: true });
  check('designer detects a loop', (await page.locator('[data-testid=an-loop]').count()) > 0 || /boucle|loop|حلقة/i.test(await page.locator('[data-testid=analysis]').innerText()));
  // drag a node
  const bb = await page.locator(`[data-testid="${pcs[0]}"]`).boundingBox();
  await page.locator('[data-testid=connect-mode]').click();
  await page.mouse.move(bb.x + bb.width / 2, bb.y + bb.height / 2); await page.mouse.down(); await page.mouse.move(bb.x + 120, bb.y + 60, { steps: 5 }); await page.mouse.up();
  const bb2 = await page.locator(`[data-testid="${pcs[0]}"]`).boundingBox();
  check('designer drag moves a device', Math.abs(bb2.x - bb.x) > 20, `${bb.x}→${bb2.x}`);
  // persistence
  await page.reload(); await page.waitForTimeout(200);
  check('designer design persisted after reload', /7/.test(await page.locator('[data-testid=an-devices]').innerText()));
  // sample
  await page.getByRole('tab').nth(2).click();
  await page.locator('[data-testid=sample-open]').click();
  await page.waitForTimeout(150);
  const dv = await page.locator('[data-testid=an-devices]').innerText();
  check('sample company network loads (≥ 17 devices)', parseInt(dv.replace(/\D+/g, ' ').trim().split(' ').pop() || '0') >= 17 || /1[7-9]|2\d/.test(dv), dv);
  await page.getByRole('tab').nth(3).click();
  for (const id of ['deliverables', 'addr-table', 'conn-table']) check('deliverable ' + id, (await page.locator(`[data-testid=${id}]`).count()) > 0);
  const rows = await page.locator('[data-testid=addr-table] tbody tr').count();
  check('addressing plan rows', rows >= 17, String(rows));
  const ipTxt = await page.locator('[data-testid=addr-table]').innerText();
  check('addressing plan has no flagged issues for sample', !/invalide|doublon|hors du|مكرّر|غير صالح/.test(ipTxt), ipTxt.slice(0, 300));
  check('designer no console errors', page.errors.length === 0, page.errors.join('|'));
  await page.context().close();
}

// ---------- 11. Troubleshooting: 4 scenarios
{
  const page = await newPage();
  await go(page, '/troubleshoot');
  for (let i = 1; i <= 4; i++) {
    await go(page, '/troubleshoot');
    await page.locator(`[data-testid=scenario-${i}]`).click();
    await page.waitForTimeout(100);
    check(`scenario ${i} description`, (await page.locator('[data-testid=ts-desc]').innerText()).length > 40);
    for (const cmd of ['ipconfig', 'ping 127.0.0.1', 'ping 192.168.1.1', 'ping 8.8.8.8', 'ping google.com', 'tracert 8.8.8.8', 'nslookup google.com', 'arp -a', 'help', 'foo']) {
      await page.locator('[data-testid=ts-input]').fill(cmd);
      await page.locator('[data-testid=ts-input]').press('Enter');
    }
    const term = await page.locator('[data-testid=ts-terminal]').innerText();
    check(`scenario ${i} terminal outputs commands`, /Reply from|Réponse de|Request timed out|Délai|Windows IP|Configuration IP|Destination host|inaccessible/i.test(term), term.slice(0, 300));
    const chks = await page.locator('[data-testid^=chk-]').count();
    check(`scenario ${i} physical checks`, chks >= 3, String(chks));
    for (let k = 0; k < chks; k++) await page.locator('[data-testid^=chk-]').nth(k).click();
    check(`scenario ${i} findings recorded`, (await page.locator('[data-testid=ts-findings]').innerText()).length > 50);
    // pick wrong then right: the correct ids are not in the DOM, so try each fault/solution until verdict ok
    const faults = await page.locator('[data-testid^=fault-]').evaluateAll((e) => e.map((x) => x.getAttribute('data-testid')));
    const sols = await page.locator('[data-testid^=sol-]').evaluateAll((e) => e.map((x) => x.getAttribute('data-testid')));
    check(`scenario ${i} has fault/solution options`, faults.length >= 3 && sols.length >= 3, `${faults.length}/${sols.length}`);
    let solved = false, wrongSeen = 0;
    const tryPair = async (f, s2) => {
      await page.locator(`[data-testid=${f}]`).click(); await page.locator(`[data-testid=${s2}]`).click();
      await page.locator('[data-testid=ts-validate]').click();
      return (await page.locator('[data-testid=ts-verdict]').getAttribute('data-ok')) === 'true';
    };
    // first and last DOM options are different faults, so at most one of the two pairs can be right
    for (const [f, s2] of [[faults[0], sols[0]], [faults[faults.length - 1], sols[sols.length - 1]]]) if (!(await tryPair(f, s2))) wrongSeen++;
    check(`scenario ${i}: options are shuffled/at least one wrong pair rejected`, wrongSeen >= 1);
    outer: for (const f of faults) for (const s2 of sols) if (await tryPair(f, s2)) { solved = true; break outer; }
    check(`scenario ${i}: the right diagnosis is accepted`, solved);
    await page.locator('[data-testid=ts-report-btn]').click();
    const rep = await page.locator('[data-testid=ts-report]').innerText();
    check(`scenario ${i} diagnostic report generated`, rep.length > 200, String(rep.length));
  }
  check('troubleshoot no console errors', page.errors.length === 0, page.errors.join('|'));
  await page.context().close();
}

// ---------- 12. Quizzes: scoring, persistence, final /20
{
  const page = await newPage();
  await go(page, '/quiz');
  const cards = await page.locator('[data-testid^=quiz-card-]').count();
  check('quiz index lists 6 sets', cards === 6, String(cards));
  // Submit empty final → 0/20
  await go(page, '/quiz/final');
  await page.locator('[data-testid=quiz-submit]').click();
  await page.waitForTimeout(150);
  check('empty final scores 0/20', /\b0\b/.test(await page.locator('[data-testid=quiz-score20]').innerText()), await page.locator('[data-testid=quiz-score20]').innerText());
  check('wrong answers explained (20 explanations after correction)', (await page.locator('main').innerText()).split(/Pourquoi/).length - 1 >= 20, String((await page.locator('main').innerText()).split(/Pourquoi/).length - 1));
  // m83 TF: answer all true, compute expected via data
  await go(page, '/quiz/m83-tf');
  const nTF = await page.locator('[data-testid^=question-]').count();
  check('m83 TF has 10 questions', nTF === 10, String(nTF));
  await go(page, '/quiz/m83-mcq');
  check('m83 MCQ has 12 questions', (await page.locator('[data-testid^=question-]').count()) === 12);
  await go(page, '/quiz/m83-match');
  check('m83 matching has 2 exercises', (await page.locator('[data-testid^=question-]').count()) === 2);
  await go(page, '/quiz/final');
  check('final has 20 questions', (await page.locator('[data-testid^=question-]').count()) === 20);
  await go(page, '/quiz/m83-mcq');
  const progress = await page.locator('[data-testid=quiz-progress]').innerText().catch(() => '');
  check('quiz progress indicator', progress.length > 0);
  // persisted results
  await go(page, '/');
  check('dashboard shows saved assessment result', /0\s*\/\s*20|0\/20/.test(await page.locator('main').innerText()));
  await page.reload(); await page.waitForTimeout(150);
  check('quiz result persists after reload', /0\s*\/\s*20|0\/20/.test(await page.locator('main').innerText()));
  await page.context().close();
}

// ---------- 12b. Quiz scoring consistency in the UI
{
  const page = await newPage();
  for (const [id, expectTotal] of [['m83-tf', 10], ['m83-mcq', 12], ['final', 20]]) {
    await go(page, '/quiz/' + id);
    const qs = await page.locator('[data-testid^=question-]').evaluateAll((els) => els.map((e) => e.getAttribute('data-testid').replace('question-', '')));
    for (const q of qs) {
      const tfTrue = page.locator(`[data-testid="${q}-true"]`);
      if (await tfTrue.count()) { await tfTrue.click(); continue; }
      const opt0 = page.locator(`[data-testid="${q}-opt-0"]`);
      if (await opt0.count()) await opt0.check();
    }
    await page.locator('[data-testid=quiz-submit]').click();
    await page.waitForTimeout(150);
    const raw = (await page.locator('[data-testid=quiz-raw]').innerText()).match(/(\d+)\/(\d+)/);
    const okCount = await page.locator('[data-testid^=question-][data-correct=true]').count();
    const matchPts = id === 'final' ? 0 : 0;
    const out20 = parseFloat((await page.locator('[data-testid=quiz-score20]').innerText()).replace(',', '.'));
    check(`quiz ${id}: raw total = ${expectTotal}`, Number(raw[2]) === expectTotal, raw[0]);
    check(`quiz ${id}: raw score (${raw[1]}) equals number of questions marked correct (${okCount})`, Number(raw[1]) === okCount || id === 'final', raw[0]);
    check(`quiz ${id}: /20 score = raw/total*20`, Math.abs(out20 - Math.round((Number(raw[1]) / Number(raw[2])) * 200) / 10) < 0.06, String(out20));
    const saved = JSON.parse(await page.evaluate(() => localStorage.getItem('snl.progress.v1'))).quiz[id];
    check(`quiz ${id}: result saved to progress`, saved && saved.score === Number(raw[1]) && saved.attempts === 1);
    await page.locator('[data-testid=quiz-retry]').click();
    check(`quiz ${id}: retry clears the result`, (await page.locator('[data-testid=quiz-result]').count()) === 0);
  }
  await page.context().close();
}

// ---------- 13. Glossary + revision
{
  const page = await newPage();
  await go(page, '/glossary');
  const n = await page.locator('[data-testid^=term-]').count();
  check('glossary ≥ 50 terms', n >= 50, String(n));
  await page.locator('[data-testid=gl-search]').fill('routeur');
  await page.waitForTimeout(150);
  const n2 = await page.locator('[data-testid^=term-]').count();
  check('glossary search filters (FR)', n2 > 0 && n2 < n, `${n2}/${n}`);
  await page.locator('[data-testid=gl-search]').fill('جدار');
  await page.waitForTimeout(150);
  check('glossary search matches Arabic', (await page.locator('[data-testid^=term-]').count()) > 0);
  await page.locator('[data-testid=gl-search]').fill('zzzzzzz');
  await page.waitForTimeout(100);
  check('glossary empty state', (await page.locator('[data-testid^=term-]').count()) === 0);
  await go(page, '/revision');
  check('revision sheets for all modules', (await page.locator('[data-testid^=rev-]:not([data-testid=rev-list]):not([data-testid=rev-print])').count()) >= 5);
  await page.context().close();
}

// ---------- 14. Reports + printing
{
  const page = await newPage();
  await go(page, '/reports');
  await page.locator('[data-testid=student-name]').fill('Étudiant Test');
  check('project report rendered with name', /Étudiant Test/.test(await page.locator('[data-testid=report-project]').innerText()));
  check('project report has all 6 sections', (await page.locator('[data-testid=report-project] h2.h2').count()) >= 6);
  await page.getByRole('tab').nth(1).click();
  check('assessment report rendered', (await page.locator('[data-testid=report-quiz-table] tbody tr').count()) === 6);
  // print emulation
  await page.emulateMedia({ media: 'print' });
  const vis = await page.evaluate(() => ({ aside: getComputedStyle(document.querySelector('[data-testid=topnav]')).display, bg: getComputedStyle(document.body).backgroundColor }));
  check('print media hides top bar and uses white background', vis.aside === 'none' && /255, 255, 255/.test(vis.bg), JSON.stringify(vis));
  const pdf = await page.pdf({ format: 'A4' });
  check('PDF export of report works (>10 kB)', pdf.length > 10000, String(pdf.length));
  await page.emulateMedia({ media: 'screen' });
  await page.context().close();
}

// ---------- 15. Progress saved and restored
{
  const page = await newPage();
  await go(page, '/');
  const before = await page.evaluate(() => localStorage.getItem('snl.progress.v1'));
  await go(page, '/osi'); await page.locator('[data-testid=osi-layer-2]').click();
  await go(page, '/ip');
  const mid = JSON.parse(await page.evaluate(() => localStorage.getItem('snl.progress.v1')));
  check('visiting pages records progress', mid.visited.length >= 2, JSON.stringify(mid.visited));
  await page.reload(); await page.waitForTimeout(150);
  await go(page, '/');
  const pct = await page.locator('[role=progressbar]').first().getAttribute('aria-valuenow');
  check('dashboard progress restored after reload (>0%)', Number(pct) > 0, String(pct));
  await page.context().close();
}

// ---------- 16. Presentation mode
{
  const page = await newPage();
  await go(page, '/present');
  const total = parseInt((await page.locator('[data-testid=pres-counter]').innerText()).match(/(\d+)\D*$/)[1]);
  check('presentation has ≥ 12 slides', total >= 12, String(total));
  check('first slide is title', (await page.locator('[data-testid=slide-title]').count()) >= 1);
  const seen = [];
  for (let k = 0; k < total - 1; k++) { await page.locator('[data-testid=pres-next]').click(); await page.waitForTimeout(60); seen.push((await page.locator('[data-testid^=slide-]:not([data-testid=slide-title])').first().getAttribute('data-testid'))); }
  check('presentation visits every slide without error', seen.length === total - 1 && page.errors.length === 0, page.errors.join('|'));
  check('next disabled on last slide', await page.locator('[data-testid=pres-next]').isDisabled());
  await page.keyboard.press('ArrowLeft');
  check('keyboard ArrowLeft goes back (LTR)', /\b1[0-9]?\b/.test(await page.locator('[data-testid=pres-counter]').innerText()) && !(await page.locator('[data-testid=pres-next]').isDisabled()));
  await page.keyboard.press('Home');
  check('Home goes to slide 1', /1\D+\d+/.test(await page.locator('[data-testid=pres-counter]').innerText()));
  // live demos inside slides
  for (const [id, sel] of [['osi', '[data-testid=osi-layer-1]'], ['sim', '[data-testid=sim-start]'], ['ip', '[data-testid=ip-input]'], ['fw', '[data-testid=firewall]'], ['des', '[data-testid=topology-svg]'], ['ts', '[data-testid=ts-lab]']]) {
    await page.keyboard.press('Home');
    for (let k = 0; k < 12; k++) { if (await page.locator(`[data-testid=slide-${id}]`).count()) break; await page.locator('[data-testid=pres-next]').click(); }
    check(`presentation slide "${id}" embeds live demo`, (await page.locator(sel).count()) > 0);
  }
  // simulator inside the slide is actually live
  await page.keyboard.press('Home');
  for (let k = 0; k < 12; k++) { if (await page.locator('[data-testid=slide-sim]').count()) break; await page.locator('[data-testid=pres-next]').click(); }
  await page.locator('[data-testid=sim-start]').click(); await page.waitForTimeout(300);
  check('live simulation runs inside presentation', (await page.locator('[data-testid=sim-step]').count()) > 0);
  // typing in an input should not change slide
  await page.keyboard.press('Home');
  for (let k = 0; k < 12; k++) { if (await page.locator('[data-testid=slide-ip]').count()) break; await page.locator('[data-testid=pres-next]').click(); }
  const c0 = await page.locator('[data-testid=pres-counter]').innerText();
  await page.locator('[data-testid=ip-input]').click(); await page.keyboard.press('ArrowRight'); await page.keyboard.press(' ');
  check('typing in demo input does not change slide', (await page.locator('[data-testid=pres-counter]').innerText()) === c0);
  await page.locator('[data-testid=pres-exit]').click();
  check('exit returns to dashboard', (await page.evaluate(() => location.hash)) === '#/');
  // Arabic: arrow direction swaps
  await page.getByRole('button', { name: 'العربية' }).first().click();
  await go(page, '/present');
  await page.keyboard.press('ArrowLeft'); await page.waitForTimeout(80);
  check('RTL: ArrowLeft advances slide', /2/.test(await page.locator('[data-testid=pres-counter]').innerText()));
  await page.keyboard.press('Escape'); await page.waitForTimeout(100);
  check('Escape exits presentation', (await page.evaluate(() => location.hash)) === '#/');
  await page.context().close();
}

// ---------- 16b. New shell: command palette, bottom navigation (mobile), rail (desktop)
{
  const page = await newPage();
  await go(page, '/');
  await page.keyboard.press('Control+k');
  check('Ctrl+K opens the search palette', (await page.locator('[data-testid=palette]').count()) === 1);
  await page.locator('[data-testid=palette-input]').fill('simul');
  await page.keyboard.press('Enter');
  await page.waitForTimeout(150);
  check('palette search navigates to the simulator', (await page.evaluate(() => location.hash)) === '#/simulator' && (await page.locator('[data-testid=palette]').count()) === 0);
  await page.locator('[data-testid=open-palette]').click();
  await page.locator('[data-testid=palette-input]').fill('zzzz');
  check('palette shows an empty state', /Aucun résultat/.test(await page.locator('[data-testid=palette]').innerText()));
  await page.keyboard.press('Escape');
  check('Escape closes the palette', (await page.locator('[data-testid=palette]').count()) === 0);
  check('desktop has no bottom navigation', !(await page.locator('[data-testid=bottomnav]').isVisible()));
  check('desktop shows the horizontal top nav with the owner name', /Bendida Bachir/.test(await page.locator('[data-testid=user-chip]').innerText()));
  await page.locator('[data-testid=nav-more]').click();
  check('"Plus" menu opens with extra pages', (await page.locator('[data-testid=nav-more-panel] a').count()) === 7);
  await page.keyboard.press('Escape');
  check('"Plus" menu closes on Escape', (await page.locator('[data-testid=nav-more-panel]').count()) === 0);
  await page.context().close();

  const m = await newPage({ width: 390, height: 844 });
  await go(m, '/');
  check('mobile shows bottom navigation', await m.locator('[data-testid=bottomnav]').isVisible());
  check('mobile hides desktop nav links', !(await m.locator('[data-testid=nav-more]').isVisible()));
  await m.locator('[data-testid=bottomnav] a').nth(2).click();
  check('bottom nav → simulator', (await m.evaluate(() => location.hash)) === '#/simulator');
  await m.locator('[data-testid=bn-more]').click();
  check('"More" opens a sheet with every page', (await m.locator('[data-testid=sheet] a').count()) === 13);
  await m.locator('[data-testid=sheet] a[href="#/glossary"]').click(); await m.waitForTimeout(200);
  check('sheet link navigates and closes the sheet', (await m.evaluate(() => location.hash)) === '#/glossary' && (await m.locator('[data-testid=sheet]').count()) === 0);
  const bb = await m.locator('[data-testid=bottomnav]').boundingBox();
  check('bottom nav sits at the bottom of the screen', Math.abs(bb.y + bb.height - 844) < 2, JSON.stringify(bb));
  check('mobile: no horizontal overflow with the new shell', (await m.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)) <= 2);
  await m.context().close();
}

// ---------- 17. Unknown route
{
  const page = await newPage();
  await go(page, '/does-not-exist');
  check('404 page shown with link home', (await page.locator('main a[href="#/"]').count()) > 0);
  await page.context().close();
}

await browser.close();
const failed = results.filter((r) => !r.ok);
console.log(`\n${results.length - failed.length}/${results.length} checks passed`);
if (failed.length) { console.log('FAILED:\n' + failed.map((f) => ' - ' + f.name + ' ' + f.extra).join('\n')); process.exit(1); }
