const navButtons = document.querySelectorAll(".nav-btn");
const tabs = document.querySelectorAll(".tab");

function switchTab(target) {
  navButtons.forEach((b) => b.classList.toggle("active", b.dataset.tab === target));
  tabs.forEach((tab) => {
    tab.classList.toggle("active", tab.id === `tab-${target}`);
  });
}

navButtons.forEach((btn) => {
  btn.addEventListener("click", () => switchTab(btn.dataset.tab));
});

const SUPABASE_URL = "https://wyteazjxtymekwgxygkm.supabase.co";
const SUPABASE_ANON_KEY =
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Ind5dGVhemp4dHltZWt3Z3h5Z2ttIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODY0ODM3MTksImV4cCI6MjEwMjA1OTcxOX0.S28wh-fWb92zaJ95baHwTloBB24ttBUQ1ejJjy-EEMc";
const supabaseClient = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
const STOCK_QUOTE_FUNCTION_URL = `${SUPABASE_URL}/functions/v1/stock-quote`;
const STOCK_SEARCH_FUNCTION_URL = `${SUPABASE_URL}/functions/v1/stock-search`;

const MEMO_KEY = "memo_notes";
const CHECKLIST_KEY = "checklist_items";
const CUSTOMER_KEY = "customers";
const CONSULTATION_KEY = "consultation_logs";

const RISK_PROFILES = ["안정형", "안정추구형", "위험중립형", "적극투자형", "공격투자형"];

const INVESTMENT_PRODUCTS = [
  { name: "MMF (머니마켓펀드)", category: "단기금융상품", riskLevel: 1 },
  { name: "국채/우량채권형 펀드", category: "채권형", riskLevel: 1 },
  { name: "일반 채권형 펀드", category: "채권형", riskLevel: 2 },
  { name: "채권혼합형 펀드", category: "혼합형", riskLevel: 2 },
  { name: "주식혼합형 펀드", category: "혼합형", riskLevel: 3 },
  { name: "커버드콜 ETF", category: "ETF", riskLevel: 3 },
  { name: "국내 대형주 주식형 펀드", category: "주식형", riskLevel: 3 },
  { name: "국내 중소형주 주식형 펀드", category: "주식형", riskLevel: 4 },
  { name: "해외 주식형 펀드", category: "주식형", riskLevel: 4 },
  { name: "ELS (주가연계증권)", category: "파생결합증권", riskLevel: 4 },
  { name: "레버리지/인버스 ETF", category: "ETF", riskLevel: 5 },
  { name: "신흥국 주식형 펀드", category: "주식형", riskLevel: 5 },
  { name: "DLS/DLB (파생결합증권)", category: "파생결합증권", riskLevel: 5 },
];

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

