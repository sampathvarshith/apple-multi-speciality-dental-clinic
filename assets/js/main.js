(function () {
  "use strict";

  const CFG = window.CLINIC_CONFIG || {};

  /* ------------------------------------------------------------------------
     1. Mobile Navigation
     ------------------------------------------------------------------------ */
  const navToggle = document.querySelector("[data-nav-toggle]");
  const siteNav = document.querySelector("[data-site-nav]");

  if (navToggle && siteNav) {
    navToggle.addEventListener("click", () => {
      const expanded = navToggle.getAttribute("aria-expanded") === "true";
      navToggle.setAttribute("aria-expanded", String(!expanded));
      siteNav.classList.toggle("is-open", !expanded);
    });

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && siteNav.classList.contains("is-open")) {
        navToggle.setAttribute("aria-expanded", "false");
        siteNav.classList.remove("is-open");
        navToggle.focus();
      }
    });
  }

  /* ------------------------------------------------------------------------
     2. Gentle Scroll Animations
     ------------------------------------------------------------------------ */
  const revealEls = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window && revealEls.length) {
    const observer = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            obs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12 }
    );
    revealEls.forEach((el) => observer.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add("is-visible"));
  }

  /* ------------------------------------------------------------------------
     3. FAQ Accordion
     ------------------------------------------------------------------------ */
  const faqTriggers = document.querySelectorAll(".faq-trigger");
  faqTriggers.forEach((trigger) => {
    trigger.addEventListener("click", () => {
      const isOpen = trigger.getAttribute("aria-expanded") === "true";
      const panelId = trigger.getAttribute("aria-controls");
      const panel = panelId ? document.getElementById(panelId) : null;

      trigger.setAttribute("aria-expanded", String(!isOpen));
      if (panel) {
        panel.hidden = isOpen;
      }
    });
  });

  /* ------------------------------------------------------------------------
     4. Reviews Carousel
     ------------------------------------------------------------------------ */
  const reviewTrack = document.querySelector("[data-reviews-track]");
  const reviewPrev = document.querySelector("[data-review-prev]");
  const reviewNext = document.querySelector("[data-review-next]");

  if (reviewTrack && reviewPrev && reviewNext) {
    const cards = Array.from(reviewTrack.children);
    let startIndex = 0;

    function updateReviewFocus() {
      cards.forEach((card, idx) => {
        card.style.order = String((idx - startIndex + cards.length) % cards.length);
      });
    }

    reviewPrev.addEventListener("click", () => {
      startIndex = (startIndex - 1 + cards.length) % cards.length;
      updateReviewFocus();
    });

    reviewNext.addEventListener("click", () => {
      startIndex = (startIndex + 1) % cards.length;
      updateReviewFocus();
    });
  }

  /* ------------------------------------------------------------------------
     5. Gallery Lightbox
     ------------------------------------------------------------------------ */
  const lightbox = document.getElementById("gallery-lightbox");
  const galleryTriggers = Array.from(document.querySelectorAll("[data-lightbox-src]"));

  if (lightbox && galleryTriggers.length) {
    const lbImg = lightbox.querySelector(".lightbox__img");
    const lbCaption = lightbox.querySelector(".lightbox__caption");
    const lbClose = lightbox.querySelector("[data-lightbox-close]");
    const lbPrev = lightbox.querySelector("[data-lightbox-prev]");
    const lbNext = lightbox.querySelector("[data-lightbox-next]");
    let currentIdx = 0;

    function showLightbox(idx) {
      currentIdx = (idx + galleryTriggers.length) % galleryTriggers.length;
      const item = galleryTriggers[currentIdx];
      lbImg.src = item.getAttribute("data-lightbox-src");
      lbImg.alt = item.getAttribute("data-lightbox-alt") || "Representative dental clinic image";
      lbCaption.textContent = item.getAttribute("data-lightbox-caption") || "Representative image";
      lightbox.classList.add("is-open");
      lightbox.setAttribute("aria-hidden", "false");
      if (lbClose) lbClose.focus();
    }

    function closeLightbox() {
      lightbox.classList.remove("is-open");
      lightbox.setAttribute("aria-hidden", "true");
    }

    galleryTriggers.forEach((btn, idx) => {
      btn.addEventListener("click", () => showLightbox(idx));
    });

    if (lbClose) lbClose.addEventListener("click", closeLightbox);
    if (lbPrev) lbPrev.addEventListener("click", () => showLightbox(currentIdx - 1));
    if (lbNext) lbNext.addEventListener("click", () => showLightbox(currentIdx + 1));

    lightbox.addEventListener("click", (e) => {
      if (e.target === lightbox) closeLightbox();
    });

    document.addEventListener("keydown", (e) => {
      if (!lightbox.classList.contains("is-open")) return;
      if (e.key === "Escape") closeLightbox();
      if (e.key === "ArrowLeft") showLightbox(currentIdx - 1);
      if (e.key === "ArrowRight") showLightbox(currentIdx + 1);
    });
  }

  /* ------------------------------------------------------------------------
     6. Multi-Step Booking Widget
     ------------------------------------------------------------------------ */
  const bookingRoot = document.getElementById("booking-widget");
  if (!bookingRoot) return;

  const panels = Array.from(bookingRoot.querySelectorAll("[data-step-panel]"));
  const stepPills = Array.from(bookingRoot.querySelectorAll("[data-step-pill]"));

  const treatmentSelect = document.getElementById("booking-treatment");
  const doctorSelect = document.getElementById("booking-doctor");
  const dateInput = document.getElementById("booking-date");
  const morningSlotsEl = document.getElementById("slots-morning");
  const eveningSlotsEl = document.getElementById("slots-evening");
  const selectedSlotInput = document.getElementById("booking-slot");
  const nameInput = document.getElementById("patient-name");
  const mobileInput = document.getElementById("patient-mobile");
  const ageInput = document.getElementById("patient-age");
  const noteInput = document.getElementById("patient-note");
  const consentInput = document.getElementById("booking-consent");

  const reviewList = document.getElementById("booking-review-list");
  const finalSummaryList = document.getElementById("booking-final-summary");
  const bookingRefEl = document.getElementById("booking-ref-display");
  const waClinicBtn = document.getElementById("wa-clinic-btn");
  const waPatientBtn = document.getElementById("wa-patient-btn");
  const addCalendarBtn = document.getElementById("add-calendar-btn");
  const newRequestBtn = document.getElementById("booking-reset-btn");

  let currentStep = 1;
  let lastGeneratedBooking = null;

  function pad2(n) {
    return String(n).padStart(2, "0");
  }

  function getTodayLocalISO() {
    const now = new Date();
    return `${now.getFullYear()}-${pad2(now.getMonth() + 1)}-${pad2(now.getDate())}`;
  }

  function setDateConstraints() {
    if (!dateInput) return;
    const todayISO = getTodayLocalISO();
    dateInput.min = todayISO;
    if (!dateInput.value || dateInput.value < todayISO) {
      dateInput.value = todayISO;
    }
  }

  function formatTimeLabel(hour, minute) {
    const suffix = hour >= 12 ? "PM" : "AM";
    const h12 = hour % 12 === 0 ? 12 : hour % 12;
    return `${h12}:${pad2(minute)} ${suffix}`;
  }

  function generateSlotsForWindow(startHour, endHour, intervalMinutes) {
    const slots = [];
    for (let h = startHour; h <= endHour; h++) {
      for (let m = 0; m < 60; m += intervalMinutes) {
        if (h === endHour && m > 0) break;
        slots.push({
          value: `${pad2(h)}:${pad2(m)}`,
          label: formatTimeLabel(h, m),
          minutesFromMidnight: h * 60 + m
        });
      }
    }
    return slots;
  }

  function renderTimeSlots() {
    if (!morningSlotsEl || !eveningSlotsEl || !dateInput) return;

    const selectedDate = dateInput.value;
    const todayISO = getTodayLocalISO();
    const now = new Date();
    const nowMinutes = now.getHours() * 60 + now.getMinutes();
    const isToday = selectedDate === todayISO;

    const windows = CFG.sampleSlotWindows || [
      { label: "Morning", startHour: 10, endHour: 13 },
      { label: "Evening", startHour: 16, endHour: 20 }
    ];
    const interval = CFG.slotIntervalMinutes || 30;

    const targets = [morningSlotsEl, eveningSlotsEl];
    let stillValidSelection = false;

    windows.forEach((win, idx) => {
      const container = targets[idx];
      if (!container) return;
      container.innerHTML = "";
      const slots = generateSlotsForWindow(win.startHour, win.endHour, interval);

      slots.forEach((slot) => {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "slot-btn";
        btn.textContent = slot.label;
        btn.dataset.slotValue = slot.value;
        btn.dataset.slotLabel = slot.label;

        const isPast = (selectedDate < todayISO) || (isToday && slot.minutesFromMidnight <= nowMinutes);
        if (isPast) {
          btn.disabled = true;
          btn.title = "Past time slot";
        } else if (selectedSlotInput.value === slot.value) {
          btn.classList.add("is-selected");
          stillValidSelection = true;
        }

        btn.addEventListener("click", () => {
          bookingRoot.querySelectorAll(".slot-btn").forEach((b) => b.classList.remove("is-selected"));
          btn.classList.add("is-selected");
          selectedSlotInput.value = slot.value;
          selectedSlotInput.dataset.label = slot.label;
          showStepError(2, "");
        });

        container.appendChild(btn);
      });
    });

    if (!stillValidSelection) {
      selectedSlotInput.value = "";
      selectedSlotInput.dataset.label = "";
    }
  }

  function showStepError(step, message) {
    const errEl = bookingRoot.querySelector(`[data-step-error="${step}"]`);
    if (errEl) errEl.textContent = message || "";
  }

  function goToStep(step) {
    currentStep = step;
    panels.forEach((panel) => {
      const pStep = Number(panel.getAttribute("data-step-panel"));
      panel.classList.toggle("is-active", pStep === step);
    });
    stepPills.forEach((pill) => {
      const sStep = Number(pill.getAttribute("data-step-pill"));
      pill.classList.toggle("is-active", sStep === step);
      pill.classList.toggle("is-done", sStep < step);
    });

    if (step === 4) {
      populateReview();
    }
  }

  function getFormData() {
    return {
      treatment: treatmentSelect.value,
      doctor: doctorSelect.value,
      date: dateInput.value,
      slotValue: selectedSlotInput.value,
      slotLabel: selectedSlotInput.dataset.label || selectedSlotInput.value,
      name: nameInput.value.trim(),
      mobile: mobileInput.value.replace(/\D/g, ""),
      age: ageInput.value.trim(),
      note: noteInput.value.trim() || "None"
    };
  }

  function buildSummaryRows(data, bookingRef, statusText) {
    const rows = [];
    if (bookingRef) rows.push(["Booking Reference", bookingRef]);
    if (statusText) rows.push(["Status", statusText]);
    rows.push(
      ["Clinic", CFG.name || "Apple Multi Speciality Dental Clinic"],
      ["Treatment", data.treatment],
      ["Preferred Doctor", data.doctor],
      ["Preferred Date", data.date],
      ["Preferred Time (to confirm)", data.slotLabel],
      ["Patient Name", data.name],
      ["Mobile", `+91 ${data.mobile}`],
      ["Age", data.age],
      ["Note", data.note]
    );
    return rows;
  }

  function renderDlRows(dlElement, rows) {
    if (!dlElement) return;
    dlElement.innerHTML = "";
    rows.forEach(([label, value]) => {
      const wrapper = document.createElement("div");
      const dt = document.createElement("dt");
      dt.textContent = label;
      const dd = document.createElement("dd");
      dd.textContent = value;
      wrapper.appendChild(dt);
      wrapper.appendChild(dd);
      dlElement.appendChild(wrapper);
    });
  }

  function populateReview() {
    const data = getFormData();
    renderDlRows(reviewList, buildSummaryRows(data));
  }

  function validateStep(step) {
    showStepError(step, "");
    const data = getFormData();
    const todayISO = getTodayLocalISO();

    if (step === 1) {
      if (!data.treatment) {
        showStepError(1, "Please select a treatment.");
        return false;
      }
      return true;
    }

    if (step === 2) {
      if (!data.date || data.date < todayISO) {
        showStepError(2, "Please choose today or a future date.");
        return false;
      }
      if (!data.slotValue) {
        showStepError(2, "Please select an available time slot.");
        return false;
      }
      // Re-verify slot is not in the past
      if (data.date === todayISO) {
        const [hh, mm] = data.slotValue.split(":").map(Number);
        const now = new Date();
        if (hh * 60 + mm <= now.getHours() * 60 + now.getMinutes()) {
          showStepError(2, "That time slot has already passed. Please select a future slot.");
          renderTimeSlots();
          return false;
        }
      }
      return true;
    }

    if (step === 3) {
      if (data.name.length < 2) {
        showStepError(3, "Please enter the patient's full name.");
        nameInput.focus();
        return false;
      }
      if (!/^\d{10}$/.test(data.mobile)) {
        showStepError(3, "Please enter a valid 10-digit Indian mobile number.");
        mobileInput.focus();
        return false;
      }
      const ageNum = Number(data.age);
      if (!data.age || Number.isNaN(ageNum) || ageNum < 1 || ageNum > 120) {
        showStepError(3, "Please enter a valid age between 1 and 120.");
        ageInput.focus();
        return false;
      }
      if (!consentInput.checked) {
        showStepError(3, "Please tick the consent checkbox to prepare your request summary.");
        consentInput.focus();
        return false;
      }
      return true;
    }

    return true;
  }

  function createBookingReference() {
    const now = new Date();
    const datePart = `${now.getFullYear()}${pad2(now.getMonth() + 1)}${pad2(now.getDate())}`;
    const randPart = Math.random().toString(36).substring(2, 6).toUpperCase();
    return `APPL-${datePart}-${randPart}`;
  }

  function buildWhatsAppText(data, bookingRef) {
    return [
      `Appointment Request - ${CFG.name || "Apple Multi Speciality Dental Clinic"}`,
      `Reference: ${bookingRef}`,
      `Status: Requested - waiting for clinic confirmation`,
      `Treatment: ${data.treatment}`,
      `Doctor: ${data.doctor}`,
      `Date: ${data.date}`,
      `Time Slot (to confirm): ${data.slotLabel}`,
      `Patient Name: ${data.name}`,
      `Mobile: +91 ${data.mobile}`,
      `Age: ${data.age}`,
      `Note: ${data.note}`
    ].join("\n");
  }

  function downloadICS(data, bookingRef) {
    const [year, month, day] = data.date.split("-").map(Number);
    const [hour, minute] = data.slotValue.split(":").map(Number);

    const start = new Date(year, month - 1, day, hour, minute, 0);
    const end = new Date(start.getTime() + (CFG.slotIntervalMinutes || 30) * 60000);

    function toICSDate(d) {
      return (
        d.getFullYear() +
        pad2(d.getMonth() + 1) +
        pad2(d.getDate()) +
        "T" +
        pad2(d.getHours()) +
        pad2(d.getMinutes()) +
        "00"
      );
    }

    const description = [
      `Reference: ${bookingRef}`,
      `Status: Requested - waiting for clinic confirmation`,
      `Treatment: ${data.treatment}`,
      `Doctor: ${data.doctor}`,
      `Patient: ${data.name} (+91 ${data.mobile})`,
      `Phone: ${CFG.phoneDisplay || "+91 89858 86906"}`
    ].join("\\n");

    const icsContent = [
      "BEGIN:VCALENDAR",
      "VERSION:2.0",
      "PRODID:-//Apple Dental Clinic//Sample Booking//EN",
      "BEGIN:VEVENT",
      `UID:${bookingRef}@appledental.sample`,
      `DTSTAMP:${toICSDate(new Date())}`,
      `DTSTART:${toICSDate(start)}`,
      `DTEND:${toICSDate(end)}`,
      `SUMMARY:Dental Appointment Request - ${data.treatment}`,
      `LOCATION:${CFG.address || "MVP Colony, Visakhapatnam"}`,
      `DESCRIPTION:${description}`,
      "END:VEVENT",
      "END:VCALENDAR"
    ].join("\r\n");

    const blob = new Blob([icsContent], { type: "text/calendar;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `${bookingRef}.ics`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  }

  // Step navigation buttons
  bookingRoot.querySelectorAll("[data-next-step]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const next = Number(btn.getAttribute("data-next-step"));
      if (validateStep(currentStep)) {
        goToStep(next);
      }
    });
  });

  bookingRoot.querySelectorAll("[data-prev-step]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const prev = Number(btn.getAttribute("data-prev-step"));
      goToStep(prev);
    });
  });

  const bookingForm = document.getElementById("booking-form");
  if (bookingForm) {
    bookingForm.addEventListener("submit", (e) => {
      e.preventDefault();
      if (!validateStep(1) || !validateStep(2) || !validateStep(3)) return;

      const data = getFormData();
      const bookingRef = createBookingReference();
      const statusText = "Requested - waiting for clinic confirmation";
      lastGeneratedBooking = { data, bookingRef };

      if (bookingRefEl) bookingRefEl.textContent = bookingRef;
      renderDlRows(finalSummaryList, buildSummaryRows(data, bookingRef, statusText));

      const encodedText = encodeURIComponent(buildWhatsAppText(data, bookingRef));
      const clinicWa = (CFG.whatsappNumber || "918985886906").replace(/\D/g, "");

      if (waClinicBtn) {
        waClinicBtn.href = `https://wa.me/${clinicWa}?text=${encodedText}`;
      }
      if (waPatientBtn) {
        waPatientBtn.href = `https://wa.me/91${data.mobile}?text=${encodedText}`;
      }

      goToStep(5);
    });
  }

  if (addCalendarBtn) {
    addCalendarBtn.addEventListener("click", () => {
      if (lastGeneratedBooking) {
        downloadICS(lastGeneratedBooking.data, lastGeneratedBooking.bookingRef);
      }
    });
  }

  if (newRequestBtn) {
    newRequestBtn.addEventListener("click", () => {
      if (bookingForm) bookingForm.reset();
      setDateConstraints();
      renderTimeSlots();
      goToStep(1);
    });
  }

  if (dateInput) {
    dateInput.addEventListener("change", () => {
      renderTimeSlots();
      showStepError(2, "");
    });
  }

  // Pre-select treatment from cards or URL query parameter (?treatment=...)
  function preselectTreatment(name) {
    if (!treatmentSelect || !name) return;
    const match = Array.from(treatmentSelect.options).find(
      (opt) => opt.value.toLowerCase() === name.toLowerCase()
    );
    if (match) {
      treatmentSelect.value = match.value;
    }
  }

  document.querySelectorAll("[data-book-treatment]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const treatment = btn.getAttribute("data-book-treatment");
      preselectTreatment(treatment);
      goToStep(1);
      const section = document.getElementById("booking");
      if (section) section.scrollIntoView({ behavior: "smooth" });
    });
  });

  const urlParams = new URLSearchParams(window.location.search);
  const queryTreatment = urlParams.get("treatment");
  if (queryTreatment) {
    preselectTreatment(queryTreatment);
  }

  // Initialize booking widget
  setDateConstraints();
  renderTimeSlots();
  goToStep(1);
})();
