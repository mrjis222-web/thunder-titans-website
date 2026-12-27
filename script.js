
/* ========================================
   THUNDER TITANS - MAIN JAVASCRIPT
======================================== */


/* ========================================
   0. DAY / NIGHT THEME TOGGLE
======================================== */

const themeToggle = document.getElementById("themeToggle");
const themeColorMeta = document.querySelector('meta[name="theme-color"]');

function applyTheme(theme) {

    const isDark = theme === "dark";

    if (isDark) {

        document.documentElement.setAttribute("data-theme", "dark");

    } else {

        document.documentElement.removeAttribute("data-theme");

    }

    if (themeToggle) {

        const label = isDark ? "Switch to day mode" : "Switch to night mode";

        themeToggle.setAttribute("aria-pressed", isDark ? "true" : "false");
        themeToggle.setAttribute("aria-label", label);
        themeToggle.setAttribute("title", label);

    }

    if (themeColorMeta) {

        themeColorMeta.setAttribute("content", isDark ? "#111111" : "#ff6b00");

    }

}

if (themeToggle) {

    const savedTheme = (() => {

        try {

            return localStorage.getItem("tt-theme");

        } catch (error) {

            return null;

        }

    })();

    applyTheme(savedTheme === "dark" ? "dark" : "light");

    themeToggle.addEventListener("click", () => {

        const isCurrentlyDark =
            document.documentElement.getAttribute("data-theme") === "dark";

        const nextTheme = isCurrentlyDark ? "light" : "dark";

        applyTheme(nextTheme);

        try {

            localStorage.setItem("tt-theme", nextTheme);

        } catch (error) {

            // Ignore storage errors (e.g. private browsing restrictions)

        }

    });

}


/* ========================================
   1. MOBILE NAVIGATION
======================================== */

const menuToggle = document.getElementById("menuToggle");
const navMenu = document.getElementById("navMenu");

if (menuToggle && navMenu) {

    menuToggle.addEventListener("click", () => {

        const isOpen = navMenu.classList.toggle("open");

        menuToggle.classList.toggle("active", isOpen);

        menuToggle.setAttribute(
            "aria-expanded",
            isOpen ? "true" : "false"
        );

        menuToggle.setAttribute(
            "aria-label",
            isOpen ? "Close navigation menu" : "Open navigation menu"
        );

    });


    // Close menu after clicking a link

    navMenu.querySelectorAll("a").forEach(link => {

        link.addEventListener("click", () => {

            navMenu.classList.remove("open");
            menuToggle.classList.remove("active");

            menuToggle.setAttribute("aria-expanded", "false");
            menuToggle.setAttribute("aria-label", "Open navigation menu");

        });

    });


    // Close menu when clicking outside

    document.addEventListener("click", event => {

        if (
            !navMenu.contains(event.target) &&
            !menuToggle.contains(event.target)
        ) {

            navMenu.classList.remove("open");
            menuToggle.classList.remove("active");

            menuToggle.setAttribute("aria-expanded", "false");
            menuToggle.setAttribute("aria-label", "Open navigation menu");

        }

    });


    // Close menu on Escape key

    document.addEventListener("keydown", event => {

        if (event.key === "Escape" && navMenu.classList.contains("open")) {

            navMenu.classList.remove("open");
            menuToggle.classList.remove("active");

            menuToggle.setAttribute("aria-expanded", "false");
            menuToggle.setAttribute("aria-label", "Open navigation menu");

            menuToggle.focus();

        }

    });

}


/* ========================================
   2. CURRENT YEAR
======================================== */

const currentYear = document.getElementById("currentYear");

if (currentYear) {

    currentYear.textContent = new Date().getFullYear();

}


/* ========================================
   3. ACTIVE NAVIGATION LINK
======================================== */

const sections = document.querySelectorAll("main section[id]");
const navigationLinks = document.querySelectorAll(".nav-menu a");

