(function () {
  const b = document.getElementById('starsBg');
  for (let i = 0; i < 80; i++) {
    const s = document.createElement('div');
    s.className = 'star';
    const z = Math.random() * 2.5 + 0.5;
    s.style.cssText = `width:${z}px;height:${z}px;left:${Math.random() * 100}%;top:${Math.random() * 100}%;--dur:${2 + Math.random() * 4}s;animation-delay:${Math.random() * 4}s;opacity:${Math.random() * 0.5}`;
    b.appendChild(s);
  }
})();

function switchTab(id, btn) {
  document
    .querySelectorAll('.section')
    .forEach((s) => s.classList.remove('active'));
  document
    .querySelectorAll('.nav-tab')
    .forEach((t) => t.classList.remove('active'));
  document.getElementById(id).classList.add('active');
  btn.classList.add('active');
}
function toggleDoa(c) {
  c.classList.toggle('expanded');
  const t = c.querySelector('.doa-toggle');
  if (t)
    t.textContent = c.classList.contains('expanded')
      ? 'Sembunyikan'
      : 'Lihat Terjemahan';
}
function toggleAmalan(item) {
  item.classList.toggle('done');
  const t = document.querySelectorAll('.amalan-item').length,
    d = document.querySelectorAll('.amalan-item.done').length;
  document.getElementById('amalanCount').textContent = `${d} / ${t}`;
}

const cities = {
  jakarta: { lat: -6.2088, lon: 106.8456, name: 'Jakarta' },
  bandung: { lat: -6.9175, lon: 107.6191, name: 'Bandung' },
  surabaya: { lat: -7.2575, lon: 112.7521, name: 'Surabaya' },
  medan: { lat: 3.5952, lon: 98.6722, name: 'Medan' },
  makassar: { lat: -5.1477, lon: 119.4327, name: 'Makassar' },
  yogyakarta: { lat: -7.7972, lon: 110.3688, name: 'Yogyakarta' },
  semarang: { lat: -6.9932, lon: 110.4203, name: 'Semarang' },
};
let PT = null,
  tid = null,
  city = 'jakarta';

function toMin(s) {
  const [h, m] = s.split(':').map(Number);
  return h * 60 + m;
}
function nowMin() {
  const n = new Date();
  return n.getHours() * 60 + n.getMinutes() + n.getSeconds() / 60;
}
function calcImsak(fajr) {
  const [h, m] = fajr.split(':').map(Number);
  let t = h * 60 + m - 10;
  if (t < 0) t += 1440;
  return `${String(Math.floor(t / 60)).padStart(2, '0')}:${String(t % 60).padStart(2, '0')}`;
}

function renderTimes(t, name, hijri) {
  const ims = calcImsak(t.Fajr);
  document.getElementById('tImsak').textContent = ims;
  document.getElementById('tFajr').textContent = t.Fajr.slice(0, 5);
  document.getElementById('tDhuhr').textContent = t.Dhuhr.slice(0, 5);
  document.getElementById('tAsr').textContent = t.Asr.slice(0, 5);
  document.getElementById('tMaghrib').textContent = t.Maghrib.slice(0, 5);
  document.getElementById('tIsha').textContent = t.Isha.slice(0, 5);
  document.getElementById('cityName').textContent = name;
  if (hijri)
    document.getElementById('hijriDate').textContent =
      `${hijri.day} ${hijri.month.en} ${hijri.year} H`;
  highlightNext(t);
  startCountdown(t, ims);
}

function highlightNext(t) {
  const pp = [
    { id: 'tFajr', time: t.Fajr.slice(0, 5) },
    { id: 'tDhuhr', time: t.Dhuhr.slice(0, 5) },
    { id: 'tAsr', time: t.Asr.slice(0, 5) },
    { id: 'tMaghrib', time: t.Maghrib.slice(0, 5) },
    { id: 'tIsha', time: t.Isha.slice(0, 5) },
  ];
  document
    .querySelectorAll('.prayer-item')
    .forEach((e) => e.classList.remove('highlighted'));
  const nm = nowMin(),
    nx = pp.find((p) => toMin(p.time) > nm) || pp[0];
  const el = document.getElementById(nx.id);
  if (el) el.closest('.prayer-item').classList.add('highlighted');
}

