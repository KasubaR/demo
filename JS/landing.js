document.addEventListener("DOMContentLoaded", () => {
  const menuButton = document.getElementById("menuToggle");
  const navigation = document.getElementById("mainNavigation");

  if (menuButton && navigation) {
    menuButton.addEventListener("click", () => {
      const isOpen = navigation.classList.toggle("open");
      menuButton.setAttribute("aria-expanded", String(isOpen));
      menuButton.setAttribute("aria-label", isOpen ? "Close navigation" : "Open navigation");
      menuButton.innerHTML = isOpen ? '<i class="fa-solid fa-xmark"></i>' : '<i class="fa-solid fa-bars"></i>';
    });
    navigation.querySelectorAll("a").forEach(link => link.addEventListener("click", () => {
      navigation.classList.remove("open");
      menuButton.setAttribute("aria-expanded", "false");
      menuButton.setAttribute("aria-label", "Open navigation");
      menuButton.innerHTML = '<i class="fa-solid fa-bars"></i>';
    }));
    window.addEventListener("resize", () => {
      if (window.innerWidth > 780) {
        navigation.classList.remove("open");
        menuButton.setAttribute("aria-expanded", "false");
        menuButton.innerHTML = '<i class="fa-solid fa-bars"></i>';
      }
    });
  }

  const slides = [...document.querySelectorAll(".hero-slide")];
  const dots = [...document.querySelectorAll(".slider-dot")];
  const previous = document.getElementById("prevSlide");
  const next = document.getElementById("nextSlide");
  const hero = document.querySelector(".hero-section");
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  let activeIndex = 0;
  let timer = null;

  function showSlide(index) {
    if (!slides.length) return;
    activeIndex = (index + slides.length) % slides.length;
    slides.forEach((slide, i) => slide.classList.toggle("active", i === activeIndex));
    dots.forEach((dot, i) => {
      dot.classList.toggle("active", i === activeIndex);
      dot.setAttribute("aria-pressed", String(i === activeIndex));
    });
  }
  function stopAutoplay() {
    if (timer !== null) { clearInterval(timer); timer = null; }
  }
  function startAutoplay() {
    stopAutoplay();
    if (slides.length < 2 || reduceMotion || document.hidden) return;
    timer = setInterval(() => showSlide(activeIndex + 1), 6500);
  }
  function goTo(index) { showSlide(index); startAutoplay(); }

  if (slides.length) { showSlide(0); startAutoplay(); }
  previous?.addEventListener("click", () => goTo(activeIndex - 1));
  next?.addEventListener("click", () => goTo(activeIndex + 1));
  dots.forEach((dot, index) => dot.addEventListener("click", () => goTo(index)));
  hero?.addEventListener("mouseenter", stopAutoplay);
  hero?.addEventListener("mouseleave", startAutoplay);
  hero?.addEventListener("focusin", stopAutoplay);
  hero?.addEventListener("focusout", startAutoplay);
  document.addEventListener("visibilitychange", () => document.hidden ? stopAutoplay() : startAutoplay());

  const year = document.getElementById("currentYear");
  if (year) year.textContent = new Date().getFullYear();

  const navLinks = [...document.querySelectorAll(".nav-link")];
  const sections = navLinks.map(link => link.getAttribute("href").startsWith("#") ? document.querySelector(link.getAttribute("href")) : null).filter(Boolean);
  if ("IntersectionObserver" in window && sections.length) {
    const observer = new IntersectionObserver(entries => entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      navLinks.forEach(link => link.classList.toggle("active", link.getAttribute("href") === `#${entry.target.id}`));
    }), { rootMargin: "-35% 0px -55% 0px" });
    sections.forEach(section => observer.observe(section));
  }

  showSignedInState();
});

function showSignedInState() {
  const SESSION_KEY = "contribution_session";
  let session = null;

  try {
    session = JSON.parse(sessionStorage.getItem(SESSION_KEY) || localStorage.getItem(SESSION_KEY));
  } catch (error) {
    console.error("Unable to read session.", error);
  }

  if (!session || session.id === "USR-DEMO-001") return;

  function relink(selector, href, text) {
    const link = document.querySelector(selector);
    if (!link) return;
    const icon = link.querySelector("i");
    link.href = href;
    link.textContent = `${text} `;
    if (icon) link.append(icon);
  }

  relink(".nav-actions .button", "dashboard.html", "Dashboard");
  relink(".nav-actions .login-link", "index.html", "Sign out");
  relink(".hero-actions .button-primary", "dashboard.html", "Go to dashboard");
  relink(".about-copy .text-link", "dashboard.html", "Open your dashboard");
  relink(".campaign-copy .button", "campaigns.html?new=1", "Start a campaign");
  relink(".closing-inner .button", "dashboard.html", "Go to your dashboard");
  relink('.footer-column a[href="login.html"]', "dashboard.html", "Dashboard");
  relink('.footer-column a[href="register.html"]', "campaigns.html", "My campaigns");

  const actions = document.querySelector(".nav-actions");
  const name = session.firstName || session.fullName;
  if (actions && name) {
    const greeting = document.createElement("span");
    greeting.className = "nav-user";
    greeting.textContent = `Hi, ${name}`;
    actions.prepend(greeting);
  }

  document.querySelector(".nav-actions .login-link")?.addEventListener("click", () => {
    sessionStorage.removeItem(SESSION_KEY);
    localStorage.removeItem(SESSION_KEY);
  });
}
