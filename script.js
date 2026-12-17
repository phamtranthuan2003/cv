/* ============================================================
   PHAM TRAN THUAN — INTERACTIVE CV SCRIPT
   ============================================================ */

document.addEventListener("DOMContentLoaded", () => {
  initTheme();
  initTurboFx();
  initNetworkCanvas();
  initCursorAndSpotlight();
  initTiltCards();
  initMagneticButtons();
  initClickFireworks();
  initTypingEffect();
  initCounters();
  initScrollEffects();
  initRevealAndBars();
  initCardTabsAndCases();
  initSkillFilter();
  initExperienceToggles();
  initCopyToasts();
  initProjectModal();
  initNavigationAndPrint();
});

/* ---------- 0. Turbo FX Toggle ---------- */
function initTurboFx() {
  const btn = document.getElementById("fxToggle");
  if (!btn) return;
  const label = btn.querySelector("span");

  btn.addEventListener("click", () => {
    const active = document.body.classList.toggle("turbo-fx");
    btn.classList.toggle("active", active);
    btn.setAttribute("aria-pressed", String(active));
    if (label) label.textContent = active ? "FX: MAX" : "FX: CALM";
    showToast(active ? "Đã bật chế độ Siêu Lồng Lộn!" : "Đã chuyển sang chế độ nhẹ nhàng");
  });
}

/* ---------- 1. Theme Toggle ---------- */
function initTheme() {
  const html = document.documentElement;
  const toggleBtn = document.getElementById("themeToggle");
  const saved = localStorage.getItem("cv-theme");
  if (saved === "light" || saved === "dark") {
    html.setAttribute("data-theme", saved);
  }

  toggleBtn?.addEventListener("click", () => {
    const next = html.getAttribute("data-theme") === "dark" ? "light" : "dark";
    html.setAttribute("data-theme", next);
    localStorage.setItem("cv-theme", next);
    showToast(next === "dark" ? "Đã chuyển sang giao diện Tối" : "Đã chuyển sang giao diện Sáng");
  });
}

/* ---------- 2. Interactive Network Topology Canvas ---------- */
function initNetworkCanvas() {
  const canvas = document.getElementById("networkCanvas");
  if (!canvas) return;
  const ctx = canvas.getContext("2d");

  let width = 0;
  let height = 0;
  let nodes = [];
  let packets = [];
  const mouse = { x: null, y: null, radius: 175 };

  function resize() {
    width = canvas.width = window.innerWidth;
    height = canvas.height = window.innerHeight;
    const targetCount = Math.min(76, Math.max(30, Math.floor((width * height) / 20000)));
    nodes = Array.from({ length: targetCount }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      vx: (Math.random() - 0.5) * 0.72,
      vy: (Math.random() - 0.5) * 0.72,
      r: Math.random() * 2 + 1.5,
      hub: Math.random() > 0.82
    }));
    packets = [];
  }

  window.addEventListener("resize", resize);
  window.addEventListener("mousemove", (e) => {
    mouse.x = e.clientX;
    mouse.y = e.clientY;
  });
  window.addEventListener("mouseleave", () => {
    mouse.x = null;
    mouse.y = null;
  });

  resize();

  function getPalette() {
    const isLight = document.documentElement.getAttribute("data-theme") === "light";
    return isLight
      ? { node: "rgba(2, 132, 199, 0.72)", hub: "rgba(5, 150, 105, 0.85)", line: "2, 132, 199" }
      : { node: "rgba(56, 189, 248, 0.78)", hub: "rgba(52, 211, 153, 0.9)", line: "56, 189, 248" };
  }

  function animate() {
    ctx.clearRect(0, 0, width, height);
    const palette = getPalette();

    for (let i = 0; i < nodes.length; i++) {
      const n = nodes[i];
      n.x += n.vx;
      n.y += n.vy;

      if (n.x < 0 || n.x > width) n.vx *= -1;
      if (n.y < 0 || n.y > height) n.vy *= -1;

      if (mouse.x !== null && mouse.y !== null) {
        const dx = mouse.x - n.x;
        const dy = mouse.y - n.y;
        const dist = Math.hypot(dx, dy);
        if (dist < mouse.radius && dist > 0) {
          const force = (mouse.radius - dist) / mouse.radius;
          n.x -= (dx / dist) * force * 0.9;
          n.y -= (dy / dist) * force * 0.9;
        }
      }

      ctx.beginPath();
      ctx.arc(n.x, n.y, n.hub ? n.r + 1.1 : n.r, 0, Math.PI * 2);
      ctx.fillStyle = n.hub ? palette.hub : palette.node;
      ctx.fill();

      for (let j = i + 1; j < nodes.length; j++) {
        const m = nodes[j];
        const dist = Math.hypot(n.x - m.x, n.y - m.y);
        const maxDist = 145;
        if (dist < maxDist) {
          const alpha = (1 - dist / maxDist) * 0.28;
          ctx.beginPath();
          ctx.moveTo(n.x, n.y);
          ctx.lineTo(m.x, m.y);
          ctx.strokeStyle = `rgba(${palette.line}, ${alpha})`;
          ctx.lineWidth = 1;
          ctx.stroke();

          if (document.body.classList.contains("turbo-fx") && packets.length < 18 && Math.random() < 0.004) {
            packets.push({ from: n, to: m, t: 0, speed: 0.025 + Math.random() * 0.025 });
          }
        }
      }

      if (mouse.x !== null && mouse.y !== null) {
        const mDist = Math.hypot(n.x - mouse.x, n.y - mouse.y);
        if (mDist < mouse.radius) {
          const alpha = (1 - mDist / mouse.radius) * 0.4;
          ctx.beginPath();
          ctx.moveTo(n.x, n.y);
          ctx.lineTo(mouse.x, mouse.y);
          ctx.strokeStyle = `rgba(${palette.line}, ${alpha})`;
          ctx.lineWidth = 1.2;
          ctx.stroke();
        }
      }
    }

    // Traveling data packets along links
    for (let p = packets.length - 1; p >= 0; p--) {
      const pkt = packets[p];
      pkt.t += pkt.speed;
      if (pkt.t >= 1) {
        packets.splice(p, 1);
        continue;
      }
      const px = pkt.from.x + (pkt.to.x - pkt.from.x) * pkt.t;
      const py = pkt.from.y + (pkt.to.y - pkt.from.y) * pkt.t;
      ctx.beginPath();
      ctx.arc(px, py, 2.6, 0, Math.PI * 2);
      ctx.fillStyle = palette.hub;
      ctx.fill();
    }

    requestAnimationFrame(animate);
  }

  animate();
}