function renderTodayAgenda() {
  const now = new Date();
  const todayKey = formatDateKey(now.getFullYear(), now.getMonth(), now.getDate());
  const todos = loadChecklistData()[todayKey] || [];
  const incomplete = todos.filter((t) => !t.done).length;

  document.getElementById("today-agenda").textContent =
    incomplete > 0 ? `중요 일정이 ${incomplete}건 있습니다.` : "오늘 예정된 중요 일정이 없습니다.";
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
const watchlistRefreshAllBtn = document.getElementById("watchlist-refresh-all-btn");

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

function getStockLink(name, ticker) {
  if (ticker) {
    return `https://finance.yahoo.com/quote/${ticker}`;
  }
  return `https://finance.yahoo.com/lookup?s=${encodeURIComponent(name.trim())}`;
}

async function fetchPrice(ticker, priceInfoEl) {
  priceInfoEl.textContent = "조회 중...";

  try {
    const res = await fetch(`${STOCK_QUOTE_FUNCTION_URL}?symbol=${encodeURIComponent(ticker)}`, {
      headers: {
        Authorization: `Bearer ${SUPABASE_ANON_KEY}`,
        apikey: SUPABASE_ANON_KEY,
      },
    });
    const quote = await res.json();

    if (!res.ok || typeof quote.price !== "number") {
      priceInfoEl.innerHTML = '<span class="price-error">시세를 가져올 수 없습니다.</span>';
      return;
    }

    const isUp = quote.change >= 0;
    const isKrw = quote.currency === "KRW";
    const isUsd = quote.currency === "USD";
    const price = isKrw ? Math.round(quote.price).toLocaleString() : quote.price.toFixed(2);
    const change = isKrw ? Math.round(quote.change).toLocaleString() : quote.change.toFixed(2);
    const changePercent = quote.changePercent.toFixed(2);

    const formatWithCurrency = (value) => {
      if (isKrw) return `${value}원`;
      if (isUsd) return `$${value}`;
      return `${value} ${quote.currency}`;
    };

    priceInfoEl.innerHTML = `
      <span class="${isUp ? "price-up" : "price-down"}">
        ${formatWithCurrency(price)} (${isUp ? "+" : ""}${formatWithCurrency(change)}, ${isUp ? "+" : ""}${changePercent}%)
      </span>
    `;
  } catch (err) {
    priceInfoEl.innerHTML = '<span class="price-error">조회 중 오류가 발생했습니다.</span>';
  }
}

async function renderWatchlist() {
  const { data: items, error } = await supabaseClient
    .from("watchlist")
    .select("id, name, ticker")
    .order("created_at", { ascending: true });

  watchlistListEl.innerHTML = "";

  if (error) {
    watchlistListEl.innerHTML = '<li class="empty-message">관심종목을 불러오지 못했습니다.</li>';
    return;
  }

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

    const ticker = item.ticker || getTicker(item.name);

    if (ticker) {
      const tickerSpan = document.createElement("span");
      tickerSpan.className = "stock-ticker";
      tickerSpan.textContent = ticker;
      nameSpan.appendChild(tickerSpan);
    }

    const priceLink = document.createElement("a");
    priceLink.className = "price-check-btn";
    priceLink.textContent = "차트조회";
    priceLink.href = getStockLink(item.name, ticker);
    priceLink.target = "_blank";
    priceLink.rel = "noopener";

    const deleteBtn = document.createElement("button");
    deleteBtn.className = "watchlist-delete-btn";
    deleteBtn.textContent = "✕";
    deleteBtn.addEventListener("click", async () => {
      await supabaseClient.from("watchlist").delete().eq("id", item.id);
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

    li.appendChild(topRow);

    if (ticker) {
      li.appendChild(priceInfo);
      watchlistListEl.appendChild(li);

      fetchPrice(ticker, priceInfo);
    } else {
      priceInfo.innerHTML = '<span class="price-error">시세 조회가 불가한 종목입니다. 위 "티커 조회"로 찾아서 추가하면 시세 확인이 가능합니다.</span>';
      li.appendChild(priceInfo);
      watchlistListEl.appendChild(li);
    }
  });
}

watchlistRefreshAllBtn.addEventListener("click", () => {
  renderWatchlist();
});

watchlistForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  const name = watchlistInput.value.trim();
  if (!name) return;

  await supabaseClient.from("watchlist").insert({ name });

  watchlistForm.reset();
  renderWatchlist();
});

const tickerSearchForm = document.getElementById("ticker-search-form");
const tickerSearchInput = document.getElementById("ticker-search-input");
const tickerSearchResultsEl = document.getElementById("ticker-search-results");