function updateActiveNavigation() {

    let currentSection = "";

    sections.forEach(section => {

        const sectionTop = section.offsetTop - 140;
        const sectionBottom = sectionTop + section.offsetHeight;

        if (
            window.scrollY >= sectionTop &&
            window.scrollY < sectionBottom
        ) {

            currentSection = section.getAttribute("id");

        }

    });


    navigationLinks.forEach(link => {

        link.classList.remove("active");

        if (link.getAttribute("href") === "#" + currentSection) {

            link.classList.add("active");

        }

    });

}

window.addEventListener("scroll", updateActiveNavigation);
window.addEventListener("load", updateActiveNavigation);


/* ========================================
   3B. HEADER SCROLL & HERO LEGACY YEAR
======================================== */

const siteHeader = document.querySelector(".header");

function updateHeaderScrollState() {

    if (!siteHeader) return;

    siteHeader.classList.toggle("scrolled", window.scrollY > 24);

}

window.addEventListener("scroll", updateHeaderScrollState, { passive: true });
window.addEventListener("load", updateHeaderScrollState);

const yearsActiveEl = document.getElementById("yearsActive");

if (yearsActiveEl) {

    const years = Math.max(1, new Date().getFullYear() - 2011);
    yearsActiveEl.textContent = `${years}+`;

}


/* ========================================
   3C. STATS COUNT-UP ANIMATION
======================================== */

const statsSection = document.querySelector(".stats-section");
const statNumbers = document.querySelectorAll(".stats-section .stat-item h2");

function animateStatValue(element) {

    const rawText = element.textContent.trim();
    const match = rawText.match(/^(\d+)(\+?)$/);

    if (!match) return;

    const target = parseInt(match[1], 10);
    const suffix = match[2] || "";
    const minDigits = match[1].length;
    const duration = 1200;
    const startValue = target > 1900 ? target - 40 : 0;
    const startTime = performance.now();

    function step(now) {

        const progress = Math.min((now - startTime) / duration, 1);
        const eased = 1 - Math.pow(1 - progress, 3);
        const current = Math.round(startValue + (target - startValue) * eased);

        element.textContent =
            String(current).padStart(minDigits, "0") + suffix;

        if (progress < 1) {

            requestAnimationFrame(step);

        }

    }

    requestAnimationFrame(step);

}

const prefersReducedMotion =
    window.matchMedia &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;

if (
    statsSection &&
    statNumbers.length &&
    "IntersectionObserver" in window &&
    !prefersReducedMotion
) {

    const statsObserver = new IntersectionObserver(
        (entries, observer) => {

            entries.forEach(entry => {

                if (entry.isIntersecting) {

                    statNumbers.forEach(animateStatValue);
                    observer.unobserve(entry.target);

                }

            });

        },
        { threshold: 0.35 }
    );

    statsObserver.observe(statsSection);

}


/* ========================================
   4. SCROLL REVEAL ANIMATION
======================================== */

const revealElements = document.querySelectorAll(
    ".about-content, .mvv-card, .activity-card, .activity-list-panel, .sport-category-card, .committee-card, .gallery-item, .contact-info, .contact-form, .social-qr-card"
);

if ("IntersectionObserver" in window) {

    document.documentElement.classList.add("js-reveal");

    const revealObserver = new IntersectionObserver(
        (entries, observer) => {

            entries.forEach(entry => {

                if (entry.isIntersecting) {

                    entry.target.classList.add("visible");

                    observer.unobserve(entry.target);

                }

            });

        },
        {
            threshold: 0.08
        }
    );


    revealElements.forEach(element => {

        element.classList.add("reveal");

        revealObserver.observe(element);

    });

} else {

    revealElements.forEach(element => {

        element.classList.add("visible");

    });

}


/* ========================================
   5. GALLERY LIGHTBOX
======================================== */

const galleryItems = document.querySelectorAll(".gallery-item");
const galleryImages = document.querySelectorAll(".gallery-item img");

const lightbox = document.getElementById("lightbox");
const lightboxImage = document.getElementById("lightboxImage");
const lightboxClose = document.getElementById("lightboxClose");
const lightboxPrev = document.getElementById("lightboxPrev");
const lightboxNext = document.getElementById("lightboxNext");
const lightboxCounter = document.getElementById("lightboxCounter");

