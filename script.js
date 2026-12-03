  /* ===== Data paket ===== */
const packages = {
  bali:   { name: "Bali Escape", price: 2450000 },
  bromo:  { name: "Bromo Sunrise Trip", price: 1350000 },
  raja:   { name: "Raja Ampat Discovery", price: 4750000 },
  labuan: { name: "Labuan Bajo Explorer", price: 3950000 }
};

const rupiah = n => "Rp" + n.toLocaleString("id-ID");
const $ = id => document.getElementById(id);
const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

/* ===== Tanggal lokal ===== */
function todayLocal() {
  const d = new Date();
  const pad = n => String(n).padStart(2, "0");
  return d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate());
}

/* ===== Toast ===== */
const toast = bootstrap.Toast.getOrCreateInstance($("appToast"), { delay: 4500 });

function notify(msg, isError = false) {
  $("toastMsg").textContent = msg;
  $("appToast").classList.toggle("error", isError);
  toast.show();
}

/* ===== Gambar cadangan ===== */
function fallbackImg(img) {
  if (!img.getAttribute("src")) return;

  if (img.dataset.local && !img.dataset.fell) {
    img.dataset.fell = "1";
    img.src = img.dataset.local;
  } else {
    img.style.visibility = "hidden";
  }
}

document.querySelectorAll("img").forEach(img => {
  img.addEventListener("error", () => fallbackImg(img));

  if (img.complete && img.naturalWidth === 0) {
    fallbackImg(img);
  }
});

/* ===== Navbar ===== */
const nav = $("mainNav");
const menu = $("navMenu");
const toTop = $("toTop");

function onScroll() {
  nav.classList.toggle("scrolled", window.scrollY > 40);
  toTop.classList.toggle("show", window.scrollY > 500);
}

window.addEventListener("scroll", onScroll, { passive: true });
onScroll();

toTop.addEventListener("click", () => {
  window.scrollTo({ top: 0, behavior: "smooth" });
});

menu.addEventListener("show.bs.collapse", () => nav.classList.add("menu-open"));
menu.addEventListener("hidden.bs.collapse", () => nav.classList.remove("menu-open"));

document.querySelectorAll("#navMenu a, #navMenu [data-bs-toggle='modal']").forEach(el =>
  el.addEventListener("click", () => bootstrap.Collapse.getInstance(menu)?.hide())
);

$("year").textContent = new Date().getFullYear();

/* ===== Animasi scroll ===== */
const revealTargets = document.querySelectorAll(
  ".card, .values li, .contact-form, .hero-stats li"
);

if (
  "IntersectionObserver" in window &&
  !window.matchMedia("(prefers-reduced-motion: reduce)").matches
) {
  const io = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add("in-view");
        io.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12 });

  revealTargets.forEach(el => {
    el.classList.add("reveal");
    io.observe(el);
  });
}

/* ===== Validasi ===== */
function setValidity(input, valid) {
  input.classList.toggle("is-invalid", !valid);
  input.classList.toggle("is-valid", valid);
  return valid;
}

const notEmpty = (el, min = 1) =>
  setValidity(el, el.value.trim().length >= min);

const validEmail = el =>
  setValidity(el, emailPattern.test(el.value.trim()));

function liveClear(form) {
  form.querySelectorAll(".form-control, .form-select").forEach(el => {
    const clear = () => el.classList.remove("is-invalid", "is-valid");
    el.addEventListener("input", clear);
    el.addEventListener("change", clear);
  });
}

function resetValidation(form) {
  form.querySelectorAll(".is-valid, .is-invalid").forEach(el =>
    el.classList.remove("is-valid", "is-invalid")
  );
}

function focusFirstInvalid(form) {
  form.querySelector(".is-invalid")?.focus();
}

/* ===== Function pindah halaman pembayaran ===== */
function pindahPembayaran(params) {
  window.location.href = "pembayaran.html?" + params.toString();
}

/* ===== Form booking ===== */
const bkDate = $("bkDate");
bkDate.min = todayLocal();

/* Hitung total otomatis */
function updateTotal() {
  const p = packages[$("bkPackage").value];
  const qty = parseInt($("bkPeople").value, 10);

  const ok = p && qty >= 1 && qty <= 20;

  $("bookTotal").textContent = ok
    ? rupiah(p.price * qty)
    : "Rp0";
}

$("bkPackage").addEventListener("change", updateTotal);
$("bkPeople").addEventListener("input", updateTotal);

/* Proses booking */
$("bookingForm").addEventListener("submit", e => {
  e.preventDefault();

  const form = e.target;
  const qty = parseInt($("bkPeople").value, 10);

  bkDate.min = todayLocal();

  const checks = [
    setValidity($("bkPackage"), $("bkPackage").value !== ""),
    notEmpty($("bkName"), 3),
    validEmail($("bkEmail")),
    setValidity(
      bkDate,
      bkDate.value !== "" && bkDate.value >= bkDate.min
    ),
    setValidity(
      $("bkPeople"),
      Number.isInteger(qty) && qty >= 1 && qty <= 20
    )
  ];

  if (checks.includes(false)) {
    notify("Data booking belum lengkap. Periksa kolom yang ditandai merah.", true);
    focusFirstInvalid(form);
    return;
  }

  /* Kirim data booking ke halaman pembayaran */
  const params = new URLSearchParams({
    paket: $("bkPackage").value,
    qty: qty,
    nama: $("bkName").value.trim(),
    email: $("bkEmail").value.trim(),
    tgl: bkDate.value
  });

  /* Pindah ke halaman baru */
  pindahPembayaran(params);
});

/* ===== Tombol pesan paket ===== */
let pilihPaket = null;

const bookingModal = bootstrap.Modal.getOrCreateInstance(
  $("modalBooking")
);

document.querySelectorAll(".btn-pesan").forEach(btn => {
  btn.addEventListener("click", () => {
    pilihPaket = btn.dataset.package;
  });
});

document.querySelectorAll(".modal:not(#modalBooking)").forEach(m =>
  m.addEventListener("hidden.bs.modal", () => {
    if (!pilihPaket) return;

    $("bkPackage").value = pilihPaket;
    pilihPaket = null;

    updateTotal();
    bookingModal.show();
  })
);

/* ===== Form kontak ===== */
$("contactForm").addEventListener("submit", e => {
  e.preventDefault();

  const form = e.target;

  const checks = [
    notEmpty($("ctName"), 3),
    validEmail($("ctEmail")),
    notEmpty($("ctSubject")),
    notEmpty($("ctMessage"), 10)
  ];

  if (checks.includes(false)) {
    notify("Pesan belum terkirim. Periksa kolom yang ditandai merah.", true);
    focusFirstInvalid(form);
    return;
  }

  notify("Pesan terkirim. Tim JelajahNusa akan membalas ke email Anda.");

  form.reset();
  resetValidation(form);
});

/* ===== Bersihkan validasi ===== */
liveClear($("bookingForm"));
liveClear($("contactForm"));

updateTotal();