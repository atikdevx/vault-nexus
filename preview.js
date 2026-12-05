"use strict";

const state = {view: "home", screen: "home", lang: "en", demo: "", business: "", currency: "", example: ""};
const roles = window.MoneyGuardRoles;
const examples = window.MoneyGuardExamples;
const find = selector => document.querySelector(selector);
const panels = find("#view");
const shell = find("#shell");
const landing = find("#login");
const options = find("#workspace-options");
const businessSelect = find("#business-select");
const currencySelect = find("#display-currency");
const defaultDialog = find("#approve-dialog").innerHTML;
const ownerOnly = ["resume", "autonomy", "verify-payee", "remove-member", "lab-watch-toggle", "lab-event"];
const editControls = ["run-agent", "approve", "negotiate", "execute", "counter", "replan", "cancel-mandate", "import", "inbox-save", "lab-bilateral-propose", "treasury-issue", "pause", "selftest", "owner-propose"];
const notice = {
  en: {
    sample: "Showing a saved sample for Shapla Services.",
    preview: "This control is shown for review. The prototype uses fixed samples.",
    download: "This preview shows where the sample export would be available.",
    file: "Sample files are shown for review. The prototype does not read your files.",
    completed: "Sample step complete. The prototype did not change any records.",
    fixedDate: "The displayed figures use the sample planning date.",
    sandbox: "Frontend prototype · fictional records",
  },
  bn: {
    sample: "শাপলা সার্ভিসেসের সংরক্ষিত নমুনা দেখানো হচ্ছে।",
    preview: "এই নিয়ন্ত্রণটি পর্যালোচনার জন্য দেখানো হয়েছে। প্রোটোটাইপে নির্ধারিত নমুনা ব্যবহার করা হয়েছে।",
    download: "নমুনা ফাইল নামানোর অপশন এখানে দেখানো হয়েছে।",
    file: "ফাইলের অপশনটি পর্যালোচনার জন্য। প্রোটোটাইপ আপনার ফাইল পড়ে না।",
    completed: "নমুনা ধাপটি শেষ। প্রোটোটাইপ কোনো রেকর্ড বদলায়নি।",
    fixedDate: "দেখানো অঙ্কগুলো নমুনা পরিকল্পনার তারিখ অনুযায়ী।",
    sandbox: "ফ্রন্টএন্ড প্রোটোটাইপ · কাল্পনিক রেকর্ড",
  },
};
let toastTimer;
let pinExample = "";
let rescueStep = "";

const employee = () => roles[state.demo];
const workspace = () => employee()?.contexts[state.business];
const role = () => workspace()?.role || "";
const viewAvailable = name => Boolean(workspace()?.snapshots[name]);

function inform(key) {
  const message = find("#toast");
  message.textContent = notice[state.lang][key];
  message.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { message.hidden = true; }, 5000);
}

function syncLanguage() {
  document.querySelectorAll(".lang-option").forEach(button => {
    button.setAttribute("aria-pressed", String(button.dataset.lang === state.lang));
  });
  window.MoneyGuardBangla.setLang(state.lang);
  document.querySelectorAll(".sandbox-note").forEach(node => { node.textContent = notice[state.lang].sandbox; });
}

