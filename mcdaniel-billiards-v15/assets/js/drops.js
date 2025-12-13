(function(){
  const EMAIL = "orders@mcdanielcues.com";

  function el(id){ return document.getElementById(id); }

  function badge(status){
    const s = (status||"").toLowerCase();
    if(s === "available") return {text:"Available", cls:"status status-available"};
    if(s === "sold") return {text:"Sold", cls:"status status-sold"};
    return {text:"Upcoming", cls:"status status-upcoming"};
  }

  function mailtoForCue(cue){
    const subject = `McDaniel Drop Purchase Request — ${cue.name || "Cue"}`;
    const body = [
      "I would like to purchase the following cue (first come, first served).",
      "",
      `Cue: ${cue.name || ""}`,
      `Price: ${cue.price || ""}`,
      "",
      "Name:",
      "Phone:",
      "City/State:",
      "Shipping Address (if different):",
      "",
      "Notes:"
    ].join("\n");
    return `mailto:${EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  }

  function cueCard(cue){
    const art = document.createElement("article");
    art.className = "cue-card";

    const h3 = document.createElement("h3");
    h3.className = "cue-title";
    h3.textContent = cue.name || "Cue";
    art.appendChild(h3);

    const main = document.createElement("div");
    main.className = "drop-main";

    if(cue.image){
      const img = document.createElement("img");
      img.src = cue.image.startsWith("assets/") ? (location.pathname.includes("/drops/") ? "../"+cue.image : cue.image) : cue.image;
      img.alt = cue.name || "Cue image";
      img.loading = "lazy";
      main.appendChild(img);
    } else {
      const ph = document.createElement("div");
      ph.className = "drop-placeholder";
      ph.textContent = "Image coming soon";
      main.appendChild(ph);
    }

    const b = badge(cue.status);
    const st = document.createElement("div");
    st.className = b.cls;
    st.textContent = b.text;
    main.appendChild(st);

    art.appendChild(main);

    const meta = document.createElement("p");
    meta.className = "drop-meta";
    meta.innerHTML = `<strong>${cue.price || ""}</strong>`;
    art.appendChild(meta);

    if(Array.isArray(cue.highlights) && cue.highlights.length){
      const ul = document.createElement("ul");
      ul.className = "drop-highlights";
      cue.highlights.slice(0,5).forEach(t=>{
        const li = document.createElement("li");
        li.textContent = t;
        ul.appendChild(li);
      });
      art.appendChild(ul);
    }

    const cta = document.createElement("div");
    cta.className = "cta-row";

    if((cue.status||"").toLowerCase() === "available"){
      const a = document.createElement("a");
      a.className = "btn btn-brass";
      a.href = mailtoForCue(cue);
      a.textContent = "Request to Buy";
      cta.appendChild(a);
    } else if((cue.status||"").toLowerCase() === "sold") {
      const span = document.createElement("span");
      span.className = "btn btn-ghost";
      span.textContent = "Sold";
      cta.appendChild(span);
    } else {
      const a = document.createElement("a");
      a.className = "btn btn-brass";
      a.href = (location.pathname.includes("/drops/") ? "../#join" : "#join");
      a.textContent = "Join the List";
      cta.appendChild(a);

      const b2 = document.createElement("a");
      b2.className = "btn btn-ghost";
      b2.href = (location.pathname.includes("/drops/") ? "../#gallery" : "#gallery");
      b2.textContent = "View Gallery";
      cta.appendChild(b2);
    }

    art.appendChild(cta);

    return art;
  }

  async function load(){
    try{
      const res = await fetch((location.pathname.includes("/drops/") ? "../assets/data/drops.json" : "assets/data/drops.json"), {cache:"no-store"});
      const data = await res.json();

      // Next drop
      if(el("next-drop-title")) el("next-drop-title").textContent = data?.nextDrop?.title || "Next Drop";
      if(el("next-drop-date")) el("next-drop-date").textContent = data?.nextDrop?.date || "TBD";
      if(el("next-drop-time")) el("next-drop-time").textContent = data?.nextDrop?.time || "TBD";
      if(el("next-drop-tz")) el("next-drop-tz").textContent = data?.nextDrop?.timezone ? `(${data.nextDrop.timezone})` : "";
      if(el("next-drop-notes")) el("next-drop-notes").textContent = data?.nextDrop?.notes || "";

      // Preview on homepage
      const preview = el("drops-preview");
      if(preview){
        preview.innerHTML = "";
        (data.cues||[]).slice(0,2).forEach(c=>preview.appendChild(cueCard(c)));
      }

      // Full list on /drops/
      const list = el("drops-list");
      if(list){
        list.innerHTML = "";
        (data.cues||[]).forEach(c=>list.appendChild(cueCard(c)));
      }

      // Archive
      const arch = el("drops-archive");
      if(arch){
        arch.innerHTML = "";
        (data.archive||[]).forEach(c=>arch.appendChild(cueCard(c)));
      }
    } catch(err){
      console.error(err);
      // fail softly
      if(el("next-drop-title")) el("next-drop-title").textContent = "Next Drop";
      if(el("next-drop-date")) el("next-drop-date").textContent = "TBD";
      if(el("next-drop-time")) el("next-drop-time").textContent = "TBD";
      if(el("next-drop-notes")) el("next-drop-notes").textContent = "Update assets/data/drops.json to publish your next drop.";
    }
  }

  document.addEventListener("DOMContentLoaded", load);
})();