const navButtons = document.querySelectorAll(".nav-btn");
const tabs = document.querySelectorAll(".tab");

function switchTab(target) {
  navButtons.forEach((b) => b.classList.toggle("active", b.dataset.tab === target));
  tabs.forEach((tab) => {
    tab.classList.toggle("active", tab.id === `tab-${target}`);
  });

  if (target !== "watchlist") {
    tickerSearchInput.value = "";
    tickerSearchResultsEl.innerHTML = "";
    pendingWatchlistFixId = null;
  }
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

/* ---------- Auth ---------- */

const authScreenEl = document.getElementById("auth-screen");
const appRootEl = document.getElementById("app-root");
const authForm = document.getElementById("auth-form");
const authEmailInput = document.getElementById("auth-email");
const authPasswordInput = document.getElementById("auth-password");
const authMessageEl = document.getElementById("auth-message");
const authToggleBtn = document.getElementById("auth-toggle-btn");
const logoutBtn = document.getElementById("logout-btn");

const signupModalOverlay = document.getElementById("signup-modal-overlay");
const signupModalCloseBtn = document.getElementById("signup-modal-close-btn");
const signupForm = document.getElementById("signup-form");
const signupNameInput = document.getElementById("signup-name");
const signupBranchInput = document.getElementById("signup-branch");
const signupEmailInput = document.getElementById("signup-email");
const signupPasswordInput = document.getElementById("signup-password");
const signupMessageEl = document.getElementById("signup-message");

let appInitialized = false;

function openSignupModal() {
  signupForm.reset();
  signupMessageEl.textContent = "";
  signupModalOverlay.classList.remove("hidden");
  signupEmailInput.focus();
}

function closeSignupModal() {
  signupModalOverlay.classList.add("hidden");
}

authToggleBtn.addEventListener("click", openSignupModal);
signupModalCloseBtn.addEventListener("click", closeSignupModal);

signupModalOverlay.addEventListener("click", (e) => {
  if (e.target === signupModalOverlay) closeSignupModal();
});

const infoModalOverlay = document.getElementById("info-modal-overlay");
const infoModalMessageEl = document.getElementById("info-modal-message");
const infoModalCloseBtn = document.getElementById("info-modal-close-btn");
const infoModalOkBtn = document.getElementById("info-modal-ok-btn");

let infoModalAutoCloseTimer = null;

function showInfoModal(message, autoCloseMs) {
  infoModalMessageEl.textContent = message;
  infoModalOverlay.classList.remove("hidden");

  clearTimeout(infoModalAutoCloseTimer);
  if (autoCloseMs) {
    infoModalAutoCloseTimer = setTimeout(closeInfoModal, autoCloseMs);
  }
}

function closeInfoModal() {
  clearTimeout(infoModalAutoCloseTimer);
  infoModalOverlay.classList.add("hidden");
}

infoModalCloseBtn.addEventListener("click", closeInfoModal);
infoModalOkBtn.addEventListener("click", closeInfoModal);

infoModalOverlay.addEventListener("click", (e) => {
  if (e.target === infoModalOverlay) closeInfoModal();
});

const confirmModalOverlay = document.getElementById("confirm-modal-overlay");
const confirmModalMessageEl = document.getElementById("confirm-modal-message");
const confirmModalOkBtn = document.getElementById("confirm-modal-ok-btn");
const confirmModalCancelBtn = document.getElementById("confirm-modal-cancel-btn");
const confirmModalCloseBtn = document.getElementById("confirm-modal-close-btn");

function showConfirmModal(message, onConfirm) {
  confirmModalMessageEl.textContent = message;
  confirmModalOkBtn.onclick = () => {
    closeConfirmModal();
    onConfirm();
  };
  confirmModalOverlay.classList.remove("hidden");
}

function closeConfirmModal() {
  confirmModalOverlay.classList.add("hidden");
}

confirmModalCancelBtn.addEventListener("click", closeConfirmModal);
confirmModalCloseBtn.addEventListener("click", closeConfirmModal);

confirmModalOverlay.addEventListener("click", (e) => {
  if (e.target === confirmModalOverlay) closeConfirmModal();
});

authForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  authMessageEl.textContent = "";

  const email = authEmailInput.value.trim();
  const password = authPasswordInput.value;

  const { error } = await supabaseClient.auth.signInWithPassword({ email, password });

  if (error) {
    authMessageEl.textContent = error.message;
  }
});

signupForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  signupMessageEl.textContent = "";

  const email = signupEmailInput.value.trim();
  const password = signupPasswordInput.value;
  const name = signupNameInput.value.trim();
  const branch = signupBranchInput.value.trim();

  const { data, error } = await supabaseClient.auth.signUp({
    email,
    password,
    options: { data: { name, branch } },
  });

  if (error) {
    signupMessageEl.textContent = error.message;
    return;
  }

  closeSignupModal();

  if (!data.session) {
    showInfoModal("입력하신 이메일 주소로 인증 메일을 보냈습니다.\n이메일 확인 후 로그인해주세요.");
  }
});

logoutBtn.addEventListener("click", async () => {
  await supabaseClient.auth.signOut();
});

const profileSettingsBtn = document.getElementById("profile-settings-btn");
const profileModalOverlay = document.getElementById("profile-modal-overlay");
const profileModalCloseBtn = document.getElementById("profile-modal-close-btn");
const profileForm = document.getElementById("profile-form");
const profileNameInput = document.getElementById("profile-name");
const profileCompanyInput = document.getElementById("profile-company");
const profileBranchInput = document.getElementById("profile-branch");
const profileMessageEl = document.getElementById("profile-message");

async function openProfileModal() {
  profileMessageEl.textContent = "";
  const { data } = await supabaseClient.auth.getUser();
  profileNameInput.value = data?.user?.user_metadata?.name || "";
  profileCompanyInput.value = data?.user?.user_metadata?.company || "";
  profileBranchInput.value = data?.user?.user_metadata?.branch || "";
  profileModalOverlay.classList.remove("hidden");
}

function closeProfileModal() {
  profileModalOverlay.classList.add("hidden");
}

profileSettingsBtn.addEventListener("click", openProfileModal);
profileModalCloseBtn.addEventListener("click", closeProfileModal);

profileModalOverlay.addEventListener("click", (e) => {
  if (e.target === profileModalOverlay) closeProfileModal();
});

profileForm.addEventListener("submit", async (e) => {
  e.preventDefault();

  const name = profileNameInput.value.trim();
  const company = profileCompanyInput.value.trim();
  const branch = profileBranchInput.value.trim();

  const { error } = await supabaseClient.auth.updateUser({ data: { name, company, branch } });

  if (error) {
    profileMessageEl.textContent = error.message;
    return;
  }

  closeProfileModal();
  renderDateAndGreeting();
});

supabaseClient.auth.onAuthStateChange((_event, session) => {
  if (session) {
    authScreenEl.classList.add("hidden");
    appRootEl.classList.remove("hidden");
    if (!appInitialized) {
      appInitialized = true;
      initApp();
    }
  } else {
    appInitialized = false;
    calendarYear = todayForCalendar.getFullYear();
    calendarMonth = todayForCalendar.getMonth();
    appRootEl.classList.add("hidden");
    authScreenEl.classList.remove("hidden");
    authForm.reset();
  }
});

window.addEventListener("pageshow", (e) => {
  if (e.persisted) {
    location.reload();
  }
});

/* ---------- Greeting / today agenda ---------- */

async function renderDateAndGreeting() {
  const now = new Date();
  const days = ["일", "월", "화", "수", "목", "금", "토"];
  const dateText = `${now.getFullYear()}년 ${now.getMonth() + 1}월 ${now.getDate()}일 (${days[now.getDay()]})`;

  const hour = now.getHours();
  let greetingText = "안녕하세요!";
  if (hour < 12) greetingText = "좋은 아침입니다!";
  else if (hour < 18) greetingText = "활기찬 오후 보내세요!";
  else greetingText = "오늘 하루도 수고하셨습니다!";

  const { data } = await supabaseClient.auth.getUser();
  const name = data?.user?.user_metadata?.name;
  if (name) greetingText = `${name}님, ${greetingText}`;

  document.getElementById("today-date").textContent = dateText;
  document.getElementById("greeting").textContent = greetingText;
}

async function renderTodayAgenda() {
  const now = new Date();
  const todayKey = formatDateKey(now.getFullYear(), now.getMonth(), now.getDate());

  const { data: todos } = await supabaseClient
    .from("todos")
    .select("done")
    .eq("date", todayKey);

  const incomplete = (todos || []).filter((t) => !t.done).length;

  document.getElementById("today-agenda").textContent =
    incomplete > 0 ? `중요 일정이 ${incomplete}건 있습니다.` : "오늘 예정된 중요 일정이 없습니다.";
}

/* ---------- Watchlist ---------- */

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

  let autoSearchTriggered = false;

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

    if (ticker) {
      actions.appendChild(priceLink);
    } else {
      const npayLink = document.createElement("a");
      npayLink.className = "price-check-btn npay-link";
      npayLink.textContent = "Npay 증권";
      npayLink.href = "https://finance.naver.com/";
      npayLink.target = "_blank";
      npayLink.rel = "noopener";
      actions.appendChild(npayLink);
    }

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

      if (!autoSearchTriggered && pendingWatchlistFixId !== item.id && !autoSearchedWatchlistIds.has(item.id)) {
        autoSearchTriggered = true;
        autoSearchedWatchlistIds.add(item.id);
        autoSearchTicker(item.name, item.id);
      }
    }
  });
}

watchlistRefreshAllBtn.addEventListener("click", () => {
  renderWatchlist();
});

