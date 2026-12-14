/* polish_check.js - web-polish skill, mechanical half of the polish pass.
 *
 * One expression. Evaluate it inside a loaded page (Playwright page.evaluate,
 * DevTools console, or any headless browser) and read the JSON it returns.
 * It changes nothing on the page.
 *
 * Covers rules 2, 4, 5, 6, 12, 13, 14, 16, 18, 19. The other rules need eyes.
 * Each finding: { rule, level: "FAIL" | "WARN", msg, where? }
 */
(() => {
  const out = [];
  const add = (rule, level, msg, where) => out.push(where ? { rule, level, msg, where } : { rule, level, msg });
  const vw = document.documentElement.clientWidth;

  const label = (el) => {
    let s = el.tagName.toLowerCase();
    if (el.id) s += '#' + el.id;
    const c = typeof el.className === 'string' ? el.className.trim().split(/\s+/).filter(Boolean).slice(0, 2) : [];
    if (c.length) s += '.' + c.join('.');
    return s;
  };
  const visible = (el) => {
    const cs = getComputedStyle(el);
    if (cs.display === 'none' || cs.visibility === 'hidden' || +cs.opacity === 0) return false;
    const r = el.getBoundingClientRect();
    return r.width > 0 && r.height > 0;
  };
  const parseColor = (str) => {
    const m = /rgba?\(\s*([\d.]+)[,\s]+([\d.]+)[,\s]+([\d.]+)(?:\s*[,/]\s*([\d.]+%?))?\s*\)/.exec(str || '');
    if (!m) return null;
    let a = m[4] === undefined ? 1 : (m[4].endsWith('%') ? parseFloat(m[4]) / 100 : +m[4]);
    return { r: +m[1], g: +m[2], b: +m[3], a };
  };
  const sat = (c) => {
    const mx = Math.max(c.r, c.g, c.b), mn = Math.min(c.r, c.g, c.b);
    return mx === 0 ? 0 : (mx - mn) / mx;
  };
  // Split on commas that are not inside parentheses.
  const splitTop = (s) => {
    const parts = []; let depth = 0, cur = '';
    for (const ch of s) {
      if (ch === '(') depth++;
      if (ch === ')') depth--;
      if (ch === ',' && depth === 0) { parts.push(cur.trim()); cur = ''; } else cur += ch;
    }
    if (cur.trim()) parts.push(cur.trim());
    return parts;
  };

  const all = Array.from(document.querySelectorAll('body *')).filter(visible);
  const hasOwnText = (el) => Array.from(el.childNodes).some((n) => n.nodeType === 3 && n.textContent.trim().length > 0);
  const textEls = all.filter(hasOwnText);

  /* ---- Rule 2: meta tags and a preview image ---- */
  const meta = (sel) => (document.querySelector(sel) || {}).content || '';
  const robots = meta('meta[name="robots"]').toLowerCase();
  const noindex = robots.includes('noindex');
  const title = (document.title || '').trim();
  if (!title) add(2, 'FAIL', 'No <title>.');
  else if (title.length > 65) add(2, 'WARN', 'Title is ' + title.length + ' characters. Search results cut it near 60.');
  if (!document.querySelector('meta[name="viewport"]')) add(2, 'FAIL', 'No viewport meta tag.');
  const need = [
    ['meta[name="description"]', 'meta description'],
    ['meta[property="og:title"]', 'og:title'],
    ['meta[property="og:description"]', 'og:description'],
    ['meta[property="og:image"]', 'og:image'],
    ['meta[name="twitter:card"]', 'twitter:card'],
  ];
  for (const [sel, name] of need) {
    if (!meta(sel)) add(2, noindex ? 'WARN' : 'FAIL', 'Missing ' + name + (noindex ? ' (page is noindex, so a shared link is the only place this shows).' : '.'));
  }
  const ogImg = meta('meta[property="og:image"]');
  if (ogImg && !/^https?:\/\//i.test(ogImg)) add(2, 'FAIL', 'og:image must be an absolute URL. Found: ' + ogImg);
  if (!document.querySelector('link[rel~="icon"]')) add(2, 'WARN', 'No favicon link.');

  /* ---- Rule 4: one gray temperature ---- */
  const warm = new Map(), cool = new Map();
  const noteGray = (str) => {
    const c = parseColor(str);
    if (!c || c.a < 0.5) return;
    const mx = Math.max(c.r, c.g, c.b), mn = Math.min(c.r, c.g, c.b);
    if (mx - mn > 28 || mx > 246 || mx < 12) return;          // not a gray, or pure white / black
    const d = c.r - c.b;
    if (d >= 4) warm.set(str, (warm.get(str) || 0) + 1);
    if (d <= -4) cool.set(str, (cool.get(str) || 0) + 1);
  };
  for (const el of all) {
    const cs = getComputedStyle(el);
    if (hasOwnText(el)) noteGray(cs.color);
    noteGray(cs.backgroundColor);
    if (parseFloat(cs.borderTopWidth) > 0) noteGray(cs.borderTopColor);
    if (parseFloat(cs.borderBottomWidth) > 0) noteGray(cs.borderBottomColor);
  }
  if (warm.size && cool.size) {
    const top = (m) => Array.from(m.entries()).sort((a, b) => b[1] - a[1]).slice(0, 3).map((e) => e[0]).join(' ');
    add(4, 'WARN', 'Warm and cool grays on the same page. Warm: ' + top(warm) + '  Cool: ' + top(cool) + '. Pick the side the brand palette is on.');
  }

  /* ---- Rule 5: button text never wraps ---- */
  const btns = all.filter((el) => el.matches('button, [role="button"], input[type="submit"], input[type="button"], a.btn, a.button, a[class*="btn"], a[class*="button"], a[class*="cta"]'));
  for (const b of btns) {
    const cs = getComputedStyle(b);
    const txt = (b.innerText || b.value || '').trim();
    if (!txt || txt.includes('\n') && b.children.length > 1) continue;   // stacked label + sublabel is a layout choice
    const range = document.createRange();
    range.selectNodeContents(b);
    const lines = new Set(Array.from(range.getClientRects()).filter((r) => r.width > 1).map((r) => Math.round(r.top)));
    if (lines.size > 1) add(5, 'FAIL', 'Button text wraps at ' + vw + 'px: "' + txt.slice(0, 40) + '"', label(b));
    else if (cs.whiteSpace !== 'nowrap' && cs.whiteSpace !== 'pre') add(5, 'WARN', 'Button has no white-space: nowrap: "' + txt.slice(0, 40) + '"', label(b));
  }

  /* ---- Rule 6: eased gradients ---- */
  const seenGrad = new Set();
  const checkGradient = (el, bg, pseudo) => {
    const re = /(?:repeating-)?linear-gradient\(|radial-gradient\(/g;
    let m;
    while ((m = re.exec(bg))) {
      if (m[0].startsWith('repeating')) continue;                 // stripes are meant to be hard
      let i = re.lastIndex, depth = 1;
      while (i < bg.length && depth > 0) { if (bg[i] === '(') depth++; if (bg[i] === ')') depth--; i++; }
      const body = bg.slice(re.lastIndex, i - 1);
      const stops = splitTop(body).filter((p) => /rgb|hsl|#|transparent|oklch|oklab|color\(/i.test(p));
      if (stops.length !== 2) continue;
      const cols = stops.map((s) => (s.includes('transparent') ? { r: 0, g: 0, b: 0, a: 0 } : parseColor(s)));
      if (cols.some((c) => !c)) continue;
      const fades = Math.abs(cols[0].a - cols[1].a) >= 0.3;
      const key = label(el) + pseudo + body;
      if (seenGrad.has(key)) continue;
      seenGrad.add(key);
      if (fades) add(6, 'FAIL', 'Two-stop fade. Use the eased ramp from polish-rules.md rule 6.', label(el) + pseudo);
      else add(6, 'WARN', 'Two-stop linear gradient between solid colors. Add eased middle stops if a band shows.', label(el) + pseudo);
    }
  };
  for (const el of all) {
    checkGradient(el, getComputedStyle(el).backgroundImage, '');
    for (const p of ['::before', '::after']) {
      const cs = getComputedStyle(el, p);
      if (cs.content && cs.content !== 'none') checkGradient(el, cs.backgroundImage, p);
    }
  }

  /* ---- Rules 12 and 16: font sizes and thin small text ---- */
  const sizes = new Map();
  const thinSeen = new Set();
  for (const el of textEls) {
    const cs = getComputedStyle(el);
    const px = Math.round(parseFloat(cs.fontSize) * 2) / 2;
    sizes.set(px, (sizes.get(px) || 0) + 1);
    const w = parseInt(cs.fontWeight, 10) || 400;
    if (px < 18 && w < 400) {
      const k = label(el);
      if (!thinSeen.has(k)) { thinSeen.add(k); add(16, 'FAIL', 'Weight ' + w + ' at ' + px + 'px. Use 400 or heavier under 18px.', k); }
    }
  }
  const sizeList = Array.from(sizes.keys()).sort((a, b) => a - b);
  if (sizeList.length > 5) {
    add(12, sizeList.length > 7 ? 'FAIL' : 'WARN',
      sizeList.length + ' font sizes at ' + vw + 'px: ' + sizeList.map((s) => s + 'px (' + sizes.get(s) + ')').join(', ') + '. Fold them into a five-step scale.');
  }

  /* ---- Stylesheet scan for rules 13 and 18 ---- */
  const rules = [];
  const walk = (list) => {
    for (const r of Array.from(list || [])) {
      if (r.cssRules && r.type !== 1) walk(r.cssRules);
      if (r.type === 1) rules.push(r);
    }
  };
  let blocked = 0;
  for (const sheet of Array.from(document.styleSheets)) {
    try { walk(sheet.cssRules); } catch (e) { blocked++; }
  }
  if (blocked) add(0, 'WARN', blocked + ' stylesheet(s) could not be read (cross-origin). Rules 13 and 18 were checked on the rest only.');

  // Rule 13: outline removed on focus with nothing put back.
  const kills = rules.filter((r) => /:focus(?!-visible|-within)|^\s*\*\s*$|(^|,)\s*(a|button|input|select|textarea)\s*(,|$)/.test(r.selectorText || '') &&
    /^(none|0|0px)/.test((r.style.outlineStyle === 'none' ? 'none' : r.style.outline || r.style.outlineWidth || '').trim()));
  const hasVisible = rules.some((r) => /:focus-visible/.test(r.selectorText || '') &&
    (r.style.outline || r.style.outlineStyle || r.style.boxShadow || r.style.borderColor) && r.style.outlineStyle !== 'none');
  for (const r of kills.slice(0, 6)) {
    const self = r.style.boxShadow || r.style.borderColor || r.style.border || r.style.background || r.style.backgroundColor;
    if (!self && !hasVisible) add(13, 'FAIL', 'Focus ring removed with no replacement.', r.selectorText);
    else if (!self) add(13, 'WARN', 'Outline removed here. Confirm the :focus-visible style covers this element.', r.selectorText);
  }
  // Rule 13, live: tab-stop elements whose focused style shows nothing.
  const focusables = all.filter((el) => el.matches('a[href], button, input:not([type="hidden"]), select, textarea, [tabindex]:not([tabindex="-1"])')).slice(0, 40);
  const prevFocus = document.activeElement;
  for (const el of focusables) {
    const before = getComputedStyle(el);
    const b = [before.outlineStyle, before.outlineWidth, before.boxShadow, before.borderColor, before.backgroundColor].join('|');
    try { el.focus({ preventScroll: true }); } catch (e) { continue; }
    if (document.activeElement !== el) continue;
    const after = getComputedStyle(el);
    const ringOn = after.outlineStyle !== 'none' && parseFloat(after.outlineWidth) > 0;
    const a = [after.outlineStyle, after.outlineWidth, after.boxShadow, after.borderColor, after.backgroundColor].join('|');
    if (!ringOn && a === b) add(13, 'FAIL', 'Nothing changes on focus.', label(el));
  }
  if (prevFocus && prevFocus.focus) { try { prevFocus.focus({ preventScroll: true }); } catch (e) {} } else if (document.activeElement && document.activeElement.blur) document.activeElement.blur();

  // Rule 18: 100vh on a full-height section with no svh.
  for (const r of rules) {
    for (const prop of ['height', 'minHeight']) {
      const v = r.style[prop] || '';
      if (/(^|[^a-z\d.])100vh/.test(v)) {
        const fixed = rules.some((q) => q.selectorText === r.selectorText && /svh|dvh/.test((q.style.height || '') + (q.style.minHeight || '')));
        if (!fixed) add(18, 'FAIL', prop.replace('minHeight', 'min-height') + ': ' + v + ' with no svh. Keep 100vh as the fallback line and add 100svh after it.', r.selectorText);
      }
    }
  }

  /* ---- Rule 14: nothing scrolls sideways ---- */
  const sw = Math.max(document.documentElement.scrollWidth, document.body ? document.body.scrollWidth : 0);
  const clipped = (el) => {
    for (let p = el.parentElement; p && p !== document.body; p = p.parentElement) {
      const ox = getComputedStyle(p).overflowX;
      if (ox !== 'visible') return true;                           // inside its own scroller or clip: fine
    }
    return false;
  };
  const wide = all.filter((el) => el.getBoundingClientRect().right > vw + 1 && !clipped(el) && getComputedStyle(el).position !== 'fixed');
  if (sw > vw + 1) {
    const worst = wide.sort((a, b) => b.getBoundingClientRect().right - a.getBoundingClientRect().right).slice(0, 5).map(label).join(', ');
    add(14, 'FAIL', 'Page is ' + sw + 'px wide in a ' + vw + 'px viewport. Widest: ' + (worst || 'not found, check margins and 100vw'));
  } else if (wide.length) {
    const bodyOx = getComputedStyle(document.body).overflowX, htmlOx = getComputedStyle(document.documentElement).overflowX;
    if (bodyOx !== 'visible' || htmlOx !== 'visible') add(14, 'WARN', 'Overflow is being hidden on the page, not fixed. Too wide: ' + wide.slice(0, 5).map(label).join(', '));
  }

  /* ---- Rule 19: tinted shadows on colored backgrounds ---- */
  const bgBehind = (el) => {
    for (let p = el.parentElement; p; p = p.parentElement) {
      const c = parseColor(getComputedStyle(p).backgroundColor);
      if (c && c.a > 0.5) return c;
    }
    return { r: 255, g: 255, b: 255, a: 1 };
  };
  const shadowSeen = new Set();
  for (const el of all) {
    const sh = getComputedStyle(el).boxShadow;
    if (!sh || sh === 'none') continue;
    for (const part of splitTop(sh)) {
      if (/\binset\b/.test(part)) continue;
      const c = parseColor(part);
      if (!c || c.a === 0) continue;
      const nums = part.replace(/rgba?\([^)]*\)/, '').trim().split(/\s+/).map(parseFloat);
      if (!(nums[2] > 0)) continue;                                // no blur: a ring or hard edge, not a shadow
      const under = bgBehind(el);
      const colored = sat(under) > 0.25 && Math.max(under.r, under.g, under.b) < 245;
      const neutral = Math.max(c.r, c.g, c.b) - Math.min(c.r, c.g, c.b) <= 6;
      const k = label(el);
      if (colored && neutral && !shadowSeen.has(k)) {
        shadowSeen.add(k);
        add(19, 'WARN', 'Gray or black shadow on a colored surface rgb(' + under.r + ',' + under.g + ',' + under.b + '). Tint it with a darker shade of that surface.', k);
      }
    }
  }

  const fails = out.filter((f) => f.level === 'FAIL').length;
  const warns = out.filter((f) => f.level === 'WARN').length;
  return {
    url: location.href,
    viewport: vw,
    verdict: fails ? 'FAIL' : (warns ? 'PASS with warnings' : 'PASS'),
    fails, warns,
    findings: out.sort((a, b) => a.rule - b.rule),
    manual: 'Still needs eyes: rules 1, 3, 7, 8, 9, 10, 11, 15, 17, 20.',
  };
})()
