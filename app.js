const navButtons = document.querySelectorAll(".nav-btn");
const tabs = document.querySelectorAll(".tab");

navButtons.forEach((btn) => {
  btn.addEventListener("click", () => {
    const target = btn.dataset.tab;

    navButtons.forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");

    tabs.forEach((tab) => {
      tab.classList.toggle("active", tab.id === `tab-${target}`);
    });
  });
});

const WATCHLIST_KEY = "watchlist_items";
const MEMO_KEY = "memo_notes";
const CHECKLIST_KEY = "checklist_items";
const CUSTOMER_KEY = "customers";

function renderDateAndGreeting() {
  const now = new Date();
  const days = ["일", "월", "화", "수", "목", "금", "토"];
  const dateText = `${now.getFullYear()}년 ${now.getMonth() + 1}월 ${now.getDate()}일 (${days[now.getDay()]})`;

  const hour = now.getHours();
  let greetingText = "안녕하세요!";
  if (hour < 12) greetingText = "좋은 아침입니다!";
  else if (hour < 18) greetingText = "활기찬 오후 보내세요!";
  else greetingText = "오늘 하루도 수고하셨습니다!";

  document.getElementById("today-date").textContent = dateText;
  document.getElementById("greeting").textContent = greetingText;
}

function loadItems(key) {
  const raw = localStorage.getItem(key);
  return raw ? JSON.parse(raw) : [];
}

function saveItems(key, items) {
  localStorage.setItem(key, JSON.stringify(items));
}

const watchlistForm = document.getElementById("watchlist-form");
const watchlistInput = document.getElementById("watchlist-input");
const watchlistListEl = document.getElementById("watchlist-list");

const STOCK_TICKER_MAP = {
  "삼성전자": "005930.KS",
  "sk하이닉스": "000660.KS",
  "네이버": "035420.KS",
  "naver": "035420.KS",
  "카카오": "035720.KS",
  "카카오뱅크": "323410.KS",
  "현대차": "005380.KS",
  "기아": "000270.KS",
  "lg에너지솔루션": "373220.KS",
  "삼성바이오로직스": "207940.KS",
  "셀트리온": "068270.KS",
  "posco홀딩스": "005490.KS",
  "포스코": "005490.KS",
  "현대모비스": "012330.KS",
  "lg화학": "051910.KS",
  "삼성sdi": "006400.KS",
  "kb금융": "105560.KS",
  "신한지주": "055550.KS",
  "sk이노베이션": "096770.KS",
  "삼성물산": "028260.KS",
};

function getTicker(name) {
  return STOCK_TICKER_MAP[name.trim().toLowerCase()] || null;
}

function getStockLink(name) {
  const trimmed = name.trim();
  const ticker = getTicker(trimmed);
  if (ticker) {
    return `https://finance.yahoo.com/quote/${ticker}`;
  }
  return `https://finance.yahoo.com/lookup?s=${encodeURIComponent(trimmed)}`;
}

const STOCK_API_KEY = "stock_api_key";
const stockApiKeyInput = document.getElementById("stock-api-key-input");

function loadSavedApiKey() {
  const saved = localStorage.getItem(STOCK_API_KEY);
  if (saved) stockApiKeyInput.value = saved;
}

stockApiKeyInput.addEventListener("input", () => {
  localStorage.setItem(STOCK_API_KEY, stockApiKeyInput.value.trim());
});

async function fetchPrice(ticker, priceInfoEl) {
  const apiKey = stockApiKeyInput.value.trim();
  if (!apiKey) {
    priceInfoEl.innerHTML = '<span class="price-error">API 키를 먼저 입력하세요.</span>';
    return;
  }

  priceInfoEl.textContent = "조회 중...";

  try {
    const res = await fetch(
      `https://www.alphavantage.co/query?function=GLOBAL_QUOTE&symbol=${encodeURIComponent(ticker)}&apikey=${encodeURIComponent(apiKey)}`
    );
    const data = await res.json();
    const quote = data["Global Quote"];

    if (data["Note"] || data["Information"]) {
      priceInfoEl.innerHTML = '<span class="price-error">API 호출 한도를 초과했습니다. 잠시 후 다시 시도해주세요.</span>';
      return;
    }

    if (!quote || !quote["05. price"]) {
      priceInfoEl.innerHTML = '<span class="price-error">시세를 가져올 수 없습니다.</span>';
      return;
    }

    const price = parseFloat(quote["05. price"]).toFixed(2);
    const change = parseFloat(quote["09. change"]).toFixed(2);
    const changePercent = quote["10. change percent"];
    const isUp = parseFloat(change) >= 0;

    priceInfoEl.innerHTML = `
      <span class="${isUp ? "price-up" : "price-down"}">
        ${price} (${isUp ? "+" : ""}${change}, ${changePercent})
      </span>
    `;
  } catch (err) {
    priceInfoEl.innerHTML = '<span class="price-error">조회 중 오류가 발생했습니다.</span>';
  }
}

