const api = window.zeroBrowser;
const $ = (id) => document.getElementById(id);

const tabsElement = $("tabs");
const addressBar = $("addressBar");
const searchEngineSelect = $("searchEngineSelect");
const bookmarkButton = $("bookmarkButton");
const bookmarkList = $("bookmarkList");
const routeLabel = $("routeLabel");
const toast = $("toast");
const settingsBackdrop = $("settingsBackdrop");
const menuBackdrop = $("menuBackdrop");
const historyBackdrop = $("historyBackdrop");
const findBar = $("findBar");
const findInput = $("findInput");
const historyList = $("historyList");
const bookmarksBackdrop = $("bookmarksBackdrop");
const bookmarksManagerList = $("bookmarksManagerList");
const extensionsBackdrop = $("extensionsBackdrop");
const extensionList = $("extensionList");

const BUILTIN_SEARCH_ENGINES = [
  { id: "google", name: "Google", template: "https://www.google.com/search?q=%s", home: "https://www.google.com/" },
  { id: "bing", name: "Bing", template: "https://www.bing.com/search?q=%s", home: "https://www.bing.com/" },
  { id: "duckduckgo", name: "DuckDuckGo", template: "https://duckduckgo.com/?q=%s", home: "https://duckduckgo.com/" },
  { id: "brave", name: "Brave Search", template: "https://search.brave.com/search?q=%s", home: "https://search.brave.com/" },
  { id: "yahoo", name: "Yahoo", template: "https://search.yahoo.com/search?p=%s", home: "https://www.yahoo.com/" },
  { id: "ecosia", name: "Ecosia", template: "https://www.ecosia.org/search?q=%s", home: "https://www.ecosia.org/" },
  { id: "startpage", name: "Startpage", template: "https://www.startpage.com/sp/search?query=%s", home: "https://www.startpage.com/" },
  { id: "qwant", name: "Qwant", template: "https://www.qwant.com/?q=%s", home: "https://www.qwant.com/" },
  { id: "mojeek", name: "Mojeek", template: "https://www.mojeek.com/search?q=%s", home: "https://www.mojeek.com/" },
  { id: "kagi", name: "Kagi", template: "https://kagi.com/search?q=%s", home: "https://kagi.com/" },
  { id: "swisscows", name: "Swisscows", template: "https://swisscows.com/en/web?query=%s", home: "https://swisscows.com/" },
  { id: "yandex", name: "Yandex", template: "https://yandex.com/search/?text=%s", home: "https://yandex.com/" },
  { id: "baidu", name: "Baidu", template: "https://www.baidu.com/s?wd=%s", home: "https://www.baidu.com/" },
  { id: "naver", name: "Naver", template: "https://search.naver.com/search.naver?query=%s", home: "https://www.naver.com/" },
  { id: "wikipedia", name: "Wikipedia", template: "https://en.wikipedia.org/w/index.php?search=%s", home: "https://www.wikipedia.org/" },
  { id: "youtube", name: "YouTube", template: "https://www.youtube.com/results?search_query=%s", home: "https://www.youtube.com/", group: "specialty" },
  { id: "scholar", name: "Google Scholar", template: "https://scholar.google.com/scholar?q=%s", home: "https://scholar.google.com/", group: "specialty" },
  { id: "google-images", name: "Google Images", template: "https://www.google.com/search?tbm=isch&q=%s", home: "https://images.google.com/", group: "specialty" },
  { id: "google-news", name: "Google News", template: "https://news.google.com/search?q=%s", home: "https://news.google.com/", group: "specialty" },
  { id: "github", name: "GitHub", template: "https://github.com/search?q=%s", home: "https://github.com/", group: "specialty" },
  { id: "reddit", name: "Reddit", template: "https://www.reddit.com/search/?q=%s", home: "https://www.reddit.com/", group: "specialty" },
  { id: "stackoverflow", name: "Stack Overflow", template: "https://stackoverflow.com/search?q=%s", home: "https://stackoverflow.com/", group: "specialty" },
  { id: "openverse", name: "Openverse", template: "https://openverse.org/search/?q=%s", home: "https://openverse.org/", group: "specialty" },
  { id: "aol", name: "AOL Search", template: "https://search.aol.com/aol/search?q=%s", home: "https://search.aol.com/", group: "specialty" },
  { id: "ask", name: "Ask.com", template: "https://www.ask.com/web?q=%s", home: "https://www.ask.com/", group: "specialty" },
  { id: "metager", name: "MetaGer", template: "https://metager.org/meta/meta.ger3?eingabe=%s", home: "https://metager.org/", group: "specialty" },
  { id: "sogou", name: "Sogou", template: "https://www.sogou.com/web?query=%s", home: "https://www.sogou.com/", group: "specialty" },
  { id: "seznam", name: "Seznam", template: "https://search.seznam.cz/?q=%s", home: "https://www.seznam.cz/", group: "specialty" },
  { id: "yep", name: "Yep", template: "https://yep.com/web?q=%s", home: "https://yep.com/", group: "specialty" },
  { id: "pubmed", name: "PubMed", template: "https://pubmed.ncbi.nlm.nih.gov/?term=%s", home: "https://pubmed.ncbi.nlm.nih.gov/", group: "specialty" },
  { id: "arxiv", name: "arXiv", template: "https://arxiv.org/search/?query=%s&searchtype=all", home: "https://arxiv.org/", group: "specialty" },
  { id: "mdn", name: "MDN", template: "https://developer.mozilla.org/en-US/search?q=%s", home: "https://developer.mozilla.org/", group: "specialty" },
  { id: "npm", name: "npm", template: "https://www.npmjs.com/search?q=%s", home: "https://www.npmjs.com/", group: "specialty" },
  { id: "gitlab", name: "GitLab", template: "https://gitlab.com/search?search=%s", home: "https://gitlab.com/", group: "specialty" },
  { id: "archive", name: "Internet Archive", template: "https://archive.org/search?query=%s", home: "https://archive.org/", group: "specialty" },
  { id: "openstreetmap", name: "OpenStreetMap", template: "https://www.openstreetmap.org/search?query=%s", home: "https://www.openstreetmap.org/", group: "specialty" },
  {"id":"google-books","name":"Google Books","template":"https://books.google.com/books?q=%s","home":"https://books.google.com/","group":"specialty"},
  {"id":"google-maps","name":"Google Maps","template":"https://www.google.com/maps/search/%s","home":"https://maps.google.com/","group":"specialty"},
  {"id":"google-videos","name":"Google Videos","template":"https://www.google.com/search?tbm=vid&q=%s","home":"https://www.google.com/videohp","group":"specialty"},
  {"id":"google-patents","name":"Google Patents","template":"https://patents.google.com/?q=%s","home":"https://patents.google.com/","group":"specialty"},
  {"id":"bing-images","name":"Bing Images","template":"https://www.bing.com/images/search?q=%s","home":"https://www.bing.com/images","group":"specialty"},
  {"id":"bing-videos","name":"Bing Videos","template":"https://www.bing.com/videos/search?q=%s","home":"https://www.bing.com/videos","group":"specialty"},
  {"id":"bing-news","name":"Bing News","template":"https://www.bing.com/news/search?q=%s","home":"https://www.bing.com/news","group":"specialty"},
  {"id":"bing-maps","name":"Bing Maps","template":"https://www.bing.com/maps?q=%s","home":"https://www.bing.com/maps","group":"specialty"},
  {"id":"ddg-images","name":"DuckDuckGo Images","template":"https://duckduckgo.com/?q=%s&iax=images&ia=images","home":"https://duckduckgo.com/?ia=images","group":"specialty"},
  {"id":"ddg-videos","name":"DuckDuckGo Videos","template":"https://duckduckgo.com/?q=%s&iax=videos&ia=videos","home":"https://duckduckgo.com/?ia=videos","group":"specialty"},
  {"id":"ddg-news","name":"DuckDuckGo News","template":"https://duckduckgo.com/?q=%s&iar=news&ia=news","home":"https://duckduckgo.com/?ia=news","group":"specialty"},
  {"id":"brave-images","name":"Brave Images","template":"https://search.brave.com/images?q=%s","home":"https://search.brave.com/images","group":"specialty"},
  {"id":"brave-videos","name":"Brave Videos","template":"https://search.brave.com/videos?q=%s","home":"https://search.brave.com/videos","group":"specialty"},
  {"id":"brave-news","name":"Brave News","template":"https://search.brave.com/news?q=%s","home":"https://search.brave.com/news","group":"specialty"},
  {"id":"yahoo-images","name":"Yahoo Images","template":"https://images.search.yahoo.com/search/images?p=%s","home":"https://images.search.yahoo.com/","group":"specialty"},
  {"id":"yahoo-news","name":"Yahoo News","template":"https://news.search.yahoo.com/search?p=%s","home":"https://news.yahoo.com/","group":"specialty"},
  {"id":"yandex-images","name":"Yandex Images","template":"https://yandex.com/images/search?text=%s","home":"https://yandex.com/images/","group":"specialty"},
  {"id":"yandex-videos","name":"Yandex Videos","template":"https://yandex.com/video/search?text=%s","home":"https://yandex.com/video/","group":"specialty"},
  {"id":"yandex-maps","name":"Yandex Maps","template":"https://yandex.com/maps/?text=%s","home":"https://yandex.com/maps/","group":"specialty"},
  {"id":"baidu-images","name":"Baidu Images","template":"https://image.baidu.com/search/index?tn=baiduimage&word=%s","home":"https://image.baidu.com/","group":"specialty"},
  {"id":"baidu-news","name":"Baidu News","template":"https://news.baidu.com/ns?word=%s","home":"https://news.baidu.com/","group":"specialty"},
  {"id":"naver-images","name":"Naver Images","template":"https://search.naver.com/search.naver?where=image&query=%s","home":"https://search.naver.com/","group":"specialty"},
  {"id":"naver-news","name":"Naver News","template":"https://search.naver.com/search.naver?where=news&query=%s","home":"https://news.naver.com/","group":"specialty"},
  {"id":"sogou-images","name":"Sogou Images","template":"https://pic.sogou.com/pics?query=%s","home":"https://pic.sogou.com/","group":"specialty"},
  {"id":"kiddle","name":"Kiddle","template":"https://www.kiddle.co/s.php?q=%s","home":"https://www.kiddle.co/","group":"specialty"},
  {"id":"wiby","name":"Wiby","template":"https://wiby.me/?q=%s","home":"https://wiby.me/","group":"specialty"},
  {"id":"marginalia","name":"Marginalia Search","template":"https://search.marginalia.nu/search?query=%s","home":"https://search.marginalia.nu/","group":"specialty"},
  {"id":"presearch","name":"Presearch","template":"https://presearch.com/search?q=%s","home":"https://presearch.com/","group":"specialty"},
  {"id":"semantic-scholar","name":"Semantic Scholar","template":"https://www.semanticscholar.org/search?q=%s","home":"https://www.semanticscholar.org/","group":"specialty"},
  {"id":"openalex","name":"OpenAlex","template":"https://openalex.org/works?search=%s","home":"https://openalex.org/","group":"specialty"},
  {"id":"crossref","name":"Crossref","template":"https://search.crossref.org/?q=%s","home":"https://search.crossref.org/","group":"specialty"},
  {"id":"core","name":"CORE","template":"https://core.ac.uk/search?q=%s","home":"https://core.ac.uk/","group":"specialty"},
  {"id":"base","name":"BASE","template":"https://www.base-search.net/Search/Results?lookfor=%s","home":"https://www.base-search.net/","group":"specialty"},
  {"id":"sourcegraph","name":"Sourcegraph","template":"https://sourcegraph.com/search?q=context%3Aglobal+%s","home":"https://sourcegraph.com/","group":"specialty"},
  {"id":"codeberg","name":"Codeberg","template":"https://codeberg.org/explore/repos?q=%s","home":"https://codeberg.org/explore/repos","group":"specialty"},
  {"id":"pypi","name":"PyPI","template":"https://pypi.org/search/?q=%s","home":"https://pypi.org/","group":"specialty"},
  {"id":"crates","name":"crates.io","template":"https://crates.io/search?q=%s","home":"https://crates.io/","group":"specialty"},
  {"id":"docker-hub","name":"Docker Hub","template":"https://hub.docker.com/search?q=%s","home":"https://hub.docker.com/","group":"specialty"},
  {"id":"stackexchange","name":"Stack Exchange","template":"https://stackexchange.com/search?q=%s","home":"https://stackexchange.com/","group":"specialty"},
  {"id":"askubuntu","name":"Ask Ubuntu","template":"https://askubuntu.com/search?q=%s","home":"https://askubuntu.com/","group":"specialty"},
  {"id":"amazon","name":"Amazon","template":"https://www.amazon.com/s?k=%s","home":"https://www.amazon.com/","group":"specialty"},
  {"id":"ebay","name":"eBay","template":"https://www.ebay.com/sch/i.html?_nkw=%s","home":"https://www.ebay.com/","group":"specialty"},
  {"id":"etsy","name":"Etsy","template":"https://www.etsy.com/search?q=%s","home":"https://www.etsy.com/","group":"specialty"},
  {"id":"walmart","name":"Walmart","template":"https://www.walmart.com/search?q=%s","home":"https://www.walmart.com/","group":"specialty"},
  {"id":"aliexpress","name":"AliExpress","template":"https://www.aliexpress.com/w/wholesale-%s.html","home":"https://www.aliexpress.com/","group":"specialty"},
  {"id":"pinterest","name":"Pinterest","template":"https://www.pinterest.com/search/pins/?q=%s","home":"https://www.pinterest.com/","group":"specialty"},
  {"id":"tiktok","name":"TikTok","template":"https://www.tiktok.com/search?q=%s","home":"https://www.tiktok.com/","group":"specialty"},
  {"id":"x-search","name":"X Search","template":"https://x.com/search?q=%s","home":"https://x.com/","group":"specialty"},
  {"id":"flickr","name":"Flickr","template":"https://www.flickr.com/search/?text=%s","home":"https://www.flickr.com/","group":"specialty"},
  {"id":"unsplash","name":"Unsplash","template":"https://unsplash.com/s/photos/%s","home":"https://unsplash.com/","group":"specialty"},
  {"id":"wikimedia","name":"Wikimedia Commons","template":"https://commons.wikimedia.org/w/index.php?search=%s&title=Special:MediaSearch&type=image","home":"https://commons.wikimedia.org/","group":"specialty"},
  {"id":"wolframalpha","name":"WolframAlpha","template":"https://www.wolframalpha.com/input?i=%s","home":"https://www.wolframalpha.com/","group":"specialty"},
  {"id":"imdb","name":"IMDb","template":"https://www.imdb.com/find/?q=%s","home":"https://www.imdb.com/","group":"specialty"},
  {"id":"openlibrary","name":"Open Library","template":"https://openlibrary.org/search?q=%s","home":"https://openlibrary.org/","group":"specialty"},
  {"id":"goodreads","name":"Goodreads","template":"https://www.goodreads.com/search?q=%s","home":"https://www.goodreads.com/","group":"specialty"}
];

