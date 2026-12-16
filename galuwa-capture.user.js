// ==UserScript==
// @name         Court Search – Galuwa Capture
// @namespace    court-search.local
// @version      1.0.0
// @description  Reads the displayed tennis start times in Court Search's Galuwa calendar.
// @match        https://go.mindbodyonline.com/book/widgets/appointments/view/974479625ad/schedule*
// @grant        none
// @inject-into  content
// @run-at       document-idle
// ==/UserScript==

(() => {
  "use strict";
  if (window.parent === window) return;
  const hosts = ["https://furfurfurfurcat.github.io","http://localhost:8777","http://127.0.0.1:8777"];
  const params = new URLSearchParams(location.search);
  const slot = {29:30,30:60,31:90,32:120}[params.get("serviceId")];
  if (!slot || params.get("staffId") !== "any_staff") return;
  const wait = ms => new Promise(resolve => setTimeout(resolve,ms));
  const buttons = () => [...document.querySelectorAll('[role="button"][aria-disabled="false"]')]
    .filter(e => e.getClientRects().length);
  const heading = date => "Availability for " + date.toLocaleDateString("en-US", {
    month:"long", day:"numeric", year:"numeric", timeZone:"UTC"
  });
  const unavailable = date => {
    const label = date.toLocaleDateString("en-US",{month:"long",day:"numeric",timeZone:"UTC"});
    return document.body.innerText.split("\n").some(line =>
      /^There is no availability/i.test(line) && (line.endsWith(" " + label) || line.endsWith(" " + label + ", " + date.getUTCFullYear())));
  };
  const showing = date => [...document.querySelectorAll("h1")].some(h => h.innerText.trim() === heading(date)) || unavailable(date);
  const dateControl = date => buttons().find(b => {
    const labels = b.innerText.trim().split(/\s+/);
    return labels.length === 2 && Number(labels[1]) === date.getUTCDate() &&
      (labels[0] === "Today" || labels[0] === date.toLocaleDateString("en-US",{weekday:"short",timeZone:"UTC"}));
  });
  let interrupted = false, started = false;
  for (const type of ["pointerdown","keydown"]) {
    window.addEventListener(type, e => { if (e.isTrusted) interrupted = true; }, true);
  }
  async function until(f) {
    for (let i=0;i<60 && !interrupted;i++) {
      const result = f();
      if (result) return result;
      await wait(150);
    }
    throw new Error("Calendar unavailable");
  }
  async function readDay(date) {
    if (!showing(date)) {
      if (!dateControl(date)) {
        const next = document.querySelector('button[aria-label="Next"]:enabled');
        if (!next || interrupted) throw new Error("Outside calendar");
        next.click();
      }
      const day = await until(() => dateControl(date));
      day.click();
    }
    await until(() => showing(date));
    await wait(550);
    return until(() => {
      if (!showing(date) || document.querySelector('[role="progressbar"]')) return;
      if (unavailable(date)) return [];
      const times = [];
      for (const b of buttons()) {
        const match = b.innerText.trim().match(/^(\d{1,2}):(\d{2})\s*(AM|PM)$/i);
        if (!match) continue;
        const hour = Number(match[1]) % 12 + (match[3].toUpperCase() === "PM" ? 12 : 0);
        times.push(String(hour).padStart(2,"0") + ":" + match[2]);
      }
      if (times.length || (document.body.innerText.match(/No appointments available/gi) || []).length >= 3) return times;
    });
  }
  window.addEventListener("message", async event => {
    const request = event.data;
    if (started || event.source !== window.parent || !hosts.includes(event.origin) ||
        request?.type !== "galuwa-search" || request.slot !== slot ||
        !Array.isArray(request.dates) || !request.dates.length || request.dates.length > 8) return;
    const today = new Date().toLocaleDateString("sv-SE",{timeZone:"Australia/Sydney"});
    if (!request.dates.every(iso => /^\d{4}-\d\d-\d\d$/.test(iso) && iso >= today &&
        Date.parse(iso) <= Date.parse(today) + 7*86400000)) return;
    started = true;
    const send = payload => window.parent.postMessage({type:"galuwa-result",slot,...payload},event.origin);
    try {
      await until(() => document.body.innerText.includes("Tennis Court Hire - " + slot + " Mins") &&
        buttons().some(b => /^(Today|Mon|Tue|Wed|Thu|Fri|Sat|Sun)\s+\d+$/.test(b.innerText.trim())));
      await wait(550);
      for (const iso of request.dates) {
        if (interrupted) break;
        try {
          const times = await readDay(new Date(iso));
          send({date:iso,times});
        } catch { /* Leave dates that couldn't be verified for manual checking. */ }
      }
    } catch { /* The official calendar remains available. */ }
    finally { send({done:true}); }
  });
})();
