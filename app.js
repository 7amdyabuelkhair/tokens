const { createClient } = window.supabase;
const db = createClient(window.APP_CONFIG.supabaseUrl, window.APP_CONFIG.supabaseAnonKey);

const i18n = {
  en: {
    titleMain: "Token Sales Manager",
    titleSub: "Manage token pricing, sales team, and profit in one place",
    tabDashboard: "Dashboard & Pricing",
    tabTeam: "Sales Team",
    tabOwner: "Owner Revenue"
  },
  ar: {
    titleMain: "إدارة مبيعات التوكن",
    titleSub: "إدارة تسعير التوكن وفريق المبيعات والربح في مكان واحد",
    tabDashboard: "لوحة التحكم والتسعير",
    tabTeam: "فريق المبيعات",
    tabOwner: "إيراد المالك"
  }
};

const state = {
  tiers: [],
  team: [],
  sales: [],
  ownerRevenue: [],
  selectedMemberId: null,
  editingSaleId: null,
  lang: "en",
  historyFilter: { from: "", to: "" },
  ownerFilter: { from: "", to: "" }
};

const el = {
  tabs: document.querySelectorAll(".tab"),
  pages: document.querySelectorAll(".page"),
  toast: document.getElementById("toast"),
  langToggle: document.getElementById("langToggle"),
  dayProfit: document.getElementById("dayProfit"),
  totalProfit: document.getElementById("totalProfit"),
  dayPayout: document.getElementById("dayPayout"),
  dayRevenue: document.getElementById("dayRevenue"),
  tierForm: document.getElementById("tierForm"),
  tierMinTokens: document.getElementById("tierMinTokens"),
  tierPrice: document.getElementById("tierPrice"),
  tiersBody: document.getElementById("tiersBody"),
  teamForm: document.getElementById("teamForm"),
  memberName: document.getElementById("memberName"),
  memberPhone: document.getElementById("memberPhone"),
  teamList: document.getElementById("teamList"),
  memberModal: document.getElementById("memberModal"),
  closeMemberModal: document.getElementById("closeMemberModal"),
  memberInfo: document.getElementById("memberInfo"),
  teamImportFile: document.getElementById("teamImportFile"),
  teamImportBtn: document.getElementById("teamImportBtn"),
  saleForm: document.getElementById("saleForm"),
  saleTokens: document.getElementById("saleTokens"),
  saleDate: document.getElementById("saleDate"),
  salePrice: document.getElementById("salePrice"),
  saleTotal: document.getElementById("saleTotal"),
  historyBody: document.getElementById("historyBody"),
  historyFrom: document.getElementById("historyFrom"),
  historyTo: document.getElementById("historyTo"),
  applyHistoryFilter: document.getElementById("applyHistoryFilter"),
  clearHistoryFilter: document.getElementById("clearHistoryFilter"),
  btnSaleSubmit: document.getElementById("btnSaleSubmit"),
  ownerForm: document.getElementById("ownerForm"),
  ownerRevenue: document.getElementById("ownerRevenue"),
  ownerDate: document.getElementById("ownerDate"),
  ownerNotes: document.getElementById("ownerNotes"),
  ownerTotalPayout: document.getElementById("ownerTotalPayout"),
  ownerTotalRevenue: document.getElementById("ownerTotalRevenue"),
  ownerCalculatedProfit: document.getElementById("ownerCalculatedProfit"),
  ownerHistoryBody: document.getElementById("ownerHistoryBody"),
  ownerFrom: document.getElementById("ownerFrom"),
  ownerTo: document.getElementById("ownerTo"),
  applyOwnerFilter: document.getElementById("applyOwnerFilter"),
  clearOwnerFilter: document.getElementById("clearOwnerFilter"),
  exportCsvBtn: document.getElementById("exportCsvBtn"),
  exportPdfBtn: document.getElementById("exportPdfBtn")
};

init();

async function init() {
  el.saleDate.value = todayDate();
  el.ownerDate.value = todayDate();
  bindEvents();
  applyLanguage();
  await loadAll();
  renderAll();
}

