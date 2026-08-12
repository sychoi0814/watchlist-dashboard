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

function showInfoModal(message) {
  infoModalMessageEl.textContent = message;
  infoModalOverlay.classList.remove("hidden");
}

function closeInfoModal() {
  infoModalOverlay.classList.add("hidden");
}

infoModalCloseBtn.addEventListener("click", closeInfoModal);
infoModalOkBtn.addEventListener("click", closeInfoModal);

infoModalOverlay.addEventListener("click", (e) => {
  if (e.target === infoModalOverlay) closeInfoModal();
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
const profileBranchInput = document.getElementById("profile-branch");
const profileMessageEl = document.getElementById("profile-message");

async function openProfileModal() {
  profileMessageEl.textContent = "";
  const { data } = await supabaseClient.auth.getUser();
  profileNameInput.value = data?.user?.user_metadata?.name || "";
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
  const branch = profileBranchInput.value.trim();

  const { error } = await supabaseClient.auth.updateUser({ data: { name, branch } });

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
    activeConsultationCustomerId = null;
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
        await supabaseClient.from("todos").update({ done: checkbox.checked }).eq("id", item.id);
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

function buildBirthdayMessage(customerName, advisorName, branch) {
  const introLine =
    advisorName && branch
      ? `안녕하세요, ${branch} ${advisorName}입니다.`
      : advisorName
      ? `안녕하세요, ${advisorName}입니다.`
      : "안녕하세요.";

  return [
    introLine,
    `${customerName} 고객님, 생신을 진심으로 축하드립니다!`,
    "앞으로도 건강과 행복이 가득하시길 바랍니다.",
  ].join("\n");
}

async function openBirthdayContactModal(customer) {
  const { data } = await supabaseClient.auth.getUser();
  const advisorName = data?.user?.user_metadata?.name;
  const branch = data?.user?.user_metadata?.branch;

  birthdayContactNameEl.textContent = customer.name;
  birthdayContactPhoneEl.textContent = `연락처: ${formatPhone(customer.phone)}`;
  birthdayContactMessageEl.value = buildBirthdayMessage(customer.name, advisorName, branch);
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

/* ---------- Customer management ---------- */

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

function createConsultationButton(customerId) {
  const btn = document.createElement("button");
  btn.type = "button";
  btn.className = "consultation-start-btn";
  btn.textContent = "상담시작";
  btn.addEventListener("click", () => startConsultation(customerId));
  return btn;
}

async function loadCustomers() {
  const { data, error } = await supabaseClient
    .from("customers")
    .select("id, name, birthday, phone, occupation, aum, risk_profile, memo, interest_sectors, preferred_contact")
    .order("created_at", { ascending: true });
  return error ? [] : data;
}

const customerDetailModalOverlay = document.getElementById("customer-detail-modal-overlay");
const customerDetailModalCloseBtn = document.getElementById("customer-detail-modal-close-btn");
const customerDetailNameEl = document.getElementById("customer-detail-name");
const customerDetailVipBadgeEl = document.getElementById("customer-detail-vip-badge");
const customerDetailBodyEl = document.getElementById("customer-detail-body");
const customerDetailConsultationBtn = document.getElementById("customer-detail-consultation-btn");

function openCustomerDetailModal(customer, isVip) {
  customerDetailNameEl.textContent = customer.name;
  customerDetailBodyEl.innerHTML = "";
  customerDetailVipBadgeEl.classList.toggle("hidden", !isVip);

  const lines = [
    `생일: ${formatBirthday(customer.birthday)} (만 ${calculateAge(customer.birthday)}세)`,
    `연락처: ${formatPhone(customer.phone)}`,
    `직업: ${customer.occupation || "-"}`,
    `투자성향: ${customer.risk_profile || "-"}`,
    `관심 섹터: ${customer.interest_sectors && customer.interest_sectors.length ? customer.interest_sectors.join(", ") : "-"}`,
    `선호 연락방식: ${customer.preferred_contact || "-"}`,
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

  const aumLine = document.createElement("p");
  aumLine.className = "customer-detail";
  aumLine.textContent = `관리자산: ${Number(customer.aum) || 0}억원`;
  customerDetailBodyEl.appendChild(aumLine);

  const deleteBtn = document.createElement("button");
  deleteBtn.className = "delete-btn";
  deleteBtn.textContent = "삭제";
  deleteBtn.addEventListener("click", async () => {
    await supabaseClient.from("customers").delete().eq("id", customer.id);
    if (activeConsultationCustomerId === customer.id) {
      activeConsultationCustomerId = null;
      renderConsultationTab();
    }
    closeCustomerDetailModal();
    renderCustomers();
    renderCalendar();
  });
  customerDetailBodyEl.appendChild(deleteBtn);

  customerDetailConsultationBtn.onclick = () => {
    closeCustomerDetailModal();
    startConsultation(customer.id);
  };

  customerDetailModalOverlay.classList.remove("hidden");
}

function closeCustomerDetailModal() {
  customerDetailModalOverlay.classList.add("hidden");
}

customerDetailModalCloseBtn.addEventListener("click", closeCustomerDetailModal);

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

    const badge = document.createElement("span");
    badge.className = "birthday-badge";
    if (isSoon) {
      badge.textContent = customer.dday === 0 ? "🎂 오늘 생일" : `🎂 D-${customer.dday}`;
    }

    top.appendChild(nameSpan);
    top.appendChild(badge);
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
});

async function runCustomerSearch() {
  const query = customerSearchInput.value.trim().toLowerCase();
  customerSearchResultsEl.innerHTML = "";

  if (!query) return;

  const customers = await loadCustomers();
  const matches = customers.filter((c) => c.name.toLowerCase().includes(query));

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
}

customerSearchInput.addEventListener("input", runCustomerSearch);

customerSearchForm.addEventListener("submit", (e) => {
  e.preventDefault();
  runCustomerSearch();
});

/* ---------- Consultation records ---------- */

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

async function renderConsultationLogs(customerId) {
  const { data: logs } = await supabaseClient
    .from("consultation_logs")
    .select("id, date, note")
    .eq("customer_id", customerId)
    .order("date", { ascending: false });

  consultationLogListEl.innerHTML = "";

  if (!logs || logs.length === 0) {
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
    deleteBtn.addEventListener("click", async () => {
      await supabaseClient.from("consultation_logs").delete().eq("id", log.id);
      renderConsultationLogs(customerId);
    });

    li.appendChild(dateSpan);
    li.appendChild(noteSpan);
    li.appendChild(deleteBtn);
    consultationLogListEl.appendChild(li);
  });
}

async function renderConsultationTab() {
  if (!activeConsultationCustomerId) {
    consultationEmptyEl.classList.remove("hidden");
    consultationContentEl.classList.add("hidden");
    return;
  }

  const { data: customer } = await supabaseClient
    .from("customers")
    .select("id, name, birthday, occupation, risk_profile")
    .eq("id", activeConsultationCustomerId)
    .maybeSingle();

  if (!customer) {
    activeConsultationCustomerId = null;
    consultationEmptyEl.classList.remove("hidden");
    consultationContentEl.classList.add("hidden");
    return;
  }

  consultationEmptyEl.classList.add("hidden");
  consultationContentEl.classList.remove("hidden");

  consultationCustomerNameEl.textContent = customer.name;
  consultationCustomerMetaEl.textContent = `만 ${calculateAge(customer.birthday)}세 · ${customer.occupation || "직업 미입력"} · 투자성향: ${customer.risk_profile || "미입력"}`;

  const riskLevel = RISK_PROFILES.indexOf(customer.risk_profile) + 1;
  const unsuitable = INVESTMENT_PRODUCTS.filter((p) => p.riskLevel > riskLevel);
  const suitable = INVESTMENT_PRODUCTS.filter((p) => p.riskLevel <= riskLevel);

  renderProductList(consultationUnsuitableListEl, unsuitable, true);
  renderProductList(consultationSuitableListEl, suitable, false);

  const now = new Date();
  consultationLogDateInput.value = formatDateKey(now.getFullYear(), now.getMonth(), now.getDate());
  renderConsultationLogs(customer.id);
}

consultationLogForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  if (!activeConsultationCustomerId) return;

  const date = consultationLogDateInput.value;
  const note = consultationLogNoteInput.value.trim();
  if (!date || !note) return;

  await supabaseClient
    .from("consultation_logs")
    .insert({ customer_id: activeConsultationCustomerId, date, note });

  consultationLogNoteInput.value = "";
  renderConsultationLogs(activeConsultationCustomerId);
});

/* ---------- App init (called after login) ---------- */

function initApp() {
  switchTab("watchlist");
  renderDateAndGreeting();
  renderWatchlist();
  renderMemos();
  renderCalendar();
  renderCustomers();
  renderConsultationTab();
}