let currentImageIndex = 0;
let lastFocusedElement = null;


function showGalleryImage(index) {

    if (!galleryImages.length) return;

    currentImageIndex =
        (index + galleryImages.length) % galleryImages.length;

    const selectedImage = galleryImages[currentImageIndex];

    lightboxImage.src = selectedImage.src;
    lightboxImage.alt = selectedImage.alt;

    lightboxCounter.textContent =
        `${currentImageIndex + 1} / ${galleryImages.length}`;

}


function openLightbox(index, triggerElement = null) {

    if (!lightbox) return;

    lastFocusedElement = triggerElement || document.activeElement;

    showGalleryImage(index);

    lightbox.classList.add("active");
    lightbox.setAttribute("aria-hidden", "false");

    document.body.classList.add("no-scroll");

    lightboxClose.focus();

}


function closeLightbox() {

    if (!lightbox) return;

    lightbox.classList.remove("active");
    lightbox.setAttribute("aria-hidden", "true");

    document.body.classList.remove("no-scroll");

    if (lastFocusedElement && typeof lastFocusedElement.focus === "function") {

        lastFocusedElement.focus();

    }

}


galleryItems.forEach((item, index) => {

    item.addEventListener("click", () => {

        openLightbox(index, item);

    });

});


if (lightboxClose) {

    lightboxClose.addEventListener("click", closeLightbox);

}


if (lightboxPrev) {

    lightboxPrev.addEventListener("click", () => {

        showGalleryImage(currentImageIndex - 1);

    });

}


if (lightboxNext) {

    lightboxNext.addEventListener("click", () => {

        showGalleryImage(currentImageIndex + 1);

    });

}


// Close lightbox by clicking outside the image

if (lightbox) {

    lightbox.addEventListener("click", event => {

        if (event.target === lightbox) {

            closeLightbox();

        }

    });

}


// Keyboard controls

document.addEventListener("keydown", event => {

    if (!lightbox || !lightbox.classList.contains("active")) {
        return;
    }

    if (event.key === "Escape") {

        closeLightbox();

    }

    if (event.key === "ArrowRight") {

        showGalleryImage(currentImageIndex + 1);

    }

    if (event.key === "ArrowLeft") {

        showGalleryImage(currentImageIndex - 1);

    }

});


/* ========================================
   6. CONTACT FORM
======================================== */

const CLUB_EMAIL = "thundertitans14@gmail.com";

const contactForm = document.getElementById("contactForm");
const formStatus = document.getElementById("formStatus");

function showFormStatus(message, type) {

    if (!formStatus) return;

    formStatus.textContent = message;
    formStatus.className = `form-status ${type}`;

}

if (contactForm) {

    contactForm.addEventListener("submit", event => {

        event.preventDefault();

        const name = document.getElementById("name").value.trim();
        const email = document.getElementById("email").value.trim();
        const subject = document.getElementById("subject").value.trim();
        const message = document.getElementById("message").value.trim();


        // Check required fields

        if (!name || !email || !subject || !message) {

            showFormStatus("Please fill in all fields.", "error");

            return;

        }


        // Validate email

        const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

        if (!emailPattern.test(email)) {

            showFormStatus("Please enter a valid email address.", "error");

            return;

        }


        // Check club email

        if (!CLUB_EMAIL || CLUB_EMAIL === "yourclubemail@example.com") {

            showFormStatus("Club email address is not configured yet.", "error");

            return;

        }


        // Prepare email content

        const mailSubject = encodeURIComponent(subject);

        const mailBody = encodeURIComponent(
            "Name: " + name +
            "\nEmail: " + email +
            "\n\nMessage:\n" + message
        );


        // Open email application

        showFormStatus(
            "Opening your email app to send the message...",
            "success"
        );

        window.location.href =
            `mailto:${CLUB_EMAIL}?subject=${mailSubject}&body=${mailBody}`;

    });

}


/* ========================================
   7. SPORT CATEGORIES & TEAMS VIEW
======================================== */