function render({focus = false} = {}) {
  const context = workspace();
  if (!context) return;
  const localized = state.lang === "bn" ? window.MoneyGuardRolesBn[state.demo]?.contexts[state.business] : null;
  const snapshots = localized?.snapshots || context.snapshots;
  const example = examples[state.example];
  const display = example || snapshots[state.screen] || snapshots[state.view];
  const disclosure = new Set([...panels.querySelectorAll("details[open][data-section]")].map(item => item.dataset.section));
  const [title, description] = state.lang === "bn" ? window.MoneyGuardTitlesBn[state.view] : [display.title, display.subtitle];
  document.body.dataset.page = state.view;
  find("#eyebrow").textContent = context.name;
  find("#operator-name").textContent = employee().name;
  find("#operator-role").textContent = context.role;
  find("#page-title").textContent = title;
  find("#page-description").textContent = state.view === "home" ? "" : description;
  find("#target-date").value = context.target;
  find("#rescue-badge").hidden = !state.example.startsWith("rescue:");
  panels.innerHTML = display.html;
  if (state.example && role() !== "owner") {
    const restricted = role() === "viewer" ? [...ownerOnly, ...editControls] : ownerOnly;
    for (const action of restricted) panels.querySelectorAll('[data-action="' + action + '"]').forEach(node => node.remove());
    for (const input of panels.querySelectorAll("#policy-form input")) input.disabled = true;
    panels.querySelector("#policy-form button[type=submit]")?.remove();
  }
  const assistantDetails = panels.querySelector('[data-section="assistant-details"] .disclosure-content');
  if (assistantDetails && examples["assistant:cloud-controls"] && !panels.querySelector("#ai-consent")) {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "button small ghost";
    button.dataset.action = "preview-ai-controls";
    button.textContent = state.lang === "bn" ? "ঐচ্ছিক AI নিয়ন্ত্রণ দেখুন" : "Preview optional AI controls";
    assistantDetails.append(button);
  }
  if (state.view === "records") {
    const recordKinds = ["transaction", "invoice", "bill"];
    for (const row of panels.querySelectorAll("tbody tr")) {
      const label = row.firstElementChild.textContent.trim().toLowerCase();
      row.dataset.recordKind = recordKinds.find(kind => kind === label || window.MONEYGUARD_BN[kind] === label) || label;
    }
  }
  for (const item of panels.querySelectorAll("details[data-section]")) {
    item.open ||= disclosure.has(item.dataset.section);
  }
  for (const nav of document.querySelectorAll("#main-nav, .tabbar")) {
    const active = nav.querySelector('[data-view="' + state.view + '"]');
    for (const item of nav.querySelectorAll("[data-view]")) {
      item.classList.toggle("active", item === active || (!active && item.dataset.view === "tools"));
      if (item === active) item.setAttribute("aria-current", "page");
      else item.removeAttribute("aria-current");
    }
  }
  window.MoneyGuardQuickStart.render({
    businessId: state.business, operatorId: state.demo, role: context.role, view: state.view,
    synthetic: true, hasRecords: true, hasProposal: state.example.startsWith("rescue:")
  });
  const native = context.currency;
  const selected = state.currency || native;
  find("#fx-note").hidden = selected === native;
  if (selected !== native) {
    find("#fx-note").textContent = "Converted amounts use fixed illustrative rates. Source documents retain their original currency.";
    window.MoneyGuardPreviewCurrency.apply(panels, selected);
  }
  syncLanguage();
  window.MoneyGuardHelp.refresh();
  if (focus) {
    window.scrollTo(0, 0);
    find("#page-title").focus({preventScroll: true});
  }
}

function navigate(view) {
  if (!viewAvailable(view)) return;
  state.view = view;
  state.screen = view;
  state.example = view === "rescue" && state.business === "shapla-services" && role() !== "viewer" ? rescueStep : "";
  if (state.example === "rescue:approved-once" && role() === "owner" && examples["rescue:approved-once-owner"]) {
    state.example = "rescue:approved-once-owner";
  }
  panels.replaceChildren();
  options.open = false;
  render({focus: true});
}

function screen(key) {
  state.screen = key;
  state.example = "";
  render();
}

function savedExample(key, {view = state.view, quiet = false} = {}) {
  const shared = view === "portfolio" || view === "shield";
  if ((!shared && state.business !== "shapla-services") || !examples[key]) {
    if (!quiet) inform("preview");
    return false;
  }
  state.example = key;
  state.view = view;
  state.screen = view;
  if (key.startsWith("rescue:")) rescueStep = key;
  render();
  if (!quiet) inform("sample");
  return true;
}

function signIn(id) {
  if (!Object.hasOwn(roles, id)) return;
  history.pushState({moneyGuardDemo: id}, "");
  showWorkspace(id);
}

