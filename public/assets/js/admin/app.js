import { createAdminApi } from "./api.js";
import { createAdminData } from "./data.js";
import { createFormTools } from "./forms.js";
import {
  $,
  confirmDialog,
  escapeHTML,
  formatDate,
  getPath,
  setPath,
  toast,
} from "./utils.js";
import { renderDashboard } from "./views/dashboard.js";
import {
  renderCollectionList,
  renderEditor,
} from "./views/collections.js";
import { renderSiteInfo } from "./views/site-info.js";

const root = $("#root");
const TOKEN_KEY = "lawwing-admin-token";
const state = {
  view: "dashboard",
  site: {},
  news: [],
  events: [],
  members: [],
  gallery: [],
};
let token = (() => {
  try {
    return sessionStorage.getItem(TOKEN_KEY);
  } catch {
    return null;
  }
})();

function setToken(value) {
  token = value;
  try {
    if (value) sessionStorage.setItem(TOKEN_KEY, value);
    else sessionStorage.removeItem(TOKEN_KEY);
  } catch {}
}

const { icons, schema, siteFields } = createAdminData(state, formatDate);

function renderLogin() {
  root.innerHTML = `<div class="login"><form>
    <img src="/assets/img/lawwing-logo.png" alt="">
    <h1>Law Wing Admin</h1><p>Sign in to manage news, events, members and site info.</p>
    <div class="field"><label for="pw">Password</label><input id="pw" type="password" autocomplete="current-password" required></div>
    <button class="btn primary" style="justify-content:center">Sign in</button>
    <p class="err-text" aria-live="assertive"></p>
    <p><a href="/" style="color:inherit">← Back to website</a></p>
  </form></div>`;
  const form = $("form", root);
  $("#pw", root).focus();
  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    const button = $("button", form);
    button.disabled = true;
    $(".err-text", form).textContent = "";
    try {
      const { token: newToken } = await request("POST", "login", {
        password: $("#pw", form).value,
      });
      setToken(newToken);
      await boot();
    } catch (error) {
      $(".err-text", form).textContent =
        error.message === "Wrong password"
          ? "That password is not right."
          : error.message;
      button.disabled = false;
      $("#pw", form).select();
    }
  });
}

const { request, upload } = createAdminApi({
  getToken: () => token,
  onUnauthorized: () => {
    setToken(null);
    toast("Session expired. Please sign in again.", true);
    renderLogin();
  },
});
const formTools = createFormTools({
  $,
  escapeHTML,
  icons,
  toast,
  upload,
});
const context = {
  state,
  icons,
  schema,
  siteFields,
  escapeHTML,
  formatDate,
  getPath,
  setPath,
  request,
  upload,
  toast,
  confirmDialog,
  formTools,
  go: null,
};

const views = [
  ["dashboard", "Dashboard", icons.dash],
  ["news", "News", icons.news],
  ["events", "Events", icons.events],
  ["members", "Members", icons.members],
  ["gallery", "Gallery", icons.gallery],
  ["site", "Site info", icons.site],
];

async function loadAll() {
  const [site, news, events, members, gallery] = await Promise.all(
    ["site", "news", "events", "members", "gallery"].map((collection) =>
      request("GET", collection),
    ),
  );
  Object.assign(state, { site, news, events, members, gallery });
}

function renderShell() {
  root.innerHTML = `<div class="app">
    <aside class="side">
      <a class="brand" href="/" target="_blank" rel="noreferrer"><img src="/assets/img/lawwing-logo.png" alt=""><span><b>Law Wing</b><small>Admin</small></span></a>
      <nav aria-label="Admin sections">${views.map(([view, label, icon]) => `<button class="nav" data-view="${view}">${icon}${label}${Array.isArray(state[view]) ? `<span class="count">${state[view].length}</span>` : ""}</button>`).join("")}</nav>
      <div class="foot"><a href="/" target="_blank" rel="noreferrer">View website ↗</a><button id="logout">Sign out</button></div>
    </aside>
    <div class="admin-main">
      <div class="mobile-nav" aria-label="Admin sections">${views.map(([view, label]) => `<button data-view="${view}">${label}</button>`).join("")}<button id="logout2">Sign out</button></div>
      <main id="view"></main>
    </div>
  </div>`;
  root
    .querySelectorAll("[data-view]")
    .forEach((button) =>
      button.addEventListener("click", () => go(button.dataset.view)),
    );
  const signOut = async () => {
    try {
      await request("POST", "logout");
    } catch {}
    setToken(null);
    renderLogin();
  };
  $("#logout", root).addEventListener("click", signOut);
  $("#logout2", root).addEventListener("click", signOut);
}

function go(view, argument) {
  state.view = view;
  root.querySelectorAll("[data-view]").forEach((button) =>
    button.setAttribute("aria-current", String(button.dataset.view === view)),
  );
  root.querySelectorAll(".side .count").forEach((count) => {
    const collection = count.parentElement.dataset.view;
    count.textContent = state[collection].length;
  });
  const container = $("#view", root);
  if (view === "dashboard") renderDashboard(container, context);
  else if (view === "site") renderSiteInfo(container, context);
  else if (argument !== undefined) {
    renderEditor(container, view, argument, context);
  } else {
    renderCollectionList(container, view, context);
  }
  window.scrollTo(0, 0);
}
context.go = go;

async function boot() {
  if (!token) return renderLogin();
  try {
    const { authed } = await request("GET", "session");
    if (!authed) {
      setToken(null);
      return renderLogin();
    }
    await loadAll();
    renderShell();
    go("dashboard");
  } catch (error) {
    if (error.message !== "auth") {
      root.innerHTML =
        '<div class="empty">Could not load the admin workspace. Check the Supabase connection and try again.</div>';
    }
  }
}

boot();
