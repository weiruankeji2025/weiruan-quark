// 威软夸克助手 v1.2.1 单元测试：提取脚本中 Aria2Helper 纯函数段进行验证
// 运行：node test.js
const fs = require('fs');
const assert = require('assert');
const src = fs.readFileSync(__dirname + '/weiruan-quark-helper.user.js', 'utf8');

assert(src.includes('// @version      1.2.1'), '版本号应为 1.2.1');
assert(src.includes('VERSION: "1.2.1"'), 'CONFIG.VERSION 应为 1.2.1');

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

t('sanitizeRelPath 剥离换行/控制字符（防 aria2 输入文件注入）', () => {
  assert.strictEqual(Aria2Helper.sanitizeRelPath('x\n  dir=/tmp/evil'), 'x  dir=/tmp/evil');
  assert.strictEqual(Aria2Helper.sanitizeRelPath('a\r\nb\tc\u0000.txt'), 'abc.txt');
  assert.strictEqual(Aria2Helper.sanitizeRelPath('..'), '');
  assert.strictEqual(Aria2Helper.sanitizeRelPath('../..'), '');
});

t('generateAria2Input 换行注入复现用例不再产生额外选项行', () => {
  const evil = { file_name: 'x\n  dir=/tmp/evil', download_url: 'https://dl/x' };
  const input = Aria2Helper.generateAria2Input([evil], {}, 'c=1\n  dir=/tmp/evil2', 'UA\nx');
  assert(!input.split('\n').some(l => l.trim() === 'dir=/tmp/evil'), '不应出现注入的 dir 行');
  assert(!input.includes('dir=/tmp/evil2\n') && !input.split('\n').some(l => l.trim() === 'dir=/tmp/evil2'));
  assert(input.includes('  out=x  dir=/tmp/evil'));
});

t('异常文件名默认名兜底（out 不为空）', () => {
  const input = Aria2Helper.generateAria2Input([{ file_name: '..', download_url: 'https://dl/x' }], {}, '', 'UA');
  assert(input.includes('  out=download'));
  const p = Aria2Helper.buildAddUriPayload({ file_name: '..', download_url: 'https://dl/x' }, {}, '', 'UA');
  assert.strictEqual(p.params[1].out, 'download');
});

t('safeDownloadUrl 只允许 http/https', () => {
  assert.strictEqual(Aria2Helper.safeDownloadUrl('https://dl/x'), 'https://dl/x');
  assert.strictEqual(Aria2Helper.safeDownloadUrl('javascript:alert(1)'), '');
  assert.strictEqual(Aria2Helper.safeDownloadUrl('data:text/html,x'), '');
  assert.strictEqual(Aria2Helper.safeDownloadUrl('//evil.example/x'), '');
  assert.strictEqual(Aria2Helper.buildAria2Command({ file_name: 'a', download_url: 'javascript:alert(1)' }, {}, '', 'UA'), '');
  assert.strictEqual(Aria2Helper.generateTxtExport([{ file_name: 'a', download_url: 'javascript:alert(1)' }], { plain: true }), '');
});

t('shellQuote / aria2 / cURL 命令转义（真实 bash 执行验证）', () => {
  const { execFileSync } = require('child_process');
  const evil = `a"b $(touch /tmp/pwn) \`id\` 'q' ; rm -rf ~ $HOME`;
  const out = execFileSync('bash', ['-c', 'printf %s ' + Aria2Helper.shellQuote(evil)], { encoding: 'utf8' });
  assert.strictEqual(out, evil);
  const f = { file_name: evil + '.mp4', folderPath: 'dir";$(id)', fullPath: 'dir";$(id)/' + evil + '.mp4', download_url: 'https://dl/x?a=$(id)&b="q"' };
  const cmd = Aria2Helper.buildAria2Command(f, { split: 16, maxConn: 16 }, 'c=$(id)', 'UA"x');
  assert(cmd.startsWith("mkdir -p 'dir\";$(id)' && aria2c -c -x 16 -s 16 'https://dl/x?a=$(id)&b=\"q\"' -o '"));
  assert(!cmd.includes('\n'));
  const curl = Aria2Helper.buildCurlCommand(f, 'c=$(id)', 'UA');
  assert(curl.includes("curl -L -C - 'https://dl/x?a=$(id)&b=\"q\"'"));
  assert(!curl.includes('\n'));
  // 用 bash -n 做语法检查（不执行）
  execFileSync('bash', ['-n'], { input: cmd + '\n' + curl + '\n' });
});

t('generateTxtExport 文件名换行不伪造直链行', () => {
  const txt = Aria2Helper.generateTxtExport([{ file_name: 'a\nhttps://evil.example/x', size: 1, download_url: 'https://dl/real' }]);
  const lines = txt.trim().split('\n');
  assert.strictEqual(lines.length, 3);
  assert.strictEqual(lines[2], 'https://dl/real');
});

t('源码回归：日志收敛 / 转义 / 防重入 / Ctrl+D 输入框守卫', () => {
  assert.strictEqual((src.match(/console\.log/g) || []).length, 1, 'console.log 只应剩 Utils.log 定义一处');
  assert(!src.includes('console.error'), '不应有无条件 console.error');
  assert(src.includes('rel="noopener noreferrer"'), '外链应带 rel=noopener');
  assert(src.includes('Aria2Helper.escapeHtml(f.file_name'), '文件名进 innerHTML 前应转义');
  assert(src.includes('Aria2Helper.escapeHtml(h.name'), '历史名进 innerHTML 前应转义');
  assert(src.includes('App._running'), 'App.run 应有防重入锁');
  assert(src.includes('_shortcutsBound'), '快捷键绑定应幂等');
  assert(src.includes('_stylesInjected'), '样式注入应幂等');
  assert(src.includes('isContentEditable'), 'Ctrl+D 应避开可编辑区域');
});


console.log(`\n全部 ${passed} 组测试通过`);