watchlistForm.addEventListener("submit", (e) => {
  e.preventDefault();
  const name = watchlistInput.value.trim();
  if (!name) return;

  watchlistForm.reset();
  autoSearchTicker(name);
});

const tickerSearchForm = document.getElementById("ticker-search-form");
const tickerSearchInput = document.getElementById("ticker-search-input");
const tickerSearchResultsEl = document.getElementById("ticker-search-results");

function isKoreanText(text) {
  return /[가-힣]/.test(text);
}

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
      if (isKoreanText(query) && !pendingWatchlistFixId) {
        await supabaseClient.from("watchlist").insert({ name: query });
        tickerSearchForm.reset();
        tickerSearchResultsEl.innerHTML =
          '<li class="empty-message">티커를 조회할 수 없어 종목명으로만 관심종목에 추가했습니다. 시세 조회는 어려울 수 있습니다.</li>';
        renderWatchlist();
        return;
      }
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
        if (pendingWatchlistFixId) {
          await supabaseClient
            .from("watchlist")
            .update({ name: result.name, ticker: result.symbol })
            .eq("id", pendingWatchlistFixId);
          pendingWatchlistFixId = null;
        } else {
          await supabaseClient.from("watchlist").insert({ name: result.name, ticker: result.symbol });
        }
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

const tickerSearchPanelEl = document.getElementById("ticker-search-panel");
let pendingWatchlistFixId = null;
const autoSearchedWatchlistIds = new Set();

function autoSearchTicker(name, watchlistId) {
  pendingWatchlistFixId = watchlistId;
  tickerSearchInput.value = name;
  searchTicker(name);

  tickerSearchPanelEl.classList.remove("auto-search-pulse");
  void tickerSearchPanelEl.offsetWidth;
  tickerSearchPanelEl.classList.add("auto-search-pulse");
  tickerSearchPanelEl.scrollIntoView({ behavior: "smooth", block: "nearest" });
}

/* ---------- Memo ---------- */

const memoNotesListEl = document.getElementById("memo-notes-list");
const memoInputEl = document.getElementById("memo-input");
const memoSaveBtn = document.getElementById("memo-save-btn");

async function renderMemos() {
  const { data: notes, error } = await supabaseClient
    .from("memos")
    .select("id, text")
    .order("created_at", { ascending: true });

  memoNotesListEl.innerHTML = "";
  if (error || !notes) return;

  notes.forEach((note) => {
    const noteEl = document.createElement("div");
    noteEl.className = "memo-note";
    noteEl.textContent = note.text;

    const deleteBtn = document.createElement("button");
    deleteBtn.className = "memo-delete";
    deleteBtn.textContent = "✕";
    deleteBtn.addEventListener("click", async () => {
      await supabaseClient.from("memos").delete().eq("id", note.id);
      renderMemos();
    });

    noteEl.appendChild(deleteBtn);
    memoNotesListEl.appendChild(noteEl);
  });
}

memoSaveBtn.addEventListener("click", async () => {
  const text = memoInputEl.value.trim();
  if (!text) return;

  await supabaseClient.from("memos").insert({ text });

  memoInputEl.value = "";
  renderMemos();
});

/* ---------- To Do calendar ---------- */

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

const KOREAN_HOLIDAYS_FIXED = {
  "01-01": "신정",
  "03-01": "삼일절",
  "05-05": "어린이날",
  "06-06": "현충일",
  "08-15": "광복절",
  "10-03": "개천절",
  "10-09": "한글날",
  "12-25": "크리스마스",
};

const KOREAN_HOLIDAYS_BY_DATE = {
  "2026-02-16": "설날 연휴",
  "2026-02-17": "설날",
  "2026-02-18": "설날 연휴",
  "2026-03-02": "대체공휴일(삼일절)",
  "2026-05-24": "부처님오신날",
  "2026-05-25": "대체공휴일(부처님오신날)",
  "2026-08-17": "대체공휴일(광복절)",
  "2026-09-24": "추석 연휴",
  "2026-09-25": "추석",
  "2026-09-26": "추석 연휴",
  "2026-10-05": "대체공휴일(개천절)",
};

