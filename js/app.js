let tempPatientData = {};

// 1. SISTEM PENDAFTARAN PASIEN & CETAK TIKET ANTRIAN
function validateStep1() {
  const nama = document.getElementById("nama").value.trim();
  const nik = document.getElementById("nik").value.trim();
  const hp = document.getElementById("hp").value.trim();
  const jk = document.getElementById("jk").value;
  const alamat = document.getElementById("alamat").value.trim();

  if (!nama || !nik || !hp || !alamat) {
    alert("Mohon lengkapi seluruh formulir data pasien di Step 1!");
    return;
  }

  tempPatientData = { nama, nik, hp, jk, alamat };
  document.getElementById("step-1").classList.add("hidden");
  document.getElementById("step-2").classList.remove("hidden");
}

function backToStep1() {
  document.getElementById("step-2").classList.add("hidden");
  document.getElementById("step-1").classList.remove("hidden");
}

function handleLayananChange() {
  const layanan = document.getElementById("layanan").value;
  document
    .getElementById("jalur-dokter")
    .classList.toggle("hidden", layanan !== "dokter");
  document
    .getElementById("jalur-periksa")
    .classList.toggle("hidden", layanan === "dokter");
}

function savePendaftaran() {
  const layanan = document.getElementById("layanan").value;
  const patients = JSON.parse(localStorage.getItem("patients") || "[]");
  const now = new Date();

  const tahun = now.getFullYear();
  const bulan = String(now.getMonth() + 1).padStart(2, "0");
  const tgl = String(now.getDate()).padStart(2, "0");
  const tanggalFormat = `${tahun}-${bulan}-${tgl}`;

  let itemLab = "-";
  let dokter = "-";
  let jadwal = "-";

  if (layanan === "dokter") {
    dokter = document.getElementById("dokter").value;
    jadwal = document.getElementById("jadwal").value;
  } else {
    let checkedTests = [];
    document
      .querySelectorAll("#jalur-periksa input[type=checkbox]:checked")
      .forEach((cb) => {
        checkedTests.push(cb.value);
      });

    if (checkedTests.length === 0) {
      alert("Pilih minimal satu parameter pemeriksaan laboratorium!");
      return;
    }
    itemLab = checkedTests.join("; ");
  }

  const totalHariIni = patients.filter(
    (p) => p.tanggal === tanggalFormat,
  ).length;
  const noAntrian = totalHariIni + 1;

  const record = {
    reg: "CCL-" + now.getTime(),
    antrian: noAntrian,
    nama: tempPatientData.nama,
    nik: tempPatientData.nik,
    hp: tempPatientData.hp,
    jk: tempPatientData.jk,
    alamat: tempPatientData.alamat,
    layanan:
      layanan === "dokter" ? "Konsultasi Dokter + Lab" : "Pemeriksaan Langsung",
    dokter: dokter,
    jadwal: jadwal,
    pemeriksaan: itemLab,
    tanggal: tanggalFormat,
  };

  patients.push(record);
  localStorage.setItem("patients", JSON.stringify(patients));
  localStorage.setItem("current_ticket", JSON.stringify(record));
  location.href = "tiket.html";
}

