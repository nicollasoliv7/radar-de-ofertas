// Navegador sem janela, controlado direto pelo protocolo do Chrome (CDP), sem instalar nada.
// Perfil próprio e descartável: não usa as suas contas, e se identifica como navegador automático.
const { spawn } = require('node:child_process');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const espera = (ms) => new Promise((r) => setTimeout(r, ms));

function executavel() {
  const env = process.env; const casa = os.homedir();
  const win = [env['ProgramFiles'], env['ProgramFiles(x86)'], env['LOCALAPPDATA']].filter(Boolean)
    .flatMap((p) => ['Google/Chrome/Application/chrome.exe', 'Microsoft/Edge/Application/msedge.exe', 'BraveSoftware/Brave-Browser/Application/brave.exe'].map((x) => path.join(p, x)));
  const mac = ['Google Chrome', 'Microsoft Edge', 'Brave Browser', 'Chromium'].flatMap((n) => [`/Applications/${n}.app/Contents/MacOS/${n}`, `${casa}/Applications/${n}.app/Contents/MacOS/${n}`]);
  const linux = ['google-chrome', 'google-chrome-stable', 'chromium', 'chromium-browser', 'microsoft-edge', 'brave-browser'].flatMap((n) => [`/usr/bin/${n}`, `/snap/bin/${n}`]);
  const lista = [env.CHROME, ...({ win32: win, darwin: mac }[process.platform] || linux)].filter(Boolean);
  const achou = lista.find((x) => fs.existsSync(x));
  if (!achou) throw new Error('Não achei o Chrome, o Edge nem o Brave. Instale um deles ou aponte o caminho na variável CHROME.');
  return achou;
}

async function abrir() {
  const perfil = fs.mkdtempSync(path.join(os.tmpdir(), 'garimpo-'));
  const chrome = spawn(executavel(), ['--headless=new', '--remote-debugging-port=0', `--user-data-dir=${perfil}`, '--no-first-run', '--no-default-browser-check', '--lang=pt-BR', '--mute-audio', 'about:blank'], { stdio: 'ignore' });
  const matar = () => { chrome.kill(); };
  process.on('exit', matar);
  chrome.on('exit', () => setTimeout(() => fs.rm(perfil, { recursive: true, force: true, maxRetries: 3 }, () => {}), 500).unref());
  let porta;
  for (let i = 0; i < 80 && !porta; i++) { await espera(250); try { porta = fs.readFileSync(path.join(perfil, 'DevToolsActivePort'), 'utf8').split('\n')[0]; } catch { /* ainda subindo */ } }
  if (!porta) { matar(); throw new Error('O navegador não abriu.'); }
  const ver = await fetch(`http://127.0.0.1:${porta}/json/version`).then((r) => r.json());
  const ws = new WebSocket(ver.webSocketDebuggerUrl);
  await new Promise((r, x) => { ws.addEventListener('open', r, { once: true }); ws.addEventListener('error', x, { once: true }); });

  let id = 0; let vivo = true; const pend = new Map(); const ouvintes = new Map();
  ws.addEventListener('close', () => { vivo = false; for (const r of pend.values()) r({ error: { message: 'o navegador fechou' } }); pend.clear(); });
  ws.addEventListener('message', (m) => {
    const d = JSON.parse(m.data);
    if (d.id) { pend.get(d.id)?.(d); pend.delete(d.id); } else ouvintes.get(d.sessionId)?.(d);
  });
  const cmd = (method, params = {}, sessionId) => new Promise((r) => {
    if (!vivo) return r({ error: { message: 'o navegador fechou' } });
    const n = ++id;
    const t = setTimeout(() => { pend.delete(n); r({ error: { message: 'tempo esgotado em ' + method } }); }, 45000);
    pend.set(n, (d) => { clearTimeout(t); r(d); });
    ws.send(JSON.stringify({ id: n, method, params, sessionId }));
  });
  async function aba({ largura = 1366, altura = 900, movel = false, escala = 1 } = {}) {
    const criada = await cmd('Target.createTarget', { url: 'about:blank' });
    if (criada.error) throw new Error(criada.error.message);
    const { targetId } = criada.result;
    const { result: { sessionId: s } } = await cmd('Target.attachToTarget', { targetId, flatten: true });
    const c = (m, p) => cmd(m, p, s);
    await c('Page.enable'); await c('Runtime.enable'); await c('Network.enable', { maxTotalBufferSize: 200e6, maxResourceBufferSize: 50e6 });
    await cmd('Browser.setDownloadBehavior', { behavior: 'deny' });
    await c('Emulation.setDeviceMetricsOverride', { width: largura, height: altura, deviceScaleFactor: escala, mobile: movel });
    await c('Emulation.setFocusEmulationEnabled', { enabled: true });
    return {
      cmd: c, ouvir: (f) => ouvintes.set(s, f),
      avaliar: async (x) => (await c('Runtime.evaluate', { expression: x, awaitPromise: true, returnByValue: true })).result?.result?.value,
      fechar: () => { ouvintes.delete(s); return cmd('Target.closeTarget', { targetId }); },
    };
  }
  return { aba, vivo: () => vivo, fechar: () => { process.off('exit', matar); matar(); } };
}
module.exports = { abrir, espera };
