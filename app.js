/* Nena phone page. The camera pictures stay in this browser: only points of hands and body are used. */
(() => {
  'use strict';
  const $ = (id) => document.getElementById(id), C = NenaCore;
  const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text !== undefined) e.textContent = text; return e; };

  /* ---------- words on the screen ---------- */
  const T = {
    sw: {
      tabSign: 'Ishara', tabVoice: 'Sauti', tabDict: 'Kamusi', tabTest: 'Jaribio', settings: 'Mipangilio', close: 'Funga',
      s1Title: 'Onesha ishara, simu itasema', s1Body: 'Simamisha simu. Simama hatua moja nyuma, kichwa hadi kiuno kionekane.', camOn: 'Washa kamera', camOff: 'Zima kamera',
      loading: (p) => `Inapakua… ${p}%. Mara ya kwanza tu, karibu MB 30.`, warm: 'Inaanza…', ready: 'Tayari. Inua mikono uanze.', signing: 'Naona ishara…', noBody: 'Sikuoni vizuri. Rudi nyuma kidogo.', short: 'Ishara fupi sana. Jaribu tena.',
      said: 'Umesema', unsure: 'Ulimaanisha nini?', none: 'Hakuna kati ya haya', sentence: 'Sentensi', empty: 'Maneno yako yatakuja hapa.', say: 'Sema', undo: 'Futa la mwisho', clear: 'Futa yote',
      denied: 'Kamera imezuiwa. Ruhusu kamera kwenye kivinjari, kisha jaribu tena.', noCam: 'Kamera haikupatikana kwenye kifaa hiki.', loadErr: 'Haikuweza kupakua. Angalia intaneti, kisha jaribu tena.',
      s2Title: 'Ongea au andika. Nena ataonesha ishara.', micTip: 'Bonyeza, kisha ongea Kiswahili.', speak: 'Ongea', listening: 'Nasikiliza…', write: 'Andika sentensi', ph: 'Mfano: Ninakunywa maji', show: 'Onesha', repeat: 'Rudia', slow: 'Polepole', loud: 'Toa sauti',
      micNo: 'Kivinjari hiki hakiwezi kusikiliza. Andika sentensi badala yake.', micDenied: 'Maikrofoni imezuiwa. Iruhusu, au andika sentensi.', micNet: 'Kusikiliza kunahitaji intaneti. Andika sentensi badala yake.', micNothing: 'Sikusikia kitu. Jaribu tena.',
      no: 'HAPANA', missing: (w) => `Hakuna ishara bado kwa: ${w}.`, negNote: 'Sentensi hii inakataa. Ishara ya “hapana” haijarekodiwa bado, kwa hiyo alama nyekundu inaonesha kukataa.',
      dictTitle: 'Ishara 60 za Nena', search: 'Tafuta neno', nothing: 'Hakuna neno hilo.', salamu: 'Salamu', vitendo: 'Vitendo', familia: 'Familia', watu: 'Watu na kazi', maswali: 'Maswali', viwakilishi: 'Mimi, wewe, sisi', vitu: 'Vitu',
      tabTeach: 'Fundisha', fTitle: 'Wewe ni mwalimu', fBody: 'Fanya ishara. Nena anakisia. Mwambie kama ni sahihi, naye anajifunza papo hapo.', fLive: 'Anza kufundisha', fNew: 'Ongeza neno jipya', fCheck: 'Hakiki ishara za Nena',
      fAny: 'Fanya ishara yoyote', fHow: 'Kisha jibu mbele ya kamera: kidole gumba juu ni sahihi, chini si sahihi. Au bonyeza.', fSaw: 'Nimeona', fThink: 'Nadhani ni', fOr: 'Au ni', fPick: 'Chagua neno', fSkip: 'Ruka', fBack: 'Rudi nyuma hatua moja', exNo: 'Faili halikuhifadhiwa hapa. Fungua Nena kwenye kivinjari cha simu.', yes: 'Sahihi', nope: 'Si sahihi', fAnswer: 'Jibu: kidole gumba juu au chini', fThanks: (w) => `Asante! Nimejifunza: ${w}`, fWhich: 'Ni ishara gani?', fFind: 'Tafuta neno lingine', fNewB: 'Ni neno jipya',
      fWrite: 'Andika neno hili', fGo: 'Endelea', f3: (i) => `Fanya ishara hii mara 3. Sasa ni ya ${i}.`, fDiff: 'Ishara hizi ni tofauti. Fanya ile ile kila mara.', fLike: (w) => `Inafanana sana na ishara ya “${w}”.`, fLook: 'Hivi ndivyo Nena ataonesha. Ni sawa?', fSave: 'Hifadhi', fRedo: 'Rudia', fSaved: (w) => `Nena sasa anajua: ${w}`,
      fLast: (a, b) => `Majibu ya mwisho: sahihi ${a} kati ya ${b}`, fCount: (e, n) => `Nimejifunza kwako: mifano ${e}, maneno mapya ${n}.`, fNone: 'Bado sijajifunza kitu kwako.', fUndo: 'Tengua la mwisho', fUndone: 'Imetenguliwa.', fSend: 'Tuma kwa timu', fSendNote: 'Faili lina alama za mikono na majibu yako tu. Halina picha wala jina.', fSentOk: 'Faili liko tayari.', fStop: 'Maliza',
      cAsk: 'Ishara hii ni sahihi?', cUnsure: 'Sijui', cNow: (i, n) => `${i} kati ya ${n}`, cDone: (a, b, c) => `Sahihi ${a}, si sahihi ${b}, sijui ${c}.`, cFix: 'Nitaonesha ishara sahihi', cNext: 'Endelea', cAll: 'Umehakiki ishara zote. Asante!', mapya: 'Maneno mapya',
      tTitle: 'App inakutambua kwa kiasi gani?', tBody: 'Utaona ishara 10. Rudia kila moja mbele ya kamera. Mwisho utaona matokeo ya kweli.', tStart: 'Anza jaribio', tShow: 'Nioneshe tena', tSkip: 'Ruka', tStop: 'Acha jaribio', tNow: (i, n) => `Ishara ${i} kati ya ${n}`, tYour: 'Zamu yako: fanya ishara hii', tWatch: 'Kwanza angalia', right: 'Sahihi', saw: (w) => `App iliona: ${w}`, skipped: 'Umeruka',
      tRes: (a, b) => `${a} kati ya ${b}`, tRes2: (c, b) => `zimetambuliwa sawa. ${c} kati ya ${b} zilikuwa ndani ya majibu matatu ya kwanza.`, teach: 'Fundisha app kwa majaribio haya', taught: (n) => `App imejifunza. Mifano yako kwenye simu hii: ${n}. Rudia jaribio uone tofauti.`, copy: 'Nakili matokeo', copied: 'Imenakiliwa', retry: 'Jaribu tena',
      vid: 'Jaribu kwa video', vidBody: 'Chagua video fupi ya ishara moja kwenye simu yako.', vidWork: (p) => `Nasoma video… ${p}%`,
      voice: 'Sauti ya simu', female: 'Ya kike', male: 'Ya kiume', listen: 'Sikiliza', vOk: (n) => `Sauti ya Kiswahili ya kifaa hiki: ${n}`, vNo: 'Kifaa hiki hakina sauti ya Kiswahili. App inasema neno kwa neno kwa sauti iliyorekodiwa.', camera: 'Kamera', front: 'Ya mbele', back: 'Ya nyuma',
      eng: 'Programu ya kutambua mikono', engTip: 'Pakua mara moja kwa Wi-Fi, karibu MB 30.', engGo: 'Pakua na upime', engOk: 'Tayari. Programu inafanya kazi kwenye kifaa hiki.',
      mine: 'Mifano yako', mineN: (n) => n ? `Umefundisha app mifano ${n}.` : 'Bado hujafundisha app. Fanya jaribio kwanza.', exOut: 'Hifadhi faili', exIn: 'Pakia faili', exDel: 'Futa mifano', exBad: 'Faili hili si la mifano ya Nena.', missT: 'Maneno yasiyo na ishara bado', missN0: 'Hakuna bado.',
      privT: 'Faragha', priv: 'Picha za kamera hazitoki kwenye simu hii. App hutumia alama za mikono na mwili tu, haihifadhi video. Ukibonyeza kipaza sauti, kivinjari chako hutuma sauti kwa huduma yake ya kuandika maneno.', draft: 'Toleo la majaribio. Ishara bado zinasubiri kuthibitishwa na watu viziwi.'
    },
    en: {
      tabSign: 'Sign', tabVoice: 'Voice', tabDict: 'Dictionary', tabTest: 'Test', settings: 'Settings', close: 'Close',
      s1Title: 'Show a sign, the phone says it', s1Body: 'Stand the phone up. Step back once, so that it sees you from head to waist.', camOn: 'Turn on the camera', camOff: 'Turn off camera',
      loading: (p) => `Loading… ${p}%. Only the first time, about 30 MB.`, warm: 'Starting…', ready: 'Ready. Raise your hands to begin.', signing: 'I see a sign…', noBody: 'I cannot see you well. Step back a little.', short: 'That was very short. Try again.',
      said: 'You said', unsure: 'What did you mean?', none: 'None of these', sentence: 'Sentence', empty: 'Your words will come here.', say: 'Speak', undo: 'Delete last', clear: 'Delete all',
      denied: 'The camera is blocked. Allow it in the browser, then try again.', noCam: 'No camera was found on this device.', loadErr: 'Loading failed. Check the internet, then try again.',
      s2Title: 'Speak or type. Nena shows the signs.', micTip: 'Press, then speak Swahili.', speak: 'Speak', listening: 'Listening…', write: 'Type a sentence', ph: 'Example: Ninakunywa maji', show: 'Show', repeat: 'Repeat', slow: 'Slow', loud: 'Sound',
      micNo: 'This browser cannot listen. Type the sentence instead.', micDenied: 'The microphone is blocked. Allow it, or type the sentence.', micNet: 'Listening needs the internet. Type the sentence instead.', micNothing: 'I heard nothing. Try again.',
      no: 'NO', missing: (w) => `No sign yet for: ${w}.`, negNote: 'This sentence says no. The sign for “no” is not recorded yet, so the red mark shows it.',
      dictTitle: 'The 60 signs of Nena', search: 'Find a word', nothing: 'No such word.', salamu: 'Greetings', vitendo: 'Actions', familia: 'Family', watu: 'People and work', maswali: 'Questions', viwakilishi: 'I, you, we', vitu: 'Things',
      tabTeach: 'Teach', fTitle: 'You are the teacher', fBody: 'Make a sign. Nena guesses. Say if it is right, and Nena learns at once.', fLive: 'Start teaching', fNew: 'Add a new word', fCheck: 'Check the signs of Nena',
      fAny: 'Make any sign', fHow: 'Then answer in front of the camera: thumb up is right, thumb down is wrong. Or press.', fSaw: 'I saw', fThink: 'I think it is', fOr: 'Or is it', fPick: 'Choose the word', fSkip: 'Skip', fBack: 'Take one step back', exNo: 'The file was not saved here. Open Nena in the browser of the phone.', yes: 'Right', nope: 'Wrong', fAnswer: 'Answer: thumb up or down', fThanks: (w) => `Thank you! I learned: ${w}`, fWhich: 'Which sign is it?', fFind: 'Find another word', fNewB: 'It is a new word',
      fWrite: 'Write this word', fGo: 'Continue', f3: (i) => `Make this sign 3 times. Now number ${i}.`, fDiff: 'These movements are different. Make the same sign each time.', fLike: (w) => `It looks a lot like the sign for “${w}”.`, fLook: 'This is how Nena will show it. Is it good?', fSave: 'Save', fRedo: 'Again', fSaved: (w) => `Nena now knows: ${w}`,
      fLast: (a, b) => `Last answers: ${a} of ${b} right`, fCount: (e, n) => `I learned ${e} examples and ${n} new words from you.`, fNone: 'I have not learned anything from you yet.', fUndo: 'Undo the last one', fUndone: 'Undone.', fSend: 'Send to the team', fSendNote: 'The file only holds points of your hands and your answers. No picture and no name.', fSentOk: 'The file is ready.', fStop: 'Finish',
      cAsk: 'Is this sign right?', cUnsure: 'I do not know', cNow: (i, n) => `${i} of ${n}`, cDone: (a, b, c) => `Right ${a}, wrong ${b}, not sure ${c}.`, cFix: 'I will show the right sign', cNext: 'Continue', cAll: 'You checked all signs. Thank you!', mapya: 'New words',
      tTitle: 'How well does the app recognise you?', tBody: 'You see 10 signs. Copy each one in front of the camera. At the end you see the true result.', tStart: 'Start the test', tShow: 'Show me again', tSkip: 'Skip', tStop: 'Stop the test', tNow: (i, n) => `Sign ${i} of ${n}`, tYour: 'Your turn: make this sign', tWatch: 'Watch first', right: 'Right', saw: (w) => `The app saw: ${w}`, skipped: 'Skipped',
      tRes: (a, b) => `${a} of ${b}`, tRes2: (c, b) => `recognised correctly. ${c} of ${b} were among the first three answers.`, teach: 'Teach the app with these signs', taught: (n) => `The app has learned. Your examples on this phone: ${n}. Repeat the test to see the difference.`, copy: 'Copy the result', copied: 'Copied', retry: 'Test again',
      vid: 'Test with a video', vidBody: 'Choose a short video of one sign on your phone.', vidWork: (p) => `Reading the video… ${p}%`,
      voice: 'Voice', female: 'Female', male: 'Male', listen: 'Listen', vOk: (n) => `Swahili voice of this device: ${n}`, vNo: 'This device has no Swahili voice. The app speaks word by word with a recorded voice.', camera: 'Camera', front: 'Front', back: 'Back',
      eng: 'Hand tracking', engTip: 'Download it once over Wi-Fi, about 30 MB.', engGo: 'Download and check', engOk: 'Ready. It works on this device.',
      mine: 'Your examples', mineN: (n) => n ? `You taught the app ${n} examples.` : 'You have not taught the app yet. Do the test first.', exOut: 'Save file', exIn: 'Load file', exDel: 'Delete examples', exBad: 'This is not a file with Nena examples.', missT: 'Words without a sign yet', missN0: 'None yet.',
      privT: 'Privacy', priv: 'Camera pictures never leave this phone. The app only uses points of hands and body and stores no video. If you press the microphone, your browser sends the sound to its own service that writes words.', draft: 'Test version. Deaf people still have to confirm the signs.'
    }
  };
  const KEY = 'nena.v1', store = { lang: 'sw', voice: 'Female', cam: 'user', quiet: false, mine: [], miss: {}, base: {}, care: {}, own: [], vote: {}, hist: [] };
  try { Object.assign(store, JSON.parse(localStorage.getItem(KEY) || '{}')); } catch (e) { /* private window */ }
  const save = () => {
    for (let i = 0; i < 6; i++) try { localStorage.setItem(KEY, JSON.stringify(store)); return; }
    catch (e) { if (e.name !== 'QuotaExceededError' || store.mine.length < 30) return; store.mine = store.mine.slice().sort((a, b) => b.w - a.w).slice(0, Math.floor(store.mine.length * .8)); } // the phone is full: the weakest examples go
  };
  const t = (k, ...a) => { const v = T[store.lang][k]; return typeof v === 'function' ? v(...a) : v; };

  let data, rec, fig, fig2, hello, view = 'sign';
  const seg = new C.Segmenter();

  /* ---------- speaking ---------- */
  const voices = () => (window.speechSynthesis ? speechSynthesis.getVoices() : []).filter((v) => /^(sw|swa)\b/i.test(v.lang.replace('_', '-')));
  function pickVoice() {
    const list = voices(), man = /daudi|rafiki|male|kiume|mtm/i, woman = /rehema|zuri|female|kike|sfg/i, want = store.voice === 'Male';
    const by = (r) => list.find((v) => r.test(v.name) && !(want && /female/i.test(v.name)));
    return by(want ? man : woman) || list.find((v) => /TZ/i.test(v.lang)) || list[0] || null;
  }
  let sound = 0, box = null;
  /* the recorded words: one small file, kept ready after the first touch, because a browser only allows sound after a touch */
  function recorded() {
    if (!box) { const ctx = new (window.AudioContext || window.webkitAudioContext)(); box = { ctx, now: [], ready: fetch('words.mp3').then((r) => r.arrayBuffer()).then((b) => ctx.decodeAudioData(b)).then((b) => { box.buf = b; }) }; }
    if (box.ctx.state === 'suspended') box.ctx.resume();
    box.now.forEach((n) => { try { n.stop(); } catch (e) { /* already over */ } }); box.now = [];
    return box.ready.then(() => box);
  }
  async function speak(text, ids) {
    const my = ++sound, v = pickVoice();
    if (window.speechSynthesis) speechSynthesis.cancel();
    if (v) {
      const u = new SpeechSynthesisUtterance(text); u.voice = v; u.lang = v.lang; u.rate = .9; u.pitch = store.voice === 'Male' ? .8 : 1.15; // same numbers as the Flutter app
      speechSynthesis.speak(u); return 'device';
    }
    try {
      const A = await recorded(), rate = store.voice === 'Male' ? .86 : 1; let at = A.ctx.currentTime + .03;
      for (const id of ids) {
        const s = data.signs.find((x) => x.id === id); if (!s || !s.au || my !== sound) continue;
        const n = A.ctx.createBufferSource(); n.buffer = A.buf; n.playbackRate.value = rate; n.connect(A.ctx.destination); n.start(at, Math.max(0, s.au[0] - .02), s.au[1] + .08); A.now.push(n); at += (s.au[1] + .12) / rate;
      }
    } catch (e) { console.warn('[nena] sound', e); return 'blocked'; }
    return 'recorded';
  }

  /* ---------- hands and body (MediaPipe Holistic, runs on the phone) ---------- */
  const MP = window.NENA_MP || 'mp/'; // the hand tracking files: beside this page, or at the address given in index.html
  const tracker = {
    h: null, last: null, busy: null,
    files: [['holistic_solution_packed_assets.data', 16.9], ['holistic_solution_simd_wasm_bin.wasm', 6.5], ['pose_landmark_full.tflite', 6.4]],
    async load(onP) {
      if (this.h) return; if (this.busy) return this.busy;
      this.busy = (async () => {
        const total = this.files.reduce((s, f) => s + f[1], 0) * 1e6; let got = 0;
        for (const [f] of this.files) {
          const r = await fetch(MP + f); if (!r.ok) throw new Error('load ' + f);
          if (!r.body) { await r.arrayBuffer(); continue; }
          const rd = r.body.getReader(); for (;;) { const { done, value } = await rd.read(); if (done) break; got += value.length; onP(Math.min(99, Math.round(got / total * 100))); }
        }
        if (!window.Holistic) await new Promise((ok, no) => { const s = document.createElement('script'); s.src = MP + 'holistic.js'; if (/^https?:/.test(MP)) s.crossOrigin = 'anonymous'; s.onload = ok; s.onerror = () => no(new Error('load holistic')); document.head.append(s); });
        const h = new Holistic({ locateFile: (f) => MP + f });
        h.setOptions({ modelComplexity: 1, smoothLandmarks: true, minDetectionConfidence: .5, minTrackingConfidence: .5, selfieMode: false });
        h.onResults((r) => { this.last = r; }); onP(100); await h.initialize(); this.h = h;
      })();
      try { await this.busy; } finally { this.busy = null; }
    },
    async read(source, w, h, time) {
      this.last = null; await this.h.send({ image: source }); const r = this.last, k = w / h;
      if (!r || !r.poseLandmarks) return null;
      const pts = (l) => l ? l.map((p) => [p.x * k, p.y, p.z * k]) : null;
      return { t: time, P: pts(r.poseLandmarks), L: pts(r.leftHandLandmarks), R: pts(r.rightHandLandmarks), raw: r };
    }
  };

  /* ---------- camera ---------- */
  const cam = $('cam'), over = $('over'), LINES = [[0, 1, 2, 3, 4], [0, 5, 6, 7, 8], [5, 9, 13, 17, 0], [9, 10, 11, 12], [13, 14, 15, 16], [17, 18, 19, 20]];
  let stream = null, running = false, onSign = null;
  function state(cls, text) { const s = $('state'); s.hidden = !text; s.className = 'state ' + cls; s.lastElementChild.textContent = text || ''; }
  function paint(f) {
    const w = cam.videoWidth, h = cam.videoHeight; if (over.width !== w) { over.width = w; over.height = h; }
    const g = over.getContext('2d'); g.clearRect(0, 0, w, h); if (!f) return;
    g.lineCap = g.lineJoin = 'round';
    for (const [hand, col] of [[f.raw.leftHandLandmarks, '#ffd166'], [f.raw.rightHandLandmarks, '#5fe39a']]) if (hand) for (const pass of [['#04222f', 9], [col, 5]]) {
      g.strokeStyle = pass[0]; g.lineWidth = pass[1] * w / 640; for (const l of LINES) { g.beginPath(); l.forEach((i, n) => n ? g.lineTo(hand[i].x * w, hand[i].y * h) : g.moveTo(hand[i].x * w, hand[i].y * h)); g.stroke(); }
    }
  }
  const camError = (e) => e && (e.name === 'NotFoundError' || e.name === 'OverconstrainedError') ? 'noCam' : e && (e.name === 'NotAllowedError' || e.name === 'SecurityError') ? 'denied' : 'loadErr';
  let turn = 0, wake = null; // turn: a camera that is still starting stops when the person has gone to another screen
  async function awake(on) { try { if (on) wake = await navigator.wakeLock.request('screen'); else if (wake) { const w = wake; wake = null; await w.release(); } } catch (e) { /* not every browser can keep the screen on */ } }
  document.addEventListener('visibilitychange', () => { if (!document.hidden && running) awake(true); });
  async function cameraOn() {
    const my = ++turn;
    if (!pickVoice()) recorded().catch(() => {});
    $('camOn').hidden = true; $('load').hidden = false; $('loadText').textContent = t('loading', 0); if (!$('v-sign').contains($('camBox'))) state('see', t('loading', 0));
    try {
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) throw Object.assign(new Error('none'), { name: 'NotFoundError' });
      const s = await navigator.mediaDevices.getUserMedia({ video: { facingMode: store.cam, width: { ideal: 640 }, height: { ideal: 480 }, frameRate: { ideal: 30 } }, audio: false });
      if (my !== turn) { s.getTracks().forEach((x) => x.stop()); return false; }
      stream = s; cam.srcObject = stream; await cam.play();
      await tracker.load((p) => { if (my !== turn) return; const x = p < 100 ? t('loading', p) : t('warm'); $('loadText').textContent = x; $('loadBar').style.width = p + '%'; if (!$('v-sign').contains($('camBox'))) state('see', x); });
      if (my !== turn) return false;
      cam.hidden = over.hidden = false; $('camStart').hidden = true; $('hello').hidden = true; $('camOff').hidden = false;
      for (const x of [cam, over]) x.classList.toggle('flip', store.cam === 'user');
      running = true; awake(true); seg.reset(); state('go', t('ready')); loop(); return true;
    } catch (e) {
      if (my !== turn) return false;
      console.warn('[nena]', e); cameraOff(); $('loadText').textContent = ''; const p = $('camStart').querySelector('p'); p.textContent = t(camError(e)); p.dataset.err = camError(e); return false;
    } finally { if (my === turn) { $('load').hidden = true; $('camOn').hidden = false; } }
  }
  function cameraOff() {
    turn++; running = false; waiting = null; awake(false); $('load').hidden = true; $('camOn').hidden = false; if (stream) stream.getTracks().forEach((x) => x.stop()); stream = null; cam.srcObject = null; cam.hidden = over.hidden = true; $('camStart').hidden = false; $('hello').hidden = false; $('camOff').hidden = true; state('', '');
  }
  let lost = 0, waiting = null; const thumbs = { g: null, n: 0, off: 0, free: false }, ask = (go) => { waiting = go; thumbs.n = thumbs.off = 0; thumbs.free = false; if (go && running) state('see', t('fAnswer')); }, pause = () => new Promise((r) => (document.hidden ? setTimeout(r, 30) : requestAnimationFrame(r)));
  const listenAgain = () => { waiting = null; seg.reset(); seg.held = true; if (running) state('go', t('ready')); };
  async function loop() {
    while (running) {
      if (cam.readyState < 2 || document.hidden) { await new Promise((r) => setTimeout(r, 120)); continue; }
      let f = null; const now = performance.now() / 1000;
      try { f = await tracker.read(cam, cam.videoWidth, cam.videoHeight, now); } catch (e) { console.warn('[nena] read', e); await new Promise((r) => setTimeout(r, 300)); }
      if (!running) break; paint(f);
      if (!f) { if (++lost > 5) { seg.reset(); state('err', t('noBody')); } }
      else {
        if (lost > 5) state(waiting ? 'see' : 'go', t(waiting ? 'fAnswer' : 'ready')); lost = 0;
        const { raw, ...clean } = f;
        if (waiting !== null) { // waiting for an answer (false: only for a button)
          const g = waiting ? C.thumb(clean) : null; if (!g) { thumbs.n = 0; if (++thumbs.off >= 2) thumbs.free = true; } else { thumbs.off = 0; if (thumbs.free) { thumbs.n = g === thumbs.g ? thumbs.n + 1 : 1; thumbs.g = g; } }
          for (const [c, x] of [['y', 'up'], ['n', 'down']]) { const b = document.querySelector('#teachSide .yn .' + c); if (b) b.classList.toggle('hot', thumbs.n > 0 && g === x); }
          if (thumbs.n >= 3) { const go = waiting; waiting = null; thumbs.n = 0; go(g === 'up'); } await pause(); continue;
        }
        const ev = seg.push(clean);
        if (ev && ev.type === 'start') { state('see', t('signing')); if (navigator.vibrate) navigator.vibrate(25); }
        if (ev && ev.type === 'short') state('go', t('short'));
        if (ev && ev.type === 'lowered') state('go', t('ready'));
        if (ev && ev.type === 'end') { state('go', t('ready')); const r = rec.classify(ev.frames); (onSign || signSeen)(r, ev.frames); }
      }
      await pause();
    }
  }

  /* ---------- 1. sign to voice ---------- */
  const words = [];
  const mouthOf = (list) => { const c = el('canvas', 'mouth'); c.setAttribute('aria-hidden', 'true'); setTimeout(() => NenaMouth.say(c, list), 40); return c; };
  function addWord(id, say) { words.push(id); drawSentence(); if (navigator.vibrate) navigator.vibrate(say ? [40, 60, 40] : 30); if (say) speak(rec.byId.get(id).sw.split(' / ')[0], [id]); }
  function signSeen(r) {
    const a = $('answer'); a.hidden = false; a.replaceChildren();
    if (r.sure) {
      const row = el('div', 'row'), y = el('button', 'thumb y'), no = el('button', 'thumb n'); y.innerHTML = no.innerHTML = THUMB; y.setAttribute('aria-label', t('yes')); no.setAttribute('aria-label', t('nope')); row.append(y, no);
      y.onclick = () => { keepCopy(); learnFrom(r, r.best.id); row.replaceChildren(el('span', 'mute', t('fThanks', r.best.sw))); };
      no.onclick = () => { if (words[words.length - 1] === r.best.id) { words.pop(); drawSentence(); } signSeen({ ...r, sure: false, list: r.list, asked: true }); };
      a.append(el('span', 'mute', t('said')), el('div', 'big', r.best.sw), mouthOf([r.best.sw.split(' / ')[0]]), row); addWord(r.best.id, true); return;
    }
    a.append(el('div', 'big', t(r.asked ? 'fWhich' : 'unsure'))); a.firstChild.style.fontSize = '24px';
    const p = el('div', 'picks');
    (r.asked ? r.list.slice(1, 5) : r.list.slice(0, 3)).forEach((s) => { const b = el('button', '', s.sw); b.onclick = () => { a.replaceChildren(el('span', 'mute', t('said')), el('div', 'big', s.sw), mouthOf([s.sw.split(' / ')[0]])); addWord(s.id, true); keepCopy(); learnFrom({ ...r, sure: !!r.asked }, s.id); }; p.append(b); });
    const n = el('button', 'line', t('none')); n.onclick = () => { a.hidden = true; }; a.append(p, n);
  }
  function drawSentence() {
    $('sentText').textContent = words.length ? C.sentence(words) : t('empty'); $('sentText').classList.toggle('mute', !words.length);
    $('sentChips').replaceChildren(...words.map((id) => el('span', 'chip', rec ? rec.byId.get(id).sw : id)));
    for (const b of ['say', 'undo', 'clear']) $(b).disabled = !words.length;
    if (!words.length) $('sentMouth').hidden = true;
  }
  $('camOn').onclick = cameraOn; $('camOff').onclick = cameraOff;
  $('say').onclick = () => { $('sentMouth').hidden = false; NenaMouth.say($('sentMouth'), words.map((id) => rec.byId.get(id).sw.split(' / ')[0])); speak(C.sentence(words), words.slice()); }; $('undo').onclick = () => { words.pop(); drawSentence(); }; $('clear').onclick = () => { words.length = 0; $('answer').hidden = true; drawSentence(); };

  /* ---------- learning from this person ---------- */
  const LEARNT = ['mine', 'own', 'base', 'care', 'vote', 'hist'], first = new Map(), team = new Set(); let back = null; // back: a copy from before the last lesson; first: the signs of the team, before a Deaf teacher corrected them
  const keepCopy = () => { back = Object.fromEntries(LEARNT.map((k) => [k, k === 'mine' ? store.mine.map((m) => ({ ...m })) : Array.isArray(store[k]) ? store[k].slice() : { ...store[k] }])); };
  const newKey = (id) => id + '@' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
  function keepScores() {
    const mine = new Map(store.mine.map((m) => [m.k, m])); store.base = {}; store.care = {};
    for (const s of rec.signs) for (const x of s.tpls) if (x.own) { const m = mine.get(x.key); if (m) m.w = x.w; } else if (x.w) store.base[x.key] = x.w;
    for (const [k, v] of Object.entries(rec.care)) if (v) store.care[k] = v;
  }
  function learnFrom(r, id) { // a guess and the right answer: reward or penalty, and the movement as a new example
    const done = rec.learn(r, id, newKey(id));
    if (done.out) store.mine = store.mine.filter((m) => m.k !== done.out);
    if (done.add) store.mine.push({ id, k: done.add.key, u: done.add.u, n: done.add.n, f: done.add.f, w: done.add.w });
    keepScores(); save(); return done;
  }
  function keepExample(id, q, w) { // shown on purpose for this word: no guess, so no reward and no penalty for other signs
    const mine = store.mine.filter((m) => m.id === id); if (mine.length >= 10) { const out = mine.reduce((a, b) => (b.w < a.w ? b : a)), s = rec.byId.get(id); store.mine = store.mine.filter((m) => m !== out); s.tpls = s.tpls.filter((x) => x.key !== out.k); }
    const k = newKey(id), p = C.Recognizer.pack(q); rec.teach(id, p, k, w); store.mine.push({ id, k, ...p, w });
  }
  function knowNew(s) { // a new word, or a sign of the team that was corrected
    const old = data.signs.find((x) => x.id === s.id); let now = s;
    if (old && s.fix) { if (!first.has(s.id)) first.set(s.id, old); now = { ...old, m: s.m, a: s.a }; data.signs = data.signs.map((x) => (x.id === s.id ? now : x)); }
    else { data.signs = data.signs.filter((x) => x.id !== s.id).concat(s); if (!rec.byId.has(s.id)) rec.addSign({ id: s.id, sw: s.sw, g: s.g }); C.unlearn(s.id); C.learn([{ id: s.id, w: s.w }]); }
    for (const f of [fig, fig2, hello]) if (f) f.add(now);
  }
  function unlearnAll() {
    for (const s of store.own) if (s.fix) { const o = first.get(s.id); if (o) { data.signs = data.signs.map((x) => (x.id === s.id ? o : x)); for (const f of [fig, fig2, hello]) f.add(o); } } else { C.unlearn(s.id); rec.removeSign(s.id); data.signs = data.signs.filter((x) => x.id !== s.id); }
    for (let i = words.length - 1; i >= 0; i--) if (!rec.byId.has(words[i])) words.splice(i, 1); rec.forget();
  }
  function undoLast() { if (!back) return; unlearnAll(); Object.assign(store, back); back = null; restore(); save(); drawDict(); drawSentence(); }

  /* ---------- 2. voice to sign ---------- */
  let last = null;
  const first1 = (id) => rec.byId.get(id).sw.split(' / ')[0];
  const aloud = (word, id) => { if (!store.quiet) speak(word, id && first1(id) === word ? [id] : []); };
  const soundReady = () => { if (!store.quiet && !pickVoice()) recorded().catch(() => {}); }; // a browser allows sound only after a touch
  function loudButton() { const b = $('loud'); b.setAttribute('aria-pressed', !store.quiet); b.style.background = store.quiet ? '' : 'var(--soft)'; }
  $('loud').onclick = () => { store.quiet = !store.quiet; save(); loudButton(); if (!store.quiet && last) { soundReady(); showText(last); } };
  loudButton();
  function showText(text) {
    const items = C.toSigns(text); if (!items.length) return; last = text; $('again').disabled = false;
    const spans = items.map((it) => el('span', it.little ? 'little' : it.no ? 'neg' : it.signs.length ? (it.neg ? 'neg' : '') : 'none', it.w)); $('words').replaceChildren(...spans);
    const none = items.filter((i) => i.none).map((i) => i.w), neg = items.some((i) => i.neg), m = $('miss');
    for (const w of none) { const k = w.toLowerCase(); store.miss[k] = (store.miss[k] || 0) + 1; } if (none.length) save();
    m.hidden = !none.length && !neg; m.textContent = [none.length ? t('missing', none.join(', ')) : '', neg ? t('negNote') : ''].filter(Boolean).join(' ');
    const said = (it) => it.w.replace(/[^a-zA-Z'’]/g, ''); // a word without a sign, or a “no” word, is mouthed as it was written
    const steps = items.map((it, i) => ({ ids: it.signs, i, say: !it.signs.length ? [said(it)] : it.neg ? it.signs.map((x, n) => (n === it.signs.length - 1 ? said(it) : null)) : null })).filter((s) => !items[s.i].little);
    fig.speed = $('slow').getAttribute('aria-pressed') === 'true' ? .55 : 1;
    fig.play(steps, (k) => { const i = steps[k].i, it = items[i]; spans.forEach((s, n) => s.classList.toggle('now', n === i)); $('cap').textContent = it.signs.length ? it.signs.map((s) => rec.byId.get(s).sw.split(' / ')[0]).join(' + ') : ''; $('no').hidden = !it.neg; $('no').textContent = t('no'); },
      () => { spans.forEach((s) => s.classList.remove('now')); $('cap').textContent = ''; $('no').hidden = true; }, aloud);
  }
  $('ask').onsubmit = (e) => { e.preventDefault(); $('q').blur(); soundReady(); showText($('q').value); };
  $('again').onclick = () => { soundReady(); if (last) showText(last); };
  $('slow').onclick = (e) => { const b = e.currentTarget, on = b.getAttribute('aria-pressed') !== 'true'; b.setAttribute('aria-pressed', on); b.style.background = on ? 'var(--soft)' : ''; if (last) showText(last); };
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition, LANGS = ['sw-TZ', 'sw-KE', 'sw']; let ear = null, li = 0;
  function micText(k) { const m = $('micText'); m.textContent = t(k); m.dataset.k = k; }
  $('mic').onclick = () => {
    if (ear) { ear.stop(); return; } if (!SR) { micText('micNo'); $('q').focus(); return; }
    const r = ear = new SR(); let heard = '', err = ''; r.lang = LANGS[li]; r.interimResults = true; r.maxAlternatives = 1; $('mic').classList.add('on'); micText('listening');
    r.onresult = (e) => { heard = Array.from(e.results, (x) => x[0].transcript).join(' '); $('q').value = heard; };
    r.onerror = (e) => { err = e.error; };
    r.onend = () => {
      ear = null; $('mic').classList.remove('on');
      if (heard) { micText('micTip'); showText(heard); }
      else if (err === 'language-not-supported' && li < LANGS.length - 1) { li++; $('mic').click(); }
      else micText(err === 'not-allowed' || err === 'service-not-allowed' || err === 'audio-capture' ? 'micDenied' : err === 'network' ? 'micNet' : err === 'language-not-supported' ? 'micNo' : 'micNothing');
    };
    try { r.start(); } catch (e) { ear = null; $('mic').classList.remove('on'); micText('micNo'); }
  };

  /* ---------- 3. dictionary ---------- */
  function drawDict() {
    const q = $('find').value.trim().toLowerCase(), box = $('groups'); box.replaceChildren(); document.querySelector('#v-dict h1').textContent = t('dictTitle').replace('60', data.signs.length);
    for (const g of ['salamu', 'viwakilishi', 'vitendo', 'familia', 'watu', 'maswali', 'vitu', 'mapya']) {
      const list = data.signs.filter((s) => s.g === g && (!q || s.sw.toLowerCase().includes(q))); if (!list.length) continue;
      const d = el('div', 'group'), r = el('div'); d.append(el('h3', '', t(g)), r);
      for (const s of list) { const b = el('button', '', s.sw); b.setAttribute('aria-pressed', 'false'); b.onclick = () => { box.querySelectorAll('[aria-pressed=true]').forEach((x) => x.setAttribute('aria-pressed', 'false')); b.setAttribute('aria-pressed', 'true'); $('cap2').textContent = s.sw; fig2.speed = .8; soundReady(); fig2.play([{ ids: [s.id] }], null, null, aloud); }; r.append(b); }
      box.append(d);
    }
    if (!box.children.length) box.append(el('p', 'mute', t('nothing')));
  }
  $('find').oninput = drawDict;

  /* ---------- 4. test ---------- */
  let test = null;
  const shuffle = (a) => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  function testHome() {
    test = null; onSign = null; const s = $('testSide'), v = $('testStage'); giveBack(); v.replaceChildren();
    const box = el('div', 'stage'), c = document.createElement('canvas'); box.append(c); v.append(box); const f = new NenaFigure(c, data); f.pose = f.frame('nzuri', Math.round(data.signs.find((x) => x.id === 'nzuri').m * .6)); f.fit();
    const b = el('button', 'main', t('tStart')); b.id = 'tStart'; b.onclick = testStart;
    const vb = el('button', 'line', t('vid')), file = el('input'), out = el('p', 'warn'); file.type = 'file'; file.accept = 'video/*'; file.hidden = true; file.id = 'vidFile'; out.hidden = true; out.id = 'vidOut'; vb.onclick = () => file.click();
    file.onchange = () => file.files[0] && testVideo(file.files[0], out);
    s.replaceChildren(el('h1', '', t('tTitle')), el('p', '', t('tBody')), b, el('p', 'mute', t('vidBody')), vb, file, out); s.firstChild.style.fontSize = 'clamp(24px,6vw,34px)';
  }
  /* there is one camera picture; it moves to the view that needs it */
  const borrow = (host) => { host.replaceChildren($('camBox')); }, giveBack = () => { if (!$('v-sign').contains($('camBox'))) $('v-sign').prepend($('camBox')); };
  async function testStart() {
    borrow($('testStage'));
    if (!running && !(await cameraOn())) { if (view === 'test') testHomeKeep(); return; }
    test = { list: shuffle(data.signs.map((s) => s.id)).slice(0, 10), i: 0, res: [] }; testNext();
  }
  function testHomeKeep() { const msg = $('camStart').querySelector('p').textContent; testHome(); const p = el('p', 'warn', msg); $('testSide').append(p); }
  function testNext() {
    if (test.i >= test.list.length) return testDone();
    const id = test.list[test.i], s = $('testSide'), box = el('div', 'stage'), c = document.createElement('canvas'); box.style.aspectRatio = '7/5'; box.append(c);
    const info = el('p', 'mute', t('tWatch')), show = el('button', 'line', t('tShow')), skip = el('button', 'line', t('tSkip')), stop = el('button', 'line', t('tStop')), row = el('div', 'row'); row.append(show, skip, stop);
    s.replaceChildren(el('p', 'mute', t('tNow', test.i + 1, test.list.length)), el('div', 'big', rec.byId.get(id).sw), box, info, row); s.children[1].style.fontSize = 'clamp(30px,9vw,46px)';
    const f = new NenaFigure(c, data); let open = false; f.speed = .8;
    const demo = () => { open = false; seg.reset(); info.textContent = t('tWatch'); f.play([{ ids: [id] }], null, () => { open = true; seg.reset(); info.textContent = t('tYour'); info.className = 'big'; info.style.fontSize = '20px'; }); };
    const next = (r) => { test.res.push(r); test.i++; onSign = () => {}; setTimeout(() => test && testNext(), r.skip ? 100 : 1500); };
    show.onclick = demo; skip.onclick = () => next({ id, skip: true }); stop.onclick = testDone;
    onSign = (r) => { if (!open) return; open = false; const ok = r.best.id === id; info.textContent = ok ? t('right') : t('saw', r.best.sw); info.style.color = ok ? 'var(--good)' : 'var(--bad)'; next({ id, got: r.best.id, d: r.best.d, top3: r.list.slice(0, 3).some((x) => x.id === id), own: r.list.find((x) => x.id === id).d, q: r.query }); };
    demo();
  }
  function testDone() {
    const done = test.res.filter((r) => !r.skip), ok = done.filter((r) => r.got === r.id).length, t3 = done.filter((r) => r.top3).length, s = $('testSide'); onSign = null; if (!done.length) return testHome();
    const ul = el('ul', 'tests'); test.res.forEach((r) => { const li = el('li'); li.append(el('span', '', rec.byId.get(r.id).sw), el('b', r.skip ? '' : r.got === r.id ? 'y' : 'n', r.skip ? t('skipped') : r.got === r.id ? t('right') : t('saw', rec.byId.get(r.got).sw))); ul.append(li); });
    const tb = el('button', 'main', t('teach')), cp = el('button', 'line', t('copy')), re = el('button', 'line', t('retry')), note = el('p'), row = el('div', 'row'); row.append(cp, re);
    const saved = done.map((r) => ({ id: r.id, q: r.q }));
    tb.onclick = () => { keepCopy(); saved.forEach((x) => learnFrom(rec.match(x.q), x.id)); tb.hidden = true; note.textContent = t('taught', store.mine.length); };
    cp.onclick = async () => { const text = `Nena ${new Date().toLocaleDateString('en-GB')}: ${ok}/${done.length}, top 3: ${t3}/${done.length}\n` + test_lines(done); try { await navigator.clipboard.writeText(text); cp.textContent = t('copied'); } catch (e) { note.textContent = text; note.style.whiteSpace = 'pre-wrap'; } };
    re.onclick = testStart; s.replaceChildren(el('div', 'score', t('tRes', ok, done.length)), el('p', '', t('tRes2', t3, done.length)), ul, tb, note, row); test = null;
  }
  const test_lines = (done) => done.map((r) => `${r.id}: ${r.got === r.id ? 'ok' : r.got} (${r.own.toFixed(2)})`).join('\n');
  async function testVideo(file, out) {
    out.hidden = false; const url = URL.createObjectURL(file), v = document.createElement('video'); v.muted = true; v.playsInline = true; v.preload = 'auto'; v.src = url;
    try {
      await tracker.load((p) => { out.textContent = p < 100 ? t('loading', p) : t('warm'); });
      await new Promise((ok, no) => { v.onloadeddata = ok; v.onerror = () => no(new Error('video')); });
      if (!isFinite(v.duration)) { v.currentTime = 1e7; await new Promise((r) => { v.onseeked = r; }); }
      const D = Math.min(8, v.duration), frames = [];
      for (let k = 0; k <= D * 12; k++) { v.currentTime = Math.min(D - .01, k / 12); await new Promise((r) => { v.onseeked = r; }); const f = await tracker.read(v, v.videoWidth, v.videoHeight, k / 12); if (f) { delete f.raw; frames.push(f); } out.textContent = t('vidWork', Math.round(k / (D * 12) * 100)); }
      if (frames.length < 5) { out.textContent = t('noBody'); return; }
      const r = rec.classify(frames); out.replaceChildren(el('div', 'big', r.best.sw), el('span', '', r.list.slice(0, 3).map((x) => `${x.sw} ${x.d.toFixed(2)}`).join('  ·  '))); out.className = 'answer'; out.dataset.best = r.best.id; out.dataset.sure = r.sure; speak(r.best.sw.split(' / ')[0], [r.best.id]);
    } catch (e) { console.warn('[nena] video', e); out.textContent = t('loadErr'); } finally { URL.revokeObjectURL(url); }
  }

  /* ---------- 5. Deaf people teach the app ---------- */
  const THUMB = '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M1 21h4V9H1v12zm22-11c0-1.100-.9-2-2-2h-6.310l.95-4.570.03-.320c0-.410-.170-.790-.440-1.060L14.170 1 7.590 7.590C7.220 7.950 7 8.450 7 9v10c0 1.100.9 2 2 2h9c.830 0 1.540-.500 1.840-1.220l3.020-7.050c.090-.230.140-.470.140-.730v-2z"/></svg>';
  const news = () => store.own.filter((s) => !s.fix), anything = () => !!(store.mine.length || store.own.length || Object.keys(store.vote).length || Object.keys(store.base).length);
  const side = () => $('teachSide'), head = (text) => { const e = el('h1', '', text); e.style.fontSize = 'clamp(24px,6vw,34px)'; return e; }, word = (text) => el('div', 'big word', text), btn = (cls, text, go) => { const b = el('button', cls, text); b.onclick = go; return b; };
  let step = 0, redraw = null; // step: an answer that comes late must not change a newer screen; redraw: the same screen again, after a change of language
  const stage = (box) => { $('teachStage').className = ''; $('teachStage').replaceChildren(box); };
  function yesNo(onYes, onNo, extra) {
    const d = el('div', 'yn'), y = el('button', 'y'), n = el('button', 'n'); y.innerHTML = n.innerHTML = THUMB; y.append(t('yes')); n.append(t('nope')); y.onclick = onYes; n.onclick = onNo; d.append(y, n);
    if (extra) d.append(btn('q', extra[0], extra[1])); return d;
  }
  function moving(id, sign, small) { // a stage where the figure makes one sign again and again
    const box = el('div', 'stage'), c = document.createElement('canvas'); box.append(c); const f = new NenaFigure(c, data); if (sign) f.add(sign); f.speed = .85; f.zoom = !small;
    const run = () => { if (!box.isConnected) { if (f.ro) f.ro.disconnect(); return; } f.play([{ ids: [id] }], null, () => setTimeout(run, 900)); }; setTimeout(run, 60); return box;
  }
  /* the camera stays in the corner, as in a video call, while the figure shows what the app understood */
  const besideCamera = (box) => { const s = $('teachStage'); [...s.children].forEach((x) => { if (x !== $('camBox')) x.remove(); }); s.className = box ? 'pip' : ''; if (box) s.prepend(box); };
  function dots() {
    const d = el('div'), h = store.hist.slice(-10); d.style.cssText = 'display:grid;gap:8px';
    if (h.length) { const o = el('div', 'dots'); h.forEach((x) => o.append(el('i', x ? 'y' : 'n'))); d.append(el('b', '', t('fLast', h.filter(Boolean).length, h.length)), o); } return d;
  }
  const note = (x) => { store.hist.push(x ? 1 : 0); if (store.hist.length > 60) store.hist.shift(); save(); };
  const undoBtn = (after) => btn('line', t('fUndo'), () => { undoLast(); after(); });

  function teachHome() {
    step++; redraw = teachHome; onSign = null; ask(null); if (running || stream) cameraOff(); giveBack(); stage(moving('kujifunza'));
    const m = el('div', 'menu'), votes = Object.keys(store.vote).length; m.append(btn('main', t('fLive'), teachLive), btn('line', t('fNew'), () => newWord()), btn('line', t('fCheck') + (votes ? ` (${votes}/${data.signs.length - news().length})` : ''), review));
    side().replaceChildren(head(t('fTitle')), el('p', '', t('fBody')), m, dots(), el('p', 'mute', store.mine.length || store.own.length ? t('fCount', store.mine.length, news().length) : t('fNone'))); if (anything()) side().append(sendBox());
  }
  function sendBox() {
    const d = el('div', 'row'), n = el('p', 'mute', t('fSendNote')); d.append(btn('line', t('fSend'), async () => { n.textContent = await sendFile(); })); if (back) d.append(undoBtn(teachHome)); d.append(n); return d;
  }
  async function sendFile() {
    if (!store.who) { store.who = Array.from(crypto.getRandomValues(new Uint8Array(4)), (x) => x.toString(16).padStart(2, '0')).join(''); save(); } // a random number, so that two files of one phone are not counted as two people
    const text = JSON.stringify({ nena: 2, who: store.who, made: new Date().toISOString().slice(0, 10), examples: store.mine, own: store.own, votes: store.vote, scores: store.base, care: store.care, answers: store.hist }), name = 'nena-mafunzo.txt';
    try {
      const file = new File([text], name, { type: 'text/plain' });
      if (navigator.canShare && navigator.canShare({ files: [file] }) && window.top === window) { await navigator.share({ files: [file], title: 'Nena' }); return t('fSentOk'); }
      const d = window.claude && window.claude.use ? await window.claude.use('downloads') : null;
      if (d) { await d.save({ filename: name, data: text }); return t('fSentOk'); }
      if (window.top !== window) return t('exNo');
      const a = el('a'); a.href = URL.createObjectURL(file); a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000); return t('fSentOk');
    } catch (e) { console.warn('[nena] file', e); return e && (e.name === 'AbortError' || e.code === 'declined') ? t('fSendNote') : t('exNo'); }
  }
  /* camera on, three seconds to step back, then go */
  async function withCamera(go) {
    const my = ++step; redraw = null; onSign = () => {}; ask(null); if ($('teachStage').contains($('camBox'))) besideCamera(null); else stage($('camBox')); side().replaceChildren(head(t('fBack')));
    if (!running && !(await cameraOn())) { if (my !== step) return; const msg = $('camStart').querySelector('p').textContent; teachHome(); side().append(el('p', 'warn', msg)); return; }
    const n = el('div', 'score'); if (my === step) side().append(n);
    for (let i = 3; i > 0; i--) { if (my !== step || !running) return; n.textContent = i; state('see', t('fBack') + ' ' + i); await new Promise((r) => setTimeout(r, 1000)); }
    if (my === step && running) go();
  }

  /* a) make any sign, the app guesses, the person answers, the app learns at once */
  function teachLive() { withCamera(() => askSign()); }
  function askSign(message) {
    step++; redraw = () => askSign(); besideCamera(null); listenAgain(); onSign = (r, clip) => guess(r, clip, 0); const first = message ? el('p', 'big thanks', message) : head(t('fAny')), row = el('div', 'row'); row.append(btn('line', t('fStop'), teachHome)); if (back) row.append(undoBtn(() => askSign(t('fUndone'))));
    side().replaceChildren(first, el('p', 'mute', message ? t('fAny') : t('fHow')), dots(), row);
  }
  function guess(r, clip, k) {
    step++; redraw = () => guess(r, clip, k); onSign = () => {}; const s = r.list[k], row = el('div', 'row');
    const yes = () => { ask(null); keepCopy(); const d = learnFrom(r, s.id); note(d.right); if (navigator.vibrate) navigator.vibrate([40, 60, 40]); speak(s.sw.split(' / ')[0], [s.id]); askSign(t('fThanks', s.sw)); };
    const no = () => { if (navigator.vibrate) navigator.vibrate(120); which(r, clip, k + 1); };
    row.append(btn('line', t('fPick'), no), btn('line', t('fSkip'), () => askSign()), btn('line', t('fStop'), teachHome)); besideCamera(moving(s.id));
    side().replaceChildren(el('span', 'mute', t(k ? 'fOr' : r.sure ? 'fSaw' : 'fThink')), word(s.sw), yesNo(yes, no), el('p', 'mute', t('fAnswer')), row);
    ask((up) => { if (up) yes(); else if (k < 2) { if (navigator.vibrate) navigator.vibrate(120); guess(r, clip, k + 1); } else no(); }); // standing in front of the camera: a thumb down brings the next guess
  }
  function which(r, clip, from) { // from: guesses that were already refused are not shown again
    step++; redraw = () => which(r, clip, from); ask(false); besideCamera(null); $('teachStage').className = 'low'; state('go', t('fWhich'));
    const q = el('input', 'find'), found = el('div', 'cards'), pick = (id) => { keepCopy(); const d = learnFrom(r, id); note(d.right); askSign(t('fThanks', rec.byId.get(id).sw)); };
    const card = (s) => { const b = btn('', '', () => pick(s.id)); b.append(moving(s.id, null, true), el('span', '', s.sw)); return b; }, first = r.list.slice(from, from + 6).map(card); q.type = 'search'; q.placeholder = t('fFind'); q.setAttribute('aria-label', t('fFind')); q.autocomplete = 'off'; found.append(...first);
    q.oninput = () => { const x = q.value.trim().toLowerCase(); found.replaceChildren(...(x ? rec.signs.filter((s) => s.sw.toLowerCase().includes(x)).slice(0, 6).map(card) : r.list.slice(from, from + 6).map(card))); };
    const row = el('div', 'row'); row.append(btn('line', t('fNewB'), () => newWord(q.value.trim(), { q: r.query, clip })), btn('line', t('fSkip'), () => { note(false); askSign(); })); side().replaceChildren(head(t('fWhich')), found, q, row);
  }

  /* b) a new word: write it, make the sign three times, look at the figure, save */
  function newWord(text, first) {
    step++; redraw = () => newWord($('newW') ? $('newW').value : text, first); onSign = () => {}; ask(false); const f = el('form', 'ask'), i = el('input'), b = el('button', 'main', t('fGo')); i.maxLength = 40; i.value = text || ''; i.setAttribute('aria-label', t('fWrite')); i.id = 'newW'; i.autocomplete = 'off'; i.enterKeyHint = 'go'; f.append(i, b);
    f.onsubmit = (e) => { e.preventDefault(); const sw = i.value.replace(/\s+/g, ' ').trim(), id = sw.toLowerCase().replace(/[’`]/g, "'").normalize('NFD').replace(/[^a-z0-9' ]/g, '').trim().replace(/ +/g, '_'); if (!id) { i.focus(); return; } i.blur(); const known = rec.byId.get(id); withCamera(() => record({ id, sw: known ? known.sw : sw[0].toUpperCase() + sw.slice(1) }, first ? [first] : [])); };
    side().replaceChildren(head(t('fWrite')), f, btn('line', t('fStop'), teachHome)); if (!running) stage(moving('kuandika')); else besideCamera(null); i.focus();
  }
  /* three times the same movement; one that does not fit is not counted, whichever of them it was */
  function record(s, tries, msg, fix) {
    const near = (a, b) => a === b || C.Recognizer.apart(a.q, b.q) < .95, newest = tries[tries.length - 1], groups = tries.map((a) => tries.filter((b) => near(a, b))), most = Math.max(0, ...groups.map((g) => g.length)), got = groups.filter((g) => g.length === most).find((g) => g.includes(newest)) || groups.find((g) => g.length === most) || [];
    if (got.length >= 3) return preview(s, got, tries, msg, fix);
    step++; redraw = () => record(s, tries, msg, fix); besideCamera(null); listenAgain(); const row = el('div', 'three'); for (let k = 0; k < 3; k++) row.append(el('i', k < got.length ? 'on' : '')); if (tries.length > got.length) msg = t('fDiff');
    side().replaceChildren(word(s.sw), row, el('p', '', t('f3', got.length + 1))); if (msg) side().append(el('p', 'warn', msg)); side().append(btn('line', t('fStop'), teachHome));
    onSign = (r, clip) => { if (navigator.vibrate) navigator.vibrate(40); record(s, [...tries, { q: r.query, clip }].slice(-7), r.best.raw < .4 && r.best.id !== s.id ? t('fLike', r.best.sw) : '', fix); };
  }
  function preview(s, got, tries, msg, fix) {
    step++; redraw = () => preview(s, got, tries, msg, fix); onSign = () => {}; const sum = got.map((a) => got.reduce((x, b) => x + (a === b ? 0 : C.Recognizer.apart(a.q, b.q)), 0)), best = got[sum.indexOf(Math.min(...sum))], shape = { id: s.id, ...C.figure(best.clip) };
    const ok = () => {
      ask(null); keepCopy(); const known = rec.byId.get(s.id), mineOld = store.own.find((x) => x.id === s.id);
      if (fix || !known || mineOld) { const sign = { id: s.id, sw: s.sw, g: known ? known.g : 'mapya', w: [s.sw.toLowerCase()], ...shape }; if (known && !(mineOld && !mineOld.fix)) sign.fix = true; store.own = store.own.filter((x) => x.id !== s.id); store.own.push(sign); knowNew(sign); }
      got.forEach((g) => keepExample(s.id, g.q, fix ? 1 : .5)); if (fix) { rec.score(s.id + '#0', -3); store.vote[s.id] = -1; } keepScores(); save(); drawDict(); if (fix) review(); else askSign(t('fSaved', s.sw));
    }, again = () => { ask(null); record(s, [], '', fix); };
    besideCamera(moving(s.id, shape)); side().replaceChildren(word(s.sw), el('p', '', t('fLook')), yesNo(ok, again), el('p', 'mute', t('fAnswer'))); if (msg) side().append(el('p', 'warn', msg)); side().append(btn('line', t('fStop'), teachHome)); ask((up) => (up ? ok : again)());
  }

  /* c) Deaf people check the signs of Nena, one after the other */
  function review() {
    step++; redraw = review; onSign = null; ask(null); if (running || stream) cameraOff(); giveBack(); const here = new Set(news().map((s) => s.id)), all = data.signs.filter((s) => !here.has(s.id)), open = all.filter((s) => store.vote[s.id] === undefined), v = all.map((s) => store.vote[s.id]), n = (x) => v.filter((y) => y === x).length;
    if (!open.length) { stage(moving('asante')); side().replaceChildren(head(t('cAll')), el('p', '', t('cDone', n(1), n(-1), n(0))), sendBox(), btn('line', t('fStop'), teachHome)); return; }
    const s = open[0], give = (x) => () => { keepCopy(); store.vote[s.id] = x; save(); review(); }; stage(moving(s.id));
    const wrong = () => { keepCopy(); store.vote[s.id] = -1; save(); redraw = null; side().replaceChildren(word(s.sw), el('p', '', t('nope')), btn('main', t('cFix'), () => withCamera(() => record({ id: s.id, sw: s.sw }, [], '', true))), btn('line', t('cNext'), review)); };
    const row = el('div', 'row'); row.append(btn('line', t('fStop'), teachHome)); if (back) row.append(undoBtn(review)); side().replaceChildren(el('p', 'mute', t('cNow', all.length - open.length + 1, all.length)), word(s.sw), el('p', '', t('cAsk')), yesNo(give(1), wrong, [t('cUnsure'), give(0)]), row);
  }

  /* ---------- settings, language, tabs ---------- */
  function drawSettings() {
    const press = (id, on) => $(id).setAttribute('aria-pressed', on); press('vF', store.voice === 'Female'); press('vM', store.voice === 'Male'); press('cF', store.cam === 'user'); press('cB', store.cam === 'environment');
    const v = pickVoice(); $('vNote').textContent = v ? t('vOk', v.name) : t('vNo'); $('mineN').textContent = t('mineN', store.mine.length); $('exOut').disabled = $('exDel').disabled = !anything();
    const m = Object.entries(store.miss).sort((a, b) => b[1] - a[1]).slice(0, 30); $('missN').textContent = m.length ? m.map(([w, n]) => n > 1 ? `${w} (${n})` : w).join(', ') : t('missN0');
  }
  $('gear').onclick = () => { drawSettings(); $('set').showModal(); }; $('setX').onclick = () => $('set').close();
  $('vF').onclick = () => { store.voice = 'Female'; save(); drawSettings(); }; $('vM').onclick = () => { store.voice = 'Male'; save(); drawSettings(); }; $('vTry').onclick = () => speak('Habari. Mimi ni Nena.', ['habari']);
  const face = (c) => { store.cam = c; save(); drawSettings(); if (running) { cameraOff(); cameraOn(); } }; $('cF').onclick = () => face('user'); $('cB').onclick = () => face('environment');
  $('engGo').onclick = async () => {
    const n = $('engN'); $('engGo').disabled = true; delete n.dataset.t;
    try {
      await tracker.load((p) => { n.textContent = p < 100 ? t('loading', p) : t('warm'); });
      const c = document.createElement('canvas'); c.width = 320; c.height = 240; c.getContext('2d').fillRect(0, 0, 320, 240); await tracker.read(c, 320, 240, 0); n.textContent = t('engOk');
    } catch (e) { console.warn('[nena] engine', e); n.textContent = t('loadErr') + ' (' + String(e && e.message || e).slice(0, 80) + ')'; }
    $('engGo').disabled = false;
  };
  $('exOut').onclick = sendFile;
  $('exIn').onclick = () => $('exFile').click();
  const { goodExample, goodSign } = C;
  $('exFile').onchange = async (e) => {
    try {
      const f = JSON.parse(await e.target.files[0].text()); keepCopy(); if (f.nena !== 1 && f.nena !== 2) throw 0; let n = 0;
      for (const s of (f.own || []).filter(goodSign)) if (rec.byId.has(s.id) ? s.fix && !store.own.some((x) => x.id === s.id) : !s.fix) { const c = { id: s.id, sw: s.sw, g: 'mapya', w: [s.sw.toLowerCase()], m: s.m, a: s.a }; if (s.fix) { c.fix = true; c.g = rec.byId.get(s.id).g; } store.own.push(c); knowNew(c); n++; }
      for (const x of (f.examples || []).filter(goodExample)) if (rec.byId.has(x.id)) { const c = { id: x.id, k: x.id + '@' + Date.now().toString(36) + (n++), u: x.u, n: x.n, f: x.f, w: Math.max(-4, Math.min(4, +x.w || 0)) }; if (rec.byId.get(x.id).tpls.length > 24) continue; store.mine.push(c); rec.teach(c.id, c, c.k, c.w); }
      if (!n) throw 0; save(); drawDict(); drawSettings();
    } catch (x) { $('mineN').textContent = t('exBad'); } e.target.value = '';
  };
  $('exDel').onclick = () => { unlearnAll(); Object.assign(store, { mine: [], own: [], base: {}, care: {}, vote: {}, hist: [] }); back = null; save(); drawDict(); drawSentence(); drawSettings(); if (view === 'teach' && !running) teachHome(); };
  function show(v) {
    view = v; for (const x of ['sign', 'voice', 'dict', 'teach', 'test']) $('v-' + x).hidden = x !== v;
    document.querySelectorAll('#tabs button').forEach((b) => b.dataset.v === v ? b.setAttribute('aria-current', 'page') : b.removeAttribute('aria-current'));
    test = null; onSign = null; step++; redraw = null; cameraOff(); giveBack(); $('teachStage').className = '';
    if (v === 'test' && data) testHome(); if (v === 'teach' && data) teachHome(); if (v === 'voice') fig && fig.fit(); if (v === 'dict') fig2 && fig2.fit(); scrollTo(0, 0);
  }
  document.querySelectorAll('#tabs button').forEach((b) => { b.onclick = () => show(b.dataset.v); });
  function language() {
    document.documentElement.lang = store.lang; $('lang').textContent = store.lang === 'sw' ? 'EN' : 'SW'; $('lang').setAttribute('aria-label', store.lang === 'sw' ? 'English' : 'Kiswahili');
    document.querySelectorAll('[data-t]').forEach((e) => { e.textContent = t(e.dataset.t); }); document.querySelectorAll('[data-l]').forEach((e) => e.setAttribute('aria-label', t(e.dataset.l)));
    $('q').placeholder = t('ph'); $('find').placeholder = t('search'); const p = $('camStart').querySelector('p'); if (p.dataset.err) p.textContent = t(p.dataset.err); const m = $('micText'); if (m.dataset.k) m.textContent = t(m.dataset.k);
    $('tryChips').replaceChildren(...['Habari, mimi ni mwanafunzi', 'Mama anakula chakula', 'Tafadhali nisaidie', 'Daktari yuko wapi?'].map((x) => { const b = el('button', 'line', x); b.onclick = () => { $('q').value = x; showText(x); }; return b; }));
    drawSentence(); if (data) { drawDict(); if (view === 'test' && !test) testHome(); } if (running && !waiting) state('go', t('ready')); if (data && view === 'teach' && redraw) redraw();
  }
  $('lang').onclick = () => { store.lang = store.lang === 'sw' ? 'en' : 'sw'; save(); language(); };
  if (window.speechSynthesis) speechSynthesis.onvoiceschanged = () => { if ($('set').open) drawSettings(); };

  /* what this phone learned before */
  function restore() {
    store.own = store.own.filter((s) => s.fix ? team.has(s.id) : !team.has(s.id) && store.mine.some((m) => m.id === s.id)); // a word that the team has taken over comes from the team now
    store.own.forEach(knowNew); store.mine = store.mine.filter((m) => rec.byId.has(m.id)); store.mine.forEach((m, i) => { m.k = m.k || m.id + '@old' + i; rec.teach(m.id, m, m.k, m.w); });
    for (const [k, w] of Object.entries(store.base)) rec.score(k, w); rec.care = { ...store.care };
  }

  /* ---------- start ---------- */
  if (window.claude && window.claude.use) window.claude.use('downloads').catch(() => {}); // only when the page is opened inside Claude: makes the save button ready
  (async () => {
    language();
    data = await (await fetch('signs.json')).json(); rec = new C.Recognizer(data); data.signs.forEach((s) => team.add(s.id)); C.learn(data.signs);
    hello = new NenaFigure($('hello'), data); hello.zoom = false; fig = new NenaFigure($('fig'), data); fig2 = new NenaFigure($('fig2'), data); restore(); drawDict(); drawSentence(); if (view === 'test') testHome(); if (view === 'teach') teachHome();
    const still = matchMedia('(prefers-reduced-motion:reduce)').matches, wave = () => { if (!$('hello').hidden && view === 'sign' && !document.hidden) hello.play([{ ids: ['kwaheri'] }]); };
    if (still) { hello.pose = hello.frame('kwaheri', 14); hello.fit(); } else { setTimeout(wave, 500); setInterval(wave, 7000); }
    window.nenaReady = true;
    if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === '127.0.0.1') && window.top === window && !window.NENA_NO_STORE) navigator.serviceWorker.register('sw.js').catch(() => {});
  })();
})();
