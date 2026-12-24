// Tool examples opened from the live feed or embedded in the brief.
(() => {
  "use strict";
  const params = new URLSearchParams(location.search);
  const embedded = params.get("embed") === "1" && window.self !== window.top;
  const app = document.getElementById("app");
  const lightbox = document.querySelector("dialog");
  const {tools = [], shoots = []} = window.KIT || {};
  const shootById = new Map(shoots.map(shoot => [shoot.id, shoot]));
  const categories = {
    "photo-models": {label: "Photo Models", tag: "Photo model", lead: "Models trained on portfolios of", accent: "the best photographers in the world"},
    "photo-presets": {label: "Photo Presets", tag: "Photo preset", lead: "Re-edit your photos", accent: "with saved model sequences"},
    "video-presets": {label: "Video Presets", tag: "Video preset", lead: "Bring any vision to life", accent: "with presets from the top creators"},
    "video-templates": {label: "Video Templates", tag: "Video template", lead: "Turn your photoshoot into a", accent: "video tour"}
  };

  const formatLabels = {
    "photo-models": "RAW-to-edit",
    "photo-presets": "edit-to-edit",
    "video-presets": "photo-to-video",
    "video-templates": "photoshoot-to-video"
  };

  const escape = value => String(value ?? "").replace(/[&<>"']/g, ch =>
    ({"&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"})[ch]);
  const path = value => escape(encodeURIComponent(value));
  const href = tool => `#/${path(tool.type)}/${path(tool.id)}`;
  const isVideo = item => /\.mp4$/i.test(item?.src || "");
  const active = selected => selected ? ' aria-current="page"' : "";
  const chevron = '<svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" aria-hidden="true"><path d="M6 2.7 10.3 7Q11.3 8 10.3 9L6 13.3"/></svg>';
  const uploadIcon = `<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
    <path d="M16.44 8.9C20.04 9.21 21.51 11.06 21.51 15.11V15.24C21.51 19.71 19.72 21.5 15.25 21.5H8.74C4.27 21.5 2.48 19.71 2.48 15.24V15.11C2.48 11.09 3.93 9.24 7.47 8.91M12 15V3.62M15.35 5.85L12 2.5L8.65 5.85"/>
  </svg>`;

  function image(item, eager = false) {
    if (!item?.src) return "";
    return `<img src="${escape(item.src)}" alt="${escape(item.alt)}" loading="${eager ? "eager" : "lazy"}" decoding="async">`;
  }

  function media(item) {
    if (!item?.src) return '<span class="empty">No example available.</span>';
    if (isVideo(item)) {
      const poster = item.poster ? ` poster="${escape(item.poster)}"` : "";
      return `<video controls playsinline preload="${poster ? "none" : "metadata"}"${poster} src="${escape(item.src)}?audio=1" aria-label="${escape(item.alt || "Output video")}"></video>`;
    }
    return `<button type="button" class="zoom" aria-label="Open ${escape(item.alt || "photo")}">${image(item)}</button>`;
  }

  // A catalog card shows the example output. Hover reveals its input or plays a clip.
  function cover(tool, eager = false) {
    const example = tool.creator || tool.examples?.[0];
    const output = example?.output, before = example?.inputs?.[0];
    if (!output?.src) return image(before, eager);
    if (isVideo(output)) {
      const poster = output.poster || (!isVideo(before) && before?.src);
      return `<video muted playsinline loop preload="${poster ? "none" : "metadata"}" aria-hidden="true"
        ${poster ? `poster="${escape(poster)}"` : ""} src="${escape(output.src)}"></video>`;
    }
    return image(output, eager) + (before?.src && !isVideo(before) ? `<span class="original">${image(before)}</span>` : "");
  }

  function uploadPanel(tool) {
    const category = categories[tool.type];
    const tour = tool.type === "video-templates";
    const sources = tool.type === "video-presets" ? "" : `
        <div class="uploadSources">
          <button type="button" aria-disabled="true"><img src="./brand/camera.svg" alt="Camera"></button>
          <button type="button" aria-disabled="true"><img src="./brand/dropbox.svg" alt="Dropbox"></button>
          <button type="button" aria-disabled="true"><img src="./brand/drive.svg" alt="Google Drive"></button>
        </div>`;
    const inputs = (tool.inputs || []).map(input => `<section>
      <h3>${escape(input.name)}</h3>
      <p>${escape(input.description)}</p>
      <div class="dropZone" aria-disabled="true">
        ${uploadIcon}
        ${!tour && sources ? "<span>Drag &amp; drop your photos here, or</span>" : ""}
        <button type="button" class="glass rim" aria-disabled="true">Browse Files</button>
        ${tour ? '<button type="button" class="glass rim" aria-disabled="true">Use Shoot from AutoHDR</button>' : ""}
        ${sources}
      </div>
    </section>`).join("");
    return `<aside class="sidebar rim" aria-label="Tool inputs">
      <a class="back" href="#/${path(tool.type)}">${chevron} ${tool.type === "video-templates" ? "View All" : "All"} ${category.label}</a>
      <a class="selectedTool ${tool.type}" href="#/${path(tool.type)}" aria-label="Change ${escape(tool.name)}">
        ${cover(tool, true)}
        <div class="coverLabel">
          <span class="tag rim">${formatLabels[tool.type]}</span>
          <div><h2 class="${tool.name.length > 31 ? "longTitle" : ""}">${escape(tool.name)}</h2><span class="tag rim">Change ${chevron}</span></div>
        </div>
      </a>
      <p class="toolSummary">${escape(tool.description)}</p>
      <div class="requirements">${inputs}</div>
      <div class="uploadActions">
        <p>Uploads and generation are off in this preview.</p>
        <button type="button" class="glass rim" aria-disabled="true">${tool.type === "video-templates" ? "Generate Video Tour" : "Generate"}</button>
        <a class="jump" href="${href(tool)}/outputs" data-examples>View examples ${chevron}</a>
      </div>
    </aside>`;
  }

  function creatorExample(tool) {
    const example = tool.creator || tool.examples?.[0];
    const {inputs = [], output} = example || {};
    const compare = inputs[0]?.src && output?.src && !isVideo(inputs[0]) && !isVideo(output);
    const mediaView = compare ? `<div class="comparison">
      ${image(inputs[0], true)}
      <div class="after">${image(output, true)}</div>
      <span class="tag rim">Before (Original)</span><span class="tag rim">After (Edited)</span>
      <span class="divider"></span>
      <input type="range" min="0" max="100" value="50" aria-label="Compare input with output">
    </div>` : `<div class="output">${media(output)}</div>`;
    const sources = !compare || inputs.length > 1
      ? `<div class="sources">${inputs.map((item, i) => `<figure>${media(item)}<figcaption>${escape(tool.inputs?.[i]?.name || `Input ${i+1}`)}</figcaption></figure>`).join("")}</div>` : "";
    return `<div class="creator">
      <header class="heading"><h1>${escape(tool.name)}</h1><p>${escape(tool.description)}</p></header>
      ${mediaView}${sources}
    </div>`;
  }

  function examples(tool, outputs = false) {
    const examples = tool.examples || [];
    const cards = outputs && examples.map((example, index) => {
      const shoot = shootById.get(example.shootId);
      return `<article class="customer">
        <header><h3>${escape(shoot?.name || `Example ${index + 1}`)}</h3><span>${escape(shoot?.author)}</span></header>
        ${pair(example)}
      </article>`;
    }).join("");
    return `<section class="examples" id="examples" aria-label="Examples" tabindex="-1">
      <div class="exampleToolbar">
        <nav class="segments rim" aria-label="Examples">
          <a class="rim" href="${href(tool)}"${active(!outputs)}>${escape(tool.featuredLabel || "Creator Example")}</a>
          <a class="rim" href="${href(tool)}/outputs"${active(outputs)}>User Generated Outputs</a>
        </nav>
      </div>
      ${outputs ? `<div class="customers">
        <h1>${escape(tool.name)} <span>${examples.length}</span></h1>
        ${cards || '<p class="empty">No examples available.</p>'}
        <a class="toFeed" href="./index.html#/feed/shoot">Live Feed ${chevron}</a>
      </div>` : creatorExample(tool)}
    </section>`;
  }

  function detail(tool, outputs) {
    const featured = tool.examples.find(item => item.id === params.get("example"));
    if (featured) tool = {...tool, creator: featured, featuredLabel: "Featured Example"};
    document.title = `${tool.name} | AutoHDR`;
    return `<div class="editor">${uploadPanel(tool)}${examples(tool, outputs)}</div>`;
  }

  // Both the example tab and feed use the same unmodified inputs and output.
  function pair(asset) {
    const inputs = asset?.inputs || [];
    const many = inputs.length > 5;
    return `<div class="pair${many ? " many" : ""}">
      <div>
        <h4>${inputs.length > 1 ? `Inputs (${inputs.length})` : "Input"}${many ? '<span class="swipe">Swipe through photos</span>' : ""}</h4>
        <div class="inputs">${inputs.map(media).join("") || '<span class="empty">No input supplied.</span>'}</div>
      </div>
      <div>
        <h4>Output</h4>
        <div class="output">${media(asset?.output)}</div>
      </div>
    </div>`;
  }

  function showExamples() {
    const panel = document.getElementById("examples");
    panel?.focus({preventScroll: true});
    if (window.innerWidth < 1194) panel?.scrollIntoView({block: "start"});
  }

  function centerActiveTabs() {
    app.querySelectorAll('nav [aria-current="page"]').forEach(link => {
      const strip = link.parentElement;
      if (strip.scrollWidth > strip.clientWidth) {
        strip.scrollLeft += link.getBoundingClientRect().left - strip.getBoundingClientRect().left
          + (link.offsetWidth - strip.clientWidth) / 2;
      }
    });
  }

  const scrollPositions = new Map();
  let lastRoute = "";
  let lastTool;
  function render() {
    const route = location.hash || "#/models";
    const [, kind, id, view] = route.split("/");
    const tool = tools.find(item => encodeURIComponent(item.id) === id && item.type === kind);
    const switchingExamples = tool && tool === lastTool;
    if (lastRoute) scrollPositions.set(lastRoute, window.scrollY);
    if (lightbox.open) lightbox.close();
    setMenu(false);
    document.querySelectorAll("[data-section]").forEach(link => {
      if (link.dataset.section === "models" && kind === "photo-models") link.setAttribute("aria-current", "page");
      else link.removeAttribute("aria-current");
    });

    if (switchingExamples) {
      document.getElementById("examples").outerHTML = examples(tool, view === "outputs");
    } else {
      app.innerHTML = tool ? detail(tool, view === "outputs")
        : "";
    }
    if (embedded && tool && !view && !motion.matches) {
      const video = app.querySelector(matchMedia("(max-width: 767px)").matches
        ? ".selectedTool video" : ".creator .output video");
      if (video) {
        video.controls = false;
        video.muted = true;
        video.loop = true;
        video.play().catch(() => {});
      }
    }
    centerActiveTabs();
    if (switchingExamples || (tool && view === "outputs")) showExamples();
    else {
      if (lastRoute) app.focus({preventScroll: true});
      window.scrollTo(0, tool ? 0 : scrollPositions.get(route) || 0);
    }
    lastRoute = route;
    lastTool = tool;
  }

  // Keep a second player from talking over the first one.
  app.addEventListener("play", event => {
    if (!event.target.matches("video[controls]")) return;
    for (const other of app.querySelectorAll("video[controls]")) {
      if (other !== event.target && !other.paused) other.pause();
    }
  }, true);

  app.addEventListener("click", event => {
    const jump = event.target.closest("[data-examples]");
    if (jump && location.hash === jump.hash) {
      showExamples();
      document.querySelector(".customers")?.scrollTo(0, 0);
    }
    const photo = event.target.closest(".zoom")?.querySelector("img");
    if (photo) {
      const view = lightbox.querySelector("img");
      view.src = photo.src;
      view.alt = photo.alt;
      lightbox.showModal();
    }
  });
  lightbox.addEventListener("click", event => {
    if (event.target === lightbox) lightbox.close();
  });
  app.addEventListener("input", event => {
    if (event.target.matches(".comparison input")) {
      event.target.parentElement.style.setProperty("--split", event.target.value + "%");
    }
  });
  const motion = matchMedia("(prefers-reduced-motion: reduce)");
  for (const type of ["pointerover", "pointerout", "focusin", "focusout"]) {
    app.addEventListener(type, event => {
      const card = event.target.closest(".modelCard, .selectedTool");
      const clip = card?.querySelector("video");
      if (!clip || card.contains(event.relatedTarget) || motion.matches) return;
      if (type === "pointerover" || type === "focusin") {
        clip.muted = true;
        clip.play().catch(() => {});
      } else clip.pause();
    });
  }
  // Prevent a dropped file from navigating away from the preview.
  for (const type of ["dragover", "drop"]) {
    document.addEventListener(type, event => event.preventDefault());
  }
  const menuButton = document.querySelector(".menuBtn");
  const dock = document.querySelector(".phoneDock");
  function setMenu(open) {
    menuButton.setAttribute("aria-expanded", String(open));
    menuButton.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    document.body.classList.toggle("menuOpen", open);
    app.inert = dock.inert = open;
  }
  menuButton.onclick = () => setMenu(!app.inert);
  document.querySelectorAll("[data-section]").forEach(link => {
    link.addEventListener("click", () => {
      if (app.inert) menuButton.focus();
      setMenu(false);
    });
  });
  document.addEventListener("keydown", event => {
    if (event.key === "Escape" && app.inert) {
      setMenu(false);
      menuButton.focus();
    }
  });
  matchMedia("(min-width:1194px)").addEventListener("change", () => setMenu(false));
  history.scrollRestoration = "manual";
  window.addEventListener("hashchange", render);
  render();
})();