/* ---------- 3. Cursor Glow & Card Spotlight ---------- */
function initCursorAndSpotlight() {
  const glow = document.getElementById("cursorGlow");
  const cards = document.querySelectorAll(".spotlight-card");

  window.addEventListener("mousemove", (e) => {
    if (glow) {
      glow.style.opacity = "1";
      glow.style.left = `${e.clientX}px`;
      glow.style.top = `${e.clientY}px`;
    }

    cards.forEach((card) => {
      const rect = card.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      card.style.setProperty("--mouse-x", `${x}px`);
      card.style.setProperty("--mouse-y", `${y}px`);
    });
  });

  document.addEventListener("mouseleave", () => {
    if (glow) glow.style.opacity = "0";
  });
}

/* ---------- 4. 3D Tilt Cards ---------- */
function initTiltCards() {
  if (window.matchMedia("(pointer: coarse)").matches) return;

  const tiltCards = document.querySelectorAll(".tilt-card");
  tiltCards.forEach((card) => {
    card.addEventListener("mousemove", (e) => {
      const rect = card.getBoundingClientRect();
      const x = (e.clientX - rect.left) / rect.width;
      const y = (e.clientY - rect.top) / rect.height;
      const rotateY = (x - 0.5) * 7;
      const rotateX = (0.5 - y) * 7;
      card.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) translateY(-2px)`;
    });

    card.addEventListener("mouseleave", () => {
      card.style.transform = "perspective(1000px) rotateX(0deg) rotateY(0deg) translateY(0)";
    });
  });
}

/* ---------- 5. Typing Role Effect ---------- */
function initTypingEffect() {
  const target = document.getElementById("typingRole");
  if (!target) return;

  const roles = [
    "IT Support @ Tập đoàn Everland",
    "Quản trị NAS & Kết nối Site-to-Site",
    "Hạ tầng Mạng & Quản trị Hệ thống",
    "Phát triển Phần mềm Nội bộ & Backend"
  ];

  let roleIdx = 0;
  let charIdx = roles[0].length;
  let deleting = true;

  function tick() {
    const current = roles[roleIdx];

    if (!deleting) {
      charIdx++;
      target.textContent = current.slice(0, charIdx);
      if (charIdx === current.length) {
        deleting = true;
        setTimeout(tick, 1850);
        return;
      }
      setTimeout(tick, 52);
    } else {
      charIdx--;
      target.textContent = current.slice(0, charIdx);
      if (charIdx === 0) {
        deleting = false;
        roleIdx = (roleIdx + 1) % roles.length;
        setTimeout(tick, 320);
        return;
      }
      setTimeout(tick, 28);
    }
  }

  setTimeout(tick, 2000);
}

/* ---------- 6. Scroll Progress, Nav Spy & Timeline ---------- */
function initScrollEffects() {
  const progress = document.getElementById("scrollProgress");
  const timelineProgress = document.getElementById("timelineProgress");
  const timelineWrapper = document.querySelector(".timeline-wrapper");
  const navLinks = document.querySelectorAll(".nav-link");
  const sections = document.querySelectorAll("main .section[id], main #education");

  function onScroll() {
    const scrollTop = window.scrollY;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    if (progress && docHeight > 0) {
      progress.style.width = `${Math.min(100, (scrollTop / docHeight) * 100)}%`;
    }

    if (timelineProgress && timelineWrapper) {
      const rect = timelineWrapper.getBoundingClientRect();
      const viewMid = window.innerHeight * 0.65;
      const pct = ((viewMid - rect.top) / rect.height) * 100;
      timelineProgress.style.height = `${Math.max(0, Math.min(100, pct))}%`;
    }

    let activeId = "about";
    sections.forEach((sec) => {
      const top = sec.offsetTop - 150;
      if (scrollTop >= top) activeId = sec.id;
    });

    navLinks.forEach((link) => {
      const href = link.getAttribute("href");
      link.classList.toggle("active", href === `#${activeId}`);
    });
  }

  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();
}