const SPORT_CATEGORIES = {
    cricket: {
        name: "Cricket",
        image: "assets/category-cricket.jpg",
        alt: "Thunder Titans Cricket ground and players",
        kicker: "CATEGORY 01 / THUNDER TITANS",
        subtitle: "Cricket Tournament • Ruposi Zatra, Silimpur, Tangail",
        teams: [
            {
                name: "Warriors Of Ruposi Zatra",
                logo: "assets/team-warriors.jpg",
                tag: "TEAM 01",
                styleClass: "team-warriors",
                description:
                    "Competing in Thunder Titans Cricket Tournament with discipline, teamwork and fighting spirit."
            },
            {
                name: "Tigers Of Ruposi Zatra",
                logo: "assets/team-tigers.jpg",
                tag: "TEAM 02",
                styleClass: "team-tigers",
                description:
                    "Competing in Thunder Titans Cricket Tournament with fearless energy, unity and sportsmanship."
            }
        ]
    },
    football: {
        name: "Football",
        image: "assets/category-football.jpg",
        alt: "Thunder Titans Football match on the field",
        kicker: "CATEGORY 02 / THUNDER TITANS",
        subtitle: "Senior Football • Junior Football • Mini-Bar Football Night Tournament",
        teams: [
            {
                name: "Warriors Of Ruposi Zatra",
                logo: "assets/team-warriors.jpg",
                tag: "TEAM 01",
                styleClass: "team-warriors",
                description:
                    "Representing Thunder Titans across Senior, Junior and Mini-Bar Night Football tournaments."
            },
            {
                name: "Tigers Of Ruposi Zatra",
                logo: "assets/team-tigers.jpg",
                tag: "TEAM 02",
                styleClass: "team-tigers",
                description:
                    "Representing Thunder Titans across Senior, Junior and Mini-Bar Night Football tournaments."
            }
        ]
    },
    volleyball: {
        name: "Volleyball",
        image: "assets/category-volleyball.jpg",
        alt: "Thunder Titans Volleyball players at the net",
        kicker: "CATEGORY 03 / THUNDER TITANS",
        subtitle: "Volleyball Tournament • Ruposi Zatra, Silimpur, Tangail",
        teams: [
            {
                name: "Warriors Of Ruposi Zatra",
                logo: "assets/team-warriors.jpg",
                tag: "TEAM 01",
                styleClass: "team-warriors",
                description:
                    "Competing in Thunder Titans Volleyball Tournament built on coordination and resilience."
            },
            {
                name: "Tigers Of Ruposi Zatra",
                logo: "assets/team-tigers.jpg",
                tag: "TEAM 02",
                styleClass: "team-tigers",
                description:
                    "Competing in Thunder Titans Volleyball Tournament built on speed, power and teamwork."
            }
        ]
    },
    badminton: {
        name: "Badminton",
        image: "assets/category-badminton.jpg",
        alt: "Thunder Titans night Badminton tournament match",
        kicker: "CATEGORY 04 / THUNDER TITANS",
        subtitle: "Senior Badminton • Junior Badminton • Women's Badminton Tournament",
        teams: [
            {
                name: "Warriors Of Ruposi Zatra",
                logo: "assets/team-warriors.jpg",
                tag: "TEAM 01",
                styleClass: "team-warriors",
                description:
                    "Competing across Senior, Junior and Women's Badminton tournaments with agility and focus."
            },
            {
                name: "Tigers Of Ruposi Zatra",
                logo: "assets/team-tigers.jpg",
                tag: "TEAM 02",
                styleClass: "team-tigers",
                description:
                    "Competing across Senior, Junior and Women's Badminton tournaments with speed and spirit."
            }
        ]
    }
};

const teamsSection = document.getElementById("teams");
const sportCategoriesView = document.getElementById("sportCategoriesView");
const sportDetailView = document.getElementById("sportDetailView");
const sportBackBtn = document.getElementById("sportBackBtn");
const sportDetailImage = document.getElementById("sportDetailImage");
const sportDetailKicker = document.getElementById("sportDetailKicker");
const sportDetailTitle = document.getElementById("sportDetailTitle");
const sportDetailSubtitle = document.getElementById("sportDetailSubtitle");
const sportTeamsGrid = document.getElementById("sportTeamsGrid");
const sportCategoryCards = document.querySelectorAll(".sport-category-card");
const sportTabButtons = document.querySelectorAll("[data-sport-tab]");