let browserState = null;
let toastTimer = null;
let bookmarks = loadBookmarks();
let customSearchEngines = loadCustomSearchEngines();
let selectedSearchEngineId = localStorage.getItem("zero-browser-search-engine") || "google";
let lastConfiguredHomeTabId = null;

function loadBookmarks() {
  try {
    const value = JSON.parse(localStorage.getItem("zero-browser-bookmarks") || "[]");
    return Array.isArray(value) ? value : [];
  } catch {
    return [];
  }
}

function saveBookmarks() {
  localStorage.setItem("zero-browser-bookmarks", JSON.stringify(bookmarks));
}

function validateSearchTemplate(template) {
  const value = String(template || "").trim();
  if ((value.match(/%s/g) || []).length !== 1) {
    throw new Error("The URL template must contain exactly one %s placeholder.");
  }
  const example = value.replace("%s", "zero-browser-test");
  let parsed;
  try {
    parsed = new URL(example);
  } catch {
    throw new Error("Enter a valid HTTPS search URL.");
  }
  const localHttp = parsed.protocol === "http:" &&
    (parsed.hostname === "localhost" || parsed.hostname === "127.0.0.1" || parsed.hostname === "[::1]");
  if (parsed.protocol !== "https:" && !localHttp) {
    throw new Error("Custom search engines must use HTTPS. HTTP is allowed only for localhost.");
  }
  if (!parsed.hostname || parsed.username || parsed.password) {
    throw new Error("The search URL cannot contain embedded credentials.");
  }
  return value;
}

