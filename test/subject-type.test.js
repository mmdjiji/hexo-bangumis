'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const http = require('node:http');
const os = require('node:os');
const path = require('node:path');
const { getBgmData } = require('../dist/get-bgm-data');
const generate = require('../dist/bangumi-generator');

const makeSourceDir = (t) => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'bangumis-type-'));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  return dir;
};

// Serve the probe and two pages of a collection without contacting Bangumi.
const makeMirror = async (t, requests) => {
  let subjectType;
  const server = http.createServer((req, res) => {
    const { pathname, searchParams } = new URL(req.url, 'http://localhost');
    if (pathname === '/v0/users/test/collections') {
      subjectType = Number(searchParams.get('subject_type'));
      const limit = Number(searchParams.get('limit'));
      const offset = Number(searchParams.get('offset'));
      requests.push([subjectType, limit, offset]);
      const states = offset ? [2] : [1, 3];
      const data = states.map((state) => ({ subject_id: state, subject_type: subjectType, type: state }));
      res.end(JSON.stringify({ total: 101, data }));
    } else {
      const id = Number(path.basename(pathname));
      res.end(JSON.stringify({ id, type: subjectType, name: `Item ${id}`, eps: 0, images: { common: 'https://example.org/aa/bb/1.jpg' } }));
    }
  });
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  t.after(() => server.close());
  return `http://127.0.0.1:${server.address().port}`;
};

test('passes the selected type from Hexo to the probe and every collection page', async (t) => {
  const requests = [];
  const mirror = await makeMirror(t, requests);
  const sourceDir = makeSourceDir(t);
  const bangumis = { enable: true, subject_type: 1, bgmtv_uid: 'test', api_mirrors: [mirror] };
  const context = { source_dir: sourceDir, config: { root: '/', language: 'zh-CN', bangumis } };
  let update;
  global.hexo = { extend: {
    generator: { register() {} },
    console: { register(name, description, options, fn) { update = fn; } }
  } };
  t.after(() => { delete global.hexo; });
  require('../index');
  await update.call(context, { u: true });
  assert.deepEqual(requests, [[1, 1, 0], [1, 100, 0], [1, 100, 100]]);

  const { data } = await generate.call(context);
  assert.match(data.content, /想读\s*\(1\)/);
  assert.match(data.content, /在读\s*\(1\)/);
  assert.match(data.content, /已读\s*\(1\)/);
  assert.doesNotMatch(data.content, /暂未播出/);
});

test('defaults to anime and rejects invalid types before requesting data', async (t) => {
  const requests = [];
  const apiMirrors = [await makeMirror(t, requests)];
  const dir = makeSourceDir(t);
  await getBgmData('test', false, 'c', dir, { api_mirrors: apiMirrors });
  assert.deepEqual(requests, [[2, 1, 0], [2, 100, 0], [2, 100, 100]]);
  for (const value of [5, 'book', true, [1, 2]]) {
    await assert.rejects(getBgmData('test', false, 'c', dir, { api_mirrors: apiMirrors, subject_type: value }), /subject_type/);
  }
  assert.equal(requests.length, 3);
});

test('filters mixed local data before counting and rendering each tab only when configured', async (t) => {
  const sourceDir = makeSourceDir(t);
  const dir = path.join(sourceDir, '_data', 'bangumis');
  fs.mkdirSync(dir, { recursive: true });
  const types = { 1: '书籍', 2: '动画', 3: '音乐', 4: '游戏', 6: '三次元' };
  const items = Object.entries(types).map(([id, type]) => ({ id, type, name: `Item ${id}`, eps: 2 }));
  fs.writeFileSync(path.join(dir, 'bangumis.json'), JSON.stringify({ wantWatch: items, watching: items, watched: items }));
  const render = async (subjectType, language = 'zh-CN') => {
    const bangumis = { enable: true, subject_type: subjectType };
    const page = await generate.call({ source_dir: sourceDir, config: { root: '/', language, bangumis } });
    return page.data.content;
  };
  assert.equal((await render()).match(/Item \d/g).length, 15);
  for (const id of Object.keys(types)) {
    const html = await render(id);
    assert.deepEqual(html.match(/Item \d/g), Array(3).fill(`Item ${id}`));
    assert.equal(html.match(/\(1\)<\/a>/g).length, 3);
    assert.equal(html.includes('共2话'), id === '2' || id === '6');
  }
  assert.match(await render(4, 'en'), /Playing\s*\(1\)/);
  assert.match(await render(3, 'zh-TW'), /在聽\s*\(1\)/);
  assert.match(await render(1, 'zh-Hans'), /在读\s*\(1\)/);
});