async function searchTicker(query) {
  tickerSearchResultsEl.innerHTML = '<li class="empty-message">조회 중...</li>';

  try {
    const res = await fetch(`${STOCK_SEARCH_FUNCTION_URL}?q=${encodeURIComponent(query)}`, {
      headers: {
        Authorization: `Bearer ${SUPABASE_ANON_KEY}`,
        apikey: SUPABASE_ANON_KEY,
      },
    });
    const data = await res.json();

    if (!res.ok || !Array.isArray(data.results)) {
      tickerSearchResultsEl.innerHTML = '<li class="empty-message">티커를 조회할 수 없습니다. 영문 회사명으로 다시 시도해보세요.</li>';
      return;
    }

    if (data.results.length === 0) {
      tickerSearchResultsEl.innerHTML = '<li class="empty-message">검색 결과가 없습니다.</li>';
      return;
    }

    tickerSearchResultsEl.innerHTML = "";
    data.results.forEach((result) => {
      const li = document.createElement("li");
      li.className = "ticker-search-item";

      const infoSpan = document.createElement("span");
      infoSpan.className = "ticker-search-info";
      infoSpan.textContent = `${result.name} (${result.symbol}${result.exchange ? ", " + result.exchange : ""})`;

      const addBtn = document.createElement("button");
      addBtn.type = "button";
      addBtn.textContent = "추가";
      addBtn.addEventListener("click", async () => {
        await supabaseClient.from("watchlist").insert({ name: result.name, ticker: result.symbol });
        tickerSearchForm.reset();
        tickerSearchResultsEl.innerHTML = "";
        renderWatchlist();
      });

      li.appendChild(infoSpan);
      li.appendChild(addBtn);
      tickerSearchResultsEl.appendChild(li);
    });
  } catch (err) {
    tickerSearchResultsEl.innerHTML = '<li class="empty-message">조회 중 오류가 발생했습니다.</li>';
  }
}