function startCountdown(t, ims) {
  if (tid) clearInterval(tid);
  function tick() {
    const nm = nowMin(),
      mag = toMin(t.Maghrib.slice(0, 5)),
      faj = toMin(t.Fajr.slice(0, 5)),
      im = toMin(ims);
    let tgt, lbl;
    if (nm < im) {
      tgt = im;
      lbl = 'Imsak (Sahur Berakhir)';
    } else if (nm < mag) {
      tgt = mag;
      lbl = 'Berbuka Puasa';
    } else {
      tgt = faj + 1440;
      lbl = 'Imsak Besok';
    }
    let diff = (tgt - nm) * 60;
    if (diff < 0) diff += 86400;
    document.getElementById('cH').textContent = String(
      Math.floor(diff / 3600),
    ).padStart(2, '0');
    document.getElementById('cM').textContent = String(
      Math.floor((diff % 3600) / 60),
    ).padStart(2, '0');
    document.getElementById('cS').textContent = String(
      Math.floor(diff % 60),
    ).padStart(2, '0');
    document.getElementById('cType').textContent = lbl;
    const pp = [
      { name: 'Subuh', time: t.Fajr.slice(0, 5) },
      { name: 'Dzuhur', time: t.Dhuhr.slice(0, 5) },
      { name: 'Ashar', time: t.Asr.slice(0, 5) },
      { name: 'Maghrib', time: t.Maghrib.slice(0, 5) },
      { name: 'Isya', time: t.Isha.slice(0, 5) },
    ];
    const nx = pp.find((p) => toMin(p.time) > nowMin()) || pp[0];
    document.getElementById('nextInfo').innerHTML =
      `Sholat berikutnya: <span>${nx.name}</span> pukul <span>${nx.time}</span>`;
  }
  tick();
  tid = setInterval(tick, 1000);
}

async function fetchTimes(c) {
  const ci = cities[c],
    n = new Date(),
    d = `${n.getDate()}-${n.getMonth() + 1}-${n.getFullYear()}`;
  try {
    const r = await fetch(
      `https://api.aladhan.com/v1/timings/${d}?latitude=${ci.lat}&longitude=${ci.lon}&method=20`,
    );
    const j = await r.json();
    if (j.code === 200) {
      PT = j.data.timings;
      renderTimes(PT, ci.name, j.data.date.hijri);
    } else fallback(ci.name);
  } catch (e) {
    fallback(ci.name);
  }
}

function fallback(name) {
  const t = {
    Fajr: '04:37',
    Dhuhr: '11:56',
    Asr: '15:14',
    Maghrib: '17:57',
    Isha: '19:07',
  };
  document.getElementById('hijriDate').textContent = 'Ramadhan 1447 H';
  renderTimes(t, name, null);
}

function changeCity() {
  city = document.getElementById('citySelector').value;
  fetchTimes(city);
}

function calcProgress() {
  const s = new Date('2026-02-19'),
    e = new Date('2026-03-20'),
    n = new Date();
  if (n < s) {
    const d = Math.ceil((s - n) / 86400000);
    document.getElementById('pPct').textContent = '0%';
    document.getElementById('pBar').style.width = '0%';
    document.getElementById('pSub').textContent =
      `Ramadhan dimulai dalam ${d} hari lagi`;
  } else if (n >= e) {
    document.getElementById('pPct').textContent = '100%';
    setTimeout(() => {
      document.getElementById('pBar').style.width = '100%';
    }, 300);
    document.getElementById('pSub').textContent =
      'Ramadhan 1447H telah berakhir. Semoga bertemu lagi tahun depan.';
  } else {
    const p = Math.floor((n - s) / 86400000) + 1,
      tot = 30,
      pct = Math.round((p / tot) * 100);
    document.getElementById('pPct').textContent = `${pct}%`;
    setTimeout(() => {
      document.getElementById('pBar').style.width = `${pct}%`;
    }, 300);
    document.getElementById('pSub').textContent =
      `Hari ke-${p} dari ${tot} hari. ${tot - p} hari tersisa.`;
  }
}

fetchTimes(city);
calcProgress();