function renderWatchlist() {
  const items = loadItems(WATCHLIST_KEY);
  watchlistListEl.innerHTML = "";

  if (items.length === 0) {
    watchlistListEl.innerHTML = '<li class="empty-message">등록된 관심종목이 없습니다.</li>';
    return;
  }

  items.forEach((item) => {
    const li = document.createElement("li");

    const topRow = document.createElement("div");
    topRow.className = "card-top-row";

    const nameSpan = document.createElement("span");
    nameSpan.className = "stock-name";
    nameSpan.textContent = item.name;

    const priceLink = document.createElement("a");
    priceLink.className = "price-check-btn";
    priceLink.textContent = "주가조회";
    priceLink.href = getStockLink(item.name);
    priceLink.target = "_blank";
    priceLink.rel = "noopener";

    const deleteBtn = document.createElement("button");
    deleteBtn.className = "watchlist-delete-btn";
    deleteBtn.textContent = "✕";
    deleteBtn.addEventListener("click", () => {
      const updated = loadItems(WATCHLIST_KEY).filter((i) => i.id !== item.id);
      saveItems(WATCHLIST_KEY, updated);
      renderWatchlist();
    });

    const actions = document.createElement("div");
    actions.className = "card-actions";
    actions.appendChild(priceLink);
    actions.appendChild(deleteBtn);

    topRow.appendChild(nameSpan);
    topRow.appendChild(actions);

    const priceInfo = document.createElement("div");
    priceInfo.className = "price-info";

    const ticker = getTicker(item.name);
    if (ticker) {
      const updateBtn = document.createElement("button");
      updateBtn.type = "button";
      updateBtn.className = "update-price-btn";
      updateBtn.textContent = "업데이트";
      updateBtn.addEventListener("click", () => fetchPrice(ticker, priceInfo));

      const actionRow = document.createElement("div");
      actionRow.className = "card-actions";
      actionRow.appendChild(priceInfo);
      actionRow.appendChild(updateBtn);

      li.appendChild(topRow);
      li.appendChild(actionRow);
    } else {
      priceInfo.innerHTML = '<span class="price-error">지원되지 않는 종목입니다. "주가조회" 링크를 이용하세요.</span>';
      li.appendChild(topRow);
      li.appendChild(priceInfo);
    }

    watchlistListEl.appendChild(li);
  });
}

watchlistForm.addEventListener("submit", (e) => {
  e.preventDefault();
  const name = watchlistInput.value.trim();
  if (!name) return;

  const items = loadItems(WATCHLIST_KEY);
  items.push({ id: Date.now().toString(), name });
  saveItems(WATCHLIST_KEY, items);

  watchlistForm.reset();
  renderWatchlist();
});

const memoNotesListEl = document.getElementById("memo-notes-list");
const memoInputEl = document.getElementById("memo-input");
const memoSaveBtn = document.getElementById("memo-save-btn");

function renderMemos() {
  const notes = loadItems(MEMO_KEY);
  memoNotesListEl.innerHTML = "";

  notes.forEach((note) => {
    const noteEl = document.createElement("div");
    noteEl.className = "memo-note";
    noteEl.textContent = note.text;

    const deleteBtn = document.createElement("button");
    deleteBtn.className = "memo-delete";
    deleteBtn.textContent = "✕";
    deleteBtn.addEventListener("click", () => {
      const updated = loadItems(MEMO_KEY).filter((n) => n.id !== note.id);
      saveItems(MEMO_KEY, updated);
      renderMemos();
    });

    noteEl.appendChild(deleteBtn);
    memoNotesListEl.appendChild(noteEl);
  });
}

memoSaveBtn.addEventListener("click", () => {
  const text = memoInputEl.value.trim();
  if (!text) return;

  const notes = loadItems(MEMO_KEY);
  notes.push({ id: Date.now().toString(), text });
  saveItems(MEMO_KEY, notes);

  memoInputEl.value = "";
  renderMemos();
});

const checklistForm = document.getElementById("checklist-form");
const checklistInput = document.getElementById("checklist-input");
const checklistListEl = document.getElementById("checklist-list");

function renderChecklist() {
  const items = loadItems(CHECKLIST_KEY);
  checklistListEl.innerHTML = "";

  if (items.length === 0) {
    checklistListEl.innerHTML = '<li class="empty-message">할 일이 없습니다.</li>';
    return;
  }

  items.forEach((item) => {
    const li = document.createElement("li");
    li.className = item.done ? "done" : "";

    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkbox.checked = item.done;
    checkbox.addEventListener("change", () => {
      const updated = loadItems(CHECKLIST_KEY).map((i) =>
        i.id === item.id ? { ...i, done: checkbox.checked } : i
      );
      saveItems(CHECKLIST_KEY, updated);
      renderChecklist();
    });

    const textSpan = document.createElement("span");
    textSpan.className = "task-text";
    textSpan.textContent = item.text;

    const deleteBtn = document.createElement("button");
    deleteBtn.className = "delete-btn";
    deleteBtn.textContent = "삭제";
    deleteBtn.addEventListener("click", () => {
      const updated = loadItems(CHECKLIST_KEY).filter((i) => i.id !== item.id);
      saveItems(CHECKLIST_KEY, updated);
      renderChecklist();
    });

    li.appendChild(checkbox);
    li.appendChild(textSpan);
    li.appendChild(deleteBtn);
    checklistListEl.appendChild(li);
  });
}

