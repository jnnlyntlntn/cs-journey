const $ = (s) => document.querySelector(s);
const page = document.body.dataset.page;
const fmt = (d) => new Date(d).toLocaleDateString("en-PH", { year: "numeric", month: "long", day: "numeric" });
const mins = (p) => Math.max(1, Math.round(p.body.join(" ").replace(/<[^>]+>/g, "").split(/\s+/).length / 200));

// Navigation: current page highlight + phone menu
document.querySelectorAll("nav a").forEach((a) => a.dataset.p === (page === "post" ? "index" : page) && a.classList.add("on"));
$(".menu-btn").addEventListener("click", (e) => {
  e.target.setAttribute("aria-expanded", $("#nav").classList.toggle("open"));
});

// Feature 1: dark mode, remembered
const themeBtn = $("#theme");
const label = () => (themeBtn.textContent = document.documentElement.dataset.theme === "dark" ? "Light mode" : "Dark mode");
label();
themeBtn.addEventListener("click", () => {
  const dark = document.documentElement.dataset.theme !== "dark";
  document.documentElement.dataset.theme = dark ? "dark" : "light";
  try { localStorage.theme = dark ? "dark" : "light"; } catch (e) {}
  label();
});

// Home: route of stops with search and filter (features 2 and 3)
if (page === "index") {
  let group = "All";
  const q = $("#q"), filters = $("#filters");
  const groups = { All: "All", School: "School years", OJT: "OJT", Reflection: "Finish" };
  Object.keys(groups).forEach((g) => {
    const b = document.createElement("button");
    b.textContent = groups[g];
    b.setAttribute("aria-pressed", g === "All");
    b.onclick = () => { group = g; filters.querySelectorAll("button").forEach((x) => x.setAttribute("aria-pressed", x === b)); render(); };
    filters.append(b);
  });
  function render() {
    const term = q.value.trim().toLowerCase();
    const shown = POSTS.filter((p) => (group === "All" || p.group === group) && (p.title + p.summary).toLowerCase().includes(term));
    $("#route").innerHTML = shown.map((p) => `<li class="stop"><span class="label">${p.label}</span><a href="post.html?id=${p.id}"><h3>${p.title}</h3><p>${p.summary}</p><span class="meta">${fmt(p.date)}, ${mins(p)} min read</span></a></li>`).join("");
    $("#empty").hidden = shown.length > 0;
  }
  q.addEventListener("input", render);
  render();
}

// Post page: render by ?id=, reading time, progress bar (features 4 and 5), previous/next
if (page === "post") {
  const i = POSTS.findIndex((p) => p.id === new URLSearchParams(location.search).get("id"));
  if (i < 0) $("#post").innerHTML = "<h1>Post not found</h1><p><a href='index.html'>Back to all posts</a></p>";
  else {
    const p = POSTS[i];
    document.title = p.title + " | My CS Journey";
    $("#post").innerHTML = `<p class="meta">${p.label}, ${fmt(p.date)}, ${mins(p)} min read</p><h1>${p.title}</h1>${p.body.map((t) => `<p>${t}</p>`).join("")}`;
    $("#pager").innerHTML = (i > 0 ? `<a href="post.html?id=${POSTS[i - 1].id}">Previous: ${POSTS[i - 1].label}</a>` : "<span></span>") + (i < POSTS.length - 1 ? `<a href="post.html?id=${POSTS[i + 1].id}">Next: ${POSTS[i + 1].label}</a>` : "");
  }
  addEventListener("scroll", () => {
    const h = document.documentElement;
    $("#bar").style.width = (h.scrollTop / Math.max(1, h.scrollHeight - h.clientHeight)) * 100 + "%";
  });
}

// Contact: validate, then open the visitor's email app
if (page === "contact") {
  $("#contact").addEventListener("submit", (e) => {
    e.preventDefault();
    const [n, m, t] = ["#name", "#email", "#msg"].map((s) => $(s).value.trim());
    if (!n || !/^\S+@\S+\.\S+$/.test(m) || !t) return ($("#err").textContent = "Enter your name, a valid email, and a message.");
    $("#err").textContent = "";
    location.href = `mailto:you@example.com?subject=${encodeURIComponent("Message from " + n)}&body=${encodeURIComponent(t + "\n\n" + m)}`;
  });
}