function getHolidayName(dateKey) {
  if (KOREAN_HOLIDAYS_BY_DATE[dateKey]) return KOREAN_HOLIDAYS_BY_DATE[dateKey];
  const monthDay = dateKey.slice(5);
  return KOREAN_HOLIDAYS_FIXED[monthDay] || null;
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

async function renderCalendar() {
  calendarMonthLabelEl.textContent = `${calendarYear}년 ${calendarMonth + 1}월`;
  calendarGridEl.innerHTML = "";
  renderTodayAgenda();

  const firstDay = new Date(calendarYear, calendarMonth, 1).getDay();
  const daysInMonth = new Date(calendarYear, calendarMonth + 1, 0).getDate();
  const todayKey = formatDateKey(todayForCalendar.getFullYear(), todayForCalendar.getMonth(), todayForCalendar.getDate());
  const firstDateKey = formatDateKey(calendarYear, calendarMonth, 1);
  const lastDateKey = formatDateKey(calendarYear, calendarMonth, daysInMonth);

  const [{ data: todos }, { data: customers }] = await Promise.all([
    supabaseClient.from("todos").select("id, date, text, done").gte("date", firstDateKey).lte("date", lastDateKey),
    supabaseClient.from("customers").select("id, name, birthday, phone"),
  ]);

  const todosByDate = {};
  (todos || []).forEach((todo) => {
    if (!todosByDate[todo.date]) todosByDate[todo.date] = [];
    todosByDate[todo.date].push(todo);
  });

  for (let i = 0; i < firstDay; i++) {
    const blank = document.createElement("div");
    blank.className = "calendar-day calendar-day-empty";
    calendarGridEl.appendChild(blank);
  }

  for (let day = 1; day <= daysInMonth; day++) {
    const dateKey = formatDateKey(calendarYear, calendarMonth, day);
    const holidayName = getHolidayName(dateKey);
    const dayEl = document.createElement("div");
    dayEl.className = "calendar-day";
    if (dateKey === todayKey) dayEl.classList.add("today");
    if (holidayName) dayEl.classList.add("holiday");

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

    if (holidayName) {
      const holidayEl = document.createElement("span");
      holidayEl.className = "calendar-holiday-name";
      holidayEl.textContent = holidayName;
      dayEl.appendChild(holidayEl);
    }

    const todosEl = document.createElement("ul");
    todosEl.className = "calendar-day-todos";

    const birthdays = (customers || []).filter((c) => {
      if (!c.birthday) return false;
      const bday = new Date(c.birthday);
      return bday.getMonth() + 1 === calendarMonth + 1 && bday.getDate() === day;
    });
    birthdays.forEach((customer) => {
      const li = document.createElement("li");
      li.className = "calendar-birthday-item";

      const nameSpan = document.createElement("span");
      nameSpan.textContent = `🎂 ${customer.name}`;

      const phoneBtn = document.createElement("button");
      phoneBtn.type = "button";
      phoneBtn.className = "calendar-birthday-phone-btn";
      phoneBtn.textContent = "📞";
      phoneBtn.setAttribute("aria-label", "연락처 및 축하 메시지 보기");
      phoneBtn.addEventListener("click", () => openBirthdayContactModal(customer));

      li.appendChild(nameSpan);
      li.appendChild(phoneBtn);
      todosEl.appendChild(li);
    });

    (todosByDate[dateKey] || []).forEach((item) => {
      const li = document.createElement("li");
      li.className = `calendar-todo-item${item.done ? " done" : ""}`;

      const checkbox = document.createElement("input");
      checkbox.type = "checkbox";
      checkbox.checked = item.done;
      checkbox.addEventListener("change", async () => {
        li.classList.toggle("done", checkbox.checked);
        await supabaseClient.from("todos").update({ done: checkbox.checked }).eq("id", item.id);
        renderTodayAgenda();
      });

      const textSpan = document.createElement("span");
      textSpan.className = "calendar-todo-text";
      textSpan.textContent = item.text;

      const deleteBtn = document.createElement("button");
      deleteBtn.type = "button";
      deleteBtn.className = "calendar-todo-delete";
      deleteBtn.textContent = "✕";
      deleteBtn.setAttribute("aria-label", "삭제");
      deleteBtn.addEventListener("click", async () => {
        await supabaseClient.from("todos").delete().eq("id", item.id);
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

const birthdayContactModalOverlay = document.getElementById("birthday-contact-modal-overlay");
const birthdayContactModalCloseBtn = document.getElementById("birthday-contact-modal-close-btn");
const birthdayContactNameEl = document.getElementById("birthday-contact-name");
const birthdayContactPhoneEl = document.getElementById("birthday-contact-phone");
const birthdayContactMessageEl = document.getElementById("birthday-contact-message");
const birthdayContactCopyBtn = document.getElementById("birthday-contact-copy-btn");
const birthdayContactCopyStatusEl = document.getElementById("birthday-contact-copy-status");

function buildBirthdayMessage(customerName, advisorName, company, branch) {
  const introParts = [];
  if (company) introParts.push(company);
  if (branch) introParts.push(`${branch}지점`);
  if (advisorName) introParts.push(advisorName);

  const introLine = introParts.length ? `안녕하세요, ${introParts.join(" ")}입니다.` : "안녕하세요.";

  return [
    introLine,
    `${customerName} 고객님, 생신을 진심으로 축하드립니다!`,
    "앞으로도 건강과 행복이 가득하시길 바랍니다.",
  ].join("\n");
}

async function openBirthdayContactModal(customer) {
  const { data } = await supabaseClient.auth.getUser();
  const advisorName = data?.user?.user_metadata?.name;
  const company = data?.user?.user_metadata?.company;
  const branch = data?.user?.user_metadata?.branch;

  birthdayContactNameEl.textContent = `${customer.name} 고객님`;
  birthdayContactPhoneEl.textContent = `연락처: ${formatPhone(customer.phone)}`;
  birthdayContactMessageEl.value = buildBirthdayMessage(customer.name, advisorName, company, branch);
  birthdayContactCopyStatusEl.textContent = "";
  birthdayContactModalOverlay.classList.remove("hidden");
}

function closeBirthdayContactModal() {
  birthdayContactModalOverlay.classList.add("hidden");
}

birthdayContactModalCloseBtn.addEventListener("click", closeBirthdayContactModal);

birthdayContactModalOverlay.addEventListener("click", (e) => {
  if (e.target === birthdayContactModalOverlay) closeBirthdayContactModal();
});

birthdayContactCopyBtn.addEventListener("click", async () => {
  try {
    await navigator.clipboard.writeText(birthdayContactMessageEl.value);
  } catch (err) {
    birthdayContactMessageEl.select();
    document.execCommand("copy");
  }
  birthdayContactCopyStatusEl.textContent = "복사되었습니다.";
});

todoModalForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  const text = todoModalInput.value.trim();
  if (!text || !modalDateKey) return;

  await supabaseClient.from("todos").insert({ date: modalDateKey, text });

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
  if (!signupModalOverlay.classList.contains("hidden")) closeSignupModal();
  if (!infoModalOverlay.classList.contains("hidden")) closeInfoModal();
  if (!birthdayContactModalOverlay.classList.contains("hidden")) closeBirthdayContactModal();
  if (!customerDetailModalOverlay.classList.contains("hidden")) closeCustomerDetailModal();
  if (!profileModalOverlay.classList.contains("hidden")) closeProfileModal();
  if (!confirmModalOverlay.classList.contains("hidden")) closeConfirmModal();
  if (!scheduleModalOverlay.classList.contains("hidden")) closeScheduleModal();
  if (!assetReportModalOverlay.classList.contains("hidden")) closeAssetReportModal();
  if (!calendarYearMonthModalOverlay.classList.contains("hidden")) closeCalendarYearMonthModal();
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

const calendarYearMonthModalOverlay = document.getElementById("calendar-yearmonth-modal-overlay");
const calendarYearMonthModalCloseBtn = document.getElementById("calendar-yearmonth-modal-close-btn");
const calendarYearMonthStepYear = document.getElementById("calendar-yearmonth-step-year");
const calendarYearMonthStepMonth = document.getElementById("calendar-yearmonth-step-month");
const calendarYearGridEl = document.getElementById("calendar-year-grid");
const calendarMonthGridEl = document.getElementById("calendar-month-grid");
const calendarYearMonthYearLabelEl = document.getElementById("calendar-yearmonth-year-label");

let calendarPickYear = calendarYear;

function showCalendarYearMonthStep(step) {
  calendarYearMonthStepYear.classList.toggle("hidden", step !== "year");
  calendarYearMonthStepMonth.classList.toggle("hidden", step !== "month");
}

function renderCalendarYearGrid() {
  calendarYearGridEl.innerHTML = "";

  for (let year = calendarYear + 10; year >= calendarYear - 30; year--) {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "birthday-option-btn";
    btn.textContent = year;
    btn.addEventListener("click", () => {
      calendarPickYear = year;
      calendarYearMonthYearLabelEl.textContent = year;
      renderCalendarMonthGrid();
      showCalendarYearMonthStep("month");
    });
    calendarYearGridEl.appendChild(btn);
  }
}

function renderCalendarMonthGrid() {
  calendarMonthGridEl.innerHTML = "";

  for (let month = 1; month <= 12; month++) {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "birthday-option-btn";
    btn.textContent = `${month}월`;
    btn.addEventListener("click", () => {
      calendarYear = calendarPickYear;
      calendarMonth = month - 1;
      closeCalendarYearMonthModal();
      renderCalendar();
    });
    calendarMonthGridEl.appendChild(btn);
  }
}

function openCalendarYearMonthModal() {
  calendarPickYear = calendarYear;
  renderCalendarYearGrid();
  showCalendarYearMonthStep("year");
  calendarYearMonthModalOverlay.classList.remove("hidden");
}

function closeCalendarYearMonthModal() {
  calendarYearMonthModalOverlay.classList.add("hidden");
}

calendarMonthLabelEl.addEventListener("click", openCalendarYearMonthModal);
calendarYearMonthModalCloseBtn.addEventListener("click", closeCalendarYearMonthModal);

calendarYearMonthModalOverlay.addEventListener("click", (e) => {
  if (e.target === calendarYearMonthModalOverlay) closeCalendarYearMonthModal();
});

/* ---------- Customer management ---------- */

const customerForm = document.getElementById("customer-form");
const customerNameInput = document.getElementById("customer-name");
const customerBirthdayInput = document.getElementById("customer-birthday");
const customerBirthdayDisplay = document.getElementById("customer-birthday-display");
const birthdayPickerBtn = document.getElementById("birthday-picker-btn");
const customerPhoneInput = document.getElementById("customer-phone");
const customerEmailInput = document.getElementById("customer-email");
const customerOccupationInput = document.getElementById("customer-occupation");
const customerAumInput = document.getElementById("customer-aum");
const customerRiskProfileInput = document.getElementById("customer-risk-profile");
const customerMemoInput = document.getElementById("customer-memo");
const sectorButtonGroupEl = document.getElementById("sector-button-group");
const contactButtonGroupEl = document.getElementById("contact-button-group");

const SECTOR_OPTIONS = [
  "반도체",
  "IT/플랫폼",
  "바이오/헬스케어",
  "2차전지/전기차",
  "금융",
  "부동산/리츠",
  "에너지/친환경",
  "소비재/유통",
  "방산/우주항공",
  "게임/엔터",
];

const CONTACT_OPTIONS = ["전화", "문자", "메일"];

const selectedSectors = new Set();
let selectedContact = null;

function renderSectorButtons() {
  sectorButtonGroupEl.innerHTML = "";
  SECTOR_OPTIONS.forEach((sector) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "sector-btn";
    btn.textContent = sector;
    btn.addEventListener("click", () => {
      if (selectedSectors.has(sector)) {
        selectedSectors.delete(sector);
        btn.classList.remove("selected");
      } else {
        selectedSectors.add(sector);
        btn.classList.add("selected");
      }
    });
    sectorButtonGroupEl.appendChild(btn);
  });
}

function renderContactButtons() {
  contactButtonGroupEl.innerHTML = "";
  CONTACT_OPTIONS.forEach((contact) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "sector-btn";
    btn.textContent = contact;
    btn.addEventListener("click", () => {
      const isSelected = selectedContact === contact;
      contactButtonGroupEl.querySelectorAll(".sector-btn").forEach((b) => b.classList.remove("selected"));
      selectedContact = isSelected ? null : contact;
      if (selectedContact) btn.classList.add("selected");
    });
    contactButtonGroupEl.appendChild(btn);
  });
}

renderSectorButtons();
renderContactButtons();
const customerListEl = document.getElementById("customer-list");
const customerSummaryEl = document.getElementById("customer-summary");
let pinnedCustomerId = null;
const customerSearchForm = document.getElementById("customer-search-form");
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

function formatPhone(phone) {
  if (!phone) return "-";
  const digits = phone.replace(/\D/g, "");
  if (digits.length === 11) {
    return `${digits.slice(0, 3)}-${digits.slice(3, 7)}-${digits.slice(7)}`;
  }
  if (digits.length === 10) {
    return `${digits.slice(0, 3)}-${digits.slice(3, 6)}-${digits.slice(6)}`;
  }
  return phone;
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

const reportPrintAreaEl = document.getElementById("report-print-area");

function escapeHtml(value) {
  return String(value ?? "").replace(/[&<>"']/g, (c) => (
    { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]
  ));
}

/* ---------- Asset report data (Excel template download / upload) ---------- */

const ASSET_TEMPLATE_HEADERS = ["자산군", "종목명", "평가금액 (원)", "비중 (%)"];
const ASSET_TEMPLATE_BLANK_ROWS = 8;

const assetTemplateDownloadBtn = document.getElementById("asset-template-download-btn");
const assetUploadInput = document.getElementById("asset-upload-input");

function crc32(bytes) {
  let crc = ~0;
  for (let i = 0; i < bytes.length; i++) {
    crc ^= bytes[i];
    for (let j = 0; j < 8; j++) {
      crc = (crc >>> 1) ^ (0xedb88320 & -(crc & 1));
    }
  }
  return ~crc >>> 0;
}

function buildZipBlob(files) {
  const encoder = new TextEncoder();
  let offset = 0;
  const localParts = [];
  const centralParts = [];

  files.forEach((file) => {
    const nameBytes = encoder.encode(file.name);
    const data = file.content;
    const crc = crc32(data);
    const size = data.length;

    const localHeader = new Uint8Array(30 + nameBytes.length);
    const lv = new DataView(localHeader.buffer);
    lv.setUint32(0, 0x04034b50, true);
    lv.setUint16(4, 20, true);
    lv.setUint16(6, 0, true);
    lv.setUint16(8, 0, true);
    lv.setUint16(10, 0, true);
    lv.setUint16(12, 0, true);
    lv.setUint32(14, crc, true);
    lv.setUint32(18, size, true);
    lv.setUint32(22, size, true);
    lv.setUint16(26, nameBytes.length, true);
    lv.setUint16(28, 0, true);
    localHeader.set(nameBytes, 30);

    localParts.push(localHeader, data);

    const centralHeader = new Uint8Array(46 + nameBytes.length);
    const cv = new DataView(centralHeader.buffer);
    cv.setUint32(0, 0x02014b50, true);
    cv.setUint16(4, 20, true);
    cv.setUint16(6, 20, true);
    cv.setUint16(8, 0, true);
    cv.setUint16(10, 0, true);
    cv.setUint16(12, 0, true);
    cv.setUint16(14, 0, true);
    cv.setUint32(16, crc, true);
    cv.setUint32(20, size, true);
    cv.setUint32(24, size, true);
    cv.setUint16(28, nameBytes.length, true);
    cv.setUint16(30, 0, true);
    cv.setUint16(32, 0, true);
    cv.setUint16(34, 0, true);
    cv.setUint16(36, 0, true);
    cv.setUint32(38, 0, true);
    cv.setUint32(42, offset, true);
    centralHeader.set(nameBytes, 46);

    centralParts.push(centralHeader);
    offset += localHeader.length + data.length;
  });

  const centralStart = offset;
  const centralSize = centralParts.reduce((sum, p) => sum + p.length, 0);

  const eocd = new Uint8Array(22);
  const ev = new DataView(eocd.buffer);
  ev.setUint32(0, 0x06054b50, true);
  ev.setUint16(8, files.length, true);
  ev.setUint16(10, files.length, true);
  ev.setUint32(12, centralSize, true);
  ev.setUint32(16, centralStart, true);

  return new Blob([...localParts, ...centralParts, eocd], {
    type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  });
}

function xlsxColLetter(n) {
  let s = "";
  while (n > 0) {
    const rem = (n - 1) % 26;
    s = String.fromCharCode(65 + rem) + s;
    n = Math.floor((n - 1) / 26);
  }
  return s;
}

function xlsxInlineStrCell(colIdx, rowIdx, text) {
  if (!text) return "";
  return `<c r="${xlsxColLetter(colIdx)}${rowIdx}" t="inlineStr"><is><t xml:space="preserve">${escapeHtml(text)}</t></is></c>`;
}

function xlsxFormulaCell(colIdx, rowIdx, formula) {
  return `<c r="${xlsxColLetter(colIdx)}${rowIdx}"><f>${escapeHtml(formula)}</f><v>0</v></c>`;
}

function buildAssetTemplateXlsxBlob() {
  const encoder = new TextEncoder();

  const contentTypesXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">
<Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>
<Default Extension="xml" ContentType="application/xml"/>
<Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/>
<Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>
<Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>
</Types>`;

  const rootRelsXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/>
</Relationships>`;

  const workbookXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">
<sheets>
<sheet name="자산현황" sheetId="1" r:id="rId1"/>
</sheets>
</workbook>`;

  const workbookRelsXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet1.xml"/>
<Relationship Id="rId2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/>
</Relationships>`;

  const stylesXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">
<fonts count="1"><font><sz val="11"/><name val="Calibri"/></font></fonts>
<fills count="1"><fill><patternFill patternType="none"/></fill></fills>
<borders count="1"><border><left/><right/><top/><bottom/><diagonal/></border></borders>
<cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs>
<cellXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/></cellXfs>
</styleSheet>`;

  const headerCells = ASSET_TEMPLATE_HEADERS.map((label, i) => xlsxInlineStrCell(i + 1, 1, label)).join("");

  const totalRow = ASSET_TEMPLATE_BLANK_ROWS + 2;
  const dataRowsXml = [];
  for (let i = 0; i < ASSET_TEMPLATE_BLANK_ROWS; i++) {
    const r = i + 2;
    dataRowsXml.push(`<row r="${r}">${xlsxFormulaCell(4, r, `IFERROR(C${r}/$C$${totalRow},0)`)}</row>`);
  }

  const totalRowXml = `<row r="${totalRow}">${xlsxInlineStrCell(1, totalRow, "TOTAL")}${xlsxFormulaCell(
    3,
    totalRow,
    `SUM(C2:C${totalRow - 1})`
  )}${xlsxFormulaCell(4, totalRow, `SUM(D2:D${totalRow - 1})`)}</row>`;

  const sheetXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">
<sheetData>
<row r="1">${headerCells}</row>
${dataRowsXml.join("\n")}
${totalRowXml}
</sheetData>
<mergeCells count="1">
<mergeCell ref="A${totalRow}:B${totalRow}"/>
</mergeCells>
</worksheet>`;

  return buildZipBlob([
    { name: "[Content_Types].xml", content: encoder.encode(contentTypesXml) },
    { name: "_rels/.rels", content: encoder.encode(rootRelsXml) },
    { name: "xl/workbook.xml", content: encoder.encode(workbookXml) },
    { name: "xl/_rels/workbook.xml.rels", content: encoder.encode(workbookRelsXml) },
    { name: "xl/styles.xml", content: encoder.encode(stylesXml) },
    { name: "xl/worksheets/sheet1.xml", content: encoder.encode(sheetXml) },
  ]);
}

function downloadAssetTemplate() {
  const blob = buildAssetTemplateXlsxBlob();
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = "고객_월말자산현황보고서.xlsx";
  link.click();
  URL.revokeObjectURL(url);
}

assetTemplateDownloadBtn.addEventListener("click", (e) => {
  e.preventDefault();
  downloadAssetTemplate();
});

function parseCsvLine(line) {
  const result = [];
  let current = "";
  let inQuotes = false;

  for (let i = 0; i < line.length; i++) {
    const char = line[i];
    if (inQuotes) {
      if (char === '"') {
        if (line[i + 1] === '"') {
          current += '"';
          i++;
        } else {
          inQuotes = false;
        }
      } else {
        current += char;
      }
    } else if (char === '"') {
      inQuotes = true;
    } else if (char === ",") {
      result.push(current);
      current = "";
    } else {
      current += char;
    }
  }
  result.push(current);
  return result;
}

function parseAssetNumber(cell) {
  return Number(String(cell || "").replace(/,/g, "").trim()) || 0;
}

function inflateRaw(data) {
  let pos = 0;
  let bitpos = 0;

  function getBit() {
    const bit = (data[pos] >> bitpos) & 1;
    bitpos++;
    if (bitpos === 8) {
      bitpos = 0;
      pos++;
    }
    return bit;
  }

  function getBits(n) {
    let val = 0;
    for (let i = 0; i < n; i++) val |= getBit() << i;
    return val;
  }

  function alignToByte() {
    if (bitpos !== 0) {
      bitpos = 0;
      pos++;
    }
  }

  function buildHuffman(lengths) {
    const maxBits = 15;
    const counts = new Array(maxBits + 1).fill(0);
    for (const l of lengths) if (l > 0) counts[l]++;

    const offsets = new Array(maxBits + 2).fill(0);
    for (let i = 1; i <= maxBits; i++) offsets[i + 1] = offsets[i] + counts[i];

    const symbols = new Array(offsets[maxBits + 1]);
    for (let sym = 0; sym < lengths.length; sym++) {
      if (lengths[sym] > 0) symbols[offsets[lengths[sym]]++] = sym;
    }

    return { counts, symbols };
  }

  function decodeSymbol(table) {
    let code = 0;
    let first = 0;
    let index = 0;
    for (let len = 1; len <= 15; len++) {
      code |= getBit();
      const count = table.counts[len];
      if (code - first < count) return table.symbols[index + (code - first)];
      index += count;
      first += count;
      first <<= 1;
      code <<= 1;
    }
    throw new Error("inflate: invalid huffman code");
  }

  const output = [];

  const lengthBase = [3, 4, 5, 6, 7, 8, 9, 10, 11, 13, 15, 17, 19, 23, 27, 31, 35, 43, 51, 59, 67, 83, 99, 115, 131, 163, 195, 227, 258];
  const lengthExtra = [0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 1, 1, 2, 2, 2, 2, 3, 3, 3, 3, 4, 4, 4, 4, 5, 5, 5, 5, 0];
  const distBase = [1, 2, 3, 4, 5, 7, 9, 13, 17, 25, 33, 49, 65, 97, 129, 193, 257, 385, 513, 769, 1025, 1537, 2049, 3073, 4097, 6145, 8193, 12289, 16385, 24577];
  const distExtra = [0, 0, 0, 0, 1, 1, 2, 2, 3, 3, 4, 4, 5, 5, 6, 6, 7, 7, 8, 8, 9, 9, 10, 10, 11, 11, 12, 12, 13, 13];
  const clOrder = [16, 17, 18, 0, 8, 7, 9, 6, 10, 5, 11, 4, 12, 3, 13, 2, 14, 1, 15];

  let fixedLitTable = null;
  let fixedDistTable = null;

  function getFixedLitTable() {
    if (!fixedLitTable) {
      const lengths = new Array(288);
      for (let i = 0; i <= 143; i++) lengths[i] = 8;
      for (let i = 144; i <= 255; i++) lengths[i] = 9;
      for (let i = 256; i <= 279; i++) lengths[i] = 7;
      for (let i = 280; i <= 287; i++) lengths[i] = 8;
      fixedLitTable = buildHuffman(lengths);
    }
    return fixedLitTable;
  }

  function getFixedDistTable() {
    if (!fixedDistTable) fixedDistTable = buildHuffman(new Array(30).fill(5));
    return fixedDistTable;
  }

  function inflateBlockData(litTable, distTable) {
    while (true) {
      const sym = decodeSymbol(litTable);
      if (sym === 256) break;
      if (sym < 256) {
        output.push(sym);
      } else {
        const lengthIndex = sym - 257;
        const length = lengthBase[lengthIndex] + getBits(lengthExtra[lengthIndex]);
        const distSym = decodeSymbol(distTable);
        const dist = distBase[distSym] + getBits(distExtra[distSym]);
        const start = output.length - dist;
        for (let i = 0; i < length; i++) output.push(output[start + i]);
      }
    }
  }

  function inflateDynamicBlock() {
    const hlit = getBits(5) + 257;
    const hdist = getBits(5) + 1;
    const hclen = getBits(4) + 4;

    const clLengths = new Array(19).fill(0);
    for (let i = 0; i < hclen; i++) clLengths[clOrder[i]] = getBits(3);
    const clTable = buildHuffman(clLengths);

    const allLengths = [];
    while (allLengths.length < hlit + hdist) {
      const sym = decodeSymbol(clTable);
      if (sym < 16) {
        allLengths.push(sym);
      } else if (sym === 16) {
        const repeat = getBits(2) + 3;
        const prev = allLengths[allLengths.length - 1];
        for (let i = 0; i < repeat; i++) allLengths.push(prev);
      } else if (sym === 17) {
        const repeat = getBits(3) + 3;
        for (let i = 0; i < repeat; i++) allLengths.push(0);
      } else {
        const repeat = getBits(7) + 11;
        for (let i = 0; i < repeat; i++) allLengths.push(0);
      }
    }

    const litTable = buildHuffman(allLengths.slice(0, hlit));
    const distTable = buildHuffman(allLengths.slice(hlit, hlit + hdist));
    inflateBlockData(litTable, distTable);
  }

  while (true) {
    const bfinal = getBit();
    const btype = getBits(2);

    if (btype === 0) {
      alignToByte();
      const len = data[pos] | (data[pos + 1] << 8);
      pos += 4;
      for (let i = 0; i < len; i++) output.push(data[pos++]);
    } else if (btype === 1) {
      inflateBlockData(getFixedLitTable(), getFixedDistTable());
    } else if (btype === 2) {
      inflateDynamicBlock();
    } else {
      throw new Error("inflate: invalid block type");
    }

    if (bfinal) break;
  }

  return new Uint8Array(output);
}

function readZipEntries(bytes, wantedNames) {
  const dv = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  const decoder = new TextDecoder();

  let eocdPos = -1;
  const minPos = Math.max(0, bytes.length - 66000);
  for (let i = bytes.length - 22; i >= minPos; i--) {
    if (dv.getUint32(i, true) === 0x06054b50) {
      eocdPos = i;
      break;
    }
  }
  if (eocdPos === -1) throw new Error("유효한 xlsx(zip) 파일이 아닙니다.");

  const entryCount = dv.getUint16(eocdPos + 10, true);
  const centralDirOffset = dv.getUint32(eocdPos + 16, true);

  const result = {};
  let pos = centralDirOffset;
  for (let i = 0; i < entryCount; i++) {
    if (dv.getUint32(pos, true) !== 0x02014b50) break;
    const method = dv.getUint16(pos + 10, true);
    const compSize = dv.getUint32(pos + 20, true);
    const nameLen = dv.getUint16(pos + 28, true);
    const extraLen = dv.getUint16(pos + 30, true);
    const commentLen = dv.getUint16(pos + 32, true);
    const localOffset = dv.getUint32(pos + 42, true);
    const name = decoder.decode(bytes.subarray(pos + 46, pos + 46 + nameLen));

    if (wantedNames.includes(name)) {
      const localNameLen = dv.getUint16(localOffset + 26, true);
      const localExtraLen = dv.getUint16(localOffset + 28, true);
      const dataStart = localOffset + 30 + localNameLen + localExtraLen;
      const compData = bytes.subarray(dataStart, dataStart + compSize);
      result[name] = method === 0 ? compData : inflateRaw(compData);
    }

    pos += 46 + nameLen + extraLen + commentLen;
  }

  return result;
}

function parseSharedStrings(xmlBytes) {
  if (!xmlBytes) return [];
  const xmlText = new TextDecoder("utf-8").decode(xmlBytes);
  const doc = new DOMParser().parseFromString(xmlText, "application/xml");
  return Array.from(doc.getElementsByTagName("si")).map((si) =>
    Array.from(si.getElementsByTagName("t")).map((t) => t.textContent).join("")
  );
}

function parseSheetRows(xmlBytes, sharedStrings) {
  const xmlText = new TextDecoder("utf-8").decode(xmlBytes);
  const doc = new DOMParser().parseFromString(xmlText, "application/xml");

  return Array.from(doc.getElementsByTagName("row")).map((rowEl) => {
    const cells = {};
    Array.from(rowEl.getElementsByTagName("c")).forEach((c) => {
      const col = (c.getAttribute("r") || "").replace(/[0-9]/g, "");
      const type = c.getAttribute("t");
      let value = "";
      if (type === "inlineStr") {
        const t = c.getElementsByTagName("t")[0];
        value = t ? t.textContent : "";
      } else if (type === "s") {
        const v = c.getElementsByTagName("v")[0];
        const idx = v ? Number(v.textContent) : -1;
        value = sharedStrings[idx] || "";
      } else {
        const v = c.getElementsByTagName("v")[0];
        value = v ? v.textContent : "";
      }
      cells[col] = value;
    });
    return cells;
  });
}

async function parseXlsxAssetRows(file) {
  const bytes = new Uint8Array(await file.arrayBuffer());
  const parts = readZipEntries(bytes, ["xl/worksheets/sheet1.xml", "xl/sharedStrings.xml"]);

  if (!parts["xl/worksheets/sheet1.xml"]) {
    throw new Error("시트를 찾을 수 없습니다.");
  }

  const sharedStrings = parseSharedStrings(parts["xl/sharedStrings.xml"]);
  const sheetRows = parseSheetRows(parts["xl/worksheets/sheet1.xml"], sharedStrings);

  return sheetRows
    .slice(1)
    .map((cells) => ({
      assetClass: (cells.A || "").trim(),
      name: (cells.B || "").trim(),
      amount: parseAssetNumber(cells.C),
    }))
    .filter((row) => row.assetClass && row.assetClass.toUpperCase() !== "TOTAL")
    .filter((row) => row.name || row.amount > 0);
}

const assetSelectedFileNameEl = document.getElementById("asset-selected-file-name");

function parseCsvAssetRows(text) {
  const lines = text.split(/\r?\n/).filter((line) => line.trim() !== "");
  const dataLines = lines.slice(1);

  return dataLines
    .map((line) => parseCsvLine(line))
    .filter((cells) => (cells[0] || "").trim() && (cells[0] || "").trim().toUpperCase() !== "TOTAL")
    .map((cells) => ({
      assetClass: cells[0].trim(),
      name: (cells[1] || "").trim(),
      amount: parseAssetNumber(cells[2]),
    }))
    .filter((row) => row.name || row.amount > 0);
}

assetUploadInput.addEventListener("change", async () => {
  const file = assetUploadInput.files[0];
  if (!file) return;

  assetSelectedFileNameEl.textContent = file.name;

  let rows;
  try {
    rows = file.name.toLowerCase().endsWith(".xlsx")
      ? await parseXlsxAssetRows(file)
      : parseCsvAssetRows(await file.text());
  } catch (err) {
    alert("양식과 형식이 맞지 않습니다. 다운로드한 양식을 사용해주세요.");
    assetUploadInput.value = "";
    return;
  }

  if (rows.length === 0) {
    alert("업로드할 자산 데이터가 없습니다. 종목 정보를 입력한 뒤 업로드해주세요.");
    assetUploadInput.value = "";
    return;
  }

  const now = new Date();
  const month = `${now.getFullYear()}-${pad2(now.getMonth() + 1)}`;

  const { error } = await supabaseClient
    .from("asset_report_data")
    .upsert({ month, rows, uploaded_at: now.toISOString() }, { onConflict: "user_id,month" });

  if (error) alert("업로드에 실패했습니다.");

  assetUploadInput.value = "";
});

async function loadLatestAssetSnapshots() {
  const { data } = await supabaseClient
    .from("asset_report_data")
    .select("month, rows, uploaded_at")
    .order("month", { ascending: false })
    .limit(2);
  return data || [];
}

function buildAssetReportTable(rows) {
  if (!rows || rows.length === 0) {
    return '<p class="report-empty">업로드된 자산현황 데이터가 없습니다. 상담기록 탭에서 엑셀 데이터를 업로드해주세요.</p>';
  }

  const total = rows.reduce((sum, row) => sum + row.amount, 0);

  const bodyRows = rows
    .map((row) => {
      const pct = total > 0 ? (row.amount / total) * 100 : 0;
      return `<tr><td>${escapeHtml(row.assetClass)}</td><td>${escapeHtml(row.name)}</td><td>${row.amount.toLocaleString()}</td><td>${pct.toFixed(1)}%</td></tr>`;
    })
    .join("");

  return `
    <table class="report-table asset-table">
      <tr>
        <th>자산군</th><th>종목명</th><th>평가금액 (원)</th><th>비중 (%)</th>
      </tr>
      ${bodyRows}
      <tr class="asset-total"><td colspan="2">TOTAL</td><td>${total.toLocaleString()}원</td><td>100.0%</td></tr>
    </table>
  `;
}

function totalAmountByClass(rows) {
  const map = {};
  (rows || []).forEach((row) => {
    map[row.assetClass] = (map[row.assetClass] || 0) + row.amount;
  });
  return map;
}

const ASSET_CHART_COLORS = ["#7fa8e0", "#f0a868", "#7fbf8f", "#e08a86", "#b58fc9", "#7ec8c9", "#e0c26a", "#9098c9"];

function buildAllocationChart(rows) {
  const byClass = totalAmountByClass(rows);
  const classNames = Object.keys(byClass);
  const total = Object.values(byClass).reduce((sum, v) => sum + v, 0);
  if (total <= 0) return "";

  let cursor = 0;
  const segments = classNames.map((name, i) => {
    const amount = byClass[name];
    const pct = (amount / total) * 100;
    const start = cursor;
    cursor += pct;
    return { name, amount, pct, start, end: cursor, color: ASSET_CHART_COLORS[i % ASSET_CHART_COLORS.length] };
  });

  const gradient = segments.map((s) => `${s.color} ${s.start}% ${s.end}%`).join(", ");
  const legend = segments
    .map(
      (s) =>
        `<li><span class="asset-chart-swatch" style="background:${s.color}"></span>${escapeHtml(s.name)} ${s.pct.toFixed(1)}% (${s.amount.toLocaleString()}원)</li>`
    )
    .join("");

  return `
    <div class="asset-chart-block">
      <h3 class="report-subheading">투자비중</h3>
      <div class="asset-chart-row">
        <div class="asset-chart-pie" style="background: conic-gradient(${gradient});"></div>
        <ul class="asset-chart-legend">${legend}</ul>
      </div>
    </div>
  `;
}

function buildMonthComparisonTable(currentRows, previousRows, previousMonth) {
  if (!previousRows || previousRows.length === 0) {
    return '<p class="report-empty">전월 데이터가 없어 변동 비교를 표시할 수 없습니다.</p>';
  }

  const currentByClass = totalAmountByClass(currentRows);
  const previousByClass = totalAmountByClass(previousRows);
  const classNames = Array.from(new Set([...Object.keys(currentByClass), ...Object.keys(previousByClass)]));

  const bodyRows = classNames.map((name) => {
    const cur = currentByClass[name] || 0;
    const prev = previousByClass[name] || 0;
    const diff = cur - prev;
    const diffPct = prev > 0 ? (diff / prev) * 100 : cur > 0 ? 100 : 0;
    const diffClass = diff > 0 ? "asset-diff-up" : diff < 0 ? "asset-diff-down" : "";
    const sign = diff > 0 ? "+" : "";
    return `<tr><td>${escapeHtml(name)}</td><td>${cur.toLocaleString()}</td><td>${prev.toLocaleString()}</td><td class="${diffClass}">${sign}${diff.toLocaleString()}</td><td class="${diffClass}">${sign}${diffPct.toFixed(1)}%</td></tr>`;
  }).join("");

  const curTotal = Object.values(currentByClass).reduce((sum, v) => sum + v, 0);
  const prevTotal = Object.values(previousByClass).reduce((sum, v) => sum + v, 0);
  const totalDiff = curTotal - prevTotal;
  const totalDiffPct = prevTotal > 0 ? (totalDiff / prevTotal) * 100 : 0;
  const totalDiffClass = totalDiff > 0 ? "asset-diff-up" : totalDiff < 0 ? "asset-diff-down" : "";
  const totalSign = totalDiff > 0 ? "+" : "";

  return `
    <h3 class="report-subheading">전월(${escapeHtml(previousMonth)}) 대비 변동</h3>
    <table class="report-table asset-compare-table">
      <tr><th>자산군</th><th>이번달 평가금액</th><th>전월 평가금액</th><th>증감액</th><th>증감률</th></tr>
      ${bodyRows}
      <tr class="asset-total"><td>총계</td><td>${curTotal.toLocaleString()}</td><td>${prevTotal.toLocaleString()}</td><td class="${totalDiffClass}">${totalSign}${totalDiff.toLocaleString()}</td><td class="${totalDiffClass}">${totalSign}${totalDiffPct.toFixed(1)}%</td></tr>
    </table>
  `;
}

async function printAssetReport() {
  const snapshots = await loadLatestAssetSnapshots();
  const current = snapshots[0];
  const previous = snapshots[1];
  const rows = current ? current.rows : [];

  const now = new Date();
  const customerLabel = activeReportCustomer ? `${activeReportCustomer.name} 고객님` : "고객";
  const prevMonthLastDay = new Date(now.getFullYear(), now.getMonth(), 0);
  const reportYear = prevMonthLastDay.getFullYear();
  const reportMonth = prevMonthLastDay.getMonth() + 1;
  const reportTitle = `${reportYear}년 ${reportMonth}월 ${customerLabel} 자산현황보고서`;
  const reportDate = `${reportYear}년 ${reportMonth}월 ${prevMonthLastDay.getDate()}일`;

  reportPrintAreaEl.innerHTML = `
    <div class="report-header">
      <h1>${escapeHtml(reportTitle)}</h1>
    </div>
    <p class="report-asdate">기준일: ${reportDate}</p>
    ${buildAssetReportTable(rows)}
    ${buildAllocationChart(rows)}
    ${previous ? buildMonthComparisonTable(rows, previous.rows, previous.month) : ""}
  `;

  const originalTitle = document.title;
  document.title = reportTitle;
  window.print();
  document.title = originalTitle;
}

const assetReportModalOverlay = document.getElementById("asset-report-modal-overlay");
const assetReportModalCloseBtn = document.getElementById("asset-report-modal-close-btn");
const assetReportPrintBtn = document.getElementById("asset-report-print-btn");

let activeReportCustomer = null;

function openAssetReportModal(customer) {
  activeReportCustomer = customer || null;
  assetSelectedFileNameEl.textContent = "선택된 파일 없음";
  assetReportModalOverlay.classList.remove("hidden");
}

function closeAssetReportModal() {
  assetReportModalOverlay.classList.add("hidden");
}

assetReportModalCloseBtn.addEventListener("click", closeAssetReportModal);

assetReportModalOverlay.addEventListener("click", (e) => {
  if (e.target === assetReportModalOverlay) closeAssetReportModal();
});

assetReportPrintBtn.addEventListener("click", async () => {
  closeAssetReportModal();
  await printAssetReport();
});

async function loadCustomers() {
  const { data, error } = await supabaseClient
    .from("customers")
    .select("id, name, birthday, phone, email, occupation, aum, risk_profile, memo, interest_sectors, preferred_contact")
    .order("created_at", { ascending: true });
  return error ? [] : data;
}

const customerDetailModalOverlay = document.getElementById("customer-detail-modal-overlay");
const customerDetailNameEl = document.getElementById("customer-detail-name");
const customerDetailVipBadgeEl = document.getElementById("customer-detail-vip-badge");
const customerDetailBodyEl = document.getElementById("customer-detail-body");

function openCustomerDetailModal(customer, isVip) {
  customerDetailNameEl.textContent = customer.name;
  customerDetailBodyEl.innerHTML = "";
  customerDetailVipBadgeEl.classList.toggle("hidden", !isVip);

  const badgeValues = [
    customer.preferred_contact,
    customer.risk_profile,
    ...(customer.interest_sectors || []),
  ].filter(Boolean);

  if (badgeValues.length) {
    const badgeGroup = document.createElement("div");
    badgeGroup.className = "customer-detail-badges";
    badgeValues.forEach((value, i) => {
      const badge = document.createElement("span");
      badge.className = `customer-detail-badge customer-detail-badge-${i % 3}`;
      badge.textContent = value;
      badgeGroup.appendChild(badge);
    });
    customerDetailBodyEl.appendChild(badgeGroup);
  }

  const lines = [
    `관리자산: ${Number(customer.aum) || 0}억원`,
    `생일: ${formatBirthday(customer.birthday)} (만 ${calculateAge(customer.birthday)}세)`,
    `연락처: ${formatPhone(customer.phone)}`,
    `이메일: ${customer.email || "-"}`,
    `직업: ${customer.occupation || "-"}`,
  ];

  lines.forEach((text) => {
    const p = document.createElement("p");
    p.className = "customer-detail";
    p.textContent = text;
    customerDetailBodyEl.appendChild(p);
  });

  if (customer.memo) {
    const memoLine = document.createElement("p");
    memoLine.className = "customer-memo";
    memoLine.textContent = `메모: ${customer.memo}`;
    customerDetailBodyEl.appendChild(memoLine);
  }

  const deleteBtnRow = document.createElement("div");
  deleteBtnRow.className = "customer-detail-footer";

  const deleteBtn = document.createElement("button");
  deleteBtn.className = "delete-btn";
  deleteBtn.textContent = "삭제";
  deleteBtn.addEventListener("click", () => {
    showConfirmModal(`${customer.name} 고객 정보를 삭제하시겠습니까?`, async () => {
      await supabaseClient.from("customers").delete().eq("id", customer.id);
      closeCustomerDetailModal();
      renderCustomers();
      renderCalendar();
    });
  });
  deleteBtnRow.appendChild(deleteBtn);

  const closeBtn = document.createElement("button");
  closeBtn.type = "button";
  closeBtn.className = "consultation-start-btn";
  closeBtn.textContent = "닫기";
  closeBtn.addEventListener("click", closeCustomerDetailModal);
  deleteBtnRow.appendChild(closeBtn);

  customerDetailBodyEl.appendChild(deleteBtnRow);

  customerDetailModalOverlay.classList.remove("hidden");
}

function closeCustomerDetailModal() {
  customerDetailModalOverlay.classList.add("hidden");
}

customerDetailModalOverlay.addEventListener("click", (e) => {
  if (e.target === customerDetailModalOverlay) closeCustomerDetailModal();
});

async function renderCustomers() {
  const customers = await loadCustomers();
  customerListEl.innerHTML = "";

  const totalAum = customers.reduce((sum, c) => sum + (Number(c.aum) || 0), 0);
  customerSummaryEl.textContent = `총 고객 수: ${customers.length}명 / 총 관리자산: ${totalAum}억원`;

  if (customers.length === 0) {
    customerListEl.innerHTML = '<li class="empty-message">등록된 고객이 없습니다.</li>';
    return;
  }

  const vipCount = Math.max(1, Math.ceil(customers.length * 0.1));
  const vipIds = new Set(
    [...customers]
      .sort((a, b) => (Number(b.aum) || 0) - (Number(a.aum) || 0))
      .slice(0, vipCount)
      .map((c) => c.id)
  );

  const sorted = customers
    .map((c) => ({ ...c, dday: daysUntilBirthday(c.birthday) }))
    .sort((a, b) => a.dday - b.dday);

  if (pinnedCustomerId) {
    const pinnedIndex = sorted.findIndex((c) => c.id === pinnedCustomerId);
    if (pinnedIndex > 0) {
      const [pinned] = sorted.splice(pinnedIndex, 1);
      sorted.unshift(pinned);
    }
  }

  sorted.forEach((customer) => {
    const li = document.createElement("li");
    const isSoon = customer.dday <= 7;
    li.className = isSoon ? "birthday-soon" : "";

    const top = document.createElement("div");
    top.className = "customer-card-top";

    const nameSpan = document.createElement("span");
    nameSpan.className = "customer-name customer-name-toggle";
    nameSpan.textContent = customer.name;
    nameSpan.addEventListener("click", () => openCustomerDetailModal(customer, vipIds.has(customer.id)));

    const infoBtn = document.createElement("button");
    infoBtn.type = "button";
    infoBtn.className = "report-btn info-check-btn";
    infoBtn.textContent = "고객정보 확인";
    infoBtn.addEventListener("click", () => openCustomerDetailModal(customer, vipIds.has(customer.id)));

    const reportBtn = document.createElement("button");
    reportBtn.type = "button";
    reportBtn.className = "report-btn";
    reportBtn.textContent = "보고서 출력";
    reportBtn.addEventListener("click", () => openAssetReportModal(customer));

    const badge = document.createElement("span");
    badge.className = "birthday-badge";
    if (isSoon) {
      badge.textContent = customer.dday === 0 ? "🎂 오늘 생일" : `🎂 D-${customer.dday}`;
    }

    const listDeleteBtn = document.createElement("button");
    listDeleteBtn.type = "button";
    listDeleteBtn.className = "watchlist-delete-btn";
    listDeleteBtn.textContent = "✕";
    listDeleteBtn.setAttribute("aria-label", "고객 삭제");
    listDeleteBtn.addEventListener("click", () => {
      showConfirmModal(`${customer.name} 고객 정보를 삭제하시겠습니까?`, async () => {
        await supabaseClient.from("customers").delete().eq("id", customer.id);
        renderCustomers();
        renderCalendar();
      });
    });

    const nameGroup = document.createElement("div");
    nameGroup.className = "customer-name-group";
    nameGroup.appendChild(nameSpan);
    nameGroup.appendChild(infoBtn);
    nameGroup.appendChild(reportBtn);

    const rightGroup = document.createElement("div");
    rightGroup.className = "customer-name-group";
    rightGroup.appendChild(badge);
    rightGroup.appendChild(listDeleteBtn);

    top.appendChild(nameGroup);
    top.appendChild(rightGroup);
    li.appendChild(top);
    customerListEl.appendChild(li);
  });
}

customerForm.addEventListener("submit", async (e) => {
  e.preventDefault();

  if (!customerBirthdayInput.value) {
    alert("생일을 올바르게 입력해주세요. (YYMMDD 6자리 입력 또는 달력에서 선택)");
    return;
  }

  const customer = {
    name: customerNameInput.value.trim(),
    birthday: customerBirthdayInput.value,
    phone: customerPhoneInput.value.trim(),
    email: customerEmailInput.value.trim(),
    occupation: customerOccupationInput.value.trim(),
    aum: customerAumInput.value ? Number(customerAumInput.value) : 0,
    risk_profile: customerRiskProfileInput.value,
    memo: customerMemoInput.value.trim(),
    interest_sectors: Array.from(selectedSectors),
    preferred_contact: selectedContact,
  };

  await supabaseClient.from("customers").insert(customer);

  customerForm.reset();
  selectedSectors.clear();
  selectedContact = null;
  sectorButtonGroupEl.querySelectorAll(".sector-btn.selected").forEach((btn) => btn.classList.remove("selected"));
  contactButtonGroupEl.querySelectorAll(".sector-btn.selected").forEach((btn) => btn.classList.remove("selected"));
  renderCustomers();
  renderCalendar();
  showInfoModal(`${customer.name} 고객 등록이 완료되었습니다.`, 2000);
});

let customerSearchRequestId = 0;

async function runCustomerSearch() {
  const requestId = ++customerSearchRequestId;
  const query = customerSearchInput.value.trim().toLowerCase().replace(/\s+/g, "");
  customerSearchResultsEl.innerHTML = "";

  if (!query) return;

  const customers = await loadCustomers();
  if (requestId !== customerSearchRequestId) return;

  const matches = customers.filter((c) => c.name.toLowerCase().replace(/\s+/g, "").includes(query));

  if (matches.length === 0) {
    customerSearchResultsEl.innerHTML = '<li class="empty-message">일치하는 고객이 없습니다.</li>';
    return;
  }

  const vipCount = Math.max(1, Math.ceil(customers.length * 0.1));
  const vipIds = new Set(
    [...customers]
      .sort((a, b) => (Number(b.aum) || 0) - (Number(a.aum) || 0))
      .slice(0, vipCount)
      .map((c) => c.id)
  );

  const customer = matches[0];
  const li = document.createElement("li");
  li.className = "customer-search-item";

  const nameSpan = document.createElement("span");
  nameSpan.className = "customer-search-name";
  nameSpan.textContent = matches.length > 1 ? `${customer.name} (검색어를 더 입력해 좁혀보세요)` : customer.name;

  const infoBtn = document.createElement("button");
  infoBtn.type = "button";
  infoBtn.className = "consultation-start-btn";
  infoBtn.textContent = "선택";
  infoBtn.addEventListener("click", () => {
    pinnedCustomerId = customer.id;
    renderCustomers();
    openCustomerDetailModal(customer, vipIds.has(customer.id));
  });

  li.appendChild(nameSpan);
  li.appendChild(infoBtn);
  customerSearchResultsEl.appendChild(li);
}

customerSearchInput.addEventListener("input", runCustomerSearch);

customerSearchForm.addEventListener("submit", (e) => {
  e.preventDefault();
  runCustomerSearch();
});

/* ---------- Work sites ---------- */

const worksiteForm = document.getElementById("worksite-form");
const worksiteNameInput = document.getElementById("worksite-name");
const worksiteUrlInput = document.getElementById("worksite-url");
const worksiteListEl = document.getElementById("worksite-list");

let draggedWorksiteId = null;

async function renderWorkSites() {
  const { data: sites, error } = await supabaseClient
    .from("work_sites")
    .select("id, name, url, sort_order")
    .order("sort_order", { ascending: true, nullsFirst: false })
    .order("created_at", { ascending: true });

  worksiteListEl.innerHTML = "";

  if (error) {
    worksiteListEl.innerHTML = '<li class="empty-message">업무 사이트를 불러오지 못했습니다.</li>';
    return;
  }

  if (sites.length === 0) {
    worksiteListEl.innerHTML = '<li class="empty-message">등록된 업무 사이트가 없습니다.</li>';
    return;
  }

  sites.forEach((site) => {
    const li = document.createElement("li");
    li.className = "worksite-item";
    li.draggable = true;

    li.addEventListener("dragstart", (e) => {
      draggedWorksiteId = site.id;
      li.classList.add("dragging");

      const ghost = document.createElement("div");
      ghost.className = "worksite-drag-ghost";
      ghost.textContent = site.name;
      document.body.appendChild(ghost);
      e.dataTransfer.setDragImage(ghost, 40, 24);
      setTimeout(() => ghost.remove(), 0);
    });

    li.addEventListener("dragend", () => {
      li.classList.remove("dragging");
    });

    li.addEventListener("dragover", (e) => {
      e.preventDefault();
      li.classList.add("drag-over");
    });

    li.addEventListener("dragleave", () => {
      li.classList.remove("drag-over");
    });

    li.addEventListener("drop", async (e) => {
      e.preventDefault();
      li.classList.remove("drag-over");
      if (!draggedWorksiteId || draggedWorksiteId === site.id) return;

      const fromIndex = sites.findIndex((s) => s.id === draggedWorksiteId);
      const toIndex = sites.findIndex((s) => s.id === site.id);
      if (fromIndex === -1 || toIndex === -1) return;

      const [moved] = sites.splice(fromIndex, 1);
      sites.splice(toIndex, 0, moved);

      await Promise.all(
        sites.map((s, i) => supabaseClient.from("work_sites").update({ sort_order: i }).eq("id", s.id))
      );

      draggedWorksiteId = null;
      renderWorkSites();
    });

    const link = document.createElement("a");
    link.className = "worksite-thumb-link";
    link.href = site.url;
    link.target = "_blank";
    link.rel = "noopener";

    const thumb = document.createElement("img");
    thumb.className = "worksite-thumb";
    thumb.loading = "lazy";
    thumb.alt = site.name;
    thumb.src = `https://s0.wp.com/mshots/v1/${encodeURIComponent(site.url)}?w=400&h=300`;

    link.appendChild(thumb);

    const footer = document.createElement("div");
    footer.className = "worksite-footer";

    const nameSpan = document.createElement("span");
    nameSpan.className = "worksite-name";
    nameSpan.textContent = site.name;

    const deleteBtn = document.createElement("button");
    deleteBtn.type = "button";
    deleteBtn.className = "watchlist-delete-btn";
    deleteBtn.textContent = "✕";
    deleteBtn.addEventListener("click", async () => {
      await supabaseClient.from("work_sites").delete().eq("id", site.id);
      renderWorkSites();
    });

    footer.appendChild(nameSpan);
    footer.appendChild(deleteBtn);

    li.appendChild(link);
    li.appendChild(footer);
    worksiteListEl.appendChild(li);
  });
}

worksiteForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  const name = worksiteNameInput.value.trim();
  const url = worksiteUrlInput.value.trim();
  if (!name || !url) return;

  await supabaseClient.from("work_sites").insert({ name, url });

  worksiteForm.reset();
  renderWorkSites();
});

/* ---------- Main tab ---------- */

const mainTodayTodosEl = document.getElementById("main-today-todos");
const mainTodayTodoCountEl = document.getElementById("main-today-todo-count");
const mainMemoInput = document.getElementById("main-memo-input");
const mainMemoSaveBtn = document.getElementById("main-memo-save-btn");

async function renderMainTodayTodos() {
  const now = new Date();
  const todayKey = formatDateKey(now.getFullYear(), now.getMonth(), now.getDate());

  const { data: todos } = await supabaseClient
    .from("todos")
    .select("id, text, done")
    .eq("date", todayKey)
    .order("created_at", { ascending: true });

  mainTodayTodosEl.innerHTML = "";

  if (todos && todos.length) {
    const consultationCount = todos.filter((t) => t.text.includes("상담 일정:")).length;
    mainTodayTodoCountEl.textContent = consultationCount
      ? `총 ${todos.length}건 · 상담 ${consultationCount}건`
      : `${todos.length}건`;
  } else {
    mainTodayTodoCountEl.textContent = "";
  }

  if (!todos || todos.length === 0) {
    mainTodayTodosEl.innerHTML = '<li class="empty-message">오늘 등록된 일정이 없습니다.</li>';
    return;
  }

  todos.forEach((item) => {
    const li = document.createElement("li");
    li.className = item.done ? "done" : "";
    li.textContent = item.text;
    mainTodayTodosEl.appendChild(li);
  });
}

mainMemoSaveBtn.addEventListener("click", async () => {
  const text = mainMemoInput.value.trim();
  if (!text) return;

  await supabaseClient.from("memos").insert({ text });

  mainMemoInput.value = "";
  renderMemos();
});

/* ---------- Consultation schedule modal (Main tab) ---------- */

const scheduleModalOverlay = document.getElementById("schedule-modal-overlay");
const scheduleModalCloseBtn = document.getElementById("schedule-modal-close-btn");
const scheduleOpenBtn = document.getElementById("schedule-open-btn");
const scheduleModeExistingBtn = document.getElementById("schedule-mode-existing-btn");
const scheduleModeNewBtn = document.getElementById("schedule-mode-new-btn");
const scheduleExistingSection = document.getElementById("schedule-existing-section");
const scheduleNewSection = document.getElementById("schedule-new-section");
const scheduleCustomerSearchInput = document.getElementById("schedule-customer-search");
const scheduleCustomerResultsEl = document.getElementById("schedule-customer-results");
const scheduleSelectedCustomerLabelEl = document.getElementById("schedule-selected-customer-label");
const scheduleNewNameInput = document.getElementById("schedule-new-name");
const scheduleNewBirthdayDisplay = document.getElementById("schedule-new-birthday-display");
const scheduleNewBirthdayInput = document.getElementById("schedule-new-birthday");
const scheduleNewPhoneInput = document.getElementById("schedule-new-phone");
const scheduleNewEmailInput = document.getElementById("schedule-new-email");
const scheduleForm = document.getElementById("schedule-form");
const scheduleDateInput = document.getElementById("schedule-date");
const scheduleTimeInput = document.getElementById("schedule-time");
const scheduleNoteInput = document.getElementById("schedule-note");
const scheduleMessageEl = document.getElementById("schedule-message");

let scheduleMode = "existing";
let scheduleSelectedCustomer = null;

function setScheduleMode(mode) {
  scheduleMode = mode;
  scheduleModeExistingBtn.classList.toggle("selected", mode === "existing");
  scheduleModeNewBtn.classList.toggle("selected", mode === "new");
  scheduleExistingSection.classList.toggle("hidden", mode !== "existing");
  scheduleNewSection.classList.toggle("hidden", mode !== "new");
}

scheduleModeExistingBtn.addEventListener("click", () => setScheduleMode("existing"));
scheduleModeNewBtn.addEventListener("click", () => setScheduleMode("new"));

function openScheduleModal() {
  scheduleMessageEl.textContent = "";
  scheduleSelectedCustomer = null;
  scheduleSelectedCustomerLabelEl.textContent = "";
  scheduleCustomerSearchInput.value = "";
  scheduleCustomerResultsEl.innerHTML = "";
  scheduleNewNameInput.value = "";
  scheduleNewBirthdayDisplay.value = "";
  scheduleNewBirthdayInput.value = "";
  scheduleNewPhoneInput.value = "";
  scheduleNewEmailInput.value = "";
  scheduleNoteInput.value = "";

  const now = new Date();
  scheduleDateInput.value = formatDateKey(now.getFullYear(), now.getMonth(), now.getDate());
  scheduleTimeInput.value = `${pad2(now.getHours())}:${pad2(now.getMinutes())}`;

  setScheduleMode("existing");
  scheduleModalOverlay.classList.remove("hidden");
}

function closeScheduleModal() {
  scheduleModalOverlay.classList.add("hidden");
}

scheduleOpenBtn.addEventListener("click", openScheduleModal);
scheduleModalCloseBtn.addEventListener("click", closeScheduleModal);

scheduleModalOverlay.addEventListener("click", (e) => {
  if (e.target === scheduleModalOverlay) closeScheduleModal();
});

let scheduleCustomerSearchRequestId = 0;

scheduleCustomerSearchInput.addEventListener("input", async () => {
  const requestId = ++scheduleCustomerSearchRequestId;
  const query = scheduleCustomerSearchInput.value.trim().toLowerCase().replace(/\s+/g, "");
  const digitsQuery = query.replace(/\D/g, "");
  scheduleCustomerResultsEl.innerHTML = "";
  if (!query) return;

  const customers = await loadCustomers();
  if (requestId !== scheduleCustomerSearchRequestId) return;

  const matches = customers.filter(
    (c) =>
      c.name.toLowerCase().replace(/\s+/g, "").includes(query) ||
      (digitsQuery && (c.phone || "").replace(/\D/g, "").includes(digitsQuery))
  );

  if (matches.length === 0) {
    scheduleCustomerResultsEl.innerHTML = '<li class="empty-message">일치하는 고객이 없습니다.</li>';
    return;
  }

  const customer = matches[0];
  const li = document.createElement("li");
  li.className = "customer-search-item";

  const nameSpan = document.createElement("span");
  nameSpan.className = "customer-search-name";
  nameSpan.textContent = matches.length > 1 ? `${customer.name} (검색어를 더 입력해 좁혀보세요)` : customer.name;

  const selectBtn = document.createElement("button");
  selectBtn.type = "button";
  selectBtn.className = "consultation-start-btn";
  selectBtn.textContent = "선택";
  selectBtn.addEventListener("click", () => {
    scheduleSelectedCustomer = { id: customer.id, name: customer.name };
    scheduleSelectedCustomerLabelEl.textContent = `선택된 고객: ${customer.name}`;
    scheduleCustomerResultsEl.innerHTML = "";
    scheduleCustomerSearchInput.value = "";
  });

  li.appendChild(nameSpan);
  li.appendChild(selectBtn);
  scheduleCustomerResultsEl.appendChild(li);
});

scheduleNewBirthdayDisplay.addEventListener("input", () => {
  scheduleNewBirthdayDisplay.value = scheduleNewBirthdayDisplay.value.replace(/\D/g, "").slice(0, 6);
  scheduleNewBirthdayInput.value = yymmddToIso(scheduleNewBirthdayDisplay.value) || "";
});

scheduleForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  scheduleMessageEl.textContent = "";

  const date = scheduleDateInput.value;
  const time = scheduleTimeInput.value;
  if (!date || !time) return;

  let customerName;

  if (scheduleMode === "existing") {
    if (!scheduleSelectedCustomer) {
      scheduleMessageEl.textContent = "고객을 검색해서 선택해주세요.";
      return;
    }
    customerName = scheduleSelectedCustomer.name;
  } else {
    const name = scheduleNewNameInput.value.trim();
    const phone = scheduleNewPhoneInput.value.trim();
    if (!name || !scheduleNewBirthdayInput.value || !phone) {
      scheduleMessageEl.textContent = "신규 고객명, 생일(YYMMDD), 연락처를 올바르게 입력해주세요.";
      return;
    }

    const { data: inserted, error } = await supabaseClient
      .from("customers")
      .insert({
        name,
        birthday: scheduleNewBirthdayInput.value,
        phone,
        email: scheduleNewEmailInput.value.trim(),
      })
      .select()
      .single();

    if (error || !inserted) {
      scheduleMessageEl.textContent = "신규 고객 등록에 실패했습니다.";
      return;
    }

    customerName = inserted.name;
    renderCustomers();
  }

  const todoText = `[${time}]\n${customerName}`;
  await supabaseClient.from("todos").insert({ date, text: todoText });

  closeScheduleModal();
  renderCalendar();
  renderMainTodayTodos();
  showInfoModal(`${customerName} 고객 상담일정 등록이 완료되었습니다.`, 2000);
});

/* ---------- App init (called after login) ---------- */

function initApp() {
  switchTab("main");
  renderDateAndGreeting();
  renderWatchlist();
  renderMemos();
  renderCalendar();
  renderCustomers();
  renderWorkSites();
  renderMainTodayTodos();
}