tickerSearchForm.addEventListener("submit", (e) => {
  e.preventDefault();
  const query = tickerSearchInput.value.trim();
  if (!query) return;
  searchTicker(query);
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

const calendarGridEl = document.getElementById("calendar-grid");
const calendarMonthLabelEl = document.getElementById("calendar-month-label");
const calendarPrevBtn = document.getElementById("calendar-prev-btn");
const calendarNextBtn = document.getElementById("calendar-next-btn");
const todoModalOverlay = document.getElementById("todo-modal-overlay");
const todoModalDateLabelEl = document.getElementById("todo-modal-date-label");
const todoModalForm = document.getElementById("todo-modal-form");
const todoModalInput = document.getElementById("todo-modal-input");
const todoModalCloseBtn = document.getElementById("todo-modal-close-btn");

const todayForCalendar = new Date();
let calendarYear = todayForCalendar.getFullYear();
let calendarMonth = todayForCalendar.getMonth();
let modalDateKey = null;

function pad2(n) {
  return String(n).padStart(2, "0");
}

function formatDateKey(year, month, day) {
  return `${year}-${pad2(month + 1)}-${pad2(day)}`;
}

function formatDateLabel(dateKey) {
  const [year, month, day] = dateKey.split("-").map(Number);
  const days = ["일", "월", "화", "수", "목", "금", "토"];
  const dow = new Date(year, month - 1, day).getDay();
  return `${year}년 ${month}월 ${day}일 (${days[dow]})`;
}

function loadChecklistData() {
  const raw = localStorage.getItem(CHECKLIST_KEY);
  if (!raw) return {};
  const parsed = JSON.parse(raw);
  return parsed && typeof parsed === "object" && !Array.isArray(parsed) ? parsed : {};
}

function saveChecklistData(data) {
  localStorage.setItem(CHECKLIST_KEY, JSON.stringify(data));
}

function openTodoModal(dateKey) {
  modalDateKey = dateKey;
  todoModalDateLabelEl.textContent = formatDateLabel(dateKey);
  todoModalInput.value = "";
  todoModalOverlay.classList.remove("hidden");
  todoModalInput.focus();
}

function closeTodoModal() {
  todoModalOverlay.classList.add("hidden");
  modalDateKey = null;
}

function getBirthdayCustomers(month, day) {
  return loadItems(CUSTOMER_KEY).filter((c) => {
    if (!c.birthday) return false;
    const bday = new Date(c.birthday);
    return bday.getMonth() + 1 === month && bday.getDate() === day;
  });
}

function renderCalendar() {
  calendarMonthLabelEl.textContent = `${calendarYear}년 ${calendarMonth + 1}월`;
  calendarGridEl.innerHTML = "";
  renderTodayAgenda();

  const data = loadChecklistData();
  const firstDay = new Date(calendarYear, calendarMonth, 1).getDay();
  const daysInMonth = new Date(calendarYear, calendarMonth + 1, 0).getDate();
  const todayKey = formatDateKey(todayForCalendar.getFullYear(), todayForCalendar.getMonth(), todayForCalendar.getDate());

  for (let i = 0; i < firstDay; i++) {
    const blank = document.createElement("div");
    blank.className = "calendar-day calendar-day-empty";
    calendarGridEl.appendChild(blank);
  }

  for (let day = 1; day <= daysInMonth; day++) {
    const dateKey = formatDateKey(calendarYear, calendarMonth, day);
    const dayEl = document.createElement("div");
    dayEl.className = "calendar-day";
    if (dateKey === todayKey) dayEl.classList.add("today");

    const headerEl = document.createElement("div");
    headerEl.className = "calendar-day-header";

    const numberEl = document.createElement("span");
    numberEl.className = "calendar-day-number";
    numberEl.textContent = day;

    const addBtn = document.createElement("button");
    addBtn.type = "button";
    addBtn.className = "calendar-add-btn";
    addBtn.textContent = "+";
    addBtn.setAttribute("aria-label", "일정 추가");
    addBtn.addEventListener("click", () => openTodoModal(dateKey));

    headerEl.appendChild(numberEl);
    headerEl.appendChild(addBtn);
    dayEl.appendChild(headerEl);

    const todosEl = document.createElement("ul");
    todosEl.className = "calendar-day-todos";

    const birthdays = getBirthdayCustomers(calendarMonth + 1, day);
    birthdays.forEach((customer) => {
      const li = document.createElement("li");
      li.className = "calendar-birthday-item";
      li.textContent = `🎂 ${customer.name}`;
      todosEl.appendChild(li);
    });

    const todos = data[dateKey] || [];
    todos.forEach((item) => {
      const li = document.createElement("li");
      li.className = `calendar-todo-item${item.done ? " done" : ""}`;

      const checkbox = document.createElement("input");
      checkbox.type = "checkbox";
      checkbox.checked = item.done;
      checkbox.addEventListener("change", () => {
        const current = loadChecklistData();
        current[dateKey] = (current[dateKey] || []).map((i) =>
          i.id === item.id ? { ...i, done: checkbox.checked } : i
        );
        saveChecklistData(current);
        renderCalendar();
      });

      const textSpan = document.createElement("span");
      textSpan.className = "calendar-todo-text";
      textSpan.textContent = item.text;

      const deleteBtn = document.createElement("button");
      deleteBtn.type = "button";
      deleteBtn.className = "calendar-todo-delete";
      deleteBtn.textContent = "✕";
      deleteBtn.setAttribute("aria-label", "삭제");
      deleteBtn.addEventListener("click", () => {
        const current = loadChecklistData();
        current[dateKey] = (current[dateKey] || []).filter((i) => i.id !== item.id);
        saveChecklistData(current);
        renderCalendar();
      });

      li.appendChild(checkbox);
      li.appendChild(textSpan);
      li.appendChild(deleteBtn);
      todosEl.appendChild(li);
    });

    dayEl.appendChild(todosEl);
    calendarGridEl.appendChild(dayEl);
  }
}

todoModalForm.addEventListener("submit", (e) => {
  e.preventDefault();
  const text = todoModalInput.value.trim();
  if (!text || !modalDateKey) return;

  const data = loadChecklistData();
  const items = data[modalDateKey] || [];
  items.push({ id: Date.now().toString(), text, done: false });
  data[modalDateKey] = items;
  saveChecklistData(data);

  closeTodoModal();
  renderCalendar();
});

todoModalCloseBtn.addEventListener("click", closeTodoModal);

todoModalOverlay.addEventListener("click", (e) => {
  if (e.target === todoModalOverlay) closeTodoModal();
});

document.addEventListener("keydown", (e) => {
  if (e.key !== "Escape") return;
  if (!todoModalOverlay.classList.contains("hidden")) closeTodoModal();
  if (!birthdayModalOverlay.classList.contains("hidden")) closeBirthdayModal();
});

calendarPrevBtn.addEventListener("click", () => {
  calendarMonth -= 1;
  if (calendarMonth < 0) {
    calendarMonth = 11;
    calendarYear -= 1;
  }
  renderCalendar();
});

calendarNextBtn.addEventListener("click", () => {
  calendarMonth += 1;
  if (calendarMonth > 11) {
    calendarMonth = 0;
    calendarYear += 1;
  }
  renderCalendar();
});

const customerForm = document.getElementById("customer-form");
const customerNameInput = document.getElementById("customer-name");
const customerBirthdayInput = document.getElementById("customer-birthday");
const customerBirthdayDisplay = document.getElementById("customer-birthday-display");
const birthdayPickerBtn = document.getElementById("birthday-picker-btn");
const customerPhoneInput = document.getElementById("customer-phone");
const customerOccupationInput = document.getElementById("customer-occupation");
const customerAumInput = document.getElementById("customer-aum");
const customerRiskProfileInput = document.getElementById("customer-risk-profile");
const customerMemoInput = document.getElementById("customer-memo");
const customerListEl = document.getElementById("customer-list");
const customerSummaryEl = document.getElementById("customer-summary");
const customerSearchInput = document.getElementById("customer-search-input");
const customerSearchResultsEl = document.getElementById("customer-search-results");

const birthdayModalOverlay = document.getElementById("birthday-modal-overlay");
const birthdayModalCloseBtn = document.getElementById("birthday-modal-close-btn");
const birthdayStepYear = document.getElementById("birthday-step-year");
const birthdayStepMonth = document.getElementById("birthday-step-month");
const birthdayStepDay = document.getElementById("birthday-step-day");
const birthdayYearGrid = document.getElementById("birthday-year-grid");
const birthdayMonthGrid = document.getElementById("birthday-month-grid");
const birthdayDayGrid = document.getElementById("birthday-day-grid");
const birthdayYearLabel = document.getElementById("birthday-year-label");
const birthdayYearMonthLabel = document.getElementById("birthday-yearmonth-label");

let birthdayPickYear = null;
let birthdayPickMonth = null;

function yymmddToIso(yymmdd) {
  if (!/^\d{6}$/.test(yymmdd)) return null;
  const yy = Number(yymmdd.slice(0, 2));
  const mm = Number(yymmdd.slice(2, 4));
  const dd = Number(yymmdd.slice(4, 6));
  const currentYY = new Date().getFullYear() % 100;
  const year = yy <= currentYY ? 2000 + yy : 1900 + yy;

  const date = new Date(year, mm - 1, dd);
  if (date.getFullYear() !== year || date.getMonth() !== mm - 1 || date.getDate() !== dd) return null;
  return `${year}-${pad2(mm)}-${pad2(dd)}`;
}

function isoToYymmdd(iso) {
  const [year, month, day] = iso.split("-");
  return `${year.slice(-2)}${month}${day}`;
}

customerBirthdayDisplay.addEventListener("input", () => {
  customerBirthdayDisplay.value = customerBirthdayDisplay.value.replace(/\D/g, "").slice(0, 6);
  customerBirthdayInput.value = yymmddToIso(customerBirthdayDisplay.value) || "";
});

function showBirthdayStep(step) {
  birthdayStepYear.classList.toggle("hidden", step !== "year");
  birthdayStepMonth.classList.toggle("hidden", step !== "month");
  birthdayStepDay.classList.toggle("hidden", step !== "day");
}

function renderBirthdayYearGrid() {
  const currentYear = new Date().getFullYear();
  birthdayYearGrid.innerHTML = "";

  for (let year = currentYear; year >= currentYear - 100; year--) {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "birthday-option-btn";
    btn.textContent = year;
    btn.addEventListener("click", () => {
      birthdayPickYear = year;
      birthdayYearLabel.textContent = year;
      renderBirthdayMonthGrid();
      showBirthdayStep("month");
    });
    birthdayYearGrid.appendChild(btn);
  }
}

function renderBirthdayMonthGrid() {
  birthdayMonthGrid.innerHTML = "";

  for (let month = 1; month <= 12; month++) {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "birthday-option-btn";
    btn.textContent = `${month}월`;
    btn.addEventListener("click", () => {
      birthdayPickMonth = month;
      birthdayYearMonthLabel.textContent = `${birthdayPickYear}년 ${month}월`;
      renderBirthdayDayGrid();
      showBirthdayStep("day");
    });
    birthdayMonthGrid.appendChild(btn);
  }
}

function renderBirthdayDayGrid() {
  birthdayDayGrid.innerHTML = "";

  const firstDay = new Date(birthdayPickYear, birthdayPickMonth - 1, 1).getDay();
  const daysInMonth = new Date(birthdayPickYear, birthdayPickMonth, 0).getDate();

  for (let i = 0; i < firstDay; i++) {
    const blank = document.createElement("div");
    blank.className = "birthday-day-btn birthday-day-empty";
    birthdayDayGrid.appendChild(blank);
  }

  for (let day = 1; day <= daysInMonth; day++) {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "birthday-day-btn";
    btn.textContent = day;
    btn.addEventListener("click", () => {
      const iso = `${birthdayPickYear}-${pad2(birthdayPickMonth)}-${pad2(day)}`;
      customerBirthdayInput.value = iso;
      customerBirthdayDisplay.value = isoToYymmdd(iso);
      closeBirthdayModal();
    });
    birthdayDayGrid.appendChild(btn);
  }
}

function openBirthdayModal() {
  birthdayPickYear = null;
  birthdayPickMonth = null;
  renderBirthdayYearGrid();
  showBirthdayStep("year");
  birthdayModalOverlay.classList.remove("hidden");
}

function closeBirthdayModal() {
  birthdayModalOverlay.classList.add("hidden");
}

birthdayPickerBtn.addEventListener("click", openBirthdayModal);
birthdayModalCloseBtn.addEventListener("click", closeBirthdayModal);

birthdayModalOverlay.addEventListener("click", (e) => {
  if (e.target === birthdayModalOverlay) closeBirthdayModal();
});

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

function calculateAge(birthday) {
  const today = new Date();
  const bday = new Date(birthday);
  let age = today.getFullYear() - bday.getFullYear();
  const hasHadBirthdayThisYear =
    today.getMonth() > bday.getMonth() ||
    (today.getMonth() === bday.getMonth() && today.getDate() >= bday.getDate());
  if (!hasHadBirthdayThisYear) age -= 1;
  return age;
}

function createConsultationButton(customerId) {
  const btn = document.createElement("button");
  btn.type = "button";
  btn.className = "consultation-start-btn";
  btn.textContent = "상담시작";
  btn.addEventListener("click", () => startConsultation(customerId));
  return btn;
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

    const occupationLine = document.createElement("p");
    occupationLine.className = "customer-detail";
    occupationLine.textContent = `직업: ${customer.occupation || "-"}`;

    const aumLine = document.createElement("p");
    aumLine.className = "customer-detail";
    aumLine.textContent = `관리자산: ${Number(customer.aum) || 0}억원`;

    const riskProfileLine = document.createElement("p");
    riskProfileLine.className = "customer-detail";
    riskProfileLine.textContent = `투자성향: ${customer.riskProfile || "-"}`;

    const deleteBtn = document.createElement("button");
    deleteBtn.className = "delete-btn";
    deleteBtn.textContent = "삭제";
    deleteBtn.addEventListener("click", () => {
      const updated = loadItems(CUSTOMER_KEY).filter((c) => c.id !== customer.id);
      saveItems(CUSTOMER_KEY, updated);
      if (activeConsultationCustomerId === customer.id) {
        activeConsultationCustomerId = null;
        renderConsultationTab();
      }
      renderCustomers();
      renderCalendar();
    });

    li.appendChild(top);
    li.appendChild(birthdayLine);
    li.appendChild(phoneLine);
    li.appendChild(occupationLine);
    li.appendChild(aumLine);
    li.appendChild(riskProfileLine);

    if (customer.memo) {
      const memoLine = document.createElement("p");
      memoLine.className = "customer-memo";
      memoLine.textContent = `메모: ${customer.memo}`;
      li.appendChild(memoLine);
    }

    const ageLine = document.createElement("p");
    ageLine.className = "customer-age";
    ageLine.textContent = `만 ${calculateAge(customer.birthday)}세`;
    li.appendChild(ageLine);

    li.appendChild(deleteBtn);
    customerListEl.appendChild(li);
  });
}

