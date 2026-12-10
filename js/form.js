
import { supabase } from "./supabase.js";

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

    try {
      const { data, error } = await supabase.rpc(
        "kirim_permintaan_kss",
        {
          p_data,
          p_features
        }
      );

      if (error) throw error;

      if (!data || data.success !== true) {
        throw new Error("Permintaan belum berhasil disimpan.");
      }

      showMessage(
        "Permintaan berhasil dikirim. Nomor permintaan: " +
          data.nomor_permintaan,
        "success"
      );

      form.reset();
      featureContainer.replaceChildren();

    } catch (error) {
      console.error("Kesalahan pengiriman KSS:", error);
      showMessage(
        error.message || "Terjadi kesalahan. Silakan coba lagi.",
        "error"
      );
    } finally {
      if (submitBtn) {
        submitBtn.disabled = false;
        submitBtn.textContent = "Kirim Permintaan";
      }
    }
  });
});
      