/* ---------- 7. Intersection Reveal, Counters & Skill Bars ---------- */
function initRevealAndBars() {
  const revealEls = document.querySelectorAll(".reveal");
  const skillCards = document.querySelectorAll(".skill-card");

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const delay = Number(entry.target.dataset.delay || 0);
        setTimeout(() => {
          entry.target.classList.add("is-visible");
        }, delay);
        observer.unobserve(entry.target);
      });
    },
    { threshold: 0.12 }
  );

  revealEls.forEach((el) => observer.observe(el));

  const barObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.querySelectorAll(".bar-fill").forEach((bar) => {
          bar.style.width = bar.dataset.width || "80%";
        });
        barObserver.unobserve(entry.target);
      });
    },
    { threshold: 0.25 }
  );

  skillCards.forEach((card) => barObserver.observe(card));
}

/* ---------- 8. Hero Card Tabs & Work Cases ---------- */
function initCardTabsAndCases() {
  const tabs = document.querySelectorAll(".card-tab");
  const panes = {
    overview: document.getElementById("pane-overview"),
    cases: document.getElementById("pane-cases")
  };
  const caseButtons = document.querySelectorAll(".case-selector");
  const caseTitle = document.getElementById("caseTitle");
  const caseProblem = document.getElementById("caseProblem");
  const caseSolution = document.getElementById("caseSolution");
  const caseOutcome = document.getElementById("caseOutcome");

  function switchTab(name) {
    tabs.forEach((tab) => {
      const active = tab.dataset.tab === name;
      tab.classList.toggle("active", active);
      tab.setAttribute("aria-selected", String(active));
      tab.tabIndex = active ? 0 : -1;
    });
    Object.entries(panes).forEach(([key, pane]) => {
      pane?.classList.toggle("active", key === name);
      pane?.setAttribute("aria-hidden", String(key !== name));
    });
  }

  tabs.forEach((tab) => {
    tab.addEventListener("click", () => switchTab(tab.dataset.tab));
    tab.addEventListener("keydown", (event) => {
      const currentIndex = Array.from(tabs).indexOf(tab);
      let nextIndex;

      if (event.key === "ArrowRight") nextIndex = (currentIndex + 1) % tabs.length;
      else if (event.key === "ArrowLeft") nextIndex = (currentIndex - 1 + tabs.length) % tabs.length;
      else if (event.key === "Home") nextIndex = 0;
      else if (event.key === "End") nextIndex = tabs.length - 1;
      else return;

      event.preventDefault();
      tabs[nextIndex].focus();
      switchTab(tabs[nextIndex].dataset.tab);
    });
  });

  const workCases = {
    helpdesk: {
      title: "Khôi phục dịch vụ cho người dùng",
      problem: "Máy tính, máy in hoặc quyền truy cập ổ dùng chung gặp sự cố.",
      solution: "Kiểm tra thiết bị, phần mềm, mạng và quyền NAS; xử lý theo nguyên nhân rồi hướng dẫn người dùng.",
      outcome: "Khôi phục khả năng làm việc và ghi lại hướng dẫn để người dùng dễ thao tác lần sau."
    },
    network: {
      title: "Xử lý sự cố mạng & NAS",
      problem: "Kết nối mạng không ổn định hoặc người dùng không truy cập được ổ dùng chung.",
      solution: "Kiểm tra IP tĩnh, switch, Wi-Fi AP, kết nối site-to-site và phân quyền trên NAS.",
      outcome: "Khoanh vùng lỗi theo từng lớp và khôi phục quyền truy cập phù hợp."
    },
    software: {
      title: "Số hóa quy trình nội bộ",
      problem: "Các quy trình IT Ticket, nghỉ phép/OT và quản lý kho cần được số hóa.",
      solution: "Phối hợp IT và HCNS; trực tiếp lập trình bằng PHP trên XAMPP, triển khai máy chủ, kiểm thử và sửa lỗi.",
      outcome: "Xây dựng ba hệ thống nội bộ phục vụ tiếp nhận yêu cầu, nghỉ phép/OT và quản lý thiết bị."
    }
  };

  caseButtons.forEach((button) => {
    button.addEventListener("click", () => {
      const workCase = workCases[button.dataset.case];
      if (!workCase || !caseTitle || !caseProblem || !caseSolution || !caseOutcome) return;

      caseButtons.forEach((item) => {
        const active = item === button;
        item.classList.toggle("active", active);
        item.setAttribute("aria-pressed", String(active));
      });
      caseTitle.textContent = workCase.title;
      caseProblem.textContent = workCase.problem;
      caseSolution.textContent = workCase.solution;
      caseOutcome.textContent = workCase.outcome;
    });
  });
}

