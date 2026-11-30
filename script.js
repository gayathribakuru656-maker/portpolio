document.addEventListener("DOMContentLoaded", () => {
  const navbar = document.getElementById("navbar");
  const scrollProgress = document.getElementById("scrollProgress");
  const cursorGlow = document.getElementById("cursorGlow");
  const menuToggle = document.getElementById("menuToggle");
  const mobileNav = document.getElementById("mobileNav");
  const toTopBtn = document.getElementById("toTopBtn");
  const navLinks = Array.from(document.querySelectorAll(".nav-links a"));
  const mobileLinks = Array.from(document.querySelectorAll(".nav-mobile a"));
  const navIndicator = document.getElementById("navIndicator");
  const sections = Array.from(document.querySelectorAll("main section[id]"));
  const typewriterEl = document.getElementById("typewriter");
  const contactForm = document.getElementById("contactForm");
  const formStatus = document.getElementById("formStatus");
  const printResumeBtn = document.getElementById("printResumeBtn");
  const projectModal = document.getElementById("projectModal");
  const modalTitle = document.getElementById("modalTitle");
  const modalSummary = document.getElementById("modalSummary");
  const modalClose = document.getElementById("modalClose");
  const yearEl = document.getElementById("year");

  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }

  // 1. Typewriter role animation
  const roles = [
    "Web Developer & Salesforce Developer",
    "Salesforce Developer at ITDA",
    "HTML, CSS & JavaScript"
  ];
  let roleIndex = 0;
  let charIndex = roles[0].length;
  let deleting = true;

  function tickTypewriter() {
    if (!typewriterEl) return;
    const currentRole = roles[roleIndex];

    if (deleting) {
      charIndex -= 1;
      typewriterEl.textContent = currentRole.slice(0, charIndex);
      if (charIndex <= 0) {
        deleting = false;
        roleIndex = (roleIndex + 1) % roles.length;
        setTimeout(tickTypewriter, 350);
        return;
      }
      setTimeout(tickTypewriter, 45);
    } else {
      charIndex += 1;
      typewriterEl.textContent = currentRole.slice(0, charIndex);
      if (charIndex >= currentRole.length) {
        deleting = true;
        setTimeout(tickTypewriter, 1800);
        return;
      }
      setTimeout(tickTypewriter, 75);
    }
  }

  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (!prefersReducedMotion && typewriterEl) {
    setTimeout(tickTypewriter, 1600);
  }

  // 2. Cursor glow on desktop
  if (!prefersReducedMotion && cursorGlow) {
    window.addEventListener("pointermove", (event) => {
      if (window.innerWidth <= 860) return;
      cursorGlow.style.opacity = "1";
      cursorGlow.style.left = `${event.clientX}px`;
      cursorGlow.style.top = `${event.clientY}px`;
    });

    document.addEventListener("mouseleave", () => {
      cursorGlow.style.opacity = "0";
    });
  }

  // 3. Active navigation indicator & scroll effects
  function positionIndicator(activeLink) {
    if (!navIndicator || !activeLink) {
      if (navIndicator) navIndicator.style.opacity = "0";
      return;
    }
    navIndicator.style.width = `${activeLink.offsetWidth}px`;
    navIndicator.style.transform = `translateX(${activeLink.offsetLeft}px)`;
    navIndicator.style.opacity = "1";
  }

  function updateScrollState() {
    const scrollY = window.scrollY;
    const maxScroll = document.documentElement.scrollHeight - window.innerHeight;

    if (scrollProgress && maxScroll > 0) {
      const pct = Math.min(100, Math.max(0, (scrollY / maxScroll) * 100));
      scrollProgress.style.width = `${pct}%`;
    }

    if (navbar) {
      navbar.classList.toggle("scrolled", scrollY > 18);
    }

    if (toTopBtn) {
      toTopBtn.classList.toggle("visible", scrollY > 420);
    }

    let currentId = "";
    const triggerPoint = scrollY + 160;
    for (const section of sections) {
      if (section.offsetTop <= triggerPoint) {
        currentId = section.id;
      }
    }

    let matchedLink = null;
    for (const link of navLinks) {
      const isActive = link.dataset.section === currentId;
      link.classList.toggle("active", isActive);
      if (isActive) matchedLink = link;
    }

    for (const link of mobileLinks) {
      const hrefId = link.getAttribute("href")?.replace("#", "");
      link.classList.toggle("active", hrefId === currentId);
    }

    positionIndicator(matchedLink);
  }

  window.addEventListener("scroll", updateScrollState, { passive: true });
  window.addEventListener("resize", updateScrollState);
  updateScrollState();

  // 4. Mobile menu toggle
  if (menuToggle && mobileNav) {
    menuToggle.addEventListener("click", () => {
      const isOpen = mobileNav.classList.toggle("open");
      menuToggle.classList.toggle("open", isOpen);
      menuToggle.setAttribute("aria-expanded", String(isOpen));
    });

    for (const link of mobileLinks) {
      link.addEventListener("click", () => {
        mobileNav.classList.remove("open");
        menuToggle.classList.remove("open");
        menuToggle.setAttribute("aria-expanded", "false");
      });
    }
  }

  // 5. Scroll-reveal observer
  const revealItems = document.querySelectorAll(".reveal");
  if (!prefersReducedMotion && "IntersectionObserver" in window) {
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            entry.target.classList.add("in");
            observer.unobserve(entry.target);
          }
        }
      },
      { threshold: 0.12, rootMargin: "0px 0px -30px 0px" }
    );

    for (const item of revealItems) {
      observer.observe(item);
    }
  } else {
    for (const item of revealItems) {
      item.classList.add("in");
    }
  }

  // 6. Back-to-top button
  if (toTopBtn) {
    toTopBtn.addEventListener("click", () => {
      window.scrollTo({ top: 0, behavior: prefersReducedMotion ? "auto" : "smooth" });
    });
  }

  // 7. Print / Save Resume PDF
  if (printResumeBtn) {
    printResumeBtn.addEventListener("click", () => {
      window.print();
    });
  }

  // 8. Project preview modal
  const previewButtons = document.querySelectorAll(".proj-preview-btn");
  function closeModal() {
    if (projectModal) {
      projectModal.hidden = true;
    }
  }

  for (const btn of previewButtons) {
    btn.addEventListener("click", () => {
      if (!projectModal || !modalTitle || !modalSummary) return;
      modalTitle.textContent = btn.dataset.project || "Project Preview";
      modalSummary.textContent = btn.dataset.summary || "";
      projectModal.hidden = false;
    });
  }

  if (modalClose) {
    modalClose.addEventListener("click", closeModal);
  }

  if (projectModal) {
    projectModal.addEventListener("click", (event) => {
      if (event.target === projectModal) closeModal();
    });
  }

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") closeModal();
  });

  // 9. Contact form handling
  if (contactForm && formStatus) {
    contactForm.addEventListener("submit", (event) => {
      event.preventDefault();
      formStatus.className = "form-status";

      const name = contactForm.name.value.trim();
      const email = contactForm.email.value.trim();
      const subject = contactForm.subject.value.trim();
      const message = contactForm.message.value.trim();

      if (!name || !email || !subject || !message) {
        formStatus.textContent = "Please fill in all fields before sending.";
        formStatus.classList.add("error");
        return;
      }

      const emailValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
      if (!emailValid) {
        formStatus.textContent = "Please enter a valid email address.";
        formStatus.classList.add("error");
        return;
      }

      formStatus.textContent = `Thanks, ${name}! Your message is ready — connect Formspree or Netlify Forms to receive submissions directly.`;
      formStatus.classList.add("success");
      contactForm.reset();
    });
  }
});
