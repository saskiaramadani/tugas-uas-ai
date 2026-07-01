/**
 * ScholarSim - Scholarship Eligibility Simulator Core Logic
 * Handles user inputs, validations, currency formatting, and conditional checking.
 */

// Rules Configuration
const IPK_MIN = 3.00;
const PENDAPATAN_MAX = 4000000;

// DOM Elements
const ipkInput = document.getElementById('ipk-input');
const pendapatanInput = document.getElementById('pendapatan-input');
const btnCek = document.getElementById('btn-cek');
const resultSection = document.getElementById('result-section');
const resultCard = document.getElementById('result-card');
const resultIconWrapper = document.getElementById('result-icon-wrapper');
const resultTitle = document.getElementById('result-title');
const hasilKeputusan = document.getElementById('hasil-keputusan');
const pendapatanFormatted = document.getElementById('pendapatan-formatted');
const cardContainer = document.querySelector('.simulator-card');

// Helper function to format numbers as Indonesian Rupiah
function formatRupiah(value) {
  if (!value || isNaN(value)) {
    return 'Rp 0';
  }
  
  // Format to standard Indonesian Currency
  const formatter = new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0
  });
  
  return formatter.format(value);
}

// Live formatting of parent income as user types
pendapatanInput.addEventListener('input', (e) => {
  const value = parseFloat(e.target.value);
  if (e.target.value === '') {
    pendapatanFormatted.textContent = 'Format Rupiah: Rp 0';
  } else {
    pendapatanFormatted.textContent = `Format Rupiah: ${formatRupiah(value)}`;
  }
});

// Reset visual indicators for invalid input
function clearInputValidationStyles() {
  ipkInput.closest('.input-wrapper').style.borderColor = '';
  pendapatanInput.closest('.input-wrapper').style.borderColor = '';
  cardContainer.classList.remove('validation-shake');
}

// Show validation errors with feedback animation
function triggerValidationError(inputElement) {
  inputElement.closest('.input-wrapper').style.borderColor = 'var(--error)';
  inputElement.focus();
  
  // Trigger card shaking
  cardContainer.classList.remove('validation-shake');
  void cardContainer.offsetWidth; // Force reflow to restart animation
  cardContainer.classList.add('validation-shake');
}

// Run main eligibility verification
function checkEligibility() {
  clearInputValidationStyles();
  
  const ipkValueRaw = ipkInput.value.trim();
  const pendapatanValueRaw = pendapatanInput.value.trim();
  
  // 1. Validasi Input IPK
  if (ipkValueRaw === '') {
    triggerValidationError(ipkInput);
    return;
  }
  
  const ipk = parseFloat(ipkValueRaw);
  if (isNaN(ipk) || ipk < 0 || ipk > 4.0) {
    alert('Harap masukkan nilai IPK yang valid (0.00 hingga 4.00)');
    triggerValidationError(ipkInput);
    return;
  }
  
  // 2. Validasi Input Pendapatan Orang Tua
  if (pendapatanValueRaw === '') {
    triggerValidationError(pendapatanInput);
    return;
  }
  
  const pendapatan = parseFloat(pendapatanValueRaw);
  if (isNaN(pendapatan) || pendapatan < 0) {
    alert('Harap masukkan nominal pendapatan orang tua yang valid (minimal 0)');
    triggerValidationError(pendapatanInput);
    return;
  }
  
  // 3. Algoritma Kondisional (If-Else)
  // Menghitung status berdasarkan kriteria beasiswa
  let isEligible = false;
  
  if (ipk >= IPK_MIN && pendapatan <= PENDAPATAN_MAX) {
    isEligible = true;
  }
  
  // 4. Tampilkan Hasil dan Atur Style Dinamis
  showResult(isEligible, ipk, pendapatan);
}

// Telegram link — ganti dengan link group/channel Telegram yang sesuai
const TELEGRAM_LINK = 'https://t.me/beasiswapintar_bot'; // <-- Ganti dengan link Telegram Anda

