(() => {
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;

  // Dados do restaurante (troque pelo número real, só dígitos, com indicativo)
  const CFG = {
    name: "Brasa Urbana",
    phone: "244924324418",
    phoneLabel: "+244 924 324 418",
  };
  const wa = (msg) =>
    `https://wa.me/${CFG.phone}?text=${encodeURIComponent(msg)}`;
  const orderMsg = (name, price) =>
    `Olá, ${CFG.name}! Gostaria de pedir 1x ${name} (${price}). Podem confirmar a disponibilidade e o tempo de entrega? Obrigado!`;
  $$("[data-phone]").forEach((el) => (el.textContent = CFG.phoneLabel));
  $$("[data-reserve]").forEach(
    (a) =>
      (a.href = wa(
        `Olá, ${CFG.name}! Gostaria de reservar uma mesa. Podem indicar a disponibilidade?`,
      )),
  );

  // Imagem que falhar a carregar: o contentor mostra o degradê de reserva
  $$("img").forEach((img) =>
    img.addEventListener("error", () => img.classList.add("is-broken")),
  );

  // Navegação mobile
  const toggle = $(".nav__toggle"),
    links = $("#nav-links");
  const setNav = (open) => {
    links.classList.toggle("is-open", open);
    toggle.setAttribute("aria-expanded", open);
  };
  toggle.addEventListener("click", () =>
    setNav(!links.classList.contains("is-open")),
  );
  links.addEventListener("click", (e) => {
    if (e.target.closest("a")) setNav(false);
  });

  /* ---------- HERO: slides ---------- */
  const slides = $$(".slide"),
    tabs = $$(".tab");
  let cur = 0,
    timer;
  const show = (i) => {
    cur = i;
    slides.forEach((s, k) => s.classList.toggle("is-active", k === i));
    tabs.forEach((t, k) => t.setAttribute("aria-selected", k === i));
    $("#hero-cat").textContent = slides[i].dataset.cat;
  };
  const auto = () => {
    clearInterval(timer);
    if (!reduce)
      timer = setInterval(() => show((cur + 1) % slides.length), 7000);
  };
  tabs.forEach((t, i) =>
    t.addEventListener("click", () => {
      show(i);
      auto();
    }),
  );
  auto();

  /* ---------- HERO: inclinação 3D (rato e toque) ---------- */
  const stage = $(".hero__stage");
  let tx = 0,
    ty = 0,
    x = 0,
    y = 0,
    raf = null;
  const loop = () => {
    x += (tx - x) * 0.09;
    y += (ty - y) * 0.09;
    stage.style.setProperty("--px", x.toFixed(3));
    stage.style.setProperty("--py", y.toFixed(3));
    raf =
      Math.abs(tx - x) > 0.001 || Math.abs(ty - y) > 0.001
        ? requestAnimationFrame(loop)
        : null;
  };
  const kick = () => {
    if (!raf) raf = requestAnimationFrame(loop);
  };
  const move = (e) => {
    const r = stage.getBoundingClientRect();
    tx = Math.max(-0.5, Math.min(0.5, (e.clientX - r.left) / r.width - 0.5));
    ty = Math.max(-0.5, Math.min(0.5, (e.clientY - r.top) / r.height - 0.5));
    kick();
  };
  const reset = () => {
    tx = ty = 0;
    kick();
  };
  if (!reduce) {
    // rato: segue o cursor; toque: segue o dedo (o scroll vertical da página continua livre)
    stage.addEventListener("pointermove", (e) => {
      if (e.pointerType === "mouse" || e.buttons) move(e);
    });
    stage.addEventListener("pointerdown", (e) => {
      if (e.pointerType !== "mouse") move(e);
    });
    ["pointerleave", "pointerup", "pointercancel"].forEach((ev) =>
      stage.addEventListener(ev, reset),
    );
  }

  /* ---------- MENU: cardápio fixo que muda a cada prato ---------- */
  const dishes = $$(".dish");
  const list = $("#board-list");
  const pad = (n) => String(n).padStart(2, "0");
  $("#board-total").textContent = pad(dishes.length);

  dishes.forEach((d, i) => {
    const li = document.createElement("li");
    li.innerHTML = `<a href="#"><span></span><span></span></a>`;
    const [a, b] = li.querySelectorAll("span");
    a.textContent = d.dataset.name;
    b.textContent = d.dataset.price;
    li.firstChild.addEventListener("click", (e) => {
      e.preventDefault();
      d.scrollIntoView({
        behavior: reduce ? "auto" : "smooth",
        block: "center",
      });
    });
    list.appendChild(li);
  });

  // Botão "Pedir este prato" de cada prato, com mensagem personalizada
  dishes.forEach((d) => {
    $("[data-order]", d).href = wa(orderMsg(d.dataset.name, d.dataset.price));
  });

  const nameEl = $("#board-name"),
    priceEl = $("#board-price");
  let active = -1;
  const setDish = (i) => {
    if (i === active) return;
    active = i;
    const d = dishes[i];
    nameEl.textContent = d.dataset.name;
    priceEl.textContent = d.dataset.price;
    $("#board-cat").textContent = d.dataset.cat;
    $("#board-order").href = wa(orderMsg(d.dataset.name, d.dataset.price));
    $("#board-order").setAttribute(
      "aria-label",
      "Pedir " + d.dataset.name + " por WhatsApp",
    );
    $("#board-num").textContent = pad(i + 1);
    $("#board-bar").style.width = ((i + 1) / dishes.length) * 100 + "%";
    [nameEl, priceEl].forEach((el) => {
      el.classList.remove("swap");
      void el.offsetWidth; // reinicia a animação
      el.classList.add("swap");
    });
    dishes.forEach((el, k) => el.classList.toggle("is-current", k === i));
    $$("li", list).forEach((li, k) => li.classList.toggle("is-on", k === i));
  };

  // O prato que passa pelo meio do ecrã fica ativo
  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((e) => {
        if (e.isIntersecting) setDish(dishes.indexOf(e.target));
      });
    },
    { rootMargin: "-45% 0px -45% 0px" },
  );
  dishes.forEach((d) => io.observe(d));
  setDish(0);
})();