/* ---------- 9. Skill Category Filter ---------- */
function initSkillFilter() {
  const buttons = document.querySelectorAll(".filter-btn");
  const cards = document.querySelectorAll(".skill-card");

  buttons.forEach((btn) => {
    btn.addEventListener("click", () => {
      buttons.forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      const filter = btn.dataset.filter;

      cards.forEach((card) => {
        const match = filter === "all" || card.dataset.category === filter;
        card.classList.toggle("hidden-skill", !match);
        if (match) {
          card.querySelectorAll(".bar-fill").forEach((bar) => {
            bar.style.width = bar.dataset.width || "80%";
          });
        }
      });
    });
  });
}

/* ---------- 10. Experience Collapse/Expand ---------- */
function initExperienceToggles() {
  document.querySelectorAll(".toggle-details-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      const card = btn.closest(".exp-card");
      const body = card?.querySelector(".exp-body");
      if (!body) return;
      const isExpanded = btn.getAttribute("aria-expanded") === "true";
      btn.setAttribute("aria-expanded", String(!isExpanded));
      body.classList.toggle("collapsed", isExpanded);
    });
  });
}

/* ---------- 11. Copy Contact & Toast ---------- */
function initCopyToasts() {
  document.querySelectorAll(".copy-chip").forEach((chip) => {
    chip.addEventListener("click", async () => {
      const value = chip.dataset.copy;
      if (!value) return;
      try {
        await navigator.clipboard.writeText(value);
        showToast(`Đã sao chép: ${value}`);
      } catch {
        showToast(`Liên hệ: ${value}`);
      }
    });
  });
}

function showToast(message) {
  const container = document.getElementById("toastContainer");
  if (!container) return;

  const toast = document.createElement("div");
  toast.className = "toast";
  toast.innerHTML = `<i class="fa-solid fa-circle-check"></i><span>${escapeHtml(message)}</span>`;
  container.appendChild(toast);

  setTimeout(() => {
    toast.classList.add("hide");
    toast.addEventListener("animationend", () => toast.remove(), { once: true });
  }, 2600);
}

