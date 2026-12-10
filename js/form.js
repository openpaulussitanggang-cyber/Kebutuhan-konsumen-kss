document.addEventListener("DOMContentLoaded", () => {
  const form = document.getElementById("requestForm");
  const featureContainer = document.getElementById("featuresContainer");
  const addFeatureBtn = document.getElementById("addFeatureBtn");
  const message = document.getElementById("formMessage");

  if (!form || !featureContainer || !addFeatureBtn || !message) {
    console.error("Elemen formulir KSS belum lengkap.");
    return;
  }

  const maxFeatures = 20;
  const nomorWhatsApp = "6281270225788";
  const batasWaktuMs = 12000;

  function showMessage(text, type = "info") {
    message.textContent = text;
    message.dataset.type = type;
  }

  function addFeature() {
    if (featureContainer.children.length >= maxFeatures) {
      showMessage("Maksimal 20 fitur dalam satu permintaan.", "error");
      return;
    }

    const row = document.createElement("div");
    row.className = "feature-item";

    const name = document.createElement("input");
    name.name = "nama_fitur";
    name.placeholder = "Nama fitur";
    name.required = true;

    const description = document.createElement("textarea");
    description.name = "deskripsi_fitur";
    description.placeholder = "Deskripsi fitur (opsional)";

    const priority = document.createElement("select");
    priority.name = "prioritas";

    ["Wajib", "Penting", "Tambahan"].forEach((value) => {
      const option = document.createElement("option");
      option.value = value;
      option.textContent = value;
      priority.appendChild(option);
    });

    const removeBtn = document.createElement("button");
    removeBtn.type = "button";
    removeBtn.textContent = "Hapus fitur";

    removeBtn.addEventListener("click", () => {
      row.remove();
    });

    row.append(name, description, priority, removeBtn);
    featureContainer.appendChild(row);
  }

  addFeatureBtn.addEventListener("click", addFeature);

  // Supabase dimuat saat dibutuhkan. Jika gagal dimuat,
  // formulir tetap bisa dikirim lewat WhatsApp.
  async function ambilSupabase() {
    try {
      const modul = await import("./supabase.js");
      return modul.supabase;
    } catch (error) {
      console.error("Supabase gagal dimuat:", error);
      return null;
    }
  }

  async function simpanKeDatabase(p_data, p_features) {
    const supabase = await ambilSupabase();
    if (!supabase) throw new Error("Supabase tidak tersedia.");

    const panggilan = supabase.rpc("kirim_permintaan_kss", {
      p_data,
      p_features
    });

    const batasWaktu = new Promise((_, tolak) => {
      setTimeout(() => tolak(new Error("Waktu tunggu habis.")), batasWaktuMs);
    });

    const { data, error } = await Promise.race([panggilan, batasWaktu]);

    if (error) throw error;

    if (!data || data.success !== true) {
      throw new Error("Permintaan belum berhasil disimpan.");
    }

    return data.nomor_permintaan;
  }

  function buatPesanWhatsApp(p_data, p_features, nomorPermintaan) {
    const isi = (nilai) => nilai || "-";

    const baris = ["*PERMINTAAN APLIKASI - KSS*"];

    if (nomorPermintaan) {
      baris.push("Nomor permintaan: " + nomorPermintaan);
    }

    baris.push(
      "",
      "*1. Data Konsumen*",
      "Nama: " + isi(p_data.nama_konsumen),
      "Sekolah/Usaha/Instansi: " + isi(p_data.instansi),
      "WhatsApp/Kontak: " + isi(p_data.kontak),
      "",
      "*2. Kebutuhan Produk*",
      "Jenis produk: " + isi(p_data.jenis_produk),
      "Tujuan: " + isi(p_data.tujuan_produk),
      "Cara penggunaan: " + isi(p_data.sistem_penggunaan),
      "Pengguna: " + isi(p_data.pengguna_target),
      "Preferensi tampilan: " + isi(p_data.preferensi_desain),
      "Perkiraan anggaran: " + isi(p_data.perkiraan_anggaran),
      "",
      "*3. Fitur yang Dibutuhkan*"
    );

    if (p_features.length === 0) {
      baris.push("-");
    } else {
      p_features.forEach((fitur, index) => {
        baris.push(
          (index + 1) + ". " + fitur.nama_fitur + " (" + fitur.prioritas + ")"
        );
        if (fitur.deskripsi_fitur) {
          baris.push("   " + fitur.deskripsi_fitur);
        }
      });
    }

    baris.push(
      "",
      "*4. Informasi Tambahan*",
      "Catatan: " + isi(p_data.catatan_tambahan),
      "Link referensi: " + isi(p_data.url_lampiran)
    );

    return baris.join("\n");
  }

  form.addEventListener("submit", async (event) => {
    event.preventDefault();

    if (!form.reportValidity()) return;

    const getValue = (name) => {
      return form.elements.namedItem(name)?.value?.trim() || "";
    };

    const p_data = {
      nama_konsumen: getValue("nama_konsumen"),
      instansi: getValue("instansi"),
      kontak: getValue("kontak"),
      jenis_produk: getValue("jenis_produk"),
      tujuan_produk: getValue("tujuan_produk"),
      sistem_penggunaan: getValue("sistem_penggunaan") || "Online",
      pengguna_target: getValue("pengguna_target"),
      preferensi_desain: getValue("preferensi_desain"),
      perkiraan_anggaran: getValue("perkiraan_anggaran"),
      catatan_tambahan: getValue("catatan_tambahan"),
      url_lampiran: getValue("url_lampiran")
    };

    const p_features = Array.from(
      featureContainer.querySelectorAll(".feature-item")
    ).map((row) => ({
      nama_fitur: row.querySelector('[name="nama_fitur"]').value.trim(),
      deskripsi_fitur: row.querySelector('[name="deskripsi_fitur"]').value.trim(),
      prioritas: row.querySelector('[name="prioritas"]').value
    }));

    if (p_features.some((feature) => !feature.nama_fitur)) {
      showMessage("Nama setiap fitur harus diisi atau barisnya dihapus.", "error");
      return;
    }

    if (p_features.length > maxFeatures) {
      showMessage("Maksimal 20 fitur.", "error");
      return;
    }

    const submitBtn = form.querySelector('[type="submit"]');

    if (submitBtn) {
      submitBtn.disabled = true;
      submitBtn.textContent = "Mengirim...";
    }

    showMessage("Sedang mengirim permintaan...", "info");

    let nomorPermintaan = null;
    let tersimpan = false;

    try {
      nomorPermintaan = await simpanKeDatabase(p_data, p_features);
      tersimpan = true;
    } catch (error) {
      console.error("Kesalahan penyimpanan KSS:", error);
    }

    const teks = buatPesanWhatsApp(p_data, p_features, nomorPermintaan);
    const url =
      "https://wa.me/" + nomorWhatsApp + "?text=" + encodeURIComponent(teks);

    if (tersimpan) {
      showMessage(
        "Permintaan tersimpan. Nomor permintaan: " + nomorPermintaan +
          ". Membuka WhatsApp, tekan kirim untuk menyelesaikan.",
        "success"
      );
      form.reset();
      featureContainer.replaceChildren();
    } else {
      showMessage(
        "Permintaan belum tersimpan di sistem, tetapi tetap bisa dikirim lewat WhatsApp. Membuka WhatsApp...",
        "info"
      );
    }

    if (submitBtn) {
      submitBtn.disabled = false;
      submitBtn.textContent = "Kirim Permintaan";
    }

    window.location.href = url;
  });
});