function bindEvents() {
  el.tabs.forEach((tab) => tab.addEventListener("click", () => setPage(tab.dataset.tab)));
  el.langToggle.addEventListener("click", toggleLanguage);
  el.tierForm.addEventListener("submit", addTier);
  el.teamForm.addEventListener("submit", addTeamMember);
  el.teamImportBtn.addEventListener("click", importTeamSheet);
  el.saleForm.addEventListener("submit", submitSale);
  el.saleTokens.addEventListener("input", computeSalePreview);
  el.ownerForm.addEventListener("submit", addOwnerRevenue);
  el.applyHistoryFilter.addEventListener("click", () => {
    state.historyFilter = { from: el.historyFrom.value, to: el.historyTo.value };
    renderSelectedMember();
  });
  el.clearHistoryFilter.addEventListener("click", () => {
    el.historyFrom.value = "";
    el.historyTo.value = "";
    state.historyFilter = { from: "", to: "" };
    renderSelectedMember();
  });
  el.applyOwnerFilter.addEventListener("click", () => {
    state.ownerFilter = { from: el.ownerFrom.value, to: el.ownerTo.value };
    renderOwnerPage();
  });
  el.clearOwnerFilter.addEventListener("click", () => {
    el.ownerFrom.value = "";
    el.ownerTo.value = "";
    state.ownerFilter = { from: "", to: "" };
    renderOwnerPage();
  });
  el.exportCsvBtn.addEventListener("click", exportDailyCsv);
  el.exportPdfBtn.addEventListener("click", exportDailyPdf);
  el.closeMemberModal.addEventListener("click", closeMemberModal);
  el.memberModal.addEventListener("click", (e) => {
    if (e.target === el.memberModal) closeMemberModal();
  });
}

function toggleLanguage() {
  state.lang = state.lang === "en" ? "ar" : "en";
  applyLanguage();
}

function applyLanguage() {
  const isAr = state.lang === "ar";
  document.documentElement.lang = isAr ? "ar" : "en";
  document.documentElement.dir = isAr ? "rtl" : "ltr";
  el.langToggle.textContent = isAr ? "EN" : "AR";
  const dict = i18n[state.lang];
  Object.entries(dict).forEach(([id, value]) => {
    const node = document.getElementById(id);
    if (node) node.textContent = value;
  });
}

function setPage(pageId) {
  el.tabs.forEach((x) => x.classList.toggle("active", x.dataset.tab === pageId));
  el.pages.forEach((x) => x.classList.toggle("active", x.id === pageId));
}

async function loadAll() {
  await Promise.all([loadTiers(), loadTeam(), loadSales(), loadOwnerRevenue()]);
}

async function loadTiers() {
  const { data, error } = await db.from("pricing_tiers").select("*").order("min_tokens", { ascending: true });
  if (error) return showToast(error.message, true);
  state.tiers = data || [];
}

async function loadTeam() {
  const { data, error } = await db.from("sales_team").select("*").order("created_at", { ascending: true });
  if (error) return showToast(error.message, true);
  state.team = data || [];
}

async function loadSales() {
  const { data, error } = await db.from("team_sales").select("*").order("sale_date", { ascending: false });
  if (error) return showToast(error.message, true);
  state.sales = data || [];
}

async function loadOwnerRevenue() {
  const { data, error } = await db.from("owner_revenue").select("*").order("revenue_date", { ascending: false });
  if (error) return showToast(error.message, true);
  state.ownerRevenue = data || [];
}

function renderAll() {
  renderDashboard();
  renderTiers();
  renderTeam();
  renderSelectedMember();
  renderOwnerPage();
  computeSalePreview();
}

function renderDashboard() {
  const today = todayDate();
  const dayPayout = sum(state.sales.filter((x) => x.sale_date === today), "total_amount");
  const dayRevenue = sum(state.ownerRevenue.filter((x) => x.revenue_date === today), "total_revenue");
  const totalPayout = sum(state.sales, "total_amount");
  const totalRevenue = sum(state.ownerRevenue, "total_revenue");
  el.dayPayout.textContent = money(dayPayout);
  el.dayRevenue.textContent = money(dayRevenue);
  el.dayProfit.textContent = money(dayRevenue - dayPayout);
  el.totalProfit.textContent = money(totalRevenue - totalPayout);
}

function renderTiers() {
  el.tiersBody.innerHTML = "";
  const sorted = [...state.tiers].sort((a, b) => Number(a.min_tokens) - Number(b.min_tokens));
  sorted.forEach((tier, index) => {
    const nextTier = sorted[index + 1];
    const maxTokens = nextTier ? Number(nextTier.min_tokens) - 1 : "∞";
    const row = document.createElement("tr");
    row.innerHTML = `<td>${tier.min_tokens}</td><td>${maxTokens}</td><td>${money(tier.price_per_token)}</td><td><button type="button" data-id="${tier.id}" class="delete-tier light-btn">Delete</button></td>`;
    el.tiersBody.appendChild(row);
  });
  document.querySelectorAll(".delete-tier").forEach((btn) => {
    btn.addEventListener("click", async () => {
      const { error } = await db.from("pricing_tiers").delete().eq("id", btn.dataset.id);
      if (error) return showToast(error.message, true);
      await loadTiers();
      renderTiers();
      computeSalePreview();
      showToast("Tier deleted");
    });
  });
}

