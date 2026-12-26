(function () {
  const toastEl = document.getElementById("toast");
  let tt = null;
  const toast = (m) => { toastEl.textContent = m; toastEl.classList.add("show"); clearTimeout(tt); tt = setTimeout(() => toastEl.classList.remove("show"), 2600); };

  function go(id) {
    document.querySelectorAll(".view").forEach((v) => v.classList.toggle("active", v.id === `view-${id}`));
    document.querySelectorAll("[data-nav]").forEach((b) => {
      if (b.getAttribute("data-nav") === id) b.setAttribute("aria-current", "page");
      else b.removeAttribute("aria-current");
    });
  }
  document.querySelectorAll("[data-nav]").forEach((b) => b.addEventListener("click", () => go(b.getAttribute("data-nav"))));

  const ch = {
    trg: { k: "CHANNEL 01 · TRIGGER", t: "Google Form", v: "googleForm", m: ["x-relay-secret (constant-time verified)"], p: "POST /api/webhooks/google-form?workflowId=wf_broadcast" },
    mlx: { k: "CHANNEL 02 · LOCAL MAC AI", t: "Ollama · Qwen 2.5", v: "triage", m: ["Ollama — qwen2.5:14b-instruct (127.0.0.1:11434)", "LM Studio — MLX 4-bit (127.0.0.1:1234)"], p: "Rate lead intent 1–10 privately:\nFrom: {{googleForm.respondentEmail}}\nAnswers: {{json googleForm.responses}}" },
    cld: { k: "CHANNEL 03 · CLOUD AI", t: "Claude Sonnet 4.5", v: "vipDraft", m: ["Anthropic — claude-sonnet-4-5", "Google — gemini-2.5-flash", "OpenAI — gpt-4o-mini"], p: "Compose VIP reply for {{googleForm.respondentEmail}} (score {{triage.score}})." },
    dsc: { k: "CHANNEL 04 · DISCORD", t: "Discord & Slack", v: "dispatch", m: ["https://discord.com/api/webhooks/••••"], p: "Intake alert: {{googleForm.respondentEmail}} · score {{triage.score}}/10" },
    slk: { k: "CHANNEL 05 · SLACK", t: "Slack VIP Desk", v: "slackMsg", m: ["https://hooks.slack.com/services/••••"], p: "VIP Draft:\n{{vipDraft.text}}" },
  };
  let dirty = false;
  const sp = document.getElementById("save-pill");
  const setDirty = (d) => { dirty = d; sp.textContent = d ? "UNSAVED CHANGES" : "LOCKED · SAVED"; sp.classList.toggle("unsaved", d); };

  function pick(id) {
    const s = ch[id];
    document.querySelectorAll(".rack-node").forEach((n) => n.classList.toggle("selected", n.getAttribute("data-nid") === id));
    document.getElementById("d-ch").textContent = s.k;
    document.getElementById("d-title").textContent = s.t;
    document.getElementById("d-var").value = s.v;
    document.getElementById("d-model").innerHTML = s.m.map((x) => `<option>${x}</option>`).join("");
    document.getElementById("d-tpl").value = s.p;
  }
  document.querySelectorAll(".rack-node").forEach((n) => n.addEventListener("click", () => pick(n.getAttribute("data-nid"))));
  ["f-name", "d-var", "d-model", "d-tpl"].forEach((id) => document.getElementById(id).addEventListener("input", () => setDirty(true)));
  document.querySelectorAll(".brass-chip").forEach((c) => c.addEventListener("click", () => {
    document.getElementById("d-tpl").value += c.getAttribute("data-ins");
    setDirty(true);
    toast(`Inserted ${c.getAttribute("data-ins")}`);
  }));
  document.getElementById("btn-save").addEventListener("click", () => { setDirty(false); toast("Console deck saved"); });

  let busy = false;
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));
  const setSt = (id, c, t) => { const e = document.querySelector(`[data-st="${id}"]`); e.className = "rn-led tabular" + (c ? ` ${c}` : ""); e.textContent = t; };
  const setCb = (n, c) => { document.getElementById(`cb-${n}`).className.baseVal = "cable" + (c ? ` ${c}` : ""); };

  document.getElementById("btn-run").addEventListener("click", async () => {
    if (busy) return;
    busy = true;
    if (dirty) { setDirty(false); toast("Auto-saved before firing signal"); }
    document.getElementById("vu-head").textContent = "LIVE VU TELEMETRY · RUNNING...";
    ["trg", "mlx", "cld", "dsc", "slk"].forEach((k) => setSt(k, "", "ARM"));
    [1, 2, 3, 4].forEach((n) => setCb(n, ""));

    setSt("trg", "running", "HOT"); await wait(240); setSt("trg", "success", "12ms"); setCb(1, "hot");
    setSt("mlx", "running", "HOT"); await wait(400); setCb(1, "live"); setSt("mlx", "success", "388ms"); setCb(2, "hot"); setCb(3, "hot");
    setSt("dsc", "running", "HOT"); setSt("cld", "running", "HOT"); await wait(320); setCb(3, "live"); setSt("dsc", "success", "174ms");
    await wait(280); setCb(2, "live"); setSt("cld", "success", "720ms"); setCb(4, "hot");
    setSt("slk", "running", "HOT"); await wait(240); setCb(4, "live"); setSt("slk", "success", "118ms");

    document.getElementById("vu-head").textContent = "LIVE VU TELEMETRY · PASS 1.41s";
    runs.unshift({ wf: document.getElementById("f-name").value, st: "ok", lbl: "Success", dur: "1.41s", when: "Just now", bars: [28, 62, 92, 46], note: "5 channels cleared · £0.00 local triage" });
    renderRuns();
    busy = false;
    toast("Broadcast completed in 1.41s");
  });

  const palBg = document.getElementById("pal-bg");
  const mods = ["Stripe HMAC Trigger", "Local Mac AI (Ollama / LM Studio)", "Google Gemini 2.5 Flash", "HTTP Request (SSRF-Safe)"];
  document.getElementById("pal-b").innerHTML = mods.map((m) => `<button type="button" class="p-btn" data-m="${m}"><strong>${m}</strong></button>`).join("");
  document.querySelectorAll("[data-m]").forEach((b) => b.addEventListener("click", () => { palBg.classList.remove("open"); setDirty(true); toast(`Patched "${b.getAttribute("data-m")}"`); }));
  document.getElementById("btn-pal").addEventListener("click", () => palBg.classList.add("open"));
  document.getElementById("pal-x").addEventListener("click", () => palBg.classList.remove("open"));

  let flows = [
    { name: "Lead Triage Broadcast", ch: ["CH-01 Form", "CH-02 Ollama", "CH-03 Claude", "CH-04 Discord", "CH-05 Slack"], st: "ok", dur: "1.41s", upd: "4m ago" },
    { name: "Stripe Settlement Monitor", ch: ["Stripe HMAC", "Slack Desk"], st: "ok", dur: "0.35s", upd: "2h ago" },
    { name: "Nightly Intel Digest", ch: ["HTTP Fetch", "Gemini 2.5", "Discord"], st: "run", dur: "Polling...", upd: "Active" },
    { name: "Support Webhook Intake", ch: ["Webhook", "LM Studio MLX", "HTTP"], st: "err", dur: "0.74s", upd: "Yesterday" },
  ];
  function renderFlows(q = "") {
    const f = flows.filter((x) => !q || x.name.toLowerCase().includes(q.toLowerCase()));
    const el = document.getElementById("f-list");
    if (!f.length) { el.innerHTML = `<div class="empty-rack">NO CHANNELS MATCH "${q}" — Clear filter or patch a new flow.</div>`; return; }
    el.innerHTML = f.map((x) => `
      <div class="rack-strip">
        <div>
          <p class="strip-title">${x.name}</p>
          <p class="strip-meta">Updated ${x.upd} · Last ${x.dur}</p>
          <div class="tag-g">${x.ch.map((c) => `<span class="c-tag">${c}</span>`).join("")}</div>
        </div>
        <div style="display:flex; gap:8px; align-items:center;">
          <span class="badge ${x.st}">${x.st === "ok" ? "Healthy" : x.st === "run" ? "Running" : "Failed"}</span>
          <button type="button" class="btn btn-sm" data-o="${x.name}">Open Desk</button>
        </div>
      </div>`).join("");
    el.querySelectorAll("[data-o]").forEach((b) => b.addEventListener("click", () => { document.getElementById("f-name").value = b.getAttribute("data-o"); go("canvas"); }));
  }
  document.getElementById("fq").addEventListener("input", (e) => renderFlows(e.target.value));
  document.getElementById("btn-nf").addEventListener("click", () => { flows.unshift({ name: `Channel Deck #${flows.length + 1}`, ch: ["Manual Trigger"], st: "ok", dur: "—", upd: "Just now" }); renderFlows(document.getElementById("fq").value); toast("Created new signal channel"); });

  const creds = [
    { name: "Local Ollama (127.0.0.1)", type: "LOCAL_AI", note: "Loopback only · Zero external spend" },
    { name: "Anthropic Production", type: "ANTHROPIC", note: "AES-256 write-only · Never returned to client" },
    { name: "Google Gemini Studio", type: "GEMINI", note: "AES-256 write-only · Safe rename enabled" },
  ];
  document.getElementById("v-list").innerHTML = creds.map((c) => `
    <div class="rack-strip">
      <div><p class="strip-title">${c.name}</p><p class="strip-meta">${c.type} · ${c.note}</p></div>
      <span class="badge ok">Write-Only ✓</span>
    </div>`).join("");
  document.getElementById("btn-nc").addEventListener("click", () => toast("Encrypted vault store modal ready"));

  const runs = [
    { wf: "Nightly Intel Digest", st: "run", lbl: "Running", dur: "Polling 2.5s...", when: "18s ago", bars: [25, 55, 70, 35], note: "Streaming live node status..." },
    { wf: "Lead Triage Broadcast", st: "ok", lbl: "Success", dur: "1.41s", when: "9m ago", bars: [24, 58, 90, 44], note: "All 5 channels cleared cleanly" },
    { wf: "Support Webhook Intake", st: "err", lbl: "Failed", dur: "0.74s", when: "Yesterday", bars: [22, 85, 20, 12], error: "SSRF_BLOCKED: Private metadata IP 169.254.169.254 rejected before outbound fetch (completedAt saved)." },
  ];
  let rf = "all";
  function renderRuns() {
    const f = runs.filter((r) => rf === "all" || r.st === rf);
    document.getElementById("r-list").innerHTML = f.map((r) => `
      <div class="vu-exec-card">
        <div class="vu-bars" aria-hidden="true">
          <span class="vu-col b" style="height:${r.bars[0]}%"></span>
          <span class="vu-col" style="height:${r.bars[1]}%"></span>
          <span class="vu-col ${r.st === "err" ? "c" : "b"}" style="height:${r.bars[2]}%"></span>
          <span class="vu-col ${r.st === "err" ? "c" : ""}" style="height:${r.bars[3]}%"></span>
        </div>
        <div>
          <p class="strip-title">${r.wf}</p>
          <p class="strip-meta">${r.when} · Duration <span class="tabular">${r.dur}</span>${r.note ? ` · ${r.note}` : ""}</p>
        </div>
        <span class="badge ${r.st}">${r.lbl}</span>
        ${r.error ? `<div class="err-plate">${r.error}</div>` : ""}
      </div>`).join("");
  }
  document.querySelectorAll("[data-rf]").forEach((b) => b.addEventListener("click", () => { rf = b.getAttribute("data-rf"); renderRuns(); }));

  document.getElementById("af").addEventListener("submit", (e) => { e.preventDefault(); toast("Console unlocked"); go("canvas"); });
  document.querySelectorAll("[data-oa]").forEach((b) => b.addEventListener("click", () => { toast(`${b.getAttribute("data-oa")} sign-in ready`); go("canvas"); }));

  pick("mlx");
  renderFlows();
  renderRuns();
})();
