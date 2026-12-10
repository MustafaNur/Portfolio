// Portfolyo sitesi: menü, sekmeler, proje filtresi, görsel büyütme ve iletişim formu.
// Ek kütüphane gerekmez (jQuery yok).
(() => {
  "use strict";

  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];

  /* ---------- Sol panel genişliği (sürükle veya ok tuşları) ---------- */
  const resizer = $(".resizer");
  const MIN_W = 220, MAX_W = 440, KEY = "panel-width";
  const setWidth = (w) => {
    const width = Math.round(Math.min(MAX_W, Math.max(MIN_W, w)));
    document.documentElement.style.setProperty("--panel-w", width + "px");
    return width;
  };
  const saved = Number(localStorage.getItem(KEY));
  if (saved) setWidth(saved);

  if (resizer) {
    resizer.addEventListener("pointerdown", (e) => {
      e.preventDefault();
      resizer.setPointerCapture(e.pointerId);
      document.body.classList.add("resizing");
      const move = (ev) => setWidth(ev.clientX);
      const up = (ev) => {
        localStorage.setItem(KEY, String(setWidth(ev.clientX)));
        document.body.classList.remove("resizing");
        resizer.removeEventListener("pointermove", move);
        resizer.removeEventListener("pointerup", up);
      };
      resizer.addEventListener("pointermove", move);
      resizer.addEventListener("pointerup", up);
    });
    resizer.addEventListener("keydown", (e) => {
      if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
      e.preventDefault();
      const current = $("#leftpanel").getBoundingClientRect().width;
      localStorage.setItem(KEY, String(setWidth(current + (e.key === "ArrowRight" ? 20 : -20))));
    });
  }

  /* ---------- Mobil menü ---------- */
  const toggle = $(".menu-toggle");
  const mobileMenu = $("#mobile-menu");
  const setMenu = (open) => {
    mobileMenu.hidden = !open;
    toggle.setAttribute("aria-expanded", String(open));
    toggle.setAttribute("aria-label", open ? "Menüyü kapat" : "Menüyü aç");
  };
  if (toggle && mobileMenu) {
    toggle.addEventListener("click", () => setMenu(mobileMenu.hidden));
    mobileMenu.addEventListener("click", (e) => { if (e.target.closest("a")) setMenu(false); });
    document.addEventListener("keydown", (e) => { if (e.key === "Escape" && !mobileMenu.hidden) setMenu(false); });
  }

  /* ---------- Aktif menü öğesi (kaydırmaya göre) ---------- */
  const links = $$("[data-nav]");
  const sections = $$("main .section[id]");
  if ("IntersectionObserver" in window && sections.length) {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        links.forEach((a) => {
          const on = a.dataset.nav === entry.target.id;
          a.classList.toggle("active", on);
          if (on) a.setAttribute("aria-current", "true"); else a.removeAttribute("aria-current");
        });
      });
    }, { rootMargin: "-45% 0px -50% 0px" });
    sections.forEach((s) => observer.observe(s));
  }

  /* ---------- Sekmeler (Deneyim / Eğitim / Yetenekler) ---------- */
  $$("[data-tabs]").forEach((wrap) => {
    const tabs = $$('[role="tab"]', wrap);
    const select = (tab) => {
      tabs.forEach((t) => {
        const on = t === tab;
        t.setAttribute("aria-selected", String(on));
        t.tabIndex = on ? 0 : -1;
        document.getElementById(t.getAttribute("aria-controls")).hidden = !on;
      });
    };
    tabs.forEach((tab, i) => {
      tab.addEventListener("click", () => select(tab));
      tab.addEventListener("keydown", (e) => {
        const dir = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
        if (!dir) return;
        const next = tabs[(i + dir + tabs.length) % tabs.length];
        select(next);
        next.focus();
      });
    });
  });

  /* ---------- Proje filtresi ---------- */
  const filterButtons = $$(".filters button");
  filterButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      const f = btn.dataset.filter;
      filterButtons.forEach((b) => {
        const on = b === btn;
        b.classList.toggle("active", on);
        b.setAttribute("aria-pressed", String(on));
      });
      $$(".project").forEach((p) => { p.hidden = f !== "*" && p.dataset.category !== f; });
    });
  });

  /* ---------- Görsel büyütme ---------- */
  const lightbox = $("#lightbox");
  if (lightbox && typeof lightbox.showModal === "function") {
    const img = $("img", lightbox);
    const caption = $("figcaption", lightbox);
    $$("[data-lightbox]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const src = $("img", btn);
        img.src = src.currentSrc || src.src;
        img.alt = src.alt;
        caption.textContent = btn.closest(".project").querySelector("h3").textContent;
        lightbox.showModal();
      });
    });
    $(".lightbox-close", lightbox).addEventListener("click", () => lightbox.close());
    lightbox.addEventListener("click", (e) => { if (e.target === lightbox) lightbox.close(); });
  }

  /* ---------- İletişim formu: POST /contact ---------- */
  const form = $("#contact-form");
  if (form) {
    const status = $(".form-status", form);
    const submit = $('button[type="submit"]', form);
    const label = $("span", submit);

    const clearErrors = () => {
      $$(".field-error", form).forEach((el) => (el.textContent = ""));
      $$("[aria-invalid]", form).forEach((el) => el.removeAttribute("aria-invalid"));
    };
    const showErrors = (errors) => {
      Object.entries(errors || {}).forEach(([field, messages]) => {
        const slot = $(`.field-error[data-for="${field}"]`, form);
        if (!slot) return;
        slot.textContent = messages.join(" ");
        const input = form.elements[field.charAt(0).toUpperCase() + field.slice(1)];
        if (input) input.setAttribute("aria-invalid", "true");
      });
    };
    const setStatus = (text, kind) => {
      status.textContent = text;
      status.className = "form-status " + (kind || "");
    };

    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      clearErrors();

      // Tarayıcı tarafında hızlı kontrol (asıl doğrulama sunucuda).
      const local = {};
      if (!form.Name.value.trim()) local.name = ["Lütfen adınızı yazın."];
      if (!form.Email.value.trim() || !form.Email.checkValidity()) local.email = ["Geçerli bir e-posta adresi yazın."];
      if (form.Message.value.trim().length < 10) local.message = ["Mesaj en az 10 karakter olmalı."];
      if (Object.keys(local).length) {
        showErrors(local);
        setStatus("Lütfen formdaki hataları düzeltin.", "error");
        return;
      }

      submit.disabled = true;
      label.textContent = "Gönderiliyor...";
      setStatus("", "");

      try {
        const res = await fetch(form.action, {
          method: "POST",
          body: new FormData(form),
          headers: { Accept: "application/json" },
        });
        let data = {};
        try { data = await res.json(); } catch { /* boş veya JSON olmayan yanıt */ }

        if (res.ok && data.ok) {
          form.reset();
          setStatus(data.message || "Mesajınız gönderildi.", "ok");
        } else {
          showErrors(data.errors);
          setStatus(data.message || "Bir hata oluştu. Lütfen tekrar deneyin.", "error");
        }
      } catch {
        setStatus("Bağlantı hatası. İnternet bağlantınızı kontrol edip tekrar deneyin.", "error");
      } finally {
        submit.disabled = false;
        label.textContent = "Gönder";
      }
    });
  }
})();