/* ---------- 12. Project Detail Modal ---------- */
function initProjectModal() {
  const modal = document.getElementById("projectModal");
  const closeBtn = document.getElementById("closeModalBtn");
  const modalOrg = document.getElementById("modalOrg");
  const modalTitle = document.getElementById("modalTitle");
  const modalSummary = document.getElementById("modalSummary");
  const modalBullets = document.getElementById("modalBullets");
  const modalTech = document.getElementById("modalTech");

  const projectData = {
    smsmkt: {
      org: "Công ty TNHH Vivas • 12/2024 – 02/2026",
      title: "Hệ thống SMS Marketing (SMSMKT)",
      summary:
        "Hệ thống xử lý chiến dịch SMS Marketing quy mô doanh nghiệp, đòi hỏi tính ổn định cao khi trao đổi dữ liệu với đối tác và truy vấn báo cáo trên Oracle.",
      bullets: [
        "Xây dựng REST API và luồng xử lý nghiệp vụ hoàn chỉnh từ tiếp nhận yêu cầu, lưu dữ liệu đến trả kết quả.",
        "Thiết kế cơ chế tự động tạo và gửi tệp sang đối tác qua tác vụ nền, tránh gây chậm hoặc nghẽn cho người dùng.",
        "Tối ưu truy vấn Oracle/SQL để tra cứu, kiểm tra dữ liệu và xuất báo cáo nhanh hơn.",
        "Triển khai phân quyền theo vai trò và nhóm dữ liệu, đồng thời theo dõi lỗi kết nối giữa các hệ thống."
      ],
      tech: ["Java / Spring Boot", "Oracle / SQL", "REST API", "Git", "Postman"]
    },
    "it-ticket": {
      org: "Tập đoàn Everland • 09/2026 – Hiện tại",
      title: "Hệ thống IT Ticket",
      summary:
        "Hệ thống nội bộ phát triển bằng PHP và triển khai trên XAMPP, phục vụ tiếp nhận, phân loại và theo dõi xử lý yêu cầu/sự cố CNTT trong doanh nghiệp.",
      bullets: [
        "Chuẩn hóa quy trình tiếp nhận yêu cầu hỗ trợ và xử lý sự cố IT nội bộ.",
        "Trực tiếp đảm nhiệm toàn bộ phần lập trình ứng dụng bằng PHP.",
        "Tự thiết lập môi trường máy chủ XAMPP, triển khai hệ thống đưa vào sử dụng thực tế.",
        "Thực hiện kiểm thử, tiếp nhận phản hồi người dùng nội bộ và sửa lỗi liên tục."
      ],
      tech: ["PHP", "XAMPP", "SQL", "Thiết lập máy chủ", "Triển khai & Kiểm thử"]
    },
    "leave-ot": {
      org: "Tập đoàn Everland • 09/2026 – Hiện tại",
      title: "Hệ thống Nghỉ phép / OT",
      summary:
        "Hệ thống nội bộ phát triển bằng PHP và triển khai trên XAMPP, phối hợp giữa phòng IT và HCNS phục vụ quy trình đăng ký, theo dõi nghỉ phép và làm thêm giờ (OT).",
      bullets: [
        "Phối hợp chặt chẽ giữa phòng IT và HCNS để chuẩn hóa quy trình đăng ký nghỉ phép và OT.",
        "Trực tiếp đảm nhiệm toàn bộ phần lập trình ứng dụng bằng PHP.",
        "Tự thiết lập môi trường máy chủ XAMPP, triển khai hệ thống đưa vào sử dụng thực tế.",
        "Thực hiện kiểm thử, tiếp nhận phản hồi người dùng nội bộ và sửa lỗi liên tục."
      ],
      tech: ["PHP", "XAMPP", "SQL", "Thiết lập máy chủ", "Triển khai & Kiểm thử"]
    },
    "it-inventory": {
      org: "Tập đoàn Everland • 09/2026 – Hiện tại",
      title: "Hệ thống Quản lý Kho IT",
      summary:
        "Hệ thống nội bộ phát triển bằng PHP và triển khai trên XAMPP, phục vụ quản lý nhập kho, tồn kho, cấp phát, thu hồi và kiểm kê thiết bị CNTT trong doanh nghiệp.",
      bullets: [
        "Số hóa quy trình quản lý kho thiết bị IT: nhập kho, cấp phát, thu hồi và kiểm kê.",
        "Trực tiếp đảm nhiệm toàn bộ phần lập trình ứng dụng bằng PHP.",
        "Tự thiết lập môi trường máy chủ XAMPP, triển khai hệ thống đưa vào sử dụng thực tế.",
        "Thực hiện kiểm thử, tiếp nhận phản hồi người dùng nội bộ và sửa lỗi liên tục."
      ],
      tech: ["PHP", "XAMPP", "SQL", "Thiết lập máy chủ", "Triển khai & Kiểm thử"]
    }
  };

  function openModal(key) {
    const data = projectData[key];
    if (!data || !modal) return;
    modalOrg.textContent = data.org;
    modalTitle.textContent = data.title;
    modalSummary.textContent = data.summary;
    modalBullets.innerHTML = data.bullets.map((b) => `<li>${escapeHtml(b)}</li>`).join("");
    modalTech.innerHTML = data.tech.map((t) => `<span>${escapeHtml(t)}</span>`).join("");
    modal.hidden = false;
    document.body.style.overflow = "hidden";
  }

  function closeModal() {
    if (!modal) return;
    modal.hidden = true;
    document.body.style.overflow = "";
  }

  document.querySelectorAll(".open-project-modal").forEach((btn) => {
    btn.addEventListener("click", () => openModal(btn.dataset.project));
  });

  closeBtn?.addEventListener("click", closeModal);
  modal?.addEventListener("click", (e) => {
    if (e.target === modal) closeModal();
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && modal && !modal.hidden) closeModal();
  });
}

