const PRICE_LINE = "Уточнить у консультанта";
const WA_BASE = "https://wa.me/77074200563";

const MOODS = [
  { id: "fresh", label: "Свежие", keys: ["свеж", "цитрус", "лимон", "грейпфрут", "бергамот", "мандарин", "морск", "колон"] },
  { id: "floral", label: "Цветочные", keys: ["цветоч", "роза", "жасмин", "фиалк", "ирис", "магнол", "гибискус", "тубероз", "пион", "ландыш", "османтус", "фрези", "белые цвет", "белоцвет"] },
  { id: "woody", label: "Древесные", keys: ["древес", "сандал", "кедр", "ветивер"] },
  { id: "oriental", label: "Восточные", keys: ["восточн", "амбр", "уд", "ладан", "шафран"] },
  { id: "leather", label: "Кожа", keys: ["кож"] },
  { id: "gourmand", label: "Гурманские", keys: ["сладк", "ваниль", "шоколад", "гурман", "мёд", "мед", "кофе", "ром", "коньяк", "какао", "тонка"] },
  { id: "smoky", label: "Дымные", keys: ["дым", "табак", "смолист"] },
  { id: "fruity", label: "Фруктовые", keys: ["фрукт", "вишн", "персик", "груш", "манго", "яблок", "маракуй"] },
  { id: "musk", label: "Мускус", keys: ["мускус"] },
  { id: "unisex", label: "Унисекс", keys: ["унисекс"] },
];

const state = {
  items: [],
  query: "",
  brand: "",
  mood: "",
  quality: "",
};

let pushedProduct = false;

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function displayBrand(item) {
  return item.brandKnown ? item.brand : "";
}

function displayTitle(item) {
  return item.brandKnown ? `${item.brand} ${item.model}` : item.model;
}

function waLink(item) {
  const name = displayTitle(item);
  const text = `Здравствуйте! Интересует аромат ${name}. Подскажите, пожалуйста, наличие.`;
  return `${WA_BASE}?text=${encodeURIComponent(text)}`;
}

function usableNotes(item) {
  return (item.notes || [])
    .map((note) => String(note).trim())
    .filter((note) => note && !/точное описание не указано/i.test(note) && !/^extrait de parfum$/i.test(note) && !/^концентрация\s/i.test(note));
}

function hasStem(text, stems) {
  return stems.some((stem) => new RegExp(`(^|[^\\p{L}\\p{N}])${stem}`, "iu").test(text));
}

function wearHint(item) {
  const notes = usableNotes(item);
  if (!notes.length) {
    return "Кому подойдёт и когда носить — уточните у консультанта: характер в каталоге не указан.";
  }
  const text = notes.join(" ").toLowerCase();
  const listed = notes.slice(0, 4).join(", ");
  let who = `тем, кому близок характер: ${listed}`;
  if (hasStem(text, ["мужск"])) who = "мужчинам";
  else if (hasStem(text, ["женственн", "женск"])) who = "женщинам";
  else if (hasStem(text, ["унисекс"])) who = "в формате унисекс";

  let when = "в течение дня, если характер вам близок";
  if (hasStem(text, ["летн", "морск", "цитрус", "свеж", "зелён", "зелен", "мятн", "минерал", "грейпфрут", "лимон", "бергамот", "мандарин"])) {
    when = "днём и в тёплую погоду";
  } else if (hasStem(text, ["дым", "табак", "кож", "уд", "восточ", "амбр", "гурман", "сладк", "ваниль", "шоколад", "кофе", "ром", "коньяк", "какао"])) {
    when = "вечером и в прохладную погоду";
  } else if (hasStem(text, ["цветоч", "роз", "жасмин", "пион", "ирис", "фиалк", "магнол", "ландыш", "тубероз", "османтус"])) {
    when = "днём и вечером";
  } else if (hasStem(text, ["мягк", "уютн", "спокой"])) {
    when = "в спокойной обстановке";
  } else if (hasStem(text, ["глубок", "насыщен", "тёпл", "тепл", "прям", "соблазн", "провокац"])) {
    when = "вечером или когда нужен более плотный аромат";
  }
  return `Подойдёт ${who}. Уместен ${when}.`;
}

