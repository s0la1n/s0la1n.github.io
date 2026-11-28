/* ============================================================
   1. СПИСОК ФОТОГРАФИЙ
   ------------------------------------------------------------
   Добавляйте свои фотографии так:

   { src: "photos/имя-файла.jpg", date: "2024-05-12", text: "Подпись" },

   • src  — путь к файлу (папка photos рядом с index.html)
   • date — дата в формате ГГГГ-ММ-ДД (сортировка идёт по ней)
   • text — небольшое описание

   Порядок в списке не важен — сайт сам отсортирует по дате.
   ============================================================ */
const PHOTOS = [
  { src: "photos/01.jpg", date: "2026-10-28", text: "Гуляем вместе" },
  { src: "photos/02.jpg", date: "2026-10-31", text: "Кушаем после росписи Егора и Лии" },
  { src: "photos/03.jpg", date: "2026-10-31", text: "Мы на Хэллоуине" },
  { src: "photos/04.jpg", date: "2026-09-12", text: "Вместе пьем пиво" },
  { src: "photos/05.jpg", date: "2026-06-29", text: "Наша первая совместная фотография" },
  { src: "photos/06.jpg", date: "2026-10-31", text: "На росписи Егора и Лии" },
  { src: "photos/07.jpg", date: "2026-10-31", text: "На росписи Егора и Лии" },
  { src: "photos/08.jpg", date: "2026-11-13", text: "На ночевке у меня" },
  { src: "photos/09.jpg", date: "2026-11-19", text: "Смотрим вместе фильм" }
];

/* ============================================================
   2. ПАРОЛЬ
   ------------------------------------------------------------
   Здесь хранится не сам пароль, а его base64-кодировка.
   Чтобы поменять пароль: откройте консоль браузера (F12)
   и выполните  btoa("новый_пароль")  — результат вставьте сюда.

   Текущий пароль: 05072026 (дата, когда вы начали встречаться)
   ============================================================ */
const PASS_B64 = "MDUwNzIwMjY=";

/* ============================================================
   3. ЛОГИКА (обычно менять не нужно)
   ============================================================ */
const $ = (id) => document.getElementById(id);

const lockScreen = $('lock');
const lockCard   = $('lock-card');
const albumEl    = $('album');
const passInput  = $('pass');
const errorEl    = $('error');
const grid       = $('grid');

const STORAGE_KEY = 'album_liana_robert_auth';

const MONTHS = ['января','февраля','марта','апреля','мая','июня',
                'июля','августа','сентября','октября','ноября','декабря'];

function fmtDate(iso){
  const parts = String(iso).split('-').map(Number);
  if (parts.length !== 3 || parts.some(isNaN)) return iso;
  const [y, m, d] = parts;
  return `${d} ${MONTHS[m - 1]} ${y}`;
}

/* --- сортировка по дате (от старых к новым) --- */
const SORTED = [...PHOTOS].sort((a, b) => String(a.date).localeCompare(String(b.date)));

/* --- отрисовка сетки --- */
function render(){
  grid.innerHTML = '';
  SORTED.forEach((p, i) => {
    const card = document.createElement('article');
    card.className = 'card';
    card.style.animationDelay = Math.min(i * 60, 600) + 'ms';
    card.innerHTML = `
      <div class="ph">
        <img src="${p.src}" alt="${(p.text || '').replace(/"/g,'&quot;')}" loading="lazy">
      </div>
      <div class="info">
        <time datetime="${p.date}">${fmtDate(p.date)}</time>
        <p class="text">${p.text || ''}</p>
      </div>`;
    card.addEventListener('click', () => openLightbox(i));
    grid.appendChild(card);
  });
  $('count').textContent = SORTED.length + ' ' + plural(SORTED.length, 'фотография', 'фотографии', 'фотографий');
}

function plural(n, one, few, many){
  const n10 = n % 10, n100 = n % 100;
  if (n10 === 1 && n100 !== 11) return one;
  if (n10 >= 2 && n10 <= 4 && (n100 < 10 || n100 >= 20)) return few;
  return many;
}

/* --- показ альбома --- */
function showAlbum(){
  lockScreen.classList.add('is-hidden');
  albumEl.classList.remove('is-hidden');
  render();
  window.scrollTo(0, 0);
}

/* --- проверка пароля --- */
function checkPassword(value){
  try {
    return btoa(value) === PASS_B64;
  } catch (e){
    return false;
  }
}

$('enter').addEventListener('click', () => {
  const value = passInput.value.trim();
  if (checkPassword(value)){
    try { localStorage.setItem(STORAGE_KEY, PASS_B64); } catch(e){}
    errorEl.textContent = '';
    showAlbum();
  } else {
    errorEl.textContent = 'Неверная дата. Попробуйте ещё раз.';
    lockCard.classList.remove('shake');
    void lockCard.offsetWidth;
    lockCard.classList.add('shake');
    passInput.select();
  }
});

passInput.addEventListener('keydown', (e) => {
  if (e.key === 'Enter') $('enter').click();
});

/* --- выход --- */
$('logout').addEventListener('click', () => {
  try { localStorage.removeItem(STORAGE_KEY); } catch(e){}
  albumEl.classList.add('is-hidden');
  lockScreen.classList.remove('is-hidden');
  passInput.value = '';
  errorEl.textContent = '';
  passInput.focus();
});

/* --- автовход, если пароль уже вводили --- */
(function autoLogin(){
  let saved = null;
  try { saved = localStorage.getItem(STORAGE_KEY); } catch(e){}
  if (saved === PASS_B64) showAlbum();
  else passInput.focus();
})();

/* --- лайтбокс --- */
const lightbox = $('lightbox');
const lbImg    = $('lb-img');
const lbDate   = $('lb-date');
const lbText   = $('lb-text');
let current = 0;

function openLightbox(i){
  current = i;
  updateLightbox();
  lightbox.classList.add('open');
  document.body.style.overflow = 'hidden';
}
function closeLightbox(){
  lightbox.classList.remove('open');
  document.body.style.overflow = '';
}
function updateLightbox(){
  const p = SORTED[current];
  lbImg.src = p.src;
  lbImg.alt = p.text || '';
  lbDate.textContent = fmtDate(p.date);
  lbText.textContent = p.text || '';
}
function step(dir){
  current = (current + dir + SORTED.length) % SORTED.length;
  updateLightbox();
}

$('lb-close').addEventListener('click', closeLightbox);
$('lb-prev').addEventListener('click', (e) => { e.stopPropagation(); step(-1); });
$('lb-next').addEventListener('click', (e) => { e.stopPropagation(); step(1); });
lightbox.addEventListener('click', (e) => { if (e.target === lightbox) closeLightbox(); });

document.addEventListener('keydown', (e) => {
  if (!lightbox.classList.contains('open')) return;
  if (e.key === 'Escape') closeLightbox();
  if (e.key === 'ArrowLeft') step(-1);
  if (e.key === 'ArrowRight') step(1);
});