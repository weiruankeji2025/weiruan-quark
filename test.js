// 威软夸克助手 v1.2.0 单元测试：提取脚本中 Aria2Helper 纯函数段进行验证
// 运行：node test.js
const fs = require('fs');
const assert = require('assert');
const src = fs.readFileSync(__dirname + '/weiruan-quark-helper.user.js', 'utf8');

assert(src.includes('// @version      1.2.0'), '版本号应为 1.2.0');
assert(src.includes('VERSION: "1.2.0"'), 'CONFIG.VERSION 应为 1.2.0');

const begin = src.indexOf('/* TESTABLE-BEGIN */');
const end = src.indexOf('/* TESTABLE-END */');
assert(begin >= 0 && end > begin, '找不到 TESTABLE 段');
const code = src.slice(begin, end);
const Aria2Helper = new Function(code + '\nreturn Aria2Helper;')();

let passed = 0;
const t = (name, fn) => { fn(); passed++; console.log('✓', name); };

t('normalizeRpcUrl 默认与补全', () => {
  assert.strictEqual(Aria2Helper.normalizeRpcUrl(''), 'http://127.0.0.1:6800/jsonrpc');
  assert.strictEqual(Aria2Helper.normalizeRpcUrl('127.0.0.1:6800'), 'http://127.0.0.1:6800/jsonrpc');
  assert.strictEqual(Aria2Helper.normalizeRpcUrl('http://localhost:6800/'), 'http://localhost:6800/jsonrpc');
  assert.strictEqual(Aria2Helper.normalizeRpcUrl('https://example.com:8443/jsonrpc'), 'https://example.com:8443/jsonrpc');
});

t('clampInt 边界', () => {
  assert.strictEqual(Aria2Helper.clampInt(99, 1, 16, 16), 16);
  assert.strictEqual(Aria2Helper.clampInt(0, 1, 16, 16), 1);
  assert.strictEqual(Aria2Helper.clampInt('abc', 1, 16, 16), 16);
  assert.strictEqual(Aria2Helper.clampInt('8', 1, 32, 16), 8);
});

t('sanitizeRelPath 防目录穿越', () => {
  assert.strictEqual(Aria2Helper.sanitizeRelPath('../../etc/passwd'), 'etc/passwd');
  assert.strictEqual(Aria2Helper.sanitizeRelPath('/a//b/./c.txt'), 'a/b/c.txt');
  assert.strictEqual(Aria2Helper.sanitizeRelPath('a\\b\\c.txt'), 'a/b/c.txt');
});

const file = { file_name: '电影.mp4', fullPath: '合集/电影.mp4', folderPath: '合集', size: 1024, download_url: 'https://dl.example.com/x?y=1' };

t('buildAddUriPayload 带密钥/目录/分片/请求头', () => {
  const p = Aria2Helper.buildAddUriPayload(file, { secret: 's3cret', dir: '/data/dl/', split: 32, maxConn: 99 }, 'cookie=abc', 'UA-TEST', 'id1');
  assert.strictEqual(p.method, 'aria2.addUri');
  assert.strictEqual(p.params[0], 'token:s3cret');
  assert.deepStrictEqual(p.params[1], [file.download_url]);
  const o = p.params[2];
  assert.strictEqual(o.dir, '/data/dl/合集');
  assert.strictEqual(o.out, '电影.mp4');
  assert.strictEqual(o.split, '32');
  assert.strictEqual(o['max-connection-per-server'], '16'); // aria2 上限钳制
  assert.strictEqual(o.continue, 'true');
  assert(o.header.includes('Cookie: cookie=abc'));
  assert(o.header.some(h => h.startsWith('User-Agent: UA-TEST')));
  assert(o.header.some(h => h.startsWith('Referer:')));
});

t('buildAddUriPayload 无密钥无目录时保留子目录路径', () => {
  const p = Aria2Helper.buildAddUriPayload(file, {}, '', 'UA');
  assert.strictEqual(p.params.length, 2);
  assert.strictEqual(p.params[1].out, '合集/电影.mp4');
  assert(!p.params[1].header.some(h => h.startsWith('Cookie:')));
});

t('buildVersionPayload', () => {
  assert.deepStrictEqual(Aria2Helper.buildVersionPayload({ secret: 'x' }).params, ['token:x']);
  assert.deepStrictEqual(Aria2Helper.buildVersionPayload({}).params, []);
});

t('generateTxtExport 注释版与纯直链版', () => {
  const files = [file, { file_name: 'b.txt', size: 5, download_url: 'https://dl/b' }, { file_name: '无链' }];
  const txt = Aria2Helper.generateTxtExport(files);
  assert(txt.includes('共 2 个文件'));
  assert(txt.includes('# 合集/电影.mp4 (1024 bytes)\nhttps://dl.example.com/x?y=1'));
  assert.strictEqual(Aria2Helper.generateTxtExport(files, { plain: true }), 'https://dl.example.com/x?y=1\nhttps://dl/b\n');
  assert.strictEqual(Aria2Helper.generateTxtExport([]), '# 威软夸克助手批量导出 · 共 0 个文件 · 直链有时效，请尽快下载\n');
});

t('generateAria2Input 格式', () => {
  const input = Aria2Helper.generateAria2Input([file], { split: 16, maxConn: 16, dir: '/data' }, 'c=1', 'UA');
  const lines = input.split('\n');
  assert.strictEqual(lines[0], file.download_url);
  assert(lines.includes('  out=合集/电影.mp4'));
  assert(lines.includes('  split=16'));
  assert(lines.includes('  max-connection-per-server=16'));
  assert(lines.includes('  header=Cookie: c=1'));
  assert(lines.includes('  dir=/data'));
});

t('escapeHtml 防属性注入', () => {
  assert.strictEqual(Aria2Helper.escapeHtml('"><script>'), '&quot;&gt;&lt;script&gt;');
});

t('estimateSeconds', () => {
  assert.strictEqual(Aria2Helper.estimateSeconds(1000, 100), 10);
  assert.strictEqual(Aria2Helper.estimateSeconds(1000, 0), null);
});

console.log(`\n全部 ${passed} 组测试通过`);