function hashHue(text) {
  let h = 0;
  for (const ch of text) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  return h;
}

function bottleVisual(item) {
  if (item.photo) {
    return `<img class="bottle-photo" src="${escapeHtml(item.photo)}" alt="${escapeHtml(displayTitle(item))}" loading="lazy" />`;
  }
  return `${bottleSvg(item)}<span class="photo-miss">Фото не найдено</span>`;
}

function bottleSvg(item) {
  const h = hashHue(item.id);
  const fill = `hsl(${36 + (h % 18)}, ${42 + (h % 16)}%, ${28 + (h % 10)}%)`;
  const glass = `hsla(${40 + (h % 12)}, 35%, 72%, 0.18)`;
  const cap = h % 2 === 0 ? "#d4af5a" : "#c9a24a";
  const shape = h % 3;
  const body =
    shape === 0
      ? `<rect x="28" y="58" width="44" height="92" rx="8" fill="${fill}" />`
      : shape === 1
        ? `<path d="M34 58h32c8 0 12 10 12 22v62c0 10-8 16-28 16s-28-6-28-16V80c0-12 4-22 12-22z" fill="${fill}" />`
        : `<rect x="32" y="62" width="36" height="88" rx="18" fill="${fill}" />`;
  return `
    <svg class="bottle" viewBox="0 0 100 180" aria-hidden="true">
      <rect x="40" y="10" width="20" height="16" rx="3" fill="${cap}" />
      <rect x="44" y="26" width="12" height="22" fill="${cap}" />
      <rect x="36" y="46" width="28" height="12" rx="3" fill="${cap}" />
      ${body}
      <rect x="34" y="70" width="10" height="70" rx="5" fill="${glass}" />
      <text x="50" y="118" text-anchor="middle" fill="rgba(246,240,228,0.72)" font-size="9" font-family="Manrope, sans-serif">${escapeHtml((item.model || "Q").slice(0, 1))}</text>
    </svg>
  `;
}

function itemMoods(item) {
  const text = `${item.notesText} ${item.model}`.toLowerCase();
  return MOODS.filter((mood) => mood.keys.some((key) => text.includes(key))).map((mood) => mood.id);
}

function matches(item) {
  const q = state.query.trim().toLowerCase();
  const hay = `${item.model} ${item.brand} ${item.notesText}`.toLowerCase();
  if (q && !hay.includes(q)) return false;
  if (state.brand === "__unknown__" && item.brandKnown) return false;
  if (state.brand && state.brand !== "__unknown__" && item.brand !== state.brand) return false;
  if (state.mood && !itemMoods(item).includes(state.mood)) return false;
  if (state.quality && item.qualityTier !== state.quality) return false;
  return true;
}

function renderQuality() {
  const select = document.getElementById("quality-filter");
  if (select) select.value = state.quality;
  const root = document.getElementById("quality-filters");
  if (!root) return;
  root.querySelectorAll("[data-quality]").forEach((btn) => {
    btn.classList.toggle("is-on", btn.dataset.quality === state.quality);
  });
}

function renderMoods() {
  const root = document.getElementById("mood-filters");
  root.innerHTML = MOODS.map(
    (mood) => `<button type="button" class="mood${state.mood === mood.id ? " is-on" : ""}" data-mood="${mood.id}">${mood.label}</button>`
  ).join("");
}

function renderBrands(items) {
  const select = document.getElementById("brand-filter");
  const brands = [...new Set(items.filter((item) => item.brandKnown).map((item) => item.brand))].sort((a, b) =>
    a.localeCompare(b, "ru")
  );
  const unknown = items.some((item) => !item.brandKnown);
  select.innerHTML =
    `<option value="">Все бренды</option>` +
    brands.map((brand) => `<option value="${escapeHtml(brand)}">${escapeHtml(brand)}</option>`).join("") +
    (unknown ? `<option value="__unknown__">Бренд не указан</option>` : "");
}

function renderGrid() {
  const grid = document.getElementById("product-grid");
  const empty = document.getElementById("empty-state");
  const visible = state.items.filter(matches);
  document.getElementById("result-count").textContent = `Показано ${visible.length} из ${state.items.length}`;
  empty.hidden = visible.length > 0;
  grid.innerHTML = visible
    .map((item) => {
      const brand = displayBrand(item);
      const notes = item.notes.slice(0, 3).join(" · ") || "Описание не указано";
      return `
        <article class="card" data-id="${escapeHtml(item.id)}">
          <a class="card-back" href="#catalog">← Назад</a>
          <button class="card-visual" type="button" data-open="${escapeHtml(item.id)}" aria-label="Открыть ${escapeHtml(item.model)}">
            ${bottleVisual(item)}
          </button>
          <div class="card-body">
            <div class="card-brand">${brand ? escapeHtml(brand) : "Бренд не указан"}</div>
            <h3>${escapeHtml(item.model)}</h3>
            <p class="quality-line">${escapeHtml(item.qualityTier || "не определено")}</p>
            <p class="wear-line">${escapeHtml(wearHint(item))}</p>
            <p class="notes-preview">${escapeHtml(notes)}</p>
            ${item.volumes.length ? `<p class="volume-line">Объём: ${escapeHtml(item.volumes.join(", "))}</p>` : ""}
            <p class="price-line">${PRICE_LINE}</p>
            <div class="card-actions">
              <a class="btn btn-gold" href="${waLink(item)}" target="_blank" rel="noopener">WhatsApp</a>
              <button class="icon-btn" type="button" data-open="${escapeHtml(item.id)}" aria-label="Подробнее">→</button>
            </div>
          </div>
        </article>
      `;
    })
    .join("");
}

function closeMobileNav() {
  const toggle = document.querySelector(".menu-toggle");
  const mobile = document.getElementById("mobile-nav");
  mobile.classList.remove("is-open");
  mobile.hidden = true;
  toggle.setAttribute("aria-expanded", "false");
}

function openModal(id) {
  const item = state.items.find((entry) => entry.id === id);
  if (!item) return;
  closeMobileNav();
  const modal = document.getElementById("product-modal");
  document.getElementById("modal-visual").innerHTML = bottleVisual(item);
  document.getElementById("modal-brand").textContent = item.brandKnown ? item.brand : "Бренд не указан";
  document.getElementById("modal-title").textContent = item.model;
  document.getElementById("modal-quality").textContent = item.qualityTier || "не определено";
  document.getElementById("modal-wear").textContent = wearHint(item);
  document.getElementById("modal-notes").innerHTML = item.notes.length
    ? item.notes.map((note) => `<span class="chip">${escapeHtml(note)}</span>`).join("")
    : `<span class="chip">Заметки не указаны</span>`;
  const volume = document.getElementById("modal-volume");
  if (item.volumes.length) {
    volume.hidden = false;
    volume.textContent = `Объём: ${item.volumes.join(", ")}`;
  } else {
    volume.hidden = true;
    volume.textContent = "";
  }
  const verify = document.getElementById("modal-verify");
  if (item.verification) {
    verify.hidden = false;
    verify.textContent = item.verification;
  } else {
    verify.hidden = true;
    verify.textContent = "";
  }
  document.getElementById("modal-wa").href = waLink(item);
  document.getElementById("modal-reel").href = item.reel;
  modal.hidden = false;
  document.body.style.overflow = "hidden";
  modal.querySelector(".modal-back")?.focus();
  if (location.hash !== `#${item.id}`) {
    history.pushState({ queenProduct: item.id }, "", `#${item.id}`);
    pushedProduct = true;
  } else if (!history.state || history.state.queenProduct !== item.id) {
    history.replaceState({ queenProduct: item.id }, "", `#${item.id}`);
  }
}