checklistForm.addEventListener("submit", (e) => {
  e.preventDefault();
  const text = checklistInput.value.trim();
  if (!text) return;

  const items = loadItems(CHECKLIST_KEY);
  items.push({ id: Date.now().toString(), text, done: false });
  saveItems(CHECKLIST_KEY, items);

  checklistForm.reset();
  renderChecklist();
});

const customerForm = document.getElementById("customer-form");
const customerNameInput = document.getElementById("customer-name");
const customerBirthdayInput = document.getElementById("customer-birthday");
const customerPhoneInput = document.getElementById("customer-phone");
const customerAumInput = document.getElementById("customer-aum");
const customerMemoInput = document.getElementById("customer-memo");
const customerListEl = document.getElementById("customer-list");
const customerSummaryEl = document.getElementById("customer-summary");

function daysUntilBirthday(birthday) {
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const bday = new Date(birthday);
  const nextBirthday = new Date(today.getFullYear(), bday.getMonth(), bday.getDate());
  if (nextBirthday < today) {
    nextBirthday.setFullYear(today.getFullYear() + 1);
  }

  return Math.round((nextBirthday - today) / (1000 * 60 * 60 * 24));
}

function formatBirthday(birthday) {
  const bday = new Date(birthday);
  return `${bday.getMonth() + 1}월 ${bday.getDate()}일`;
}

function renderCustomers() {
  const customers = loadItems(CUSTOMER_KEY);
  customerListEl.innerHTML = "";

  const totalAum = customers.reduce((sum, c) => sum + (Number(c.aum) || 0), 0);
  customerSummaryEl.textContent = `총 고객 수: ${customers.length}명 / 총 관리자산: ${totalAum}억원`;

  if (customers.length === 0) {
    customerListEl.innerHTML = '<li class="empty-message">등록된 고객이 없습니다.</li>';
    return;
  }

  const sorted = customers
    .map((c) => ({ ...c, dday: daysUntilBirthday(c.birthday) }))
    .sort((a, b) => a.dday - b.dday);

  sorted.forEach((customer) => {
    const li = document.createElement("li");
    const isSoon = customer.dday <= 7;
    li.className = isSoon ? "birthday-soon" : "";

    const top = document.createElement("div");
    top.className = "customer-card-top";

    const nameSpan = document.createElement("span");
    nameSpan.className = "customer-name";
    nameSpan.textContent = customer.name;

    const badge = document.createElement("span");
    badge.className = "birthday-badge";
    if (isSoon) {
      badge.textContent = customer.dday === 0 ? "🎂 오늘 생일" : `🎂 D-${customer.dday}`;
    }

    top.appendChild(nameSpan);
    top.appendChild(badge);

    const birthdayLine = document.createElement("p");
    birthdayLine.className = "customer-detail";
    birthdayLine.textContent = `생일: ${formatBirthday(customer.birthday)}`;

    const phoneLine = document.createElement("p");
    phoneLine.className = "customer-detail";
    phoneLine.textContent = `연락처: ${customer.phone || "-"}`;

    const aumLine = document.createElement("p");
    aumLine.className = "customer-detail";
    aumLine.textContent = `관리자산: ${Number(customer.aum) || 0}억원`;

    const deleteBtn = document.createElement("button");
    deleteBtn.className = "delete-btn";
    deleteBtn.textContent = "삭제";
    deleteBtn.addEventListener("click", () => {
      const updated = loadItems(CUSTOMER_KEY).filter((c) => c.id !== customer.id);
      saveItems(CUSTOMER_KEY, updated);
      renderCustomers();
    });

    li.appendChild(top);
    li.appendChild(birthdayLine);
    li.appendChild(phoneLine);
    li.appendChild(aumLine);

    if (customer.memo) {
      const memoLine = document.createElement("p");
      memoLine.className = "customer-memo";
      memoLine.textContent = `메모: ${customer.memo}`;
      li.appendChild(memoLine);
    }

    li.appendChild(deleteBtn);
    customerListEl.appendChild(li);
  });
}

customerForm.addEventListener("submit", (e) => {
  e.preventDefault();

  const customer = {
    id: Date.now().toString(),
    name: customerNameInput.value.trim(),
    birthday: customerBirthdayInput.value,
    phone: customerPhoneInput.value.trim(),
    aum: customerAumInput.value ? Number(customerAumInput.value) : 0,
    memo: customerMemoInput.value.trim(),
  };

  const customers = loadItems(CUSTOMER_KEY);
  customers.push(customer);
  saveItems(CUSTOMER_KEY, customers);

  customerForm.reset();
  renderCustomers();
});

renderDateAndGreeting();
loadSavedApiKey();
renderWatchlist();
renderMemos();
renderChecklist();
renderCustomers();