function loadCustomSearchEngines() {
  try {
    const value = JSON.parse(localStorage.getItem("zero-browser-custom-search-engines") || "[]");
    if (!Array.isArray(value)) return [];
    return value.filter((engine) => {
      try {
        validateSearchTemplate(engine.template);
        return typeof engine.id === "string" && engine.id.startsWith("custom-") &&
          typeof engine.name === "string" && engine.name.trim().length > 0;
      } catch {
        return false;
      }
    });
  } catch {
    return [];
  }
}

function saveCustomSearchEngines() {
  localStorage.setItem("zero-browser-custom-search-engines", JSON.stringify(customSearchEngines));
}

function getSearchEngines() {
  return [...BUILTIN_SEARCH_ENGINES, ...customSearchEngines];
}

function getSelectedSearchEngine() {
  return getSearchEngines().find((engine) => engine.id === selectedSearchEngineId) || BUILTIN_SEARCH_ENGINES[0];
}

function saveSelectedSearchEngine(engineId) {
  const exists = getSearchEngines().some((engine) => engine.id === engineId);
  selectedSearchEngineId = exists ? engineId : "google";
  localStorage.setItem("zero-browser-search-engine", selectedSearchEngineId);
  searchEngineSelect.value = selectedSearchEngineId;
  $("defaultSearchEngine").value = selectedSearchEngineId;
  addressBar.placeholder = "Search with " + getSelectedSearchEngine().name + " or enter a website address";
}