// Render dynamic results
function showResult(isEligible, ipk, pendapatan) {
  // Reset classes dan hapus animasi lama
  resultCard.className = 'result-card';
  
  // Tampilkan result section
  resultSection.classList.remove('hidden');
  
  // Scroll ke hasil
  setTimeout(() => {
    resultSection.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }, 150);

  if (isEligible) {
    // Tambah styling hijau (success)
    resultCard.classList.add('success');
    
    // Icon centang
    resultIconWrapper.innerHTML = '<i class="fa-solid fa-circle-check" id="result-icon"></i>';
    
    // Judul dan konten dengan tombol Telegram
    resultTitle.textContent = 'Rekomendasi Kelayakan';
    hasilKeputusan.innerHTML = `
      <p class="main-decision-text">✅ Selamat! Anda Layak Mendaftar Beasiswa!</p>
      <div class="decision-details">
        IPK Anda <strong>${ipk.toFixed(2)}</strong> dan pendapatan orang tua <strong>${formatRupiah(pendapatan)}</strong> memenuhi seluruh syarat beasiswa.
      </div>
      <button class="btn-telegram" id="btn-telegram" onclick="showWelcomeOverlay()">
        <i class="fa-brands fa-telegram"></i>
        <span>Daftar Sekarang via Telegram</span>
        <i class="fa-solid fa-arrow-up-right-from-square" style="font-size:0.8rem;"></i>
      </button>
    `;

    // Auto-redirect setelah 3 detik dengan countdown
    let countdown = 3;
    const countdownEl = document.createElement('div');
    countdownEl.id = 'redirect-countdown';
    countdownEl.className = 'redirect-countdown';
    countdownEl.textContent = `Otomatis membuka Telegram dalam ${countdown} detik...`;
    hasilKeputusan.appendChild(countdownEl);

    const timer = setInterval(() => {
      countdown--;
      if (countdown > 0) {
        countdownEl.textContent = `Otomatis membuka Telegram dalam ${countdown} detik...`;
      } else {
        clearInterval(timer);
        showWelcomeOverlay();
      }
    }, 1000);

  } else {
    // Tambah styling merah (error)
    resultCard.classList.add('error');
    
    // Icon silang
    resultIconWrapper.innerHTML = '<i class="fa-solid fa-circle-xmark" id="result-icon"></i>';
    
    // Judul dan konten alasan tidak lolos
    resultTitle.textContent = 'Rekomendasi Kelayakan';
    
    let alasan = '';
    if (ipk < IPK_MIN && pendapatan > PENDAPATAN_MAX) {
      alasan = `IPK Anda (<strong>${ipk.toFixed(2)}</strong>) di bawah minimal <strong>${IPK_MIN.toFixed(2)}</strong> DAN pendapatan (<strong>${formatRupiah(pendapatan)}</strong>) melebihi batas maksimal <strong>${formatRupiah(PENDAPATAN_MAX)}</strong>.`;
    } else if (ipk < IPK_MIN) {
      alasan = `IPK Anda (<strong>${ipk.toFixed(2)}</strong>) masih di bawah syarat minimal <strong>${IPK_MIN.toFixed(2)}</strong>. Tingkatkan prestasi akademik Anda!`;
    } else if (pendapatan > PENDAPATAN_MAX) {
      alasan = `Pendapatan orang tua (<strong>${formatRupiah(pendapatan)}</strong>) melebihi batas maksimal <strong>${formatRupiah(PENDAPATAN_MAX)}</strong>.`;
    }

    hasilKeputusan.innerHTML = `
      <p class="main-decision-text">❌ Anda Belum Memenuhi Syarat Beasiswa.</p>
      <div class="decision-details">
        ${alasan}
      </div>
    `;
  }
}

// Event Listeners
btnCek.addEventListener('click', checkEligibility);

// Support Enter key submission within the inputs
ipkInput.addEventListener('keydown', (e) => {
  if (e.key === 'Enter') {
    e.preventDefault();
    checkEligibility();
  }
});

pendapatanInput.addEventListener('keydown', (e) => {
  if (e.key === 'Enter') {
    e.preventDefault();
    checkEligibility();
  }
});

// ============================================================
// WELCOME OVERLAY — tampil sebelum redirect ke Telegram
// ============================================================
function showWelcomeOverlay() {
  // Cegah overlay muncul dua kali
  if (document.getElementById('welcome-overlay')) return;

  // Buat elemen overlay
  const overlay = document.createElement('div');
  overlay.id = 'welcome-overlay';
  overlay.className = 'welcome-overlay';

  overlay.innerHTML = `
    <div class="welcome-box">
      <!-- Ikon bintang dekorasi -->
      <div class="welcome-stars">
        <span class="star s1">⭐</span>
        <span class="star s2">🌟</span>
        <span class="star s3">✨</span>
        <span class="star s4">⭐</span>
        <span class="star s5">🌟</span>
      </div>

      <!-- Logo Telegram animasi -->
      <div class="welcome-telegram-icon">
        <i class="fa-brands fa-telegram"></i>
      </div>

      <!-- Teks sambutan -->
      <h2 class="welcome-title">Selamat Datang! 🎉</h2>
      <p class="welcome-subtitle">di <strong>Beasiswa Pintar Bot</strong></p>
      <p class="welcome-desc">
        Anda telah terbukti <span class="welcome-highlight">layak mendaftar beasiswa</span>.<br>
        Kami mengarahkan Anda ke Telegram sekarang...
      </p>

      <!-- Progress bar -->
      <div class="welcome-progress-track">
        <div class="welcome-progress-bar" id="welcome-progress-bar"></div>
      </div>
      <p class="welcome-redirect-note">Membuka Telegram dalam <span id="overlay-countdown">2</span> detik</p>

      <!-- Tombol manual jika pop-up diblokir -->
      <a href="${TELEGRAM_LINK}" target="_blank" rel="noopener noreferrer" class="btn-telegram-overlay" onclick="closeOverlay()">
        <i class="fa-brands fa-telegram"></i> Buka Telegram Sekarang
      </a>
    </div>
  `;

  document.body.appendChild(overlay);

  // Paksa reflow agar animasi entrance jalan
  void overlay.offsetWidth;
  overlay.classList.add('overlay-visible');

  // Animasi progress bar
  const progressBar = document.getElementById('welcome-progress-bar');
  if (progressBar) {
    progressBar.style.width = '100%';
  }

  // Countdown dan redirect
  let sec = 2;
  const secEl = document.getElementById('overlay-countdown');
  const countdownTimer = setInterval(() => {
    sec--;
    if (secEl) secEl.textContent = sec;
    if (sec <= 0) {
      clearInterval(countdownTimer);
      window.open(TELEGRAM_LINK, '_blank', 'noopener,noreferrer');
      setTimeout(closeOverlay, 800);
    }
  }, 1000);

  // Tutup overlay jika klik area luar
  overlay.addEventListener('click', (e) => {
    if (e.target === overlay) closeOverlay();
  });
}

function closeOverlay() {
  const overlay = document.getElementById('welcome-overlay');
  if (overlay) {
    overlay.classList.remove('overlay-visible');
    overlay.classList.add('overlay-exit');
    setTimeout(() => overlay.remove(), 400);
  }
}