customerForm.addEventListener("submit", (e) => {
  e.preventDefault();

  if (!customerBirthdayInput.value) {
    alert("생일을 올바르게 입력해주세요. (YYMMDD 6자리 입력 또는 달력에서 선택)");
    return;
  }

  const customer = {
    id: Date.now().toString(),
    name: customerNameInput.value.trim(),
    birthday: customerBirthdayInput.value,
    phone: customerPhoneInput.value.trim(),
    occupation: customerOccupationInput.value.trim(),
    aum: customerAumInput.value ? Number(customerAumInput.value) : 0,
    riskProfile: customerRiskProfileInput.value,
    memo: customerMemoInput.value.trim(),
  };

  const customers = loadItems(CUSTOMER_KEY);
  customers.push(customer);
  saveItems(CUSTOMER_KEY, customers);

  customerForm.reset();
  renderCustomers();
  renderCalendar();
});

customerSearchInput.addEventListener("input", () => {
  const query = customerSearchInput.value.trim().toLowerCase();
  customerSearchResultsEl.innerHTML = "";

  if (!query) return;

  const matches = loadItems(CUSTOMER_KEY).filter((c) => c.name.toLowerCase().includes(query));

  if (matches.length === 0) {
    customerSearchResultsEl.innerHTML = '<li class="empty-message">일치하는 고객이 없습니다.</li>';
    return;
  }

  matches.forEach((customer) => {
    const li = document.createElement("li");
    li.className = "customer-search-item";

    const nameSpan = document.createElement("span");
    nameSpan.textContent = customer.name;

    li.appendChild(nameSpan);
    li.appendChild(createConsultationButton(customer.id));
    customerSearchResultsEl.appendChild(li);
  });
});

