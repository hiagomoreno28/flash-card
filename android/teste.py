"""Percorre o app num emulador já ligado: importar por Compartilhar, estudar, exportar, voltar e reabrir sem internet."""
import json, re, subprocess, sys, time, xml.etree.ElementTree as X
falhas = []
PK = 'io.github.hiagomoreno28.flashcards'
def adb(*a, bin=False):
    r = subprocess.run(['adb', *a], capture_output=True, timeout=60)
    return r.stdout if bin else (r.stdout + r.stderr).decode(errors='replace')
def tela():
    adb('shell', 'uiautomator', 'dump', '/sdcard/u.xml')
    t = adb('shell', 'cat', '/sdcard/u.xml')
    try: return [(n.get('text') or n.get('content-desc') or '', n.get('bounds'), n.get('class')) for n in X.fromstring(t[t.index('<?xml'):]).iter('node')]
    except ValueError: return []
def acha(txt, espera=12):
    fim = time.time() + espera
    while True:
        t = tela()
        for s, b, c in t:
            if (s.startswith(txt[1:]) if txt[0] == '^' else txt in s): return b
        if time.time() > fim: foto('falha-' + re.sub(r'\W', '', txt)); falhas.append(txt); print(f'NÃO ACHEI "{txt}" em {[s for s, _, _ in t if s]}'); return '[0,0][0,0]'
        time.sleep(.5)
def toca(txt):
    x0, y0, x1, y1 = map(int, re.findall(r'\d+', acha(txt)))
    adb('shell', 'input', 'tap', str((x0 + x1) // 2), str((y0 + y1) // 2)); time.sleep(.8)
def foto(n): open(f'saida/{n}.png', 'wb').write(adb('exec-out', 'screencap', '-p', bin=True))
def abre(*a): print(adb('shell', 'am', 'start', '-W', '-n', f'{PK}/.Principal', *a).strip()[-200:])

adb('shell', 'cmd', 'connectivity', 'airplane-mode', 'enable')
print(adb('install', '-r', 'saida/teste.apk')); assert PK in adb('shell', 'pm', 'list', 'packages')
abre(); acha('Seu primeiro baralho'); foto('1-vazio')
cart = json.dumps({'cartoes': [{'baralho': 'Teste', 'pergunta': f'Pergunta{i}', 'resposta': f'Resposta{i}'} for i in (1, 2)]}, separators=(',', ':'))
abre('-a', 'android.intent.action.SEND', '-t', 'text/plain', '--es', 'android.intent.extra.TEXT', "'" + cart + "'")
acha('2 cartões novos'); foto('2-importar'); toca('Importar 2'); acha('Estudar 2'); foto('3-hoje')
toca('Estudar 2'); toca('Mostrar resposta'); foto('4-estudo')
w, h = map(int, re.findall(r'(\d+)x(\d+)', adb('shell', 'wm', 'size'))[-1])
adb('shell', 'input', 'tap', str(int(w * .62)), str(int(h * .92))); time.sleep(1)  # Bom: a leitura de tela demora a ver os botões novos
adb('shell', 'input', 'keyevent', '4'); acha('Estudar 1')          # Voltar sai do estudo
toca('^Teste'); acha('Treinar tudo'); foto('12-previa'); adb('shell', 'input', 'keyevent', '4'); time.sleep(1)  # Voltar fecha a prévia
toca('Cartões'); toca('^Pergunta1'); acha('Toque no texto para editar'); foto('13-cartao')
falhas += [] if 'mInputShown=true' not in adb('shell', 'dumpsys', 'input_method') else ['teclado aberto ao ver o cartão']
adb('shell', 'input', 'keyevent', '4'); time.sleep(1); toca('^Hoje')
toca('Exportar'); acha('Exportar para o Claude'); foto('5-exportar')
toca('Salvar arquivo'); time.sleep(3); foto('6-salvar'); acha('flashcards-2'); toca('SAVE'); time.sleep(2)
arq = adb('shell', 'cat /sdcard/Download/flashcards-*.txt /sdcard/Documents/flashcards-*.txt 2>/dev/null'); print(arq[:300])
falhas += [] if arq.count('"pergunta"') == 2 and '"respostas": 1' in arq else ['arquivo salvo']
acha('Última exportação'); toca('Compartilhar'); time.sleep(3); foto('7-compartilhar'); acha('flashcards-2')
adb('shell', 'input', 'keyevent', '4'); time.sleep(1)
adb('shell', 'am', 'force-stop', PK); abre(); acha('Estudar 1'); foto('8-reaberto')
def importou(n): acha('2 cartões novos'); foto(n); toca('Importar 2'); acha('Estudar 1')  # o progresso vem no arquivo
def escolher(): adb('shell', 'pm', 'clear', PK); abre(); toca('Importar cartões'); toca('Escolher arquivo'); time.sleep(2)
escolher(); toca('^flashcards-2'); importou('10-escolhido')
escolher(); toca('Preview the file'); toca('^Flashcards'); toca('Just once'); importou('11-abrir-com')
adb('shell', 'cmd', 'uimode', 'night', 'yes'); time.sleep(3); acha('Estudar 1'); foto('9-escuro')
adb('shell', 'input', 'keyevent', '4'); time.sleep(1.5); assert PK not in adb('shell', 'dumpsys activity activities | grep -i topResumedActivity')
if falhas: sys.exit(f'falhas: {falhas}')
print('app Android ok')
