const fs = require('fs');
const path = require('path');
const PptxGenJS = require('pptxgenjs');

const NAVY = '0F2A44';
const BLUE = '0078D4';
const WHITE = 'FFFFFF';
const SLATE = '323130';
const MUTED = '605E5C';
const LIGHT = 'F3F2F1';

function ensureDir(dir) {
  fs.mkdirSync(dir, { recursive: true });
}

function briefingDir() {
  const primary = '/data/briefings';
  try {
    ensureDir(primary);
    fs.accessSync(primary, fs.constants.W_OK);
    return primary;
  } catch {
    const fallback = path.join('/tmp', 'briefings');
    ensureDir(fallback);
    console.warn('[pptx] /data/briefings not writable, using fallback directory');
    return fallback;
  }
}

function addFooter(slide, week) {
  slide.addText('AI News Hub  ·  Friday Tech Talk', {
    x: 0.6, y: 7.05, w: 8, h: 0.25, fontSize: 10, color: MUTED, fontFace: 'Calibri'
  });
  slide.addText(week, {
    x: 10.2, y: 7.05, w: 2.5, h: 0.25, fontSize: 10, color: MUTED, align: 'right', fontFace: 'Calibri'
  });
}

async function generatePresentation({ week, title, theme, weeklySummary, discussionPrompt, watchNext, speakerNotes, articles, rangeLabel }) {
  const pres = new PptxGenJS();
  pres.defineLayout({ name: 'WIDE', width: 13.333, height: 7.5 });
  pres.layout = 'WIDE';
  pres.author = 'AI News Hub';
  pres.title = title;

  const top = articles[0];
  const rest = articles.slice(1, 5);

  const titleSlide = pres.addSlide();
  titleSlide.addShape('rect', {
    x: 0, y: 0, w: 13.333, h: 7.5, fill: { color: NAVY }
  });
  titleSlide.addShape('rect', {
    x: 0, y: 0, w: 0.18, h: 7.5, fill: { color: BLUE }
  });
  titleSlide.addText('THIS WEEK IN AI', {
    x: 0.8, y: 1.7, w: 11, h: 0.4, fontSize: 14, color: BLUE, bold: true, fontFace: 'Calibri'
  });
  titleSlide.addText(title, {
    x: 0.8, y: 2.2, w: 11.5, h: 1.1, fontSize: 36, color: WHITE, bold: true, fontFace: 'Calibri'
  });
  titleSlide.addText(rangeLabel || week, {
    x: 0.8, y: 3.4, w: 11, h: 0.4, fontSize: 18, color: 'C8C6C4', fontFace: 'Calibri'
  });
  titleSlide.addText(theme || '', {
    x: 0.8, y: 4.2, w: 11.2, h: 1.4, fontSize: 18, color: WHITE, fontFace: 'Calibri'
  });
  if (speakerNotes) titleSlide.addNotes(speakerNotes);

  const headlines = pres.addSlide();
  headlines.addShape('rect', {
    x: 0, y: 0, w: 13.333, h: 0.9, fill: { color: NAVY }
  });
  headlines.addText('Top Headlines', {
    x: 0.6, y: 0.25, w: 12, h: 0.45, fontSize: 24, color: WHITE, bold: true, fontFace: 'Calibri'
  });
  headlines.addText(articles.slice(0, 6).map((article, i) => ({
    text: `${i + 1}.  ${article.title}  —  ${article.source}`,
    options: { breakLine: true }
  })), {
    x: 0.7, y: 1.3, w: 12, h: 5.3, fontSize: 18, color: SLATE, fontFace: 'Calibri', paraSpaceAfter: 10
  });
  addFooter(headlines, week);
  headlines.addNotes('Walk the room through the six headlines in 60 seconds. Pause on #1.');

  const biggest = pres.addSlide();
  biggest.addShape('rect', {
    x: 0, y: 0, w: 13.333, h: 0.9, fill: { color: NAVY }
  });
  biggest.addText('Biggest Story', {
    x: 0.6, y: 0.25, w: 12, h: 0.45, fontSize: 24, color: WHITE, bold: true, fontFace: 'Calibri'
  });
  biggest.addText(top ? top.title : 'No story selected', {
    x: 0.6, y: 1.15, w: 12.1, h: 0.7, fontSize: 22, color: NAVY, bold: true, fontFace: 'Calibri'
  });
  biggest.addText('What happened', {
    x: 0.6, y: 1.95, w: 12, h: 0.3, fontSize: 12, color: BLUE, bold: true, fontFace: 'Calibri'
  });
  biggest.addText(top?.summary || '', {
    x: 0.6, y: 2.25, w: 12.1, h: 1.2, fontSize: 16, color: SLATE, fontFace: 'Calibri'
  });
  biggest.addText('Why it matters', {
    x: 0.6, y: 3.5, w: 12, h: 0.3, fontSize: 12, color: BLUE, bold: true, fontFace: 'Calibri'
  });
  biggest.addText(top?.whyItMatters || '', {
    x: 0.6, y: 3.8, w: 12.1, h: 1.2, fontSize: 16, color: SLATE, fontFace: 'Calibri'
  });
  biggest.addText('Takeaway', {
    x: 0.6, y: 5.1, w: 12, h: 0.3, fontSize: 12, color: BLUE, bold: true, fontFace: 'Calibri'
  });
  biggest.addText(top
    ? `Decide what this changes for your team this month — evaluation, tooling, or governance — and name an owner before next Friday.`
    : '', {
    x: 0.6, y: 5.4, w: 12.1, h: 1.0, fontSize: 16, color: SLATE, fontFace: 'Calibri'
  });
  addFooter(biggest, week);
  biggest.addNotes(top ? `Spend two minutes here. Read the why-it-matters line, then ask who already uses something similar.` : '');

  const extra = pres.addSlide();
  extra.addShape('rect', {
    x: 0, y: 0, w: 13.333, h: 0.9, fill: { color: NAVY }
  });
  extra.addText('Also important this week', {
    x: 0.6, y: 0.25, w: 12, h: 0.45, fontSize: 24, color: WHITE, bold: true, fontFace: 'Calibri'
  });
  rest.forEach((article, index) => {
    const col = index % 2;
    const row = Math.floor(index / 2);
    const x = 0.5 + col * 6.4;
    const y = 1.15 + row * 2.7;
    extra.addShape('roundRect', {
      x, y, w: 6.1, h: 2.45, fill: { color: LIGHT }, rectRadius: 0.08
    });
    extra.addText(article.category, {
      x: x + 0.25, y: y + 0.18, w: 5.6, h: 0.28, fontSize: 11, color: BLUE, bold: true, fontFace: 'Calibri'
    });
    extra.addText(article.title, {
      x: x + 0.25, y: y + 0.48, w: 5.6, h: 0.7, fontSize: 14, color: NAVY, bold: true, fontFace: 'Calibri'
    });
    extra.addText(article.whyItMatters || article.summary || '', {
      x: x + 0.25, y: y + 1.2, w: 5.6, h: 1.0, fontSize: 12, color: MUTED, fontFace: 'Calibri'
    });
  });
  addFooter(extra, week);
  extra.addNotes('One sentence per card. Do not read the full summary.');

  const close = pres.addSlide();
  close.addShape('rect', {
    x: 0, y: 0, w: 13.333, h: 7.5, fill: { color: NAVY }
  });
  close.addShape('rect', {
    x: 0, y: 0, w: 0.18, h: 7.5, fill: { color: BLUE }
  });
  close.addText('Discussion', {
    x: 0.8, y: 1.3, w: 11, h: 0.4, fontSize: 14, color: BLUE, bold: true, fontFace: 'Calibri'
  });
  close.addText(discussionPrompt || 'Where should we experiment next, and what would make us stop?', {
    x: 0.8, y: 1.8, w: 11.5, h: 1.6, fontSize: 24, color: WHITE, bold: true, fontFace: 'Calibri'
  });
  close.addText('What to watch next week', {
    x: 0.8, y: 3.8, w: 11, h: 0.35, fontSize: 14, color: BLUE, bold: true, fontFace: 'Calibri'
  });
  close.addText(watchNext || weeklySummary || '', {
    x: 0.8, y: 4.25, w: 11.5, h: 1.8, fontSize: 18, color: WHITE, fontFace: 'Calibri'
  });
  close.addNotes('Leave two minutes of silence after the question. Capture owners on a whiteboard.');

  const filePath = path.join(briefingDir(), `${week}.pptx`);
  await pres.writeFile({ fileName: filePath });
  return filePath;
}

module.exports = { generatePresentation };