let activeConsultationCustomerId = null;

const consultationEmptyEl = document.getElementById("consultation-empty");
const consultationContentEl = document.getElementById("consultation-content");
const consultationCustomerNameEl = document.getElementById("consultation-customer-name");
const consultationCustomerMetaEl = document.getElementById("consultation-customer-meta");
const consultationUnsuitableListEl = document.getElementById("consultation-unsuitable-products");
const consultationSuitableListEl = document.getElementById("consultation-suitable-products");
const consultationLogForm = document.getElementById("consultation-log-form");
const consultationLogDateInput = document.getElementById("consultation-log-date");
const consultationLogNoteInput = document.getElementById("consultation-log-note");
const consultationLogListEl = document.getElementById("consultation-log-list");

function loadConsultationLogs() {
  const raw = localStorage.getItem(CONSULTATION_KEY);
  if (!raw) return {};
  const parsed = JSON.parse(raw);
  return parsed && typeof parsed === "object" && !Array.isArray(parsed) ? parsed : {};
}

function saveConsultationLogs(data) {
  localStorage.setItem(CONSULTATION_KEY, JSON.stringify(data));
}

function startConsultation(customerId) {
  activeConsultationCustomerId = customerId;
  switchTab("consultation");
  renderConsultationTab();
}

function renderProductList(listEl, products, isUnsuitable) {
  listEl.innerHTML = "";

  if (products.length === 0) {
    listEl.innerHTML = '<li class="empty-message">해당하는 상품이 없습니다.</li>';
    return;
  }

  products.forEach((product) => {
    const li = document.createElement("li");
    li.className = `consultation-product-item${isUnsuitable ? " unsuitable" : ""}`;

    const nameSpan = document.createElement("span");
    nameSpan.className = "consultation-product-name";
    nameSpan.textContent = `${product.name} (${product.category})`;

    const badge = document.createElement("span");
    badge.className = "consultation-product-badge";
    badge.textContent = isUnsuitable ? `추천 불가 · 위험등급 ${product.riskLevel}` : `위험등급 ${product.riskLevel}`;

    li.appendChild(nameSpan);
    li.appendChild(badge);
    listEl.appendChild(li);
  });
}