function showWorkspace(id) {
  const account = roles[id];
  state.demo = id;
  state.business = Object.keys(account.contexts)[0];
  state.currency = "";
  currencySelect.value = "";
  businessSelect.replaceChildren(...Object.entries(account.contexts).map(([key, item]) => new Option(item.name, key)));
  const names = Object.values(roles).flatMap(account => [account.name, ...Object.values(account.contexts).map(context => context.name)]);
  window.MoneyGuardBangla.setNames(names);
  landing.hidden = true;
  shell.hidden = false;
  navigate("home");
}

function signOut() {
  if (history.state?.moneyGuardDemo === state.demo) {
    history.back();
    return;
  }
  showLanding();
}

function showLanding() {
  state.demo = "";
  state.example = "";
  state.view = "home";
  shell.hidden = true;
  landing.hidden = false;
  delete document.body.dataset.page;
  document.querySelector("#tw-tour")?.remove();
  find("#toast").hidden = true;
  document.querySelectorAll("dialog[open]").forEach(dialog => dialog.close());
  const picker = find("#demo");
  picker.scrollIntoView({block: "start"});
  picker.focus({preventScroll: true});
}

function restoreDemoFromHistory() {
  const id = history.state?.moneyGuardDemo;
  if (Object.hasOwn(roles, id)) {
    if (state.demo !== id) showWorkspace(id);
  } else if (state.demo) {
    showLanding();
  }
}

function openConfirmation(key) {
  pinExample = key;
  const dialog = find("#pin-dialog");
  find("#pin-text").textContent = state.lang === "bn"
    ? "এটি একটি নমুনা ধাপ। বাস্তব পিন ব্যবহার করবেন না।"
    : "This is a sample step. Leave the PIN blank.";
  find("#pin-input").value = "";
  find("#pin-input").disabled = true;
  dialog.showModal();
  syncLanguage();
}

function reviewApproval() {
  const dialog = find("#approve-dialog");
  dialog.innerHTML = examples.approvalDialog || defaultDialog;
  find("#approve-pin").disabled = true;
  find("#confirm-amount").required = false;
  find("#approve-submit").disabled = false;
  const note = document.createElement("p");
  note.className = "hint";
  note.textContent = notice[state.lang].sandbox;
  find("#approve-summary").append(note);
  dialog.showModal();
  syncLanguage();
}

function filterRecords() {
  const type = find("#record-filter");
  if (!type) return;
  const query = find("#record-search").value.trim().toLowerCase();
  for (const row of panels.querySelectorAll("tbody tr")) {
    const kind = row.dataset.recordKind;
    const typeMatches = type.value === "all" || kind === type.value || (type.value === "flagged" && row.classList.contains("flagged"));
    row.hidden = !typeMatches || !row.textContent.toLowerCase().includes(query);
  }
}

function showSource(filter, query) {
  navigate("records");
  find("#record-filter").value = filter;
  find("#record-search").value = query;
  filterRecords();
}

function filterPortfolio(button) {
  if (state.example === "portfolio:stress") savedExample("portfolio:stress:more", {quiet: true});
  else if (!state.example) savedExample("portfolio:more", {quiet: true});
  for (const option of panels.querySelectorAll('[data-action="portfolio-tier"]')) {
    const selected = option.dataset.tier === button.dataset.tier;
    option.classList.toggle("teal", selected);
    option.classList.toggle("ghost", !selected);
  }
  const colors = {red: "storm", amber: "unsettled", green: "clear"};
  for (const row of panels.querySelectorAll(".pf-table tbody tr")) {
    const tier = button.dataset.tier;
    row.hidden = tier !== "all" && !row.cells[3].querySelector(".pill." + colors[tier]);
  }
}

function sortPortfolio(button) {
  const head = button.closest("th");
  const ascending = head.getAttribute("aria-sort") !== "ascending";
  for (const item of head.parentElement.children) item.removeAttribute("aria-sort");
  head.setAttribute("aria-sort", ascending ? "ascending" : "descending");
  const body = head.closest("table").tBodies[0];
  const direction = ascending ? 1 : -1;
  const rows = [...body.rows].sort((left, right) => direction * left.cells[head.cellIndex].textContent.trim()
    .localeCompare(right.cells[head.cellIndex].textContent.trim(), "en", {numeric: true}));
  body.append(...rows);
}