function fillSearchEngineSelect(selectElement) {
  const selected = selectedSearchEngineId;
  selectElement.replaceChildren();
  const webGroup = document.createElement("optgroup");
  webGroup.label = "Web search";
  const specialtyGroup = document.createElement("optgroup");
  specialtyGroup.label = "Specialized search";
  for (const engine of BUILTIN_SEARCH_ENGINES) {
    const option = document.createElement("option");
    option.value = engine.id;
    option.textContent = engine.name;
    (engine.group === "specialty" ? specialtyGroup : webGroup).append(option);
  }
  if (webGroup.children.length) selectElement.append(webGroup);
  if (specialtyGroup.children.length) selectElement.append(specialtyGroup);

  if (customSearchEngines.length) {
    const customGroup = document.createElement("optgroup");
    customGroup.label = "Custom engines";
    for (const engine of customSearchEngines) {
      const option = document.createElement("option");
      option.value = engine.id;
      option.textContent = engine.name;
      customGroup.append(option);
    }
    selectElement.append(customGroup);
  }
  selectElement.value = selected;
}

function renderSearchEngineControls() {
  if (!getSearchEngines().some((engine) => engine.id === selectedSearchEngineId)) {
    selectedSearchEngineId = "google";
  }
  fillSearchEngineSelect(searchEngineSelect);
  fillSearchEngineSelect($("defaultSearchEngine"));
  saveSelectedSearchEngine(selectedSearchEngineId);
  renderCustomSearchEngineList();
}

function renderCustomSearchEngineList() {
  const list = $("customEngineList");
  list.replaceChildren();
  if (!customSearchEngines.length) {
    const empty = document.createElement("p");
    empty.className = "empty-engines";
    empty.textContent = "No custom search engines yet.";
    list.append(empty);
    return;
  }

  for (const engine of customSearchEngines) {
    const row = document.createElement("div");
    row.className = "custom-engine-row";
    const detail = document.createElement("div");
    detail.className = "custom-engine-detail";
    const name = document.createElement("strong");
    name.textContent = engine.name;
    const url = document.createElement("small");
    url.textContent = engine.template;
    detail.append(name, url);

    const remove = document.createElement("button");
    remove.className = "remove-engine-button";
    remove.type = "button";
    remove.textContent = "Remove";
    remove.addEventListener("click", () => {
      customSearchEngines = customSearchEngines.filter((item) => item.id !== engine.id);
      saveCustomSearchEngines();
      if (selectedSearchEngineId === engine.id) selectedSearchEngineId = "google";
      renderSearchEngineControls();
      showToast(engine.name + " removed.");
    });
    row.append(detail, remove);
    list.append(row);
  }
}

async function renderExtensions() {
  extensionList.replaceChildren();
  let items = [];
  try { items = await api.getExtensions(); } catch {}
  if (!items.length) {
    const empty = document.createElement("div");
    empty.className = "history-empty";
    empty.textContent = "No extensions loaded. Add a trusted unpacked Chromium extension folder to get started.";
    extensionList.append(empty);
    return;
  }
  for (const extension of items) {
    const row = document.createElement("div");
    row.className = "extension-entry";
    const info = document.createElement("div");
    info.className = "extension-info";
    const name = document.createElement("strong");
    name.textContent = extension.name || "Unnamed extension";
    const version = document.createElement("small");
    version.textContent = "Version " + (extension.version || "unknown");
    info.append(name, version);
    const remove = document.createElement("button");
    remove.type = "button";
    remove.className = "remove-engine-button";
    remove.textContent = "Remove";
    remove.addEventListener("click", async () => {
      const result = await api.removeExtension(extension.id);
      showToast(result?.message || (result?.ok ? "Extension removed." : "Could not remove extension."));
      await renderExtensions();
    });
    row.append(info, remove);
    extensionList.append(row);
  }
}
async function openExtensionsPanel() {
  closeMenu();
  extensionsBackdrop.classList.remove("hidden");
  await renderExtensions();
}
function closeExtensionsPanel() { extensionsBackdrop.classList.add("hidden"); }