function renderConsultationLogs(customerId) {
  const logs = (loadConsultationLogs()[customerId] || []).slice().sort((a, b) => (a.date < b.date ? 1 : -1));
  consultationLogListEl.innerHTML = "";

  if (logs.length === 0) {
    consultationLogListEl.innerHTML = '<li class="empty-message">등록된 상담 이력이 없습니다.</li>';
    return;
  }

  logs.forEach((log) => {
    const li = document.createElement("li");
    li.className = "consultation-log-item";

    const dateSpan = document.createElement("span");
    dateSpan.className = "consultation-log-date";
    dateSpan.textContent = log.date;

    const noteSpan = document.createElement("span");
    noteSpan.className = "consultation-log-note";
    noteSpan.textContent = log.note;

    const deleteBtn = document.createElement("button");
    deleteBtn.type = "button";
    deleteBtn.className = "delete-btn";
    deleteBtn.textContent = "삭제";
    deleteBtn.addEventListener("click", () => {
      const data = loadConsultationLogs();
      data[customerId] = (data[customerId] || []).filter((l) => l.id !== log.id);
      saveConsultationLogs(data);
      renderConsultationLogs(customerId);
    });

    li.appendChild(dateSpan);
    li.appendChild(noteSpan);
    li.appendChild(deleteBtn);
    consultationLogListEl.appendChild(li);
  });
}