const sampleActions = {
  "owner-expense": "overview:expense",
  "owner-coach": "overview:priorities",
  "run-agent": "rescue:plan",
  "negotiate": "rescue:negotiated",
  "execute": "rescue:receipt",
  "prompt": "assistant:answer",
  "lab-reverse": "lab:reverse:result",
  "lab-promises": "lab:promises:result",
  "lab-frontier": "lab:frontier:result",
  "lab-privacy": "lab:privacy:result",
  "lab-bilateral": "lab:bilateral:result",
  "lab-challenge-delay": "lab:challenge-delay",
  "lab-challenge-block": "lab:challenge-block",
  "lab-challenge-instruction": "lab:challenge-instruction",
  "lab-replay": "lab:replay:result",
  "treasury-scan": "treasury:scan:result",
  "treasury-verify": "treasury:verify",
  "treasury-tamper": "treasury:tamper",
  "portfolio-apply": "portfolio:stress",
  "selftest": "security:selftest",
  "drill": "evidence:drill",
};
const actions = {
  "demo-login": button => signIn(button.dataset.id),
  "logout": signOut,
  "lang": button => {
    state.lang = button.dataset.lang;
    if (state.demo) { if (state.lang === "en") syncLanguage(); render(); }
    else syncLanguage();
  },
  "owner-language": () => {
    state.lang = state.lang === "en" ? "bn" : "en";
    if (state.lang === "en") syncLanguage();
    render();
  },
  "owner-detailed": () => screen("overview:details"),
  "owner-simple": () => screen("overview"),
  "owner-history": button => showSource("invoice", button.dataset.customer),
  "owner-source": button => showSource(button.dataset.kind, button.dataset.id),
  "owner-propose": () => { navigate("rescue"); savedExample("rescue:plan"); },
  "home-fix": () => { navigate("rescue"); if (role() !== "viewer") savedExample("rescue:plan", {quiet: true}); },
  "home-ask": () => { navigate("assistant"); savedExample("assistant:answer"); },
  "preview-ai-controls": () => savedExample("assistant:cloud-controls"),
  "privacy-preview-chat": () => { navigate("lab"); savedExample("lab:privacy:result"); },
  "approve": reviewApproval,
  "shield-sample": button => savedExample("shield:" + button.dataset.sample),
  "shield-clear": () => screen("shield"),
  "inbox-sample": button => savedExample("inbox:" + button.dataset.sample, {quiet: true}),
  "inbox-shield": () => { navigate("shield"); savedExample("shield:fakeCashIn"); },
  "inbox-save": () => inform("completed"),
  "learn-open": button => savedExample("learn:" + button.dataset.id, {quiet: true}),
  "learn-answer": button => savedExample("learn:" + button.dataset.id + ":" + button.dataset.i, {quiet: true}),
  "learn-reset": () => screen("learn"),
  "whatif-reset": () => screen("whatif"),
  "lab-tab": button => screen("lab:" + button.dataset.tab),
  "lab-watch-toggle": () => openConfirmation("lab:watch"),
  "lab-event": () => openConfirmation("lab:event"),
  "lab-return-chat": () => navigate("assistant"),
  "lab-bilateral-propose": () => { navigate("rescue"); savedExample("rescue:plan"); },
  "treasury-tab": button => screen("treasury:" + button.dataset.tab),
  "treasury-scenario": button => savedExample("treasury:scenario:" + button.dataset.scenario, {quiet: true}),
  "treasury-issue": () => openConfirmation("treasury:issue"),
  "treasury-retry": () => screen(state.screen),
  "portfolio-clear": () => screen("portfolio"),
  "portfolio-more": () => {
    if (state.example === "portfolio:more") screen("portfolio");
    else if (state.example === "portfolio:stress:more") savedExample("portfolio:stress", {quiet: true});
    else savedExample(state.example === "portfolio:stress" ? "portfolio:stress:more" : "portfolio:more", {quiet: true});
  },
  "portfolio-sort": sortPortfolio,
  "portfolio-tier": filterPortfolio,
  "refresh": () => { options.open = false; screen(state.view); },
  "reload-team": () => screen("team"),
  "reload-audit": () => screen("evidence"),
  "import": () => find("#import-dialog").showModal(),
  "pause": () => savedExample("security:paused"),
  "resume": () => { screen("security"); inform("completed"); },
  "remove-member": () => openConfirmation(""),
  "verify-payee": () => openConfirmation(""),
};

