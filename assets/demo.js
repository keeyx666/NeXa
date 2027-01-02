'use strict';
(() => {
  const $ = id => document.getElementById(id);
  const root = document.documentElement;
  const text = (id, en = id) => root.lang === 'en' ? en : id;
  const put = (tag, className, content) => {
    const el = document.createElement(tag);
    el.className = className;
    el.textContent = content;
    return el;
  };

  // The examples are explicitly local. No provider, account or personal notes here.
  const scripts = [
    [
      ['Sabtu kami buka stan buku. Nara bawa 30 buku, Dimas cetak label Jumat, aku siapkan meja sebelum jam 8. Tolong rapikan.', 'We have a book stall on Saturday. Nara brings 30 books, Dimas prints labels Friday, and I set up the table before 8 am. Organize this.'],
      ['Jumat — Dimas mencetak label harga.\n\nSabtu — Nara membawa 30 buku. Kamu menyiapkan meja sebelum pukul 08.00.', 'Friday — Dimas prints the price labels.\n\nSaturday — Nara brings 30 books. You set up the table before 8 am.'],
      ['Buat pesan untuk grup.', 'Write a group message.'],
      ['Teman-teman, Jumat Dimas cetak label, ya. Sabtu Nara bawa 30 buku. Aku siapkan meja sebelum jam 8 pagi. Sampai ketemu di stan!', 'Team, Dimas will print labels on Friday. Nara, please bring 30 books on Saturday. I’ll set up the table before 8 am. See you at the stall!'],
      ['Apa yang perlu dikonfirmasi?', 'What should we confirm?'],
      ['Pastikan harga untuk 30 buku sudah disepakati sebelum Dimas mencetak label. Lalu tentukan siapa yang membawa label ke stan pada Sabtu pagi.', 'Agree on prices for all 30 books before Dimas prints the labels. Then decide who brings those labels to the stall on Saturday morning.']
    ],
    [
      ['Bantu cari nama untuk kedai kopi kecil di dekat stasiun.', 'Suggest a name for a small coffee shop near a train station.'],
      ['Aku pilih Jeda Peron. Namanya singkat dan mengingatkan orang pada waktu luang sambil menunggu kereta. Dua alternatifnya, Kopi Transit dan Sebelum Berangkat.', 'I’d pick Platform Pause. It brings to mind the quiet few minutes before a train arrives. Two alternatives are Transit Coffee and Before Departure.'],
      ['Buat satu slogan pendek.', 'Write a short tagline.'],
      ['“Satu teguk sebelum berangkat.”', '“A sip before the trip.”'],
      ['Tulis papan menu pagi.', 'Write a morning menu.'],
      ['JEDA PERON • MENU PAGI\n\nJalur Cepat — espresso untuk dibawa\nKursi Jendela — kopi susu gula aren\nBekal Jalan — roti panggang selai srikaya\n\nSatu teguk sebelum berangkat.', 'PLATFORM PAUSE • MORNINGS\n\nExpress Line — espresso to go\nWindow Seat — palm sugar latte\nTravel Snack — kaya toast\n\nA sip before the trip.']
    ],
    [
      ['Apa bedanya map dan filter di JavaScript?', 'How do map and filter differ in JavaScript?'],
      ['map mengubah setiap nilai. filter hanya memilih nilai yang memenuhi syarat. Keduanya menghasilkan array baru.', 'map transforms each value. filter keeps only values that meet a condition. Both return a new array.'],
      ['Tunjukkan contoh singkat.', 'Show me a quick example.'],
      ['const data = [1, 2, 3, 4];\n\ndata.map(x => x * 2);\n// [2, 4, 6, 8]\n\ndata.filter(x => x > 2);\n// [3, 4]'],
      ['Bagaimana kalau digabung?', 'Can I use both together?'],
      ['const hasil = [1, 2, 3, 4]\n  .filter(x => x > 2)\n  .map(x => x * 2);\n// [6, 8]', 'const result = [1, 2, 3, 4]\n  .filter(x => x > 2)\n  .map(x => x * 2);\n// [6, 8]']
    ]
  ];
  const scenes = [['Purnama', 'Moonrise'], ['Bima Sakti', 'Milky Way'], ['Aurora', 'Aurora']];
  let scene = 0;
  function backdrop(delta) {
    scene = (scene + delta + scenes.length) % scenes.length;
    root.dataset.scene = scene;
    $('frame').textContent = String(scene + 1).padStart(2, '0');
    $('scene-name').textContent = `${text(...scenes[scene])} (${scene + 1}/${scenes.length})`;
  }
  $('prev').addEventListener('click', () => backdrop(-1));
  $('next').addEventListener('click', () => backdrop(1));
  $('scenery').addEventListener('click', () => {
    const scenic = document.querySelector('.thread').classList.toggle('scenic');
    $('scenery').setAttribute('aria-pressed', String(scenic));
  });

  const sampleLinks = Array.from($('samples').querySelectorAll('a'));
  const conversations = new Map(sampleLinks.map((a, index) => [a.hash, index]));
  conversations.set('#chat', 0);
  const turns = scripts.map(() => 0);
  let current = 0;
  function renderThread(follow = false) {
    const lines = scripts[current];
    const messages = $('messages');
    const end = turns[current] * 2 + 2;
    const fragment = document.createDocumentFragment();
    sampleLinks.forEach((a, index) => {
      if (index === current) a.setAttribute('aria-current', 'page');
      else a.removeAttribute('aria-current');
    });
    for (let i = 0; i < end; i += 2) {
      const sender = put('div', 'sender', 'NeXa');
      sender.prepend(document.querySelector('.wordmark img').cloneNode());
      const code = current === 2 && i > 0;
      const answer = put(code ? 'pre' : 'p', code ? 'answer code-sample' : 'answer', text(...lines[i + 1]));
      answer.id = 'answer-' + i;
      const copy = document.querySelector('[data-copy="summary"]').cloneNode(true);
      copy.dataset.copy = answer.id;
      copy.setAttribute('aria-label', text('Salin jawaban ', 'Copy reply ') + (i / 2 + 1));
      fragment.append(put('p', 'question', text(...lines[i])), sender, answer, copy);
    }
    messages.replaceChildren(fragment);
    $('follow').hidden = end === lines.length;
    $('follow').querySelector('span').textContent = lines[end] ? text(...lines[end]) : '';
    $('again').disabled = end === 2;
    messages.scrollTop = turns[current] ? messages.scrollHeight : 0;
    if (follow) ($('follow').hidden ? $('again') : $('follow')).focus({preventScroll:true});
  }
  $('follow').addEventListener('click', () => {
    if ((turns[current] + 1) * 2 >= scripts[current].length) return;
    turns[current]++;
    renderThread(true);
  });
  $('again').addEventListener('click', () => { turns[current] = 0; renderThread(true); });

  // Extract up to three original sentences, discounting boilerplate and repeated topics.
  const common = new Set(('dan atau ini itu dalam adalah yang maka saat kami kamu saya aku dari dengan ' +
    'tidak jadi juga ada oleh bisa untuk pada akan supaya agar seperti perlu harus telah sudah masih ' +
    'the and was were are have has for that this with from but not can will into you your our they their').split(' '));
  function extract(value) {
    const segmenter = typeof Intl.Segmenter === 'function' ? new Intl.Segmenter(root.lang, {granularity:'sentence'}) : null;
    const sentences = value.split(/\r?\n/).flatMap(line => {
      if (!line.trim()) return [];
      return segmenter ? Array.from(segmenter.segment(line), part => part.segment) : line.split(/(?<=[.!?])\s+/u);
    });
    const frequency = new Map();
    const unique = new Set(sentences.map(s => s.trim()).filter(Boolean));
    const pool = Array.from(unique, (sentence, index) => {
      const tokens = sentence.toLowerCase().match(/[\p{L}\p{N}]+/gu) || [];
      const words = new Set(tokens.filter(w => w.length > 2 && !common.has(w)));
      for (const word of words) frequency.set(word, (frequency.get(word) || 0) + 1);
      return {sentence, index, words};
    });
    const chosen = [];
    const used = new Set();
    while (chosen.length < 3 && pool.length) {
      let best = -1, winner = 0;
      pool.forEach(({index, words}, i) => {
        let weight = 0;
        for (const word of words) weight += (used.has(word) ? .3 : 1) * Math.log2(1 + frequency.get(word));
        const score = weight / (1 + words.size ** .78) + .18 / (1 + index);
        if (score > best) { best = score; winner = i; }
      });
      const [entry] = pool.splice(winner, 1);
      chosen.push(entry);
      for (const word of entry.words) used.add(word);
    }
    return chosen.sort((a,b) => a.index - b.index).map(item => item.sentence);
  }

  const input = $('source');
  function count() {
    const format = new Intl.NumberFormat(root.lang);
    $('chars').textContent = format.format(input.value.length) + ' / ' + format.format(input.maxLength);
    $('example').hidden = !!input.value;
    $('clear').disabled = !input.value;
  }
  function edit() {
    count();
    $('result').hidden = true;
    $('summary').replaceChildren();
    $('feedback').textContent = '';
    input.removeAttribute('aria-invalid');
  }
  input.addEventListener('input', edit);
  $('example').addEventListener('click', () => {
    if (input.value) return;
    input.value = text(
      'Tim kami membuka stan buku di taman kota hari Sabtu. Stan buku berada di sebelah panggung. Dimas mencetak 30 label harga pada hari Jumat. Nara membawa 30 buku ke stan sebelum pukul 08.00. Aku akan menyiapkan meja dan memasang label harga. Kami sudah punya dua kursi lipat.',
      'On Saturday our team is opening a book stall in the park. The stall is beside the stage. Dimas will print 30 price labels on Friday. Nara will bring 30 books to the stall before 8 am. I will set up the table and attach the price labels. We already have two folding chairs.'
    );
    edit();
    $('summarize').focus({preventScroll:true});
  });
  $('clear').addEventListener('click', () => { input.value = ''; edit(); input.focus(); });
  $('summarize').addEventListener('click', () => {
    const value = input.value.trim();
    if (!value || input.value.length > input.maxLength) {
      input.setAttribute('aria-invalid', 'true');
      $('feedback').textContent = text('Masukkan catatan hingga 10.000 karakter.', 'Enter notes of up to 10,000 characters.');
      input.focus();
      return;
    }
    const selected = extract(value);
    $('summary').replaceChildren(...selected.map(line => put('li', '', line)));
    $('result').hidden = false;
    $('feedback').textContent = text('Kalimat terpilih: ', 'Selected sentences: ') + selected.length;
    $('result').scrollIntoView({block: 'nearest'});
  });
  const summaryText = () => Array.from($('summary').children, line => '• ' + line.textContent).join('\n');
  $('download').addEventListener('click', () => {
    if (!summaryText()) return;
    const file = URL.createObjectURL(new Blob([summaryText()], {type:'text/plain;charset=utf-8'}));
    const a = document.createElement('a');
    a.href = file;
    a.download = text('Ringkasan-NeXa.txt', 'NeXa-Summary.txt');
    a.click();
    setTimeout(() => URL.revokeObjectURL(file), 2000);
  });
  let timer;
  document.addEventListener('click', async event => {
    const button = event.target.closest('[data-copy]');
    if (!button) return;
    const item = $(button.dataset.copy);
    const value = item === $('summary') ? summaryText() : item.textContent;
    if (!value) return;
    try {
      await navigator.clipboard.writeText(value);
      $('notice').textContent = text('Teks disalin.', 'Text copied.');
    } catch {
      const range = document.createRange();
      range.selectNodeContents(item);
      const selection = window.getSelection();
      selection.removeAllRanges();
      selection.addRange(range);
      $('notice').textContent = text('Pilih Salin pada teks yang disorot.', 'Choose Copy on the selected text.');
    }
    clearTimeout(timer);
    timer = setTimeout(() => { $('notice').textContent = ''; }, 2600);
  });

  // Native anchors for the landing page. Only known hashes can switch views.
  const mainTitle = document.title;
  const nav = Array.from($('navigation').querySelectorAll('a'));
  const sections = nav.map(link => $(link.hash.slice(1)));
  const details = Array.from(document.querySelectorAll('#faq details'));
  const targets = [...sections, ...details, $('ringkas')];
  const legal = Array.from(document.querySelectorAll('[data-legal]')); // portable edition only
  function highlight() {
    let currentSection = null;
    if (!$('landing').hidden) {
      currentSection = sections[0];
      for (const el of sections) if (el.getBoundingClientRect().top < innerHeight * .32) currentSection = el;
      if (scrollY > 0 && scrollY + innerHeight >= document.body.scrollHeight - 3) currentSection = $('faq');
    }
    nav.forEach((a,i) => {
      if (sections[i] === currentSection) a.setAttribute('aria-current', 'location');
      else a.removeAttribute('aria-current');
    });
  }
  function pageTitle() {
    const policy = legal.find(el => !el.hidden);
    document.title = policy ? policy.querySelector('h1').textContent + ' — NeXa' : $('demo').hidden ? mainTitle : $('chat-title').textContent;
  }
  function route() {
    const hash = location.hash;
    if (hash === '#main') return;
    const policy = legal.find(el => '#' + el.id === hash);
    const chat = conversations.has(hash);
    const wasHome = !$('landing').hidden;
    $('landing').hidden = chat || !!policy;
    $('demo').hidden = !chat;
    for (const el of legal) el.hidden = el !== policy;
    if (chat) {
      current = conversations.get(hash);
      renderThread();
      if (wasHome) $('chat-title').focus({preventScroll:true});
      window.scrollTo({top:0,behavior:'instant'});
    } else if (policy) {
      window.scrollTo({top:0,behavior:'instant'});
      policy.focus({preventScroll:true});
    } else {
      const target = targets.find(el => '#' + el.id === hash) || $('beranda');
      if (details.includes(target)) target.open = true;
      if (!wasHome || details.includes(target) || hash !== '#' + target.id) {
        target.scrollIntoView({block:'start',behavior:'instant'});
      }
    }
    pageTitle();
    highlight();
  }
  function update() {
    input.placeholder = text('Tulis atau tempel catatan di sini…', 'Type or paste your notes here…');
    if ($('feedback').textContent) $('feedback').textContent = $('result').hidden ? text('Masukkan catatan hingga 10.000 karakter.', 'Enter notes of up to 10,000 characters.') : text('Kalimat terpilih: ', 'Selected sentences: ') + $('summary').children.length;
    backdrop(0);
    count();
    if (!$('demo').hidden) renderThread();
    pageTitle();
    highlight();
  }
  window.addEventListener('hashchange', route);
  window.addEventListener('scroll', highlight, {passive:true});
  window.addEventListener('resize', highlight);
  document.body.addEventListener('appearance', update);
  for (const a of document.querySelectorAll('.foot a')) {
    a.addEventListener('click', () => { if (a.hash && a.hash === location.hash) route(); });
  }
  update();
  route();
})();
