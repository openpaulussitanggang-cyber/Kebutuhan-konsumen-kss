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

  function buatPesanWhatsApp(p_data, p_features) {
    const isi = (nilai) => nilai || "-";

    const baris = [
      "*PERMINTAAN APLIKASI - KSS*",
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
    ];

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

  form.addEventListener("submit", (event) => {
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

    const teks = buatPesanWhatsApp(p_data, p_features);
    const url =
      "https://wa.me/" + nomorWhatsApp + "?text=" + encodeURIComponent(teks);

    showMessage(
      "Membuka WhatsApp. Tekan tombol kirim di WhatsApp untuk menyelesaikan permintaan.",
      "success"
    );

    const jendela = window.open(url, "_blank");
    if (!jendela) {
      window.location.href = url;
    }
  });
});