function renderConsultationTab() {
  const customer = activeConsultationCustomerId
    ? loadItems(CUSTOMER_KEY).find((c) => c.id === activeConsultationCustomerId)
    : null;

  if (!customer) {
    activeConsultationCustomerId = null;
    consultationEmptyEl.classList.remove("hidden");
    consultationContentEl.classList.add("hidden");
    return;
  }

  consultationEmptyEl.classList.add("hidden");
  consultationContentEl.classList.remove("hidden");

  consultationCustomerNameEl.textContent = customer.name;
  consultationCustomerMetaEl.textContent = `만 ${calculateAge(customer.birthday)}세 · ${customer.occupation || "직업 미입력"} · 투자성향: ${customer.riskProfile || "미입력"}`;

  const riskLevel = RISK_PROFILES.indexOf(customer.riskProfile) + 1;
  const unsuitable = INVESTMENT_PRODUCTS.filter((p) => p.riskLevel > riskLevel);
  const suitable = INVESTMENT_PRODUCTS.filter((p) => p.riskLevel <= riskLevel);

  renderProductList(consultationUnsuitableListEl, unsuitable, true);
  renderProductList(consultationSuitableListEl, suitable, false);

  const now = new Date();
  consultationLogDateInput.value = formatDateKey(now.getFullYear(), now.getMonth(), now.getDate());
  renderConsultationLogs(customer.id);
}

consultationLogForm.addEventListener("submit", (e) => {
  e.preventDefault();
  if (!activeConsultationCustomerId) return;

  const date = consultationLogDateInput.value;
  const note = consultationLogNoteInput.value.trim();
  if (!date || !note) return;

  const data = loadConsultationLogs();
  const logs = data[activeConsultationCustomerId] || [];
  logs.push({ id: Date.now().toString(), date, note });
  data[activeConsultationCustomerId] = logs;
  saveConsultationLogs(data);

  consultationLogNoteInput.value = "";
  renderConsultationLogs(activeConsultationCustomerId);
});

renderDateAndGreeting();
renderWatchlist();
renderMemos();
renderCalendar();
renderCustomers();
renderConsultationTab();