function showToast(message) {
  toast.textContent = String(message || "");
  toast.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove("show"), 2800);
}

function renderTabs() {
  tabsElement.replaceChildren();
  if (!browserState) return;
  for (const tab of browserState.tabs) {
    const button = document.createElement("button");
    button.className = "tab" + (tab.active ? " active" : "") + (tab.private ? " private-tab" : "");
    button.type = "button";
    button.title = tab.url || tab.title;
    button.setAttribute("role", "tab");
    button.setAttribute("aria-selected", String(tab.active));

    const favicon = document.createElement("span");
    favicon.className = "tab-favicon";
    favicon.textContent = tab.loading ? "…" : (tab.private ? "◐" : "Z");

    const title = document.createElement("span");
    title.className = "tab-title";
    title.textContent = tab.title || "New tab";

    const close = document.createElement("span");
    close.className = "tab-close";
    close.textContent = "×";
    close.title = "Close tab";
    close.addEventListener("click", (event) => {
      event.stopPropagation();
      api.closeTab(tab.id);
    });

    button.append(favicon, title, close);
    button.addEventListener("click", () => api.selectTab(tab.id));
    tabsElement.append(button);
  }
}

function renderBookmarksManager(query = "") {
  bookmarksManagerList.replaceChildren();
  const normalized = query.trim().toLowerCase();
  const visible = bookmarks.filter((item) =>
    (item.title || "").toLowerCase().includes(normalized) || item.url.toLowerCase().includes(normalized)
  );
  $("bookmarkTotal").textContent = visible.length + " saved";
  if (!visible.length) {
    const empty = document.createElement("div");
    empty.className = "history-empty";
    empty.textContent = bookmarks.length ? "No bookmarks match your search." : "No bookmarks yet. Use the star in the address bar to save a page.";
    bookmarksManagerList.append(empty);
    return;
  }
  for (const item of visible) {
    const row = document.createElement("div");
    row.className = "history-entry";
    const open = document.createElement("button");
    open.className = "history-open";
    open.type = "button";
    const title = document.createElement("strong");
    title.textContent = item.title || item.url;
    const url = document.createElement("small");
    url.textContent = item.url;
    open.append(title,url);
    open.addEventListener("click",()=>{api.navigate(item.url);closeBookmarksPanel();});
    const remove = document.createElement("button");
    remove.className = "bookmark-remove";
    remove.type = "button";
    remove.textContent = "Remove";
    remove.addEventListener("click",()=>{
      bookmarks = bookmarks.filter((saved)=>saved.url!==item.url);
      saveBookmarks();
      renderBookmarks();
      renderBookmarksManager($("bookmarkSearch").value);
      updateBookmarkButton();
      showToast("Bookmark removed.");
    });
    row.append(open,remove);
    bookmarksManagerList.append(row);
  }
}
function openBookmarksPanel() {
  closeMenu();
  $("bookmarkSearch").value = "";
  renderBookmarksManager();
  bookmarksBackdrop.classList.remove("hidden");
  $("bookmarkSearch").focus();
}
function closeBookmarksPanel() { bookmarksBackdrop.classList.add("hidden"); }

function renderBookmarks() {
  bookmarkList.replaceChildren();
  for (const item of bookmarks.slice(0, 8)) {
    const button = document.createElement("button");
    button.className = "bookmark-item";
    button.type = "button";
    button.textContent = item.title || item.url;
    button.title = item.url;
    button.addEventListener("click", () => api.navigate(item.url));
    bookmarkList.append(button);
  }
}

function updateBookmarkButton() {
  const url = browserState?.url || "";
  const saved = bookmarks.some((item) => item.url === url && url);
  bookmarkButton.classList.toggle("saved", saved);
  bookmarkButton.textContent = saved ? "★" : "☆";
}

function updateWireGuardPanel() {
  const status = browserState?.wireGuard;
  if (!status) return;
  $("wgStatus").textContent = status.detail + (status.connected ? " · Tunnel is active." : "");
  $("wgIndicator").classList.toggle("connected", Boolean(status.connected));
  $("wgProfileName").textContent = status.profileLoaded ? "zero-browser.conf · " + (status.interface || "WireGuard") : "No profile imported";
  $("connectWgButton").disabled = !status.supported || !status.profileLoaded || status.connected;
  $("disconnectWgButton").disabled = !status.supported || !status.connected;
  $("importWgButton").disabled = !status.supported;
}