let lastSportCard = null;

function createTeamCard(team, sportName) {

    const card = document.createElement("article");
    card.className = `team-squad-card ${team.styleClass}`;

    const logoStage = document.createElement("div");
    logoStage.className = "team-logo-stage";

    const logoImg = document.createElement("img");
    logoImg.className = "team-logo-img";
    logoImg.src = team.logo;
    logoImg.alt = `${team.name} Logo`;
    logoImg.loading = "lazy";

    logoStage.appendChild(logoImg);

    const body = document.createElement("div");
    body.className = "team-squad-body";

    const headingWrap = document.createElement("div");

    const badgeRow = document.createElement("div");
    badgeRow.className = "team-badge-row";

    const slotTag = document.createElement("span");
    slotTag.className = "team-slot-tag";
    slotTag.textContent = team.tag;

    badgeRow.appendChild(slotTag);

    const teamTitle = document.createElement("h4");
    teamTitle.textContent = team.name;

    headingWrap.appendChild(badgeRow);
    headingWrap.appendChild(teamTitle);

    const desc = document.createElement("p");
    desc.className = "team-squad-desc";
    desc.textContent = team.description;

    const meta = document.createElement("div");
    meta.className = "team-squad-meta";

    const sportPill = document.createElement("span");
    sportPill.className = "team-meta-pill";
    sportPill.textContent = `Sport: ${sportName}`;

    const clubPill = document.createElement("span");
    clubPill.className = "team-meta-pill";
    clubPill.textContent = "Club: Thunder Titans";

    meta.appendChild(sportPill);
    meta.appendChild(clubPill);

    body.appendChild(headingWrap);
    body.appendChild(desc);
    body.appendChild(meta);

    card.appendChild(logoStage);
    card.appendChild(body);

    return card;

}

function openSportCategory(sportKey, triggerElement = null) {

    const sport = SPORT_CATEGORIES[sportKey];

    if (!sport || !sportCategoriesView || !sportDetailView || !sportTeamsGrid) {
        return;
    }

    if (triggerElement) {
        lastSportCard = triggerElement;
    }

    if (sportDetailImage) {
        sportDetailImage.src = sport.image;
        sportDetailImage.alt = sport.alt;
    }
    sportDetailKicker.textContent = sport.kicker;
    sportDetailTitle.textContent = sport.name;
    sportDetailSubtitle.textContent = sport.subtitle;

    sportTeamsGrid.innerHTML = "";
    sport.teams.forEach(team => {
        sportTeamsGrid.appendChild(createTeamCard(team, sport.name));
    });

    sportTabButtons.forEach(tab => {
        const isActive = tab.getAttribute("data-sport-tab") === sportKey;
        tab.classList.toggle("active", isActive);
        tab.setAttribute("aria-selected", isActive ? "true" : "false");
    });

    sportCategoriesView.hidden = true;
    sportDetailView.hidden = false;

    if (teamsSection) {
        teamsSection.scrollIntoView({ behavior: "smooth", block: "start" });
    }

    if (sportBackBtn && triggerElement) {
        sportBackBtn.focus({ preventScroll: true });
    }

}

function showAllSportCategories() {

    if (!sportCategoriesView || !sportDetailView) return;

    sportDetailView.hidden = true;
    sportCategoriesView.hidden = false;

    if (lastSportCard && typeof lastSportCard.focus === "function") {
        lastSportCard.focus({ preventScroll: true });
    }

}

sportCategoryCards.forEach(card => {

    card.addEventListener("click", () => {
        const sportKey = card.getAttribute("data-sport");
        openSportCategory(sportKey, card);
    });

});

sportTabButtons.forEach(tab => {

    tab.addEventListener("click", () => {
        const sportKey = tab.getAttribute("data-sport-tab");
        openSportCategory(sportKey);
    });

});

if (sportBackBtn) {

    sportBackBtn.addEventListener("click", showAllSportCategories);

}
