/* ============================================================
   INVOICE GENERATOR — logic
   Pure vanilla JS, no build step, no backend, no dependencies.
   Data persists only in the browser via localStorage.
   ============================================================ */

const STORAGE_KEY = "invoiceGeneratorDraft_v1";

let state = {
  company: { name: "", address: "", email: "", phone: "", gst: "", web: "", logo: "" },
  client: { name: "", address: "", email: "", phone: "" },
  invoiceNumber: "",
  invoiceDate: "",
  dueDate: "",
  currency: "₹",
  items: [
    { desc: "", qty: 1, rate: 0 }
  ],
  taxPercent: 0,
  discountPercent: 0,
  notes: "Thank you for your business!",
  template: "modern",
  accent: "#0F6E5B"
};

// ---------- helpers ----------
function $(id) { return document.getElementById(id); }
function fmt(n) {
  if (isNaN(n)) n = 0;
  return Number(n).toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}
function todayISO() {
  return new Date().toISOString().slice(0, 10);
}
function addDaysISO(iso, days) {
  const d = new Date(iso || todayISO());
  d.setDate(d.getDate() + days);
  return d.toISOString().slice(0, 10);
}

// ---------- item rows editor ----------
function renderItemsEditor() {
  const wrap = $("itemsEditor");
  wrap.innerHTML = "";
  state.items.forEach((item, idx) => {
    const row = document.createElement("div");
    row.className = "item-row";
    row.innerHTML = `
      <input type="text" placeholder="Item / service description" data-field="desc" data-idx="${idx}" value="${escapeAttr(item.desc)}">
      <input type="number" min="0" step="1" placeholder="Qty" data-field="qty" data-idx="${idx}" value="${item.qty}">
      <input type="number" min="0" step="0.01" placeholder="Rate" data-field="rate" data-idx="${idx}" value="${item.rate}">
      <button type="button" class="item-remove" data-idx="${idx}" title="Remove item">×</button>
    `;
    wrap.appendChild(row);
  });

  wrap.querySelectorAll("input").forEach(inp => {
    inp.addEventListener("input", e => {
      const idx = Number(e.target.dataset.idx);
      const field = e.target.dataset.field;
      let val = e.target.value;
      if (field === "qty" || field === "rate") val = parseFloat(val) || 0;
      state.items[idx][field] = val;
      renderPreview();
      autoSave();
    });
  });
  wrap.querySelectorAll(".item-remove").forEach(btn => {
    btn.addEventListener("click", e => {
      const idx = Number(e.target.dataset.idx);
      if (state.items.length <= 1) return; // keep at least one row
      state.items.splice(idx, 1);
      renderItemsEditor();
      renderPreview();
      autoSave();
    });
  });
}