/* ---------- 13. Mobile Navigation & Print ---------- */
function initNavigationAndPrint() {
  const menuBtn = document.getElementById("mobileMenuBtn");
  const mobileNav = document.getElementById("mobileNav");
  const printBtn = document.getElementById("printBtn");

  menuBtn?.addEventListener("click", () => {
    mobileNav?.classList.toggle("open");
  });

  document.querySelectorAll(".mobile-link").forEach((link) => {
    link.addEventListener("click", () => mobileNav?.classList.remove("open"));
  });

  printBtn?.addEventListener("click", () => {
    window.print();
  });
}

/* ---------- 14. Click Particle Fireworks & Shockwave ---------- */
function initClickFireworks() {
  const container = document.getElementById("fxParticles");
  if (!container) return;

  const colors = ["#38bdf8", "#34d399", "#818cf8", "#fbbf24", "#f472b6"];

  document.addEventListener("click", (e) => {
    if (!document.body.classList.contains("turbo-fx")) return;

    const ripple = document.createElement("span");
    ripple.className = "fx-ripple";
    ripple.style.left = `${e.clientX}px`;
    ripple.style.top = `${e.clientY}px`;
    ripple.style.borderColor = colors[Math.floor(Math.random() * colors.length)];
    container.appendChild(ripple);
    ripple.addEventListener("animationend", () => ripple.remove(), { once: true });

    const count = 12;
    for (let i = 0; i < count; i++) {
      const dot = document.createElement("span");
      dot.className = "fx-dot";
      const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.4;
      const dist = 36 + Math.random() * 54;
      const tx = Math.cos(angle) * dist;
      const ty = Math.sin(angle) * dist;
      const color = colors[i % colors.length];

      dot.style.left = `${e.clientX}px`;
      dot.style.top = `${e.clientY}px`;
      dot.style.background = color;
      dot.style.boxShadow = `0 0 10px ${color}`;
      dot.style.setProperty("--tx", `${tx.toFixed(1)}px`);
      dot.style.setProperty("--ty", `${ty.toFixed(1)}px`);

      container.appendChild(dot);
      dot.addEventListener("animationend", () => dot.remove(), { once: true });
    }
  });
}

/* ---------- 15. Magnetic Buttons ---------- */
function initMagneticButtons() {
  if (window.matchMedia("(pointer: coarse)").matches) return;

  document.querySelectorAll(".btn-glow, .btn-primary-sm, .btn-fx, .btn-outline").forEach((btn) => {
    btn.addEventListener("mousemove", (e) => {
      if (!document.body.classList.contains("turbo-fx")) return;
      const rect = btn.getBoundingClientRect();
      const dx = (e.clientX - (rect.left + rect.width / 2)) * 0.22;
      const dy = (e.clientY - (rect.top + rect.height / 2)) * 0.22;
      btn.style.transform = `translate(${dx.toFixed(1)}px, ${dy.toFixed(1)}px) scale(1.04)`;
    });

    btn.addEventListener("mouseleave", () => {
      btn.style.transform = "";
    });
  });
}

/* ---------- 16. Animated Stat Counters ---------- */
function initCounters() {
  const counters = document.querySelectorAll(".counter");
  counters.forEach((el) => {
    const target = Number(el.dataset.target || 0);
    const prefix = el.dataset.prefix || "";
    const suffix = el.dataset.suffix || "";
    const duration = 900;
    const start = performance.now();

    function step(now) {
      const progress = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - progress, 3);
      const val = Math.max(1, Math.round(eased * target));
      el.textContent = `${prefix}${val}${suffix}`;
      if (progress < 1) requestAnimationFrame(step);
    }

    requestAnimationFrame(step);
  });
}

function escapeHtml(str) {
  return String(str)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}