document.addEventListener("click", event => {
  const target = event.target.closest?.("[data-close], [data-view], [data-action], [data-preview-export], [data-preview-home], [data-quick-start-toggle]");
  if (!target) return;
  if (target.hasAttribute("data-quick-start-toggle")) return;
  const {close, view, action} = target.dataset;
  if (target.tagName === "BUTTON" && (close || view || action)) event.preventDefault();
  if (target.hasAttribute("data-preview-export")) {
    event.preventDefault();
    inform("download");
  } else if (target.hasAttribute("data-preview-home")) {
    event.preventDefault();
    if (state.demo) navigate("home");
  } else if (close) {
    document.getElementById(close)?.close();
  } else if (view && state.demo) {
    navigate(view);
  } else if (Object.prototype.hasOwnProperty.call(actions, action)) {
    actions[action](target);
  } else if (Object.prototype.hasOwnProperty.call(sampleActions, action)) {
    const key = sampleActions[action];
    savedExample(key, {view: key.split(":")[0]});
  } else if (action && state.demo) {
    inform("preview");
  }
});

document.addEventListener("submit", event => {
  event.preventDefault();
  const form = event.target;
  if (!state.demo) {
    find("#demo").scrollIntoView({block: "start"});
    find("#demo").focus({preventScroll: true});
  } else if (form.id === "pin-form") {
    form.closest("dialog").close();
    if (pinExample) savedExample(pinExample);
    else inform("completed");
  } else if (form.id === "approve-form") {
    form.closest("dialog").close();
    const key = state.example.startsWith("rescue:approved-once") ? "rescue:mandate"
      : (role() === "owner" && examples["rescue:approved-once-owner"] ? "rescue:approved-once-owner" : "rescue:approved-once");
    savedExample(key);
  } else if (form.id === "chat-form") {
    savedExample("assistant:answer");
  } else if (form.id === "shield-form") {
    savedExample(state.example.startsWith("shield:") ? state.example : "shield:fakeCashIn");
  } else if (form.id === "inbox-form") {
    const id = state.example.split(":").at(-1) || "injection";
    savedExample("inbox:extract:" + id);
  } else if (form.id === "whatif-form") {
    savedExample("whatif:result");
  } else {
    form.closest("dialog")?.close();
    inform("preview");
  }
});

businessSelect.addEventListener("change", () => {
  state.business = businessSelect.value;
  navigate(state.view);
});
currencySelect.addEventListener("change", () => {
  state.currency = currencySelect.value;
  render();
});
find("#target-date").addEventListener("change", event => {
  event.target.value = workspace().target;
  inform("fixedDate");
});
panels.addEventListener("input", event => {
  if (event.target.id === "record-search") filterRecords();
  if (event.target.type === "range") {
    const output = event.target.parentElement.querySelector("output");
    if (output) output.textContent = event.target.value + " days";
  }
});
panels.addEventListener("change", event => {
  if (event.target.id === "record-filter") filterRecords();
  if (event.target.id === "ai-consent") { event.target.checked = false; inform("preview"); }
});
document.addEventListener("change", event => {
  if (event.target.type === "file" && event.target.value) {
    event.target.value = "";
    inform("file");
  }
});
document.addEventListener("keydown", event => {
  if (event.key === "Escape" && options.open && options.contains(event.target)) {
    options.open = false;
    options.querySelector("summary").focus();
  }
});

window.addEventListener("popstate", restoreDemoFromHistory);
syncLanguage();
restoreDemoFromHistory();