function renderState(state) {
  browserState = state;
  if (state.isNewTab && lastConfiguredHomeTabId !== state.activeTabId) {
    lastConfiguredHomeTabId = state.activeTabId;
    api.home(getSelectedSearchEngine()).catch(() => {});
  }
  renderTabs();
  if (document.activeElement !== addressBar) addressBar.value = state.url || "";
  $("backButton").disabled = !state.canGoBack;
  $("forwardButton").disabled = !state.canGoForward;
  $("loadingTrack").classList.toggle("visible", Boolean(state.loading));
  const vpnConnected = Boolean(state.wireGuard?.connected);
  const proxyActive = !vpnConnected && state.proxyMode !== "direct";
  const externalVpn = state.wireGuard?.platformSupported === false;
  const vpnSetupNeeded = !state.wireGuard?.supported && !externalVpn;
  routeLabel.textContent = vpnConnected ? "VPN ON"
    : proxyActive ? "PROXY"
      : externalVpn ? "OS VPN"
        : vpnSetupNeeded ? "VPN SETUP" : "VPN OFF";
  const secureButton = $("secureButton");
  secureButton.classList.toggle("vpn-connected", vpnConnected);
  secureButton.classList.toggle("proxy-active", proxyActive);
  secureButton.classList.toggle("external-vpn", externalVpn);
  secureButton.classList.toggle("vpn-unavailable", vpnSetupNeeded);
  secureButton.title = vpnConnected
    ? "WireGuard VPN connected — open VPN controls"
    : proxyActive
      ? "Browser proxy active — this is not a VPN"
      : externalVpn
        ? "Use the operating-system VPN app; ZERO BROWSER cannot verify external VPN status"
        : vpnSetupNeeded
          ? "Install Linux WireGuard tools to enable the built-in VPN control"
          : "VPN off — open VPN controls";
  secureButton.setAttribute("aria-label", secureButton.title);
  const secureDot = document.querySelector(".secure-dot");
  secureDot.classList.toggle("connected", vpnConnected);
  secureDot.classList.toggle("proxy-active", proxyActive);
  document.querySelector(".browser-chrome").classList.toggle("private-mode", Boolean(state.isPrivate));
  updateBookmarkButton();
  updateWireGuardPanel();
}