function loadTiketPage() {
  const record = JSON.parse(localStorage.getItem("current_ticket"));

  // Jika pasien langsung tembak ke halaman tiket.html tanpa daftar dulu
  if (!record) {
    document.getElementById("ticket-content").innerHTML = `
      <div style="padding: 30px; text-align: center; color: #ef4444;">
        <h3>⚠️ Data Tiket Tidak Ditemukan</h3>
        <p>Silakan lakukan pendaftaran pasien terlebih dahulu pada halaman utama.</p>
      </div>
    `;
    return;
  }

  // Format tampilan tanggal agar cantik di struk cetak pasien
  const parts = record.tanggal.split("-");
  const tanggalDisplay =
    parts.length === 3 ? `${parts[2]}/${parts[1]}/${parts[0]}` : record.tanggal;

  document.getElementById("ticket-content").innerHTML = `
        <div class="ticket-header" style="display: flex; flex-direction: column; align-items: center; gap: 10px;">
            <div class="logo-wrapper">
                <img src="assets/logo_chilya.png" alt="🏥" class="logo-img" onerror="this.style.display='none'; this.nextElementSibling.style.display='block';">
                <svg style="display:none; width:40px; height:40px; fill:#0d9488;" viewBox="0 0 24 24"><path d="M19 3H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm-2 11h-4v4h-2v-4H7v-2h4V8h2v4h4v2z"/></svg>
            </div>
            <h3 style="margin: 0; font-size: 1.4rem; color: #0d9488; letter-spacing:1px;">TIKET ANTRIAN</h3>
            <p style="margin: 0; font-size: 0.9rem; color: #475569;">Chilya Clinical Lab</p>
        </div>
        <div class="ticket-queue">
            <span class="q-label">Nomor Antrian</span>
            <span class="q-number">${record.antrian}</span>
        </div>
        <div class="ticket-grid-details">
            <div><strong>No. Registrasi:</strong> ${record.reg}</div>
            <div><strong>Tanggal Daftar:</strong> ${tanggalDisplay}</div>
            <div><strong>Nama Pasien:</strong> ${record.nama}</div>
            <div><strong>NIK:</strong> ${record.nik}</div>
            <div><strong>Nomor HP:</strong> ${record.hp}</div>
            <div><strong>Jenis Kelamin:</strong> ${record.jk}</div>
            <div><strong>Jenis Layanan:</strong> ${record.layanan}</div>
            ${record.dokter !== "-" ? `<div><strong>Dokter / Jadwal:</strong> ${record.dokter} (${record.jadwal})</div>` : ""}
            <div><strong>Item Lab:</strong> ${record.pemeriksaan}</div>
        </div>
        <p class="ticket-footer">Silakan simpan atau cetak halaman ini sebagai bukti pendaftaran resmi.</p>
    `;
}

function cetakTiketPDF() {
  const element = document.getElementById("ticket-content");

  if (!element || element.innerHTML.trim() === "") {
    alert("Gagal mencetak: Data tiket belum dimuat sempurna!");
    return;
  }

  // Konfigurasi optimal untuk deployment di Vercel (Web Server HTTPS)
  const opt = {
    margin: [0.2, 0.2, 0.2, 0.2], // Margin tipis agar pas berbentuk kartu
    filename: `Tiket_Antrian_ChilyaLab_${Date.now()}.pdf`,
    image: { type: "jpeg", quality: 1.0 }, // Kualitas gambar maksimal
    html2canvas: {
      scale: 3, // Menaikkan skala ke 3 agar teks di PDF sangat tajam saat di-Vercel
      useCORS: true, // Mengaktifkan CORS agar logo aset gambar bisa termuat di PDF
      logging: false,
    },
    jsPDF: { unit: "in", format: "letter", orientation: "portrait" },
  };

  // Jalankan pengunduhan PDF murni secara native
  html2pdf().set(opt).from(element).save();
}

// 2. SISTEM OTENTIKASI & REKAPITULASI PANEL ADMIN
function loginAdmin() {
  const u = document.getElementById("u").value;
  const p = document.getElementById("p").value;
  if (u === "chilyalab" && p === "060120") {
    location.href = "dashboard.html";
  } else {
    alert("Username atau Password salah!");
  }
}

function initDashboard() {
  const now = new Date();
  const tahun = now.getFullYear();
  const bulan = String(now.getMonth() + 1).padStart(2, "0");
  const tgl = String(now.getDate()).padStart(2, "0");

  const today = `${tahun}-${bulan}-${tgl}`;
  const thisMonth = `${tahun}-${bulan}`;

  // Pasang default filter nilai tanggal di UI Admin
  if (document.getElementById("filter-date-input"))
    document.getElementById("filter-date-input").value = today;
  if (document.getElementById("filter-month-input"))
    document.getElementById("filter-month-input").value = thisMonth;

  switchAdminSection("dash");
}