function renderTeam() {
  el.teamList.innerHTML = "";
  state.team.forEach((member) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.textContent = member.name;
    btn.classList.toggle("active", member.id === state.selectedMemberId);
    btn.addEventListener("click", () => {
      state.selectedMemberId = member.id;
      renderTeam();
      renderSelectedMember();
      openMemberModal();
    });
    el.teamList.appendChild(btn);
  });
}

function renderSelectedMember() {
  const member = state.team.find((x) => x.id === state.selectedMemberId);
  if (!member) {
    el.memberInfo.className = "empty";
    el.memberInfo.textContent = "Select a sales team person from the list.";
    const selectedTitle = document.getElementById("selectedPersonTitle");
    if (selectedTitle) selectedTitle.textContent = "Selected Person";
    el.historyBody.innerHTML = "";
    return;
  }
  const waPhone = `+2${String(member.phone || "").replace(/[^\d]/g, "")}`;
  const allHistory = state.sales.filter((s) => s.team_member_id === member.id);
  const history = filterByDateRange(allHistory, "sale_date", state.historyFilter.from, state.historyFilter.to);
  const totalTokens = allHistory.reduce((acc, s) => acc + Number(s.tokens), 0);
  const totalEarned = sum(allHistory, "total_amount");
  el.memberInfo.className = "";
  const selectedTitle = document.getElementById("selectedPersonTitle");
  if (selectedTitle) {
    selectedTitle.textContent = `Selected Person: ${member.name}`;
  }
  el.memberInfo.innerHTML = `<strong>${escapeHtml(member.name)}</strong><br />Phone: ${escapeHtml(member.phone)}<br />Total Tokens: ${totalTokens}<br />Total Team Price: ${money(totalEarned)}<br /><a class="wa-link" href="https://wa.me/${encodeURIComponent(waPhone)}" target="_blank">Open WhatsApp (wa.me/${waPhone})</a>`;
  el.historyBody.innerHTML = "";
  history.forEach((sale) => {
    const tr = document.createElement("tr");
    tr.innerHTML = `<td>${sale.sale_date}</td><td>${sale.tokens}</td><td>${money(sale.price_per_token)}</td><td>${money(sale.total_amount)}</td><td><button class="light-btn sale-edit" data-id="${sale.id}" type="button">Edit</button> <button class="light-btn sale-delete" data-id="${sale.id}" type="button">Delete</button></td>`;
    el.historyBody.appendChild(tr);
  });
  document.querySelectorAll(".sale-edit").forEach((btn) => {
    btn.addEventListener("click", () => startEditSale(btn.dataset.id));
  });
  document.querySelectorAll(".sale-delete").forEach((btn) => {
    btn.addEventListener("click", () => deleteSale(btn.dataset.id));
  });
}

function renderOwnerPage() {
  const totalPayout = sum(state.sales, "total_amount");
  const totalRevenue = sum(state.ownerRevenue, "total_revenue");
  el.ownerTotalPayout.textContent = money(totalPayout);
  el.ownerTotalRevenue.textContent = money(totalRevenue);
  el.ownerCalculatedProfit.textContent = money(totalRevenue - totalPayout);
  const list = filterByDateRange(state.ownerRevenue, "revenue_date", state.ownerFilter.from, state.ownerFilter.to);
  el.ownerHistoryBody.innerHTML = "";
  list.forEach((r) => {
    const tr = document.createElement("tr");
    tr.innerHTML = `<td>${r.revenue_date}</td><td>${money(r.total_revenue)}</td><td>${escapeHtml(r.notes || "-")}</td>`;
    el.ownerHistoryBody.appendChild(tr);
  });
}

function getTierPrice(tokens) {
  const t = Number(tokens);
  if (!Number.isFinite(t) || t <= 0) return 0;
  const sorted = [...state.tiers].sort((a, b) => b.min_tokens - a.min_tokens);
  const tier = sorted.find((x) => t >= Number(x.min_tokens));
  return tier ? Number(tier.price_per_token) : 0;
}

