import { useEffect, useMemo, useState } from "react";
import { createPortal } from "react-dom";
import { initializeGravitySite } from "./initializeGravitySite.js";
import pageMarkup from "./page.html?raw";

const whatsappNumber = (import.meta.env.VITE_WHATSAPP_NUMBER || "").replace(/\D/g, "");

function OrderConfigurator({ selectedPackage, onPackageChange }) {
  const [form, setForm] = useState({
    clientName: "",
    businessName: "",
    selectedPackage,
    domainName: "",
    colorTheme: "",
    assetLink: "",
    notes: ""
  });
  const [notice, setNotice] = useState("");
  const [noticeIsError, setNoticeIsError] = useState(false);

  useEffect(() => {
    setForm(current => ({ ...current, selectedPackage }));
  }, [selectedPackage]);

  const orderSummary = useMemo(() => {
    const valueOrPrompt = (value, prompt) => value.trim() || prompt;
    return [
      "*HALLO ADMIN AEOLUS STUDIO, SAYA INGIN ORDER WEBSITE*",
      "--------------------------------------------------",
      `• Nama Klien : ${valueOrPrompt(form.clientName, "[Nama Klien]")}`,
      `• Nama Bisnis: ${valueOrPrompt(form.businessName, "[Nama Bisnis]")}`,
      `• Paket      : ${form.selectedPackage || "[Pilih Paket]"}`,
      `• Domain     : ${valueOrPrompt(form.domainName, "[namabisnis.com]")}`,
      `• Warna Tema : ${valueOrPrompt(form.colorTheme, "Belum ditentukan")}`,
      `• Link Aset  : ${valueOrPrompt(form.assetLink, "Dikirim via WA")}`,
      ...(form.notes.trim() ? [`• Catatan    : ${form.notes.trim()}`] : []),
      "--------------------------------------------------",
      "Mohon dihitung total DP & estimasi pengerjaannya, terima kasih!"
    ].join("\n");
  }, [form]);

  const requiredFieldsComplete = Boolean(
    form.clientName.trim() &&
    form.businessName.trim() &&
    form.selectedPackage &&
    form.domainName.trim()
  );
  const whatsappIsConfigured = /^62\d{8,13}$/.test(whatsappNumber);
  const canSend = requiredFieldsComplete && whatsappIsConfigured;
  const whatsappHref = `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(orderSummary)}`;

  function updateField(event) {
    const { name, value } = event.target;
    setForm(current => ({ ...current, [name]: value }));
    setNotice("");
  }

  async function copySummary() {
    try {
      await navigator.clipboard.writeText(orderSummary);
      setNoticeIsError(false);
      setNotice("Ringkasan order berhasil disalin!");
    } catch (error) {
      console.error("Tidak dapat menyalin ringkasan pesanan.", error);
      setNoticeIsError(true);
      setNotice("Clipboard tidak tersedia. Pilih dan salin ringkasan di samping.");
    }
  }

  function openWhatsApp() {
    if (!canSend) return;
    window.open(whatsappHref, "_blank", "noopener,noreferrer");
  }

  return (
    <div className="order-form-layout">
      <form className="order-form" onSubmit={event => event.preventDefault()}>
        <label className="field">
          <span>Nama Anda <b>*</b></span>
          <input name="clientName" value={form.clientName} onChange={updateField} autoComplete="name" placeholder="Nama lengkap" required />
        </label>
        <label className="field">
          <span>Nama bisnis <b>*</b></span>
          <input name="businessName" value={form.businessName} onChange={updateField} autoComplete="organization" placeholder="Contoh: Kedai Senja" required />
        </label>
        <label className="field">
          <span>Paket website <b>*</b></span>
          <select name="selectedPackage" value={form.selectedPackage} onChange={event => { updateField(event); onPackageChange(event.target.value); }} required>
            <option value="">Pilih paket</option>
            <option value="Starter">Starter — Rp 400rb</option>
            <option value="Business">Business — Rp 1jt</option>
            <option value="Professional">Professional — Rp 3jt</option>
          </select>
        </label>
        <label className="field">
          <span>Domain yang diinginkan <b>*</b></span>
          <input name="domainName" value={form.domainName} onChange={updateField} placeholder="namabisnis.com" required />
        </label>
        <label className="field">
          <span>Warna tema <small>Opsional</small></span>
          <input name="colorTheme" value={form.colorTheme} onChange={updateField} placeholder="Contoh: hijau dan krem" />
        </label>
        <label className="field">
          <span>Link aset / referensi <small>Opsional</small></span>
          <input type="url" name="assetLink" value={form.assetLink} onChange={updateField} placeholder="https://drive.google.com/..." />
        </label>
        <label className="field field-full">
          <span>Catatan tambahan <small>Opsional</small></span>
          <textarea name="notes" value={form.notes} onChange={updateField} rows="3" placeholder="Ceritakan kebutuhan khusus bisnis Anda." />
        </label>
      </form>

      <aside className="summary-card" aria-label="Pratinjau ringkasan pesanan">
        <div className="summary-heading"><span>LIVE PREVIEW</span><span className="summary-live"><i /> LANGSUNG</span></div>
        <pre className="summary-text">{orderSummary}</pre>
        <div className="summary-actions">
          <button type="button" className="button button-primary summary-send" disabled={!canSend} onClick={openWhatsApp}>
            Kirim via WhatsApp <svg className="ui-icon" aria-hidden="true"><use href="#icon-arrow-up-right" /></svg>
          </button>
          <button type="button" className="button button-copy" disabled={!requiredFieldsComplete} onClick={copySummary}>
            Salin Ringkasan <svg className="ui-icon" aria-hidden="true"><use href="#icon-copy" /></svg>
          </button>
        </div>
        {!requiredFieldsComplete && <p className="form-hint">Lengkapi nama, bisnis, paket, dan domain untuk melanjutkan.</p>}
        {requiredFieldsComplete && !whatsappIsConfigured && <p className="form-hint">Nomor WhatsApp admin belum diatur. Isi <code>VITE_WHATSAPP_NUMBER</code> di <code>.env.local</code>.</p>}
        <p className={`form-notice${noticeIsError ? " is-error" : ""}`} role="status" aria-live="polite">{notice}</p>
      </aside>
    </div>
  );
}

export default function App() {
  const [formMount, setFormMount] = useState(null);
  const [selectedPackage, setSelectedPackage] = useState("");

  useEffect(() => {
    const onPackageSelect = event => setSelectedPackage(event.detail);
    window.addEventListener("aeolus:select-package", onPackageSelect);
    initializeGravitySite(whatsappNumber);
    setFormMount(document.getElementById("order-form-mount"));

    return () => window.removeEventListener("aeolus:select-package", onPackageSelect);
  }, []);

  return (
    <>
      <div dangerouslySetInnerHTML={{ __html: pageMarkup }} />
      {formMount && createPortal(
        <OrderConfigurator selectedPackage={selectedPackage} onPackageChange={setSelectedPackage} />,
        formMount
      )}
    </>
  );
}