function switchAdminSection(sectionId) {
  document
    .querySelectorAll(".admin-card")
    .forEach((card) => card.classList.add("hidden"));
  document
    .querySelectorAll(".btn-sidebar")
    .forEach((btn) => btn.classList.remove("active"));

  document.getElementById("sec-" + sectionId).classList.remove("hidden");
  const menuBtn = document.getElementById("menu-" + sectionId);
  if (menuBtn) menuBtn.classList.add("active");

  if (sectionId === "dash") calculateMetrics();
  if (sectionId === "pasien") loadMasterPasien();
  if (sectionId === "harian") renderRekapHarian();
  if (sectionId === "bulanan") renderRekapBulanan();
}

// FIX BUG: Perbaikan kalkulasi pencocokan string penanggalan lokal
function calculateMetrics() {
  const data = JSON.parse(localStorage.getItem("patients") || "[]");
  const now = new Date();
  const today = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
  const thisMonth = today.substring(0, 7);

  const hariIni = data.filter((p) => p.tanggal === today).length;
  const bulanIni = data.filter(
    (p) => p.tanggal && p.tanggal.startsWith(thisMonth),
  ).length;
  const dok = data.filter((p) =>
    p.layanan.includes("Konsultasi Dokter"),
  ).length;
  const lab = data.filter((p) => p.layanan === "Pemeriksaan Langsung").length;

  document.getElementById("stat-hari-ini").textContent = hariIni;
  document.getElementById("stat-bulan-ini").textContent = bulanIni;
  document.getElementById("stat-dok").textContent = dok;
  document.getElementById("stat-lab").textContent = lab;
}

function loadMasterPasien() {
  const data = JSON.parse(localStorage.getItem("patients") || "[]");
  renderPasienTable(data, "table-pasien-wrapper");
}

// FIX BUG: Memastikan pemanggilan data parameter ".pemeriksaan" dan ".tanggal" konsisten agar tidak muncul tulisan "undefined"
function renderPasienTable(data, targetWrapperId) {
  const wrapper = document.getElementById(targetWrapperId);
  if (!wrapper) return;

  if (data.length === 0) {
    wrapper.innerHTML =
      '<p style="padding:20px; color:#64748b; text-align:center;">Tidak ada data pasien yang terdaftar.</p>';
    return;
  }

  let html = `<div class="table-responsive"><table><thead><tr>
        <th>No. Reg</th><th>Nama</th><th>NIK</th><th>No. HP</th><th>Layanan</th><th>Item Lab</th><th>Tanggal</th><th>Aksi</th>
    </tr></thead><tbody>`;

  data
    .slice()
    .reverse()
    .forEach((p) => {
      // Konversi tampilan internal untuk visualisasi kolom tabel
      const dateParts = (p.tanggal || "").split("-");
      const dateShow =
        dateParts.length === 3
          ? `${dateParts[2]}/${dateParts[1]}/${dateParts[0]}`
          : "Baru";

      html += `<tr>
            <td><strong>${p.reg}</strong><br><small class="badge-antrian">Antrian: ${p.antrian || 1}</small></td>
            <td>${p.nama}</td>
            <td>${p.nik}</td>
            <td>${p.hp}</td>
            <td><small>${p.layanan}</small></td>
            <td><span style="font-size:0.85rem; color:#475569;">${p.pemeriksaan || "-"}</span></td>
            <td>${dateShow}</td>
            <td><button class="btn btn-danger btn-xs" onclick="hapusPasien('${p.reg}')">🗑️ Hapus</button></td>
        </tr>`;
    });

  html += "</tbody></table></div>";
  wrapper.innerHTML = html;
}