function computeSalePreview() {
  const tokens = Number(el.saleTokens.value);
  const price = getTierPrice(tokens);
  el.salePrice.value = money(price);
  el.saleTotal.value = money(tokens > 0 ? tokens * price : 0);
}

async function addTier(e) {
  e.preventDefault();
  const min_tokens = Number(el.tierMinTokens.value);
  const price_per_token = Number(el.tierPrice.value);
  if (!Number.isFinite(min_tokens) || min_tokens < 0) return showToast("Invalid min tokens", true);
  if (!Number.isFinite(price_per_token) || price_per_token < 0) return showToast("Invalid price", true);
  if (!state.tiers.length && min_tokens !== 0) {
    return showToast("First tier must start from 0", true);
  }
  const { error } = await db.from("pricing_tiers").insert({ min_tokens, price_per_token });
  if (error) return showToast(error.message, true);
  el.tierForm.reset();
  await loadTiers();
  renderTiers();
  showToast("Pricing tier added");
}

async function addTeamMember(e) {
  e.preventDefault();
  const name = el.memberName.value.trim();
  const phone = el.memberPhone.value.trim();
  if (!name || !phone) return showToast("Name and phone are required", true);
  const { error } = await db.from("sales_team").insert({ name, phone });
  if (error) return showToast(error.message, true);
  el.teamForm.reset();
  await loadTeam();
  renderTeam();
  renderSelectedMember();
  showToast("Sales team person added");
}

async function importTeamSheet() {
  const file = el.teamImportFile.files[0];
  if (!file) return showToast("Choose Excel/CSV file first", true);
  try {
    const data = await file.arrayBuffer();
    const wb = XLSX.read(data, { type: "array" });
    const sheet = wb.Sheets[wb.SheetNames[0]];
    const rows = XLSX.utils.sheet_to_json(sheet, { defval: "" });
    if (!rows.length) return showToast("No rows found", true);
    const payload = rows.map((r) => ({
      name: String(r.name || r.Name || r.NAME || "").trim(),
      phone: String(r.phone || r.Phone || r.PHONE || r.number || r.Number || "").trim()
    })).filter((x) => x.name && x.phone);
    if (!payload.length) return showToast("Use columns: name, phone", true);
    const { error } = await db.from("sales_team").insert(payload);
    if (error) return showToast(error.message, true);
    el.teamImportFile.value = "";
    await loadTeam();
    renderTeam();
    renderSelectedMember();
    showToast(`Imported ${payload.length} team members`);
  } catch (err) {
    showToast(err.message || "Import failed", true);
  }
}

async function submitSale(e) {
  e.preventDefault();
  if (!state.selectedMemberId) return showToast("Select a sales person first", true);
  const tokens = Number(el.saleTokens.value);
  const sale_date = el.saleDate.value || todayDate();
  const price_per_token = getTierPrice(tokens);
  const total_amount = tokens * price_per_token;
  if (!Number.isFinite(tokens) || tokens <= 0) return showToast("Invalid tokens", true);
  if (!price_per_token) return showToast("No pricing tier found", true);
  let error;
  if (state.editingSaleId) {
    ({ error } = await db.from("team_sales").update({ tokens, price_per_token, total_amount, sale_date }).eq("id", state.editingSaleId));
  } else {
    ({ error } = await db.from("team_sales").insert({ team_member_id: state.selectedMemberId, tokens, price_per_token, total_amount, sale_date }));
  }
  if (error) return showToast(error.message, true);
  resetSaleForm();
  await loadSales();
  renderSelectedMember();
  renderDashboard();
  renderOwnerPage();
  showToast(state.editingSaleId ? "Sale updated" : "Sale added");
}

function startEditSale(saleId) {
  const sale = state.sales.find((x) => x.id === saleId);
  if (!sale) return;
  state.editingSaleId = sale.id;
  el.saleTokens.value = sale.tokens;
  el.saleDate.value = sale.sale_date;
  computeSalePreview();
  el.btnSaleSubmit.textContent = "Update Sale";
}

async function deleteSale(saleId) {
  const { error } = await db.from("team_sales").delete().eq("id", saleId);
  if (error) return showToast(error.message, true);
  if (state.editingSaleId === saleId) resetSaleForm();
  await loadSales();
  renderSelectedMember();
  renderDashboard();
  renderOwnerPage();
  showToast("Sale deleted");
}

function resetSaleForm() {
  state.editingSaleId = null;
  el.saleForm.reset();
  el.saleDate.value = todayDate();
  computeSalePreview();
  el.btnSaleSubmit.textContent = "Add Sale For Selected Person";
}

