(() => {
  "use strict";

  const cfg = window.INVITATION_CONFIG || {};
  const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  let isOpened = false;
  let countdownTimer = null;

  /* -------------------------------------
     Helper: ambil nilai bertingkat dari config
     ------------------------------------- */
  function getByPath(obj, path) {
    return path.split(".").reduce((acc, key) => (acc && acc[key] !== undefined ? acc[key] : ""), obj);
  }

  /* -------------------------------------
     Helper: placeholder aman bila gambar belum ada
     ------------------------------------- */
  function attachPlaceholderFallback(img, label) {
    if (!img) return;
    const replaceWithPlaceholder = () => {
      if (img.dataset.fallbackApplied) return;
      img.dataset.fallbackApplied = "true";
      const box = document.createElement("div");
      box.className = "is-placeholder";
      box.setAttribute("role", "img");
      box.setAttribute("aria-label", label || "Foto belum tersedia");
      box.textContent = label || "Unggah foto ke folder assets/";
      if (img.classList.contains("countdown-bg")) {
        box.style.position = "absolute";
        box.style.inset = "0";
      }
      img.replaceWith(box);
    };

    img.addEventListener("error", replaceWithPlaceholder, { once: true });
    if (img.complete && img.naturalWidth === 0) {
      replaceWithPlaceholder();
    }
  }

  /* -------------------------------------
     Isi konten dinamis dari config.js
     ------------------------------------- */
  function bindConfig() {
    if (cfg.meta?.pageTitle) {
      document.title = cfg.meta.pageTitle;
    }

    document.querySelectorAll("[data-bind]").forEach((el) => {
      const value = getByPath(cfg, el.dataset.bind);
      if (value !== "") {
        el.textContent = value;
      }
    });

    // Nama tamu dari query string ?to= (menggunakan textContent agar aman dari XSS)
    const params = new URLSearchParams(window.location.search);
    const toParam = params.get("to");
    const guestEl = document.getElementById("guestName");
    if (guestEl) {
      guestEl.textContent = toParam && toParam.trim()
        ? toParam.trim()
        : (cfg.meta?.defaultGuest || "Bapak/Ibu/Saudara/i");
    }

    // Set path aset gambar jika diubah di config.js
    const assetMap = [
      ["layerSky", cfg.assets?.bgSky],
      ["coverSky", cfg.assets?.bgSky],
      ["layerTrees", cfg.assets?.trees],
      ["layerBuilding", cfg.assets?.building],
      ["layerFloralBottom", cfg.assets?.floralBottom],
      ["sideFloralLeft", cfg.assets?.floralSide],
      ["sideFloralRight", cfg.assets?.floralSide],
      ["gateImg", cfg.assets?.gate],
      ["doorLeftImg", cfg.assets?.doorLeft],
      ["doorRightImg", cfg.assets?.doorLeft],
      ["birdImg1", cfg.assets?.bird],
      ["birdImg2", cfg.assets?.bird],
      ["coverFloralTop", cfg.assets?.floralTop],
      ["crestImg", cfg.assets?.crest],
      ["coverPhoto", cfg.assets?.coverPhoto],
      ["archPhoto", cfg.assets?.archPhoto],
      ["bridePhoto", cfg.bride?.photo],
      ["groomPhoto", cfg.groom?.photo],
      ["countdownPhoto", cfg.assets?.countdownPhoto]
    ];

    assetMap.forEach(([id, src]) => {
      const el = document.getElementById(id);
      if (el && src) el.src = src;
    });

    // Tautan Instagram & Live Stream
    const brideIg = document.getElementById("brideIg");
    if (brideIg && cfg.bride?.instagramUrl) brideIg.href = cfg.bride.instagramUrl;
    const groomIg = document.getElementById("groomIg");
    if (groomIg && cfg.groom?.instagramUrl) groomIg.href = cfg.groom.instagramUrl;

    const btnLive = document.getElementById("btnLiveStream");
    if (btnLive && cfg.liveStream?.url) btnLive.href = cfg.liveStream.url;

    // Tautan Google Calendar (Simpan Tanggal)
    const btnSaveDate = document.getElementById("btnSaveDate");
    if (btnSaveDate && cfg.countdown?.calendarEvent) {
      const ev = cfg.countdown.calendarEvent;
      const gcal = new URL("https://calendar.google.com/calendar/render");
      gcal.searchParams.set("action", "TEMPLATE");
      gcal.searchParams.set("text", ev.title || "");
      gcal.searchParams.set("dates", `${ev.startUTC}/${ev.endUTC}`);
      gcal.searchParams.set("details", ev.details || "");
      gcal.searchParams.set("location", ev.location || "");
      btnSaveDate.href = gcal.toString();
    }

    // Audio musik
    const bgMusic = document.getElementById("bgMusic");
    if (bgMusic && cfg.assets?.music) {
      const source = bgMusic.querySelector("source");
      if (source) {
        source.src = cfg.assets.music;
        bgMusic.load();
      }
    }

    // Render 2 kartu kapsul acara
    const eventsContainer = document.getElementById("eventsContainer");
    if (eventsContainer && Array.isArray(cfg.events)) {
      eventsContainer.innerHTML = "";
      cfg.events.forEach((ev) => {
        const card = document.createElement("article");
        card.className = "event-capsule reveal-up";

        const bg = document.createElement("div");
        bg.className = "event-capsule-bg";
        card.appendChild(bg);

        const frame = document.createElement("img");
        frame.className = "event-capsule-frame";
        frame.src = cfg.assets?.capsuleFrame || "assets/bingkai-kapsul.png";
        frame.alt = "";
        frame.loading = "lazy";
        frame.setAttribute("aria-hidden", "true");
        card.appendChild(frame);

        const inner = document.createElement("div");
        inner.className = "event-capsule-inner";
        inner.innerHTML = `
          <h3 class="event-title"></h3>
          <p class="event-day"></p>
          <p class="event-date-num"></p>
          <p class="event-month"></p>
          <p class="event-time"></p>
          <p class="event-venue-label"></p>
          <p class="event-venue-name"></p>
          <p class="event-address"></p>
          <a class="btn-pill-navy btn-map" target="_blank" rel="noopener noreferrer">
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <path d="M12 21s7-5.7 7-11a7 7 0 1 0-14 0c0 5.3 7 11 7 11z" stroke="currentColor" stroke-width="1.8"/>
              <circle cx="12" cy="10" r="2.5" stroke="currentColor" stroke-width="1.8"/>
            </svg>
            <span></span>
          </a>
        `;
        inner.querySelector(".event-title").textContent = ev.title || "";
        inner.querySelector(".event-day").textContent = ev.day || "";
        inner.querySelector(".event-date-num").textContent = ev.dateNumber || "";
        inner.querySelector(".event-month").textContent = ev.monthYear || "";
        inner.querySelector(".event-time").textContent = ev.time || "";
        inner.querySelector(".event-venue-label").textContent = ev.venueLabel || "Lokasi Acara";
        inner.querySelector(".event-venue-name").textContent = ev.venueName || "";
        inner.querySelector(".event-address").textContent = ev.address || "";
        const mapLink = inner.querySelector(".btn-map");
        mapLink.href = ev.mapUrl || "https://maps.google.com";
        mapLink.querySelector("span").textContent = ev.mapButtonText || "Google Maps";

        card.appendChild(inner);
        eventsContainer.appendChild(card);
      });
    }

    // Render Dress Code 3 lingkaran warna
    const swatchRow = document.getElementById("swatchRow");
    if (swatchRow && Array.isArray(cfg.dressCode?.colors)) {
      swatchRow.innerHTML = "";
      cfg.dressCode.colors.forEach((c) => {
        const item = document.createElement("div");
        item.className = "swatch-item";
        const circle = document.createElement("span");
        circle.className = "swatch-circle";
        circle.style.backgroundColor = c.hex || "#10265A";
        const name = document.createElement("span");
        name.className = "swatch-name";
        name.textContent = c.name || "";
        item.append(circle, name);
        swatchRow.appendChild(item);
      });
    }

    // Render Timeline bertitik hati
    const timelineList = document.getElementById("timelineList");
    if (timelineList && Array.isArray(cfg.loveStory)) {
      timelineList.innerHTML = "";
      cfg.loveStory.forEach((story, idx) => {
        const item = document.createElement("article");
        item.className = "timeline-item reveal-up";

        const heart = document.createElement("span");
        heart.className = "timeline-heart";
        heart.setAttribute("aria-hidden", "true");
        heart.innerHTML = `<svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor"><path d="M12 21s-7.2-4.6-9.5-9A5.4 5.4 0 0 1 12 6.4 5.4 5.4 0 0 1 21.5 12c-2.3 4.4-9.5 9-9.5 9z"/></svg>`;

        const card = document.createElement("div");
        card.className = "card-rounded timeline-card";

        const img = document.createElement("img");
        img.className = "timeline-photo";
        img.src = story.photo || "";
        img.alt = story.date || `Cerita ${idx + 1}`;
        img.loading = "lazy";
        attachPlaceholderFallback(img, `Foto Story ${idx + 1}`);

        const dateEl = document.createElement("h3");
        dateEl.className = "timeline-date";
        dateEl.textContent = story.date || "";

        const descEl = document.createElement("p");
        descEl.className = "timeline-desc";
        descEl.textContent = story.description || "";

        card.append(img, dateEl, descEl);
        item.append(heart, card);
        timelineList.appendChild(item);
      });
    }

    // Render Video
    const videoContainer = document.getElementById("videoContainer");
    if (videoContainer && cfg.video) {
      videoContainer.innerHTML = "";
      if (cfg.video.type === "youtube" && cfg.video.src) {
        const iframe = document.createElement("iframe");
        iframe.src = cfg.video.src;
        iframe.title = cfg.video.title || "Video Undangan";
        iframe.loading = "lazy";
        iframe.allow = "accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture";
        iframe.allowFullscreen = true;
        videoContainer.appendChild(iframe);
      } else {
        const video = document.createElement("video");
        video.controls = true;
        video.playsInline = true;
        video.preload = "metadata";
        if (cfg.video.poster) video.poster = cfg.video.poster;
        const src = document.createElement("source");
        src.src = cfg.video.src || "assets/prewedding.mp4";
        src.type = "video/mp4";
        video.appendChild(src);
        videoContainer.appendChild(video);
      }
    }

    // Render Galeri 2 kolom
    const galleryGrid = document.getElementById("galleryGrid");
    if (galleryGrid && Array.isArray(cfg.gallery)) {
      galleryGrid.innerHTML = "";
      cfg.gallery.forEach((src, i) => {
        const wrap = document.createElement("div");
        wrap.className = "gallery-item reveal-up";
        const img = document.createElement("img");
        img.src = src;
        img.alt = `Momen ${i + 1}`;
        img.loading = "lazy";
        attachPlaceholderFallback(img, `Galeri ${i + 1}`);
        wrap.appendChild(img);
        galleryGrid.appendChild(wrap);
      });
    }

    // Fallback placeholder untuk semua foto utama
    document.querySelectorAll("img[data-photo-placeholder]").forEach((img) => {
      attachPlaceholderFallback(img, img.dataset.photoPlaceholder);
    });
  }

  /* -------------------------------------
     Hitung Mundur
     ------------------------------------- */
  function startCountdown() {
    const target = new Date(cfg.countdown?.targetDateISO || "2027-01-24T09:00:00+07:00").getTime();
    const dEl = document.getElementById("cdDays");
    const hEl = document.getElementById("cdHours");
    const mEl = document.getElementById("cdMinutes");
    const sEl = document.getElementById("cdSeconds");
    if (!dEl || !hEl || !mEl || !sEl) return;

    const tick = () => {
      const diff = Math.max(0, target - Date.now());
      const days = Math.floor(diff / (1000 * 60 * 60 * 24));
      const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
      const mins = Math.floor((diff / (1000 * 60)) % 60);
      const secs = Math.floor((diff / 1000) % 60);

      dEl.textContent = String(days).padStart(2, "0");
      hEl.textContent = String(hours).padStart(2, "0");
      mEl.textContent = String(mins).padStart(2, "0");
      sEl.textContent = String(secs).padStart(2, "0");
    };

    tick();
    clearInterval(countdownTimer);
    countdownTimer = setInterval(tick, 1000);
  }

  /* -------------------------------------
     Musik Latar
     ------------------------------------- */
  function setupMusic() {
    const btn = document.getElementById("musicBtn");
    const audio = document.getElementById("bgMusic");
    if (!btn || !audio) return;

    const setPlayingUI = (playing) => {
      btn.classList.toggle("is-playing", playing);
      btn.setAttribute("aria-pressed", String(playing));
    };

    btn.addEventListener("click", () => {
      if (audio.paused) {
        audio.play().then(() => setPlayingUI(true)).catch(() => setPlayingUI(false));
      } else {
        audio.pause();
        setPlayingUI(false);
      }
    });

    return () => {
      btn.classList.remove("is-hidden");
      audio.play().then(() => setPlayingUI(true)).catch(() => setPlayingUI(false));
    };
  }

  /* -------------------------------------
     Animasi Burung Melintas Berulang (Anggun & Halus)
     ------------------------------------- */
  function startBirdsAnimation() {
    if (prefersReduced || typeof window.gsap === "undefined") return;
    const bird1 = document.getElementById("birdImg1");
    const bird2 = document.getElementById("birdImg2");

    if (bird1) {
      gsap.killTweensOf(bird1);
      gsap.fromTo(
        bird1,
        { x: -90, y: 18, opacity: 0, scale: 0.72, rotation: -4 },
        {
          x: 540,
          y: -85,
          opacity: 0.92,
          scale: 1,
          rotation: 3,
          duration: 8.5,
          ease: "none",
          repeat: -1,
          repeatDelay: 2.2
        }
      );
    }

    if (bird2) {
      gsap.killTweensOf(bird2);
      gsap.fromTo(
        bird2,
        { x: -70, y: 8, opacity: 0, scale: 0.56, rotation: -3 },
        {
          x: 530,
          y: -65,
          opacity: 0.78,
          scale: 0.85,
          rotation: 4,
          duration: 10.2,
          delay: 3.2,
          ease: "none",
          repeat: -1,
          repeatDelay: 2.8
        }
      );
    }
  }

  /* -------------------------------------
     Smooth Cinematic Video-Motion Parallax Engine
     (Elegan, tenang, & seragam seperti video referensi)
     ------------------------------------- */
  let scrollEngineStarted = false;
  function setupScrollAnimations() {
    if (scrollEngineStarted) return;
    if (prefersReduced || typeof window.gsap === "undefined" || typeof window.ScrollTrigger === "undefined") {
      return;
    }
    scrollEngineStarted = true;

    gsap.registerPlugin(ScrollTrigger);

    // 1. Silky damped scroll parallax pada seluruh lapisan latar (seperti dolly kamera film)
    const contentRoot = document.getElementById("invitationContent") || document.body;
    const layerSky = document.getElementById("layerSky");
    const layerTrees = document.getElementById("layerTrees");
    const layerBuilding = document.getElementById("layerBuilding");
    const layerFloralBottom = document.getElementById("layerFloralBottom");
    const sideLeft = document.getElementById("sideFloralLeft");
    const sideRight = document.getElementById("sideFloralRight");

    const parallaxTL = gsap.timeline({
      scrollTrigger: {
        trigger: contentRoot,
        start: "top top",
        end: "bottom bottom",
        scrub: 1.15
      }
    });

    if (layerSky) {
      parallaxTL.to(layerSky, { yPercent: -5, scale: 1.05, ease: "none" }, 0);
    }
    if (layerTrees) {
      parallaxTL.to(layerTrees, { yPercent: -12, scale: 1.09, ease: "none" }, 0);
    }
    if (layerBuilding) {
      parallaxTL.to(layerBuilding, { yPercent: -18, scale: 1.13, ease: "none" }, 0);
    }
    if (layerFloralBottom) {
      parallaxTL.to(layerFloralBottom, { yPercent: 8, scale: 1.08, ease: "none" }, 0);
    }

    // 2. Ayunan lembut sepoi-sepoi pada bunga samping (1 tween per elemen)
    if (sideLeft) {
      gsap.to(sideLeft, {
        rotation: 2,
        duration: 3.6,
        yoyo: true,
        repeat: -1,
        ease: "sine.inOut",
        transformOrigin: "left top"
      });
    }
    if (sideRight) {
      gsap.to(sideRight, {
        scaleX: -1,
        rotation: -2,
        duration: 4.0,
        yoyo: true,
        repeat: -1,
        ease: "sine.inOut",
        transformOrigin: "right top"
      });
    }

    // 3. Interaktif parallax horizontal super halus (pointer / giroskop HP)
    const quickSkyX = layerSky ? gsap.quickTo(layerSky, "x", { duration: 0.9, ease: "power2.out" }) : null;
    const quickTreeX = layerTrees ? gsap.quickTo(layerTrees, "x", { duration: 0.8, ease: "power2.out" }) : null;
    const quickBldX = layerBuilding ? gsap.quickTo(layerBuilding, "x", { duration: 0.7, ease: "power2.out" }) : null;
    const quickFlwX = layerFloralBottom ? gsap.quickTo(layerFloralBottom, "x", { duration: 0.65, ease: "power2.out" }) : null;

    const applyDriftX = (nx) => {
      if (quickSkyX) quickSkyX(nx * -4);
      if (quickTreeX) quickTreeX(nx * -8);
      if (quickBldX) quickBldX(nx * -12);
      if (quickFlwX) quickFlwX(nx * -16);
    };

    window.addEventListener("pointermove", (e) => {
      const nx = (e.clientX / window.innerWidth) * 2 - 1;
      applyDriftX(nx);
    }, { passive: true });

    window.addEventListener("deviceorientation", (e) => {
      if (typeof e.gamma !== "number") return;
      const nx = Math.max(-1, Math.min(1, e.gamma / 28));
      applyDriftX(nx);
    }, { passive: true });

    // 4. Reveal halus & konsisten (tidak miring berlebihan / tidak lambat hilang)
    gsap.utils.toArray(".reveal-up").forEach((el) => {
      if (el.classList.contains("gallery-item")) return;

      gsap.fromTo(
        el,
        { y: 28, scale: 0.97, opacity: 0 },
        {
          y: 0,
          scale: 1,
          opacity: 1,
          duration: 0.75,
          ease: "power3.out",
          clearProps: "transform",
          scrollTrigger: {
            trigger: el,
            start: "top 92%",
            once: true
          }
        }
      );
    });

    // 5. Bunga kutipan meluncur pelan dari kiri & kanan (tanpa menutupi teks)
    const quoteCard = document.querySelector(".quote-card-wrap");
    if (quoteCard) {
      gsap.fromTo(
        ".quote-floral-left",
        { x: -34, opacity: 0 },
        {
          x: 0, opacity: 0.92, duration: 0.9, ease: "power3.out",
          clearProps: "transform",
          scrollTrigger: { trigger: quoteCard, start: "top 90%", once: true }
        }
      );
      gsap.fromTo(
        ".quote-floral-right",
        { x: 34, scaleX: -1, opacity: 0 },
        {
          x: 0, scaleX: -1, opacity: 0.92, duration: 0.9, ease: "power3.out",
          clearProps: "transform",
          scrollTrigger: { trigger: quoteCard, start: "top 90%", once: true }
        }
      );
    }

    // 6. Stagger profil mempelai
    const coupleSection = document.getElementById("coupleSection");
    if (coupleSection) {
      gsap.fromTo(
        coupleSection.querySelectorAll(".stagger-item"),
        { y: 26, scale: 0.97, opacity: 0 },
        {
          y: 0, scale: 1, opacity: 1,
          duration: 0.8, stagger: 0.16, ease: "power3.out",
          clearProps: "transform",
          scrollTrigger: { trigger: coupleSection, start: "top 84%", once: true }
        }
      );
    }

    // 7. Continuous silky photo parallax (foto kubah, profil, hitung mundur)
    gsap.utils.toArray(".arch-photo-card img, .zoom-soft").forEach((img) => {
      gsap.fromTo(
        img,
        { scale: 1.1, yPercent: -3 },
        {
          scale: 1, yPercent: 3, ease: "none",
          scrollTrigger: {
            trigger: img,
            start: "top bottom",
            end: "bottom top",
            scrub: 1.0
          }
        }
      );
    });

    const cdBg = document.querySelector(".countdown-bg");
    const cdSec = document.getElementById("countdownSection");
    if (cdBg && cdSec) {
      gsap.fromTo(
        cdBg,
        { scale: 1.12, yPercent: -4 },
        {
          scale: 1.02, yPercent: 4, ease: "none",
          scrollTrigger: {
            trigger: cdSec,
            start: "top bottom",
            end: "bottom top",
            scrub: 1.0
          }
        }
      );
    }

    // 8. Galeri 2 kolom — muncul cepat, rapat, & seragam
    const galleryGrid = document.getElementById("galleryGrid");
    if (galleryGrid) {
      const items = galleryGrid.querySelectorAll(".gallery-item");
      gsap.fromTo(
        items,
        { y: 22, scale: 0.96, opacity: 0 },
        {
          y: 0, scale: 1, opacity: 1,
          duration: 0.65, stagger: 0.08, ease: "power3.out",
          clearProps: "transform",
          scrollTrigger: {
            trigger: galleryGrid,
            start: "top 90%",
            once: true
          }
        }
      );
    }

    ScrollTrigger.refresh();
  }

  /* -------------------------------------
     Rangkaian Animasi Pembukaan (6 Tahap)
     ------------------------------------- */
  function setupOpeningSequence(startMusic) {
    const btnOpen = document.getElementById("btnOpen");
    const coverOverlay = document.getElementById("coverOverlay");
    const gateOverlay = document.getElementById("gateOverlay");
    const doorLeft = document.getElementById("doorLeft");
    const doorRight = document.getElementById("doorRight");
    const gateFrame = document.getElementById("gateFrame");
    const sceneZoom = document.getElementById("sceneZoom");
    const layerBuilding = document.getElementById("layerBuilding");
    const layerTrees = document.getElementById("layerTrees");
    const layerFloralBottom = document.getElementById("layerFloralBottom");
    const sideFlorals = document.querySelectorAll(".side-floral");
    const content = document.getElementById("invitationContent");
    const heroPanel = document.getElementById("heroPanel");
    const heroStagger = document.querySelectorAll(".hero-stagger");
    const frameLines = document.querySelectorAll(".frame-line");

    if (!btnOpen) return;

    // Siapkan dashoffset untuk garis bingkai SVG
    frameLines.forEach((line) => {
      if (typeof line.getTotalLength === "function") {
        const len = line.getTotalLength();
        line.style.strokeDasharray = `${len}`;
        line.style.strokeDashoffset = `${len}`;
      }
    });

    btnOpen.addEventListener("click", () => {
      if (isOpened) return;
      isOpened = true;

      // Mulai musik segera pada interaksi klik
      if (typeof startMusic === "function") startMusic();

      // Mode reduced motion: langsung buka tanpa animasi panjang
      if (prefersReduced || typeof window.gsap === "undefined") {
        coverOverlay.style.display = "none";
        gateOverlay.classList.remove("is-active");
        content.classList.add("is-revealed");
        frameLines.forEach((line) => (line.style.strokeDashoffset = "0"));
        sideFlorals.forEach((el) => (el.style.opacity = "1"));
        document.body.classList.remove("is-locked");
        return;
      }

      gateOverlay.classList.add("is-active");

      // Kondisi awal sebelum zoom-out
      gsap.set(sceneZoom, { scale: 3, filter: "blur(8px)" });
      gsap.set(layerBuilding, { y: 120, opacity: 0.7 });
      gsap.set(layerTrees, { y: 60 });
      gsap.set(layerFloralBottom, { y: 90, opacity: 0 });
      gsap.set(heroPanel, { scale: 0.2, opacity: 0 });
      gsap.set(heroStagger, { y: 18, opacity: 0 });

      const tl = gsap.timeline();

      // 2. Cover naik + fade (0.8 dtk)
      tl.to(coverOverlay, {
        yPercent: -100,
        opacity: 0,
        duration: 0.8,
        ease: "power2.inOut",
        onComplete: () => {
          coverOverlay.style.display = "none";
        }
      });

      // 3. Pintu geser ke samping (1 dtk) & gerbang membesar keluar layar
      tl.to(doorLeft, { xPercent: -115, duration: 1.0, ease: "power2.inOut" }, "+=0.05")
        .to(doorRight, { xPercent: 115, duration: 1.0, ease: "power2.inOut" }, "<")
        .to(
          gateFrame,
          {
            scale: 4.2,
            opacity: 0,
            duration: 1.25,
            ease: "power3.in",
            onComplete: () => gateOverlay.classList.remove("is-active")
          },
          "<0.2"
        );

      // 4. Zoom-out 2.5 dtk: latar scale 3->1, blur 8->0, bangunan naik, parallax antarlapisan
      tl.to(
        sceneZoom,
        {
          scale: 1,
          filter: "blur(0px)",
          duration: 2.5,
          ease: "power3.out"
        },
        "<0.15"
      )
        .to(layerTrees, { y: 0, duration: 2.3, ease: "power3.out" }, "<")
        .to(layerBuilding, { y: 0, opacity: 1, duration: 2.4, ease: "power3.out" }, "<0.1")
        .to(layerFloralBottom, { y: 0, opacity: 1, duration: 1.8, ease: "power3.out" }, "<0.35")
        .to(sideFlorals, { opacity: 1, duration: 1.1, ease: "power2.out" }, "<0.4")
        // 5. Burung mulai melintas berulang
        .add(() => startBirdsAnimation(), "<0.2");

      // 6. Panel transparan scale 0.2->1, teks stagger, garis bingkai SVG masuk, scroll dibuka
      tl.add(() => content.classList.add("is-revealed"), "-=0.8")
        .to(heroPanel, { scale: 1, opacity: 1, duration: 0.9, ease: "power3.out" }, "<")
        .to(
          frameLines,
          {
            strokeDashoffset: 0,
            duration: 1.2,
            stagger: 0.16,
            ease: "power2.inOut"
          },
          "<0.15"
        )
        .to(
          heroStagger,
          {
            y: 0,
            opacity: 1,
            duration: 0.65,
            stagger: 0.12,
            ease: "power2.out"
          },
          "<0.2"
        )
        .add(() => {
          document.body.classList.remove("is-locked");
          setupScrollAnimations();
          if (typeof window.ScrollTrigger !== "undefined") {
            setTimeout(() => window.ScrollTrigger.refresh(), 120);
          }
        });
    });
  }

  /* -------------------------------------
     Helper: Salin Teks ke Clipboard
     ------------------------------------- */
  function copyText(text, btn, defaultLabel) {
    const markCopied = () => {
      btn.textContent = "Tersalin!";
      btn.classList.add("is-copied");
      setTimeout(() => {
        btn.textContent = defaultLabel;
        btn.classList.remove("is-copied");
      }, 1800);
    };

    if (navigator.clipboard && window.isSecureContext) {
      navigator.clipboard.writeText(text).then(markCopied).catch(() => fallbackCopy(text, markCopied));
    } else {
      fallbackCopy(text, markCopied);
    }
  }

  function fallbackCopy(text, onDone) {
    const ta = document.createElement("textarea");
    ta.value = text;
    ta.style.position = "fixed";
    ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.select();
    try {
      document.execCommand("copy");
      onDone();
    } catch (_) {
      // Abaikan jika browser membatasi clipboard
    }
    ta.remove();
  }

  /* -------------------------------------
     Amplop Digital
     ------------------------------------- */
  function setupGift() {
    const toggleBtn = document.getElementById("btnToggleGift");
    const panel = document.getElementById("giftPanel");
    const accountsEl = document.getElementById("giftAccounts");
    const addrEl = document.getElementById("giftAddressCard");
    if (!toggleBtn || !panel || !accountsEl) return;

    toggleBtn.addEventListener("click", () => {
      const isHidden = panel.hasAttribute("hidden");
      if (isHidden) {
        panel.removeAttribute("hidden");
        toggleBtn.setAttribute("aria-expanded", "true");
      } else {
        panel.setAttribute("hidden", "");
        toggleBtn.setAttribute("aria-expanded", "false");
      }
      if (typeof window.ScrollTrigger !== "undefined") {
        window.ScrollTrigger.refresh();
      }
    });

    accountsEl.innerHTML = "";
    (cfg.gift?.accounts || []).forEach((acc) => {
      const card = document.createElement("div");
      card.className = "gift-card";

      const bank = document.createElement("p");
      bank.className = "gift-bank";
      bank.textContent = acc.bank || "";

      const num = document.createElement("p");
      num.className = "gift-number";
      num.textContent = acc.number || "";

      const holder = document.createElement("p");
      holder.className = "gift-holder";
      holder.textContent = `a.n. ${acc.holder || ""}`;

      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "btn-pill-navy btn-copy";
      btn.textContent = "Salin Nomor";
      btn.addEventListener("click", () => copyText(acc.number || "", btn, "Salin Nomor"));

      card.append(bank, num, holder, btn);
      accountsEl.appendChild(card);
    });

    if (addrEl && cfg.gift?.physicalAddress) {
      const p = cfg.gift.physicalAddress;
      addrEl.innerHTML = "";

      const label = document.createElement("p");
      label.className = "gift-bank";
      label.textContent = p.label || "Kirim Kado Fisik";

      const recipient = document.createElement("p");
      recipient.className = "gift-holder";
      recipient.style.fontWeight = "700";
      recipient.style.marginBottom = "0";
      recipient.textContent = p.recipient || "";

      const address = document.createElement("p");
      address.className = "gift-addr-text";
      address.textContent = p.phone ? `${p.address} (${p.phone})` : (p.address || "");

      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "btn-pill-navy btn-copy";
      btn.textContent = "Salin Alamat";
      const copyPayload = p.phone
        ? `${p.recipient} — ${p.address} (${p.phone})`
        : `${p.recipient} — ${p.address}`;
      btn.addEventListener("click", () => copyText(copyPayload, btn, "Salin Alamat"));

      addrEl.append(label, recipient, address, btn);
    } else if (addrEl) {
      addrEl.style.display = "none";
    }
  }

  /* -------------------------------------
     RSVP & Ucapan (tersimpan di localStorage)
     ------------------------------------- */
  function setupRSVP() {
    const form = document.getElementById("rsvpForm");
    const nameInput = document.getElementById("rsvpName");
    const statusInput = document.getElementById("rsvpStatus");
    const guestsInput = document.getElementById("rsvpGuests");
    const guestsWrap = document.getElementById("rsvpGuestsWrap");
    const msgInput = document.getElementById("rsvpMessage");
    const feedback = document.getElementById("rsvpFeedback");
    const waLink = document.getElementById("rsvpWaLink");
    const statHadir = document.getElementById("statHadir");
    const statTidak = document.getElementById("statTidak");
    const wishesList = document.getElementById("wishesList");
    if (!form || !wishesList) return;

    const STORAGE_KEY = "undangan_rsvp_wishes_v1";

    // Prefill nama tamu dari ?to= jika ada
    const params = new URLSearchParams(window.location.search);
    const toParam = params.get("to");
    if (toParam && toParam.trim() && nameInput && !nameInput.value) {
      nameInput.value = toParam.trim();
    }

    const toggleGuestsField = () => {
      if (!guestsWrap || !statusInput) return;
      const attending = statusInput.value === "Hadir";
      guestsWrap.style.opacity = attending ? "1" : "0.45";
      guestsInput.disabled = !attending;
    };
    if (statusInput) {
      statusInput.addEventListener("change", toggleGuestsField);
      toggleGuestsField();
    }

    const loadEntries = () => {
      try {
        const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || "null");
        if (Array.isArray(saved) && saved.length) return saved;
      } catch (_) {
        // Gunakan data awal jika localStorage diblokir
      }
      return Array.isArray(cfg.rsvp?.initialWishes) ? [...cfg.rsvp.initialWishes] : [];
    };

    const saveEntries = (entries) => {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(entries));
      } catch (_) {
        // Abaikan jika quota penuh / mode privat
      }
    };

    const renderEntries = (entries) => {
      wishesList.innerHTML = "";
      let hadirCount = 0;
      let tidakCount = 0;

      entries.forEach((item) => {
        if (item.status === "Hadir") hadirCount += Number(item.guests || 1);
        else tidakCount += 1;

        const card = document.createElement("div");
        card.className = "wish-item";

        const head = document.createElement("div");
        head.className = "wish-head";

        const nameEl = document.createElement("span");
        nameEl.className = "wish-name";
        nameEl.textContent = item.name || "Tamu";

        const badge = document.createElement("span");
        const isHadir = item.status === "Hadir";
        badge.className = `wish-badge ${isHadir ? "is-hadir" : "is-tidak"}`;
        badge.textContent = isHadir ? `Hadir (${item.guests || 1})` : "Tidak Hadir";

        const msgEl = document.createElement("p");
        msgEl.className = "wish-message";
        msgEl.textContent = item.message || "";

        head.append(nameEl, badge);
        card.append(head, msgEl);
        wishesList.appendChild(card);
      });

      if (statHadir) statHadir.textContent = String(hadirCount);
      if (statTidak) statTidak.textContent = String(tidakCount);
    };

    let entries = loadEntries();
    renderEntries(entries);

    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const name = (nameInput.value || "").trim();
      const status = statusInput.value;
      const guests = status === "Hadir" ? Number(guestsInput.value || 1) : 0;
      const message = (msgInput.value || "").trim();

      if (!name || !message) {
        feedback.style.color = "#8b2d3b";
        feedback.textContent = "Mohon lengkapi nama dan ucapan Anda.";
        return;
      }

      const newEntry = { name, status, guests, message };
      entries = [newEntry, ...entries];
      saveEntries(entries);
      renderEntries(entries);

      feedback.style.color = "#2f6f5e";
      feedback.textContent = "Terima kasih! Konfirmasi & ucapan Anda telah tersimpan.";
      msgInput.value = "";

      // Tampilkan tombol opsional kirim via WhatsApp jika nomor diisi di config.js
      const waNumber = (cfg.rsvp?.whatsappNumber || "").replace(/[^0-9]/g, "");
      if (waLink && waNumber) {
        const text = `Halo, saya ${name}. Konfirmasi: ${status}${status === "Hadir" ? ` (${guests} orang)` : ""}. Ucapan: ${message}`;
        waLink.href = `https://wa.me/${waNumber}?text=${encodeURIComponent(text)}`;
        waLink.removeAttribute("hidden");
      }
    });
  }

  /* -------------------------------------
     Inisialisasi
     ------------------------------------- */
  document.addEventListener("DOMContentLoaded", () => {
    bindConfig();
    startCountdown();
    const startMusic = setupMusic();
    setupGift();
    setupRSVP();
    setupOpeningSequence(startMusic);
  });
})();