function searchPasienTable() {
  const keyword = document.getElementById("search-pasien").value.toLowerCase();
  const data = JSON.parse(localStorage.getItem("patients") || "[]");
  const filtered = data.filter(
    (p) => p.nama.toLowerCase().includes(keyword) || p.nik.includes(keyword),
  );
  renderPasienTable(filtered, "table-pasien-wrapper");
}

function hapusPasien(regId) {
  if (confirm(`Hapus data pasien dengan nomor registrasi ${regId}?`)) {
    let data = JSON.parse(localStorage.getItem("patients") || "[]");
    data = data.filter((p) => p.reg !== regId);
    localStorage.setItem("patients", JSON.stringify(data));

    // Refresh otomatis halaman rekap yang sedang aktif dibuka admin
    calculateMetrics();
    loadMasterPasien();
    renderRekapHarian();
    renderRekapBulanan();
  }
}

function renderRekapHarian() {
  const targetDate = document.getElementById("filter-date-input").value;
  const data = JSON.parse(localStorage.getItem("patients") || "[]");
  const filtered = data.filter((p) => p.tanggal === targetDate);
  renderPasienTable(filtered, "rekap-harian-wrapper");
}

function renderRekapBulanan() {
  const targetMonth = document.getElementById("filter-month-input").value;
  const data = JSON.parse(localStorage.getItem("patients") || "[]");
  const filtered = data.filter(
    (p) => p.tanggal && p.tanggal.startsWith(targetMonth),
  );
  renderPasienTable(filtered, "rekap-bulanan-wrapper");
}

// 3. ENGINE EKSPOR BERKAS EXCEL CSV (PENCEGAHAN OPEN BLANK WINDOW TAB)
function generateCSVString(dataset) {
  let csv =
    "\uFEFFNo Registrasi,No Antrian,Nama,NIK,No HP,Layanan,Item Lab,Tanggal\n";
  dataset.forEach((p) => {
    csv += `"${p.reg}","${p.antrian || 1}","${p.nama}","${p.nik}","${p.hp}","${p.layanan}","${p.pemeriksaan || "-"}","${p.tanggal}"\n`;
  });
  return csv;
}

function downloadCSVFile(csvContent, filename) {
  const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
  const link = document.createElement("a");

  link.href = URL.createObjectURL(blob);
  link.setAttribute("download", filename);
  document.body.appendChild(link);

  link.click(); // Trigger download otomatis ke folder unduhan komputer
  document.body.removeChild(link);
}

function csvExportGlobal() {
  const data = JSON.parse(localStorage.getItem("patients") || "[]");
  if (data.length === 0)
    return alert("Gagal Ekspor: Database rekap data pasien masih kosong!");
  downloadCSVFile(generateCSVString(data), "Rekap_Total_Pasien_ChilyaLab.csv");
}

function exportCSVHarian() {
  const targetDate = document.getElementById("filter-date-input").value;
  const data = JSON.parse(localStorage.getItem("patients") || "[]");
  const filtered = data.filter((p) => p.tanggal === targetDate);
  if (filtered.length === 0)
    return alert("Tidak ada rekap data pasien pada tanggal yang dipilih!");
  downloadCSVFile(
    generateCSVString(filtered),
    `Rekap_Harian_${targetDate}.csv`,
  );
}

function exportCSVBulanan() {
  const targetMonth = document.getElementById("filter-month-input").value;
  const data = JSON.parse(localStorage.getItem("patients") || "[]");
  const filtered = data.filter(
    (p) => p.tanggal && p.tanggal.startsWith(targetMonth),
  );
  if (filtered.length === 0)
    return alert("Tidak ada rekap data pasien pada bulan yang dipilih!");
  downloadCSVFile(
    generateCSVString(filtered),
    `Rekap_Bulanan_${targetMonth}.csv`,
  );
}