function escapeAttr(str) {
  return String(str || "").replace(/"/g, "&quot;");
}
function escapeHtml(str) {
  const div = document.createElement("div");
  div.textContent = str || "";
  return div.innerHTML;
}

// ---------- calculations ----------
function calcTotals() {
  const subtotal = state.items.reduce((sum, it) => sum + (Number(it.qty) || 0) * (Number(it.rate) || 0), 0);
  const discountAmt = subtotal * (Number(state.discountPercent) || 0) / 100;
  const taxable = subtotal - discountAmt;
  const taxAmt = taxable * (Number(state.taxPercent) || 0) / 100;
  const grandTotal = taxable + taxAmt;
  return { subtotal, discountAmt, taxAmt, grandTotal };
}

// ---------- render preview ----------
function renderPreview() {
  const cur = state.currency;

  $("pvCompanyName").textContent = state.company.name || "Your Business Name";
  $("pvCompanyAddress").textContent = state.company.address || "";
  $("pvCompanyEmail").textContent = state.company.email || "";
  $("pvCompanyPhone").textContent = state.company.phone || "";
  $("pvCompanyGst").textContent = state.company.gst ? ("GSTIN: " + state.company.gst) : "";

  $("pvFromName").textContent = state.company.name || "Your Business Name";
  $("pvFromAddress").textContent = [state.company.address, state.company.email, state.company.phone].filter(Boolean).join("\n");

  $("pvToName").textContent = state.client.name || "Client Name";
  $("pvToAddress").textContent = [state.client.address, state.client.email, state.client.phone].filter(Boolean).join("\n");

  $("pvInvoiceNumber").textContent = state.invoiceNumber || "—";
  $("pvInvoiceDate").textContent = state.invoiceDate || "—";
  $("pvDueDate").textContent = state.dueDate || "—";

  const body = $("pvItemsBody");
  body.innerHTML = "";
  state.items.forEach(it => {
    const amt = (Number(it.qty) || 0) * (Number(it.rate) || 0);
    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td class="col-desc">${escapeHtml(it.desc) || "<span style=\"color:#999\">Item description</span>"}</td>
      <td class="col-qty">${Number(it.qty) || 0}</td>
      <td class="col-rate">${cur} ${fmt(it.rate)}</td>
      <td class="col-amt">${cur} ${fmt(amt)}</td>
    `;
    body.appendChild(tr);
  });

  const t = calcTotals();
  $("pvSubtotal").textContent = `${cur} ${fmt(t.subtotal)}`;
  $("pvDiscountLabel").textContent = `Discount (${Number(state.discountPercent) || 0}%)`;
  $("pvDiscount").textContent = `- ${cur} ${fmt(t.discountAmt)}`;
  $("pvTaxLabel").textContent = `Tax (${Number(state.taxPercent) || 0}%)`;
  $("pvTax").textContent = `+ ${cur} ${fmt(t.taxAmt)}`;
  $("pvGrandTotal").textContent = `${cur} ${fmt(t.grandTotal)}`;

  $("pvNotes").textContent = state.notes || "";

  // logo
  const previewLogo = $("previewLogo");
  previewLogo.innerHTML = state.company.logo ? `<img src="${state.company.logo}" alt="logo">` : "";

  // template + accent
  const paper = $("invoicePreview");
  paper.className = "invoice-paper template-" + state.template;
  paper.style.setProperty("--tpl-accent", state.accent);
}

// ---------- bind simple text/number/date/select fields ----------
function bindField(id, getter, setter) {
  const el = $(id);
  el.value = getter();
  el.addEventListener("input", () => {
    setter(el.value);
    renderPreview();
    autoSave();
  });
}

function bindAllFields() {
  bindField("companyName", () => state.company.name, v => state.company.name = v);
  bindField("companyAddress", () => state.company.address, v => state.company.address = v);
  bindField("companyEmail", () => state.company.email, v => state.company.email = v);
  bindField("companyPhone", () => state.company.phone, v => state.company.phone = v);
  bindField("companyGst", () => state.company.gst, v => state.company.gst = v);
  bindField("companyWeb", () => state.company.web, v => state.company.web = v);

  bindField("clientName", () => state.client.name, v => state.client.name = v);
  bindField("clientAddress", () => state.client.address, v => state.client.address = v);
  bindField("clientEmail", () => state.client.email, v => state.client.email = v);
  bindField("clientPhone", () => state.client.phone, v => state.client.phone = v);

  bindField("invoiceNumber", () => state.invoiceNumber, v => state.invoiceNumber = v);
  bindField("invoiceDate", () => state.invoiceDate, v => { state.invoiceDate = v; });
  bindField("dueDate", () => state.dueDate, v => state.dueDate = v);
  bindField("currency", () => state.currency, v => state.currency = v);

  bindField("taxPercent", () => state.taxPercent, v => state.taxPercent = parseFloat(v) || 0);
  bindField("discountPercent", () => state.discountPercent, v => state.discountPercent = parseFloat(v) || 0);
  bindField("notes", () => state.notes, v => state.notes = v);
}

// ---------- logo upload ----------
function bindLogo() {
  $("logoInput").addEventListener("change", e => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      state.company.logo = reader.result;
      $("logoPreview").innerHTML = `<img src="${reader.result}" alt="logo">`;
      renderPreview();
      autoSave();
    };
    reader.readAsDataURL(file);
  });
  $("logoRemove").addEventListener("click", () => {
    state.company.logo = "";
    $("logoPreview").innerHTML = "No Logo";
    $("logoInput").value = "";
    renderPreview();
    autoSave();
  });
}

// ---------- template + color switching ----------
function bindTemplateTabs() {
  document.querySelectorAll(".tab-btn").forEach(btn => {
    btn.addEventListener("click", () => {
      document.querySelectorAll(".tab-btn").forEach(b => b.classList.remove("active"));
      btn.classList.add("active");
      state.template = btn.dataset.template;
      renderPreview();
      autoSave();
    });
  });
  document.querySelectorAll(".swatch").forEach(sw => {
    sw.addEventListener("click", () => {
      document.querySelectorAll(".swatch").forEach(s => s.classList.remove("active"));
      sw.classList.add("active");
      state.accent = sw.dataset.color;
      renderPreview();
      autoSave();
    });
  });
}

// ---------- add item / invoice number / actions ----------
function bindActions() {
  $("addItem").addEventListener("click", () => {
    state.items.push({ desc: "", qty: 1, rate: 0 });
    renderItemsEditor();
    renderPreview();
    autoSave();
  });

  $("autoInvoiceNo").addEventListener("click", () => {
    const d = new Date();
    const stamp = d.toISOString().slice(0, 10).replace(/-/g, "");
    const rand = Math.floor(1000 + Math.random() * 9000);
    state.invoiceNumber = `INV-${stamp}-${rand}`;
    $("invoiceNumber").value = state.invoiceNumber;
    renderPreview();
    autoSave();
  });

  $("printBtn").addEventListener("click", () => {
    window.print();
  });

  $("saveBtn").addEventListener("click", () => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    flashButton($("saveBtn"), "Saved ✓");
  });

  $("loadBtn").addEventListener("click", () => {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) { flashButton($("loadBtn"), "No draft found"); return; }
    try {
      state = JSON.parse(raw);
      hydrateFormFromState();
      flashButton($("loadBtn"), "Loaded ✓");
    } catch (e) {
      flashButton($("loadBtn"), "Load failed");
    }
  });

  $("resetBtn").addEventListener("click", () => {
    if (!confirm("Sab fields clear ho jayenge (saved draft nahi mitega). Continue?")) return;
    state.company = { name: "", address: "", email: "", phone: "", gst: "", web: "", logo: "" };
    state.client = { name: "", address: "", email: "", phone: "" };
    state.invoiceNumber = "";
    state.items = [{ desc: "", qty: 1, rate: 0 }];
    state.taxPercent = 0;
    state.discountPercent = 0;
    state.notes = "Thank you for your business!";
    hydrateFormFromState();
  });
}

function flashButton(btn, msg) {
  const original = btn.textContent;
  btn.textContent = msg;
  setTimeout(() => { btn.textContent = original; }, 1400);
}

function autoSave() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

// ---------- rebuild all form inputs from state (used after load/reset) ----------
function hydrateFormFromState() {
  $("companyName").value = state.company.name || "";
  $("companyAddress").value = state.company.address || "";
  $("companyEmail").value = state.company.email || "";
  $("companyPhone").value = state.company.phone || "";
  $("companyGst").value = state.company.gst || "";
  $("companyWeb").value = state.company.web || "";
  $("logoPreview").innerHTML = state.company.logo ? `<img src="${state.company.logo}" alt="logo">` : "No Logo";

  $("clientName").value = state.client.name || "";
  $("clientAddress").value = state.client.address || "";
  $("clientEmail").value = state.client.email || "";
  $("clientPhone").value = state.client.phone || "";

  $("invoiceNumber").value = state.invoiceNumber || "";
  $("invoiceDate").value = state.invoiceDate || todayISO();
  $("dueDate").value = state.dueDate || addDaysISO(state.invoiceDate, 7);
  $("currency").value = state.currency || "₹";

  $("taxPercent").value = state.taxPercent || 0;
  $("discountPercent").value = state.discountPercent || 0;
  $("notes").value = state.notes || "";

  document.querySelectorAll(".tab-btn").forEach(b => {
    b.classList.toggle("active", b.dataset.template === state.template);
  });
  document.querySelectorAll(".swatch").forEach(s => {
    s.classList.toggle("active", s.dataset.color.toLowerCase() === (state.accent || "").toLowerCase());
  });

  renderItemsEditor();
  renderPreview();
}

// ---------- init ----------
function init() {
  state.invoiceDate = todayISO();
  state.dueDate = addDaysISO(state.invoiceDate, 7);
  state.invoiceNumber = `INV-${state.invoiceDate.replace(/-/g, "")}-${Math.floor(1000 + Math.random() * 9000)}`;

  bindAllFields();
  bindLogo();
  bindTemplateTabs();
  bindActions();

  // try restoring last autosaved draft silently on first load
  const raw = localStorage.getItem(STORAGE_KEY);
  if (raw) {
    try {
      const saved = JSON.parse(raw);
      // only restore if it actually has some content, else keep fresh defaults
      if (saved && (saved.company?.name || saved.client?.name || (saved.items && saved.items.length))) {
        state = saved;
      }
    } catch (e) { /* ignore corrupt draft */ }
  }

  hydrateFormFromState();
  document.querySelector(`.swatch[data-color="${state.accent}"]`)?.classList.add("active");
}

document.addEventListener("DOMContentLoaded", init);