function looksLikeAddress(value) {
  const input = String(value || "").trim();
  if (/^https?:\/\//i.test(input)) return true;
  if (/\s/.test(input)) return false;
  if (/^localhost(?::\d+)?(?:\/|$)/i.test(input)) return true;
  if (/^(?:\d{1,3}\.){3}\d{1,3}(?::\d+)?(?:\/|$)/.test(input)) return true;
  return /^(?:[a-z0-9-]+\.)+[a-z]{2,}(?::\d+)?(?:\/|$)/i.test(input);
}

function buildSearchUrl(query) {
  const engine = getSelectedSearchEngine();
  const template = validateSearchTemplate(engine.template);
  return template.replace("%s", encodeURIComponent(query));
}

async function navigateFromAddressBar(rawValue) {
  const value = String(rawValue || "").trim();
  if (!value) return;
  let destination;
  try {
    destination = looksLikeAddress(value) ? value : buildSearchUrl(value);
  } catch (error) {
    showToast(error.message);
    return;
  }
  const result = await api.navigate(destination);
  if (!result?.ok) showToast(result?.message || "Unable to open that address.");
  addressBar.blur();
}

function addCurrentBookmark() {
  if (!browserState?.url || !/^https?:/i.test(browserState.url)) {
    showToast("Open a page before bookmarking it.");
    return;
  }
  const existing = bookmarks.findIndex((item) => item.url === browserState.url);
  if (existing >= 0) {
    bookmarks.splice(existing, 1);
    showToast("Bookmark removed.");
  } else {
    bookmarks.unshift({
      url: browserState.url,
      title: browserState.title || browserState.url
    });
    showToast("Page bookmarked on this device.");
  }
  bookmarks = bookmarks.slice(0, 100);
  saveBookmarks();
  renderBookmarks();
  updateBookmarkButton();
}

function openSettings(panelName = "searchPanel") {
  settingsBackdrop.classList.remove("hidden");
  menuBackdrop.classList.add("hidden");
  chooseSettingsPanel(panelName);
  api.getState().then((state) => {
    if (browserState) renderState({ ...browserState, ...state });
  });
}

function closeSettings() {
  settingsBackdrop.classList.add("hidden");
}

function chooseSettingsPanel(panelName) {
  document.querySelectorAll(".settings-tab").forEach((tab) => {
    tab.classList.toggle("active", tab.dataset.panel === panelName);
  });
  for (const id of ["searchPanel", "wireguardPanel", "proxyPanel"]) {
    $(id).classList.toggle("hidden", panelName !== id);
  }
}

function openMenu() {
  menuBackdrop.classList.remove("hidden");
}

function openFindBar() {
  findBar.classList.remove("hidden");
  findInput.focus();
  findInput.select();
}
function closeFindBar() {
  findBar.classList.add("hidden");
  findInput.value = "";
  $("findCount").textContent = "";
  api.stopFindInPage();
}
function renderHistory(entries) {
  historyList.replaceChildren();
  if (!entries.length) {
    const empty = document.createElement("div");
    empty.className = "history-empty";
    empty.textContent = "No browsing history yet. Pages opened in private tabs are not recorded.";
    historyList.append(empty);
    return;
  }
  for (const item of entries) {
    const row = document.createElement("div");
    row.className = "history-entry";
    const content = document.createElement("button");
    content.className = "history-open";
    content.type = "button";
    const title = document.createElement("strong");
    title.textContent = item.title || item.url;
    const url = document.createElement("small");
    url.textContent = item.url;
    const when = document.createElement("span");
    when.className = "history-time";
    const date = new Date(item.visitedAt);
    when.textContent = Number.isNaN(date.getTime()) ? "" : date.toLocaleString();
    content.append(title,url,when);
    content.addEventListener("click", () => { api.navigate(item.url); closeHistoryPanel(); });
    row.append(content);
    historyList.append(row);
  }
}
async function openHistoryPanel() {
  closeMenu();
  const entries = await api.getHistory();
  renderHistory(entries);
  historyBackdrop.classList.remove("hidden");
  $("historySearch").value = "";
  $("historySearch").focus();
}
function closeHistoryPanel() { historyBackdrop.classList.add("hidden"); }

function closeMenu() {
  menuBackdrop.classList.add("hidden");
}

$("addressForm").addEventListener("submit", async (event) => {
  event.preventDefault();
  await navigateFromAddressBar(addressBar.value);
});

searchEngineSelect.addEventListener("change", () => {
  saveSelectedSearchEngine(searchEngineSelect.value);
  if (browserState?.isNewTab) api.home(getSelectedSearchEngine()).catch(() => {});
  showToast("Search engine: " + getSelectedSearchEngine().name);
});
$("defaultSearchEngine").addEventListener("change", () => {
  saveSelectedSearchEngine($("defaultSearchEngine").value);
  if (browserState?.isNewTab) api.home(getSelectedSearchEngine()).catch(() => {});
  showToast("Default search engine updated.");
});

$("addCustomEngineButton").addEventListener("click", () => {
  const name = $("customEngineName").value.trim();
  const template = $("customEngineTemplate").value.trim();
  if (!name) {
    showToast("Enter a name for this search engine.");
    return;
  }
  try {
    const validTemplate = validateSearchTemplate(template);
    const duplicate = getSearchEngines().some((engine) =>
      engine.name.toLowerCase() === name.toLowerCase() || engine.template === validTemplate
    );
    if (duplicate) throw new Error("That search engine is already in your list.");
    const engine = {
      id: "custom-" + crypto.randomUUID(),
      name: name.slice(0, 40),
      template: validTemplate,
      home: new URL(validTemplate.replace("%s", "")).origin
    };
    customSearchEngines.push(engine);
    saveCustomSearchEngines();
    selectedSearchEngineId = engine.id;
    renderSearchEngineControls();
    $("customEngineName").value = "";
    $("customEngineTemplate").value = "";
    showToast(engine.name + " added and selected. Custom provider storage is limited only by browser storage.");
  } catch (error) {
    showToast(error.message);
  }
});

$("newTab").addEventListener("click", () => api.newTab({ url: "zero://home", searchEngine: getSelectedSearchEngine() }));
$("backButton").addEventListener("click", () => api.back());
$("forwardButton").addEventListener("click", () => api.forward());
$("reloadButton").addEventListener("click", () => api.reload());
$("homeButton").addEventListener("click", () => api.home(getSelectedSearchEngine()));
$("downloadsButton").addEventListener("click", () => api.openDownloads());
$("bookmarkButton").addEventListener("click", addCurrentBookmark);
$("addBookmarkShortcut").addEventListener("click", addCurrentBookmark);
$("secureButton").addEventListener("click", () => openSettings("wireguardPanel"));
$("secureMenuButton").addEventListener("click", () => openSettings("wireguardPanel"));
$("bookmarksMenuButton").addEventListener("click", openBookmarksPanel);
$("historyMenuButton").addEventListener("click", openHistoryPanel);
$("extensionsMenuButton").addEventListener("click", openExtensionsPanel);
$("privateTabMenuButton").addEventListener("click", () => {
  closeMenu();
  api.newTab({ url: "zero://home", private: true, searchEngine: getSelectedSearchEngine() });
  showToast("Private tab opened. Its history and cookies are kept separate.");
});
$("findMenuButton").addEventListener("click", () => { closeMenu(); openFindBar(); });
$("searchMenuButton").addEventListener("click", () => openSettings("searchPanel"));
$("menuButton").addEventListener("click", openMenu);
$("closeSettings").addEventListener("click", closeSettings);
$("closeMenu").addEventListener("click", closeMenu);
$("closeHistory").addEventListener("click", closeHistoryPanel);
$("closeBookmarks").addEventListener("click", closeBookmarksPanel);
bookmarksBackdrop.addEventListener("click",(event)=>{if(event.target===bookmarksBackdrop)closeBookmarksPanel();});
$("bookmarkSearch").addEventListener("input",()=>renderBookmarksManager($("bookmarkSearch").value));
$("closeExtensions").addEventListener("click", closeExtensionsPanel);
extensionsBackdrop.addEventListener("click", (event) => { if (event.target === extensionsBackdrop) closeExtensionsPanel(); });
$("addExtensionButton").addEventListener("click", async () => {
  const result = await api.loadExtension();
  if (result?.ok) showToast(result.message);
  else if (!result?.cancelled) showToast(result?.message || "Could not load extension.");
  await renderExtensions();
});
historyBackdrop.addEventListener("click", (event) => { if (event.target === historyBackdrop) closeHistoryPanel(); });
$("historySearch").addEventListener("input", async () => {
  const query = $("historySearch").value.trim().toLowerCase();
  const entries = await api.getHistory();
  renderHistory(entries.filter((item) =>
    (item.title || "").toLowerCase().includes(query) || item.url.toLowerCase().includes(query)
  ));
});
$("clearHistoryButton").addEventListener("click", async () => {
  await api.clearHistory();
  renderHistory([]);
  showToast("Browsing history cleared.");
});
$("closeFind").addEventListener("click", closeFindBar);
$("findInput").addEventListener("input", () => api.findInPage(findInput.value, { forward: true, findNext: false }));
$("findNext").addEventListener("click", () => api.findInPage(findInput.value, { forward: true, findNext: true }));
$("findPrevious").addEventListener("click", () => api.findInPage(findInput.value, { forward: false, findNext: true }));
$("findInput").addEventListener("keydown", (event) => {
  if (event.key === "Enter") {
    event.preventDefault();
    api.findInPage(findInput.value, { forward: !event.shiftKey, findNext: true });
  }
  if (event.key === "Escape") closeFindBar();
});
$("downloadsMenuButton").addEventListener("click", async () => {
  closeMenu();
  await api.openDownloads();
});
$("profileButton").addEventListener("click", openMenu);

settingsBackdrop.addEventListener("click", (event) => {
  if (event.target === settingsBackdrop) closeSettings();
});
menuBackdrop.addEventListener("click", (event) => {
  if (event.target === menuBackdrop) closeMenu();
});

document.querySelectorAll(".settings-tab").forEach((tab) => {
  tab.addEventListener("click", () => chooseSettingsPanel(tab.dataset.panel));
});

$("importWgButton").addEventListener("click", async () => {
  const result = await api.importWireGuard();
  if (result?.ok) showToast(result.message);
  else if (!result?.cancelled) showToast(result?.message || "Profile import failed.");
  const state = await api.getState();
  renderState({ ...browserState, ...state });
});

$("connectWgButton").addEventListener("click", async () => {
  $("connectWgButton").disabled = true;
  showToast("Requesting system authorization…");
  const result = await api.connectWireGuard();
  showToast(result?.message || (result?.ok ? "VPN connected." : "VPN connection failed."));
  const state = await api.getState();
  renderState({ ...browserState, ...state });
});

$("disconnectWgButton").addEventListener("click", async () => {
  $("disconnectWgButton").disabled = true;
  const result = await api.disconnectWireGuard();
  showToast(result?.message || (result?.ok ? "VPN disconnected." : "VPN disconnection failed."));
  const state = await api.getState();
  renderState({ ...browserState, ...state });
});

$("proxyType").addEventListener("change", () => {
  const direct = $("proxyType").value === "direct";
  $("proxyHost").disabled = direct;
  $("proxyPort").disabled = direct;
  $("proxyUsername").disabled = direct;
  $("proxyPassword").disabled = direct;
});

$("applyProxyButton").addEventListener("click", async () => {
  const result = await api.setProxy({
    type: $("proxyType").value,
    host: $("proxyHost").value,
    port: $("proxyPort").value,
    username: $("proxyUsername").value,
    password: $("proxyPassword").value
  });
  showToast(result?.message || (result?.ok ? "Proxy settings applied." : "Proxy setup failed."));
  if (result?.ok) {
    $("proxyPassword").value = "";
    const state = await api.getState();
    renderState({ ...browserState, ...state });
  }
});

$("clearDataButton").addEventListener("click", async () => {
  closeMenu();
  const result = await api.clearData();
  showToast(result?.ok ? "Cache, cookies, site storage and history cleared." : "Could not clear all browser data.");
});

api.onState(renderState);
api.onFindResult((result) => {
  $("findCount").textContent = result.totalMatches
    ? String(result.activeMatchOrdinal) + "/" + String(result.totalMatches)
    : "No matches";
});
api.onShortcut((shortcut) => {
  if (shortcut === "focus-address") {
    addressBar.focus();
    addressBar.select();
  } else if (shortcut === "new-tab") {
    api.newTab({ url: "zero://home", searchEngine: getSelectedSearchEngine() });
  } else if (shortcut === "private-new-tab") {
    api.newTab({ url: "zero://home", private: true, searchEngine: getSelectedSearchEngine() });
    showToast("Private tab opened.");
  } else if (shortcut === "reopen-closed-tab") {
    api.reopenClosedTab();
  } else if (shortcut === "find") {
    openFindBar();
  } else if (shortcut === "close-tab") {
    if (browserState?.activeTabId) api.closeTab(browserState.activeTabId);
  } else if (shortcut === "reload") {
    api.reload();
  } else if (shortcut === "next-tab" || shortcut === "previous-tab") {
    const list = browserState?.tabs || [];
    if (list.length < 2) return;
    const currentIndex = list.findIndex((tab) => tab.active);
    const delta = shortcut === "next-tab" ? 1 : -1;
    const next = list[(currentIndex + delta + list.length) % list.length];
    api.selectTab(next.id);
  }
});
api.onDownload((progress) => {
  const message = progress.state === "completed"
    ? "Downloaded: " + progress.filename
    : progress.state === "cancelled"
      ? "Download cancelled."
      : "Downloading: " + progress.filename;
  showToast(message);
});

document.addEventListener("keydown", (event) => {
  if (event.key === "F11") {
    event.preventDefault();
    api.toggleFullscreen();
  }
  if (event.key === "F12") {
    event.preventDefault();
    api.toggleDevTools();
  }
  if (event.key === "Escape") {
    closeSettings();
    closeMenu();
    closeHistoryPanel();
    closeBookmarksPanel();
    closeExtensionsPanel();
    closeFindBar();
  }
  if ((event.ctrlKey || event.metaKey) && event.shiftKey && event.key.toLowerCase() === "n") {
    event.preventDefault();
    api.newTab({ url: "zero://home", private: true, searchEngine: getSelectedSearchEngine() });
    return;
  }
  if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "l") {
    event.preventDefault();
    addressBar.focus();
    addressBar.select();
  }
});

renderSearchEngineControls();
renderBookmarks();
api.getState().then((state) => {
  browserState = { ...(browserState || {}), ...state };
  updateWireGuardPanel();
}).catch(() => {});
