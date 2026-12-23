// ==UserScript==
// @name         Court Search – Chatswood Capture
// @namespace    court-search.local
// @version      1.0.0
// @description  Look up public Chatswood tennis court times on Court Search.
// @match        https://furfurfurfurcat.github.io/Court/*
// @connect      play.tennis.com.au
// @grant        GM.xmlHttpRequest
// @inject-into  content
// @noframes
// @run-at       document-idle
// ==/UserScript==

(() => {
  "use strict";
  if (typeof GM === "undefined" || typeof GM.xmlHttpRequest !== "function") return;
  const endpoint = "https://play.tennis.com.au/v0/VenueBooking/chatswoodtennisclub/GetVenueSessions";
  const origin = location.origin;
  let busy = false;
  window.addEventListener("message", async event => {
    const message = event.data;
    if (event.source !== window || event.origin !== origin ||
        message?.type !== "chatswood-search" || typeof message.id !== "string") return;
    const {dates,id} = message;
    const today = new Date().toLocaleDateString("sv-SE",{timeZone:"Australia/Sydney"});
    if (!Array.isArray(dates) || !dates.length || dates.length > 6 ||
        !dates.every((iso,i)=>typeof iso==="string" && /^\d{4}-\d\d-\d\d$/.test(iso) &&
          iso >= today && Date.parse(iso) <= Date.parse(today)+5*86400000 &&
          (!i || iso>dates[i-1]))) return;
    const reply = days => window.postMessage({type:"chatswood-result",id,days},origin);
    if (busy) return reply(null);
    busy = true;
    try {
      const params = new URLSearchParams({resourceID:"",startDate:dates[0],endDate:dates.at(-1),roleId:""});
      const response = await GM.xmlHttpRequest({
        method:"GET",url:endpoint+"?"+params,anonymous:true,responseType:"text",timeout:12000
      });
      if (response.status !== 200) throw new Error("Schedule unavailable");
      const data = JSON.parse(response.responseText);
      const group = data.ResourceGroups.find(g=>g.Name==="Tennis Courts");
      const courts = data.Resources.filter(r=>r.ResourceGroupID===group.ID && r.Surface===1 && /^Court [1-6]$/.test(r.Name));
      if (courts.length !== 6) throw new Error("Incomplete schedule");
      const days = {};
      for (const iso of dates) {
        const result = [];
        for (const r of courts) {
          const day = r.Days.find(d=>d.Date.slice(0,10)===iso);
          if (!day?.Sessions?.length) break;
          const open = day.Sessions.filter(s=>s.Category===0);
          // Unpriced gaps can belong to dates that are not open for guest hire.
          if (open.some(s=>s.Interval!==30 || !(s.GuestPrice>0))) break;
          result.push({name:r.Name,id:r.ID,sessions:open.map(s=>[s.StartTime,s.EndTime,s.ID])});
        }
        if (result.length === 6) days[iso] = result;
      }
      reply(days);
    } catch {
      reply(null);
    } finally {
      busy = false;
    }
  });
  document.documentElement.setAttribute("data-chatswood-search","ready");
})();