function hideModal() {
  const modal = document.getElementById("product-modal");
  modal.hidden = true;
  document.body.style.overflow = "";
}

function returnToCatalog(productId) {
  history.replaceState(null, "", "#catalog");
  const card = productId ? document.querySelector(`[data-id="${CSS.escape(productId)}"]`) : null;
  if (card) card.scrollIntoView({ block: "center" });
  else document.getElementById("catalog")?.scrollIntoView({ block: "start" });
}

function closeModal() {
  const modal = document.getElementById("product-modal");
  if (modal.hidden) return;
  const productId = history.state && history.state.queenProduct;
  hideModal();
  if (pushedProduct) {
    pushedProduct = false;
    history.back();
    return;
  }
  returnToCatalog(productId);
}

function bindUi() {
  document.getElementById("search").addEventListener("input", (event) => {
    state.query = event.target.value;
    renderGrid();
  });
  document.getElementById("brand-filter").addEventListener("change", (event) => {
    state.brand = event.target.value;
    renderGrid();
  });
  document.getElementById("quality-filter").addEventListener("change", (event) => {
    state.quality = event.target.value;
    renderQuality();
    renderGrid();
  });
  document.getElementById("quality-filters").addEventListener("click", (event) => {
    const btn = event.target.closest("[data-quality]");
    if (!btn) return;
    state.quality = btn.dataset.quality;
    renderQuality();
    renderGrid();
  });
  document.getElementById("mood-filters").addEventListener("click", (event) => {
    const btn = event.target.closest("[data-mood]");
    if (!btn) return;
    state.mood = state.mood === btn.dataset.mood ? "" : btn.dataset.mood;
    renderMoods();
    renderGrid();
  });
  document.getElementById("reset-filters").addEventListener("click", () => {
    state.query = "";
    state.brand = "";
    state.mood = "";
    state.quality = "";
    document.getElementById("search").value = "";
    document.getElementById("brand-filter").value = "";
    renderQuality();
    renderMoods();
    renderGrid();
  });
  document.getElementById("product-grid").addEventListener("click", (event) => {
    const back = event.target.closest(".card-back");
    if (back) {
      event.preventDefault();
      document.getElementById("catalog")?.scrollIntoView({ block: "start" });
      history.replaceState(null, "", "#catalog");
      return;
    }
    const opener = event.target.closest("[data-open]");
    if (opener) openModal(opener.dataset.open);
  });
  document.getElementById("product-modal").addEventListener("click", (event) => {
    if (event.target.closest("[data-close-modal]")) closeModal();
  });
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") closeModal();
  });
  window.addEventListener("popstate", () => {
    pushedProduct = false;
    const hash = decodeURIComponent(location.hash.replace("#", ""));
    if (hash && state.items.some((item) => item.id === hash)) {
      openModal(hash);
      return;
    }
    hideModal();
  });

  const toggle = document.querySelector(".menu-toggle");
  const mobile = document.getElementById("mobile-nav");
  toggle.addEventListener("click", () => {
    const open = mobile.classList.toggle("is-open");
    mobile.hidden = !open;
    toggle.setAttribute("aria-expanded", String(open));
  });
  mobile.addEventListener("click", () => {
    closeMobileNav();
  });
}

async function init() {
  const response = await fetch("assets/data/catalog.json?v=20270101c");
  const data = await response.json();
  state.items = data.items;
  document.getElementById("hero-count").textContent = String(state.items.length);
  renderBrands(state.items);
  renderQuality();
  renderMoods();
  bindUi();
  renderGrid();
  const hash = decodeURIComponent(location.hash.replace("#", ""));
  if (hash && state.items.some((item) => item.id === hash)) openModal(hash);
}

init();