function openMemberModal() {
  el.memberModal.classList.add("open");
}

function closeMemberModal() {
  el.memberModal.classList.remove("open");
}

async function addOwnerRevenue(e) {
  e.preventDefault();
  const total_revenue = Number(el.ownerRevenue.value);
  const revenue_date = el.ownerDate.value || todayDate();
  const notes = el.ownerNotes.value.trim();
  if (!Number.isFinite(total_revenue) || total_revenue < 0) return showToast("Invalid owner revenue value", true);
  const { error } = await db.from("owner_revenue").insert({ total_revenue, revenue_date, notes });
  if (error) return showToast(error.message, true);
  el.ownerForm.reset();
  el.ownerDate.value = todayDate();
  await loadOwnerRevenue();
  renderDashboard();
  renderOwnerPage();
  showToast("Owner revenue saved");
}

function exportDailyCsv() {
  const date = el.ownerDate.value || todayDate();
  const daySales = state.sales.filter((x) => x.sale_date === date);
  const dayOwnerRevenue = sum(state.ownerRevenue.filter((x) => x.revenue_date === date), "total_revenue");
  const dayPayout = sum(daySales, "total_amount");
  const dayProfit = dayOwnerRevenue - dayPayout;
  const rows = [["Date", "Owner Revenue", "Team Payout", "Day Profit"], [date, money(dayOwnerRevenue), money(dayPayout), money(dayProfit)]];
  rows.push([]);
  rows.push(["Member", "Tokens", "Price Per Token", "Total Team Price"]);
  daySales.forEach((s) => {
    const m = state.team.find((x) => x.id === s.team_member_id);
    rows.push([m ? m.name : "Unknown", s.tokens, money(s.price_per_token), money(s.total_amount)]);
  });
  downloadCsv(rows.map((r) => r.join(",")).join("\n"), `daily-report-${date}.csv`);
  showToast("CSV exported");
}

function exportDailyPdf() {
  const date = el.ownerDate.value || todayDate();
  const daySales = state.sales.filter((x) => x.sale_date === date);
  const dayOwnerRevenue = sum(state.ownerRevenue.filter((x) => x.revenue_date === date), "total_revenue");
  const dayPayout = sum(daySales, "total_amount");
  const dayProfit = dayOwnerRevenue - dayPayout;
  const html = `
    <html><head><title>Daily Report ${date}</title></head>
    <body style="font-family: Arial; padding:20px">
      <h2>Daily Report (${date})</h2>
      <p>Owner Revenue: ${money(dayOwnerRevenue)} L.E</p>
      <p>Team Payout: ${money(dayPayout)} L.E</p>
      <p><strong>Day Profit: ${money(dayProfit)} L.E</strong></p>
      <hr />
      <table border="1" cellpadding="6" cellspacing="0" width="100%">
        <tr><th>Member</th><th>Tokens</th><th>Price/Token</th><th>Total Team Price</th></tr>
        ${daySales.map((s) => {
          const m = state.team.find((x) => x.id === s.team_member_id);
          return `<tr><td>${escapeHtml(m ? m.name : "Unknown")}</td><td>${s.tokens}</td><td>${money(s.price_per_token)}</td><td>${money(s.total_amount)}</td></tr>`;
        }).join("")}
      </table>
    </body></html>`;
  const win = window.open("", "_blank");
  if (!win) return showToast("Popup blocked by browser", true);
  win.document.write(html);
  win.document.close();
  win.focus();
  win.print();
}

function filterByDateRange(arr, key, from, to) {
  return arr.filter((x) => {
    const d = x[key];
    if (from && d < from) return false;
    if (to && d > to) return false;
    return true;
  });
}

function todayDate() {
  return new Date().toISOString().slice(0, 10);
}

function sum(arr, key) {
  return arr.reduce((acc, x) => acc + Number(x[key] || 0), 0);
}

function money(n) {
  return Number(n || 0).toFixed(2);
}

function downloadCsv(content, fileName) {
  const blob = new Blob([content], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = fileName;
  a.click();
  URL.revokeObjectURL(url);
}

function escapeHtml(value) {
  return String(value || "").replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;").replaceAll("'", "&#039;");
}

function showToast(message, isError = false) {
  el.toast.textContent = message;
  el.toast.style.background = isError ? "#991b1b" : "#111827";
  el.toast.classList.add("show");
  window.clearTimeout(showToast.t);
  showToast.t = window.setTimeout(() => el.toast.classList.remove("show"), 2500);
}
