import type { KwitansiConfig } from "./types";
import { formatRupiah } from "./presets";

export interface KwitansiPayload {
  noKwitansi: string;
  memberName: string;
  noInduk?: string;
  divisi?: string;
  jabatan?: string;
  year: number;
  paidLabels: string[];
  totalAmount: number;
  tanggalCetak: string;
}

export function terbilangRupiah(angka: number): string {
  const n = Math.floor(Math.abs(Number(angka) || 0));
  if (n === 0) return "Nol Rupiah";
  const satuan = [
    "",
    "Satu",
    "Dua",
    "Tiga",
    "Empat",
    "Lima",
    "Enam",
    "Tujuh",
    "Delapan",
    "Sembilan",
    "Sepuluh",
    "Sebelas",
  ];
  const toWords = (num: number): string => {
    if (num < 12) return satuan[num];
    if (num < 20) return toWords(num - 10) + " Belas";
    if (num < 100)
      return toWords(Math.floor(num / 10)) + " Puluh" + (num % 10 ? " " + toWords(num % 10) : "");
    if (num < 200) return "Seratus" + (num % 100 ? " " + toWords(num % 100) : "");
    if (num < 1000)
      return toWords(Math.floor(num / 100)) + " Ratus" + (num % 100 ? " " + toWords(num % 100) : "");
    if (num < 2000) return "Seribu" + (num % 1000 ? " " + toWords(num % 1000) : "");
    if (num < 1000000)
      return toWords(Math.floor(num / 1000)) + " Ribu" + (num % 1000 ? " " + toWords(num % 1000) : "");
    if (num < 1000000000)
      return (
        toWords(Math.floor(num / 1000000)) +
        " Juta" +
        (num % 1000000 ? " " + toWords(num % 1000000) : "")
      );
    return String(num);
  };
  return toWords(n).replace(/\s+/g, " ").trim() + " Rupiah";
}

export function processTransparentImageFile(file: File, maxW = 360, maxH = 160): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error("Gagal membaca file gambar."));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error("Format gambar tidak valid."));
      img.onload = () => {
        const scale = Math.min(maxW / img.width, maxH / img.height, 1);
        const w = Math.max(1, Math.round(img.width * scale));
        const h = Math.max(1, Math.round(img.height * scale));
        const canvas = document.createElement("canvas");
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext("2d");
        if (!ctx) return reject(new Error("Canvas tidak tersedia."));
        ctx.drawImage(img, 0, 0, w, h);
        try {
          const imgData = ctx.getImageData(0, 0, w, h);
          const px = imgData.data;
          let hasAlpha = false;
          for (let i = 3; i < px.length; i += 4) {
            if (px[i] < 245) {
              hasAlpha = true;
              break;
            }
          }
          if (!hasAlpha) {
            for (let i = 0; i < px.length; i += 4) {
              if (px[i] > 235 && px[i + 1] > 235 && px[i + 2] > 235) {
                px[i + 3] = 0;
              }
            }
            ctx.putImageData(imgData, 0, 0);
          }
        } catch {
          // ignore cross-origin issues
        }
        resolve(canvas.toDataURL("image/png"));
      };
      img.src = String(reader.result || "");
    };
    reader.readAsDataURL(file);
  });
}

function loadImg(src?: string): Promise<HTMLImageElement | null> {
  return new Promise((resolve) => {
    if (!src) return resolve(null);
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

export async function downloadKwitansiPng(data: KwitansiPayload, cfg: KwitansiConfig) {
  const [stempelImg, ttdImg] = await Promise.all([
    cfg.use_stempel ? loadImg(cfg.stempel_url) : Promise.resolve(null),
    loadImg(cfg.ttd_url),
  ]);

  const canvas = document.createElement("canvas");
  canvas.width = 960;
  canvas.height = 680;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  ctx.strokeStyle = "#cbd5e1";
  ctx.lineWidth = 4;
  ctx.strokeRect(24, 24, canvas.width - 48, canvas.height - 48);

  ctx.fillStyle = "#ea580c";
  ctx.fillRect(24, 24, canvas.width - 48, 12);

  ctx.fillStyle = "#ea580c";
  ctx.font = "bold 17px sans-serif";
  ctx.fillText(cfg.org_name || "ORGANISASI", 56, 74);

  ctx.fillStyle = "#64748b";
  ctx.font = "14px sans-serif";
  ctx.fillText(cfg.org_subtitle || "Biro Bendahara Umum", 56, 96);

  ctx.fillStyle = "#0f172a";
  ctx.font = "bold 26px sans-serif";
  ctx.fillText("KWITANSI RESMI IURAN KAS", 56, 128);

  ctx.textAlign = "right";
  ctx.fillStyle = "#1e293b";
  ctx.font = "bold 15px monospace";
  ctx.fillText(data.noKwitansi, canvas.width - 56, 82);
  ctx.fillStyle = "#64748b";
  ctx.font = "14px sans-serif";
  ctx.fillText(data.tanggalCetak, canvas.width - 56, 108);
  ctx.textAlign = "left";

  ctx.strokeStyle = "#ea580c";
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(54, 148);
  ctx.lineTo(canvas.width - 54, 148);
  ctx.stroke();

  const rows: Array<[string, string]> = [["Sudah Terima Dari", data.memberName]];
  if (data.noInduk && data.noInduk !== "-") rows.push(["NIM / No. Induk", data.noInduk]);
  if (data.divisi && data.divisi !== "-") {
    rows.push(["Divisi / Jabatan", `${data.divisi}${data.jabatan ? ` (${data.jabatan})` : ""}`]);
  }
  rows.push(["Keperluan", `Iuran Kas Periode ${data.year}`]);
  rows.push([`Periode Lunas (${data.paidLabels.length})`, data.paidLabels.join(", ")]);

  let y = 192;
  rows.forEach(([lbl, val]) => {
    ctx.fillStyle = "#64748b";
    ctx.font = "16px sans-serif";
    ctx.fillText(lbl, 56, y);
    ctx.fillStyle = "#0f172a";
    ctx.font = "bold 16px sans-serif";
    ctx.textAlign = "right";
    ctx.fillText(String(val).slice(0, 52), canvas.width - 56, y);
    ctx.textAlign = "left";
    y += 38;
  });

  const totalY = Math.max(384, y + 10);
  ctx.fillStyle = "#f8fafc";
  ctx.fillRect(54, totalY, canvas.width - 108, 92);
  ctx.strokeStyle = "#cbd5e1";
  ctx.lineWidth = 1.5;
  ctx.strokeRect(54, totalY, canvas.width - 108, 92);

  ctx.fillStyle = "#475569";
  ctx.font = "bold 17px sans-serif";
  ctx.fillText("TOTAL TERBAYAR", 78, totalY + 38);
  ctx.fillStyle = "#047857";
  ctx.font = "bold 28px monospace";
  ctx.textAlign = "right";
  ctx.fillText(formatRupiah(data.totalAmount), canvas.width - 78, totalY + 40);
  ctx.textAlign = "left";

  ctx.fillStyle = "#475569";
  ctx.font = "italic 14px sans-serif";
  ctx.fillText(`Terbilang: ${terbilangRupiah(data.totalAmount)}`, 78, totalY + 76);

  const footY = totalY + 114;
  ctx.strokeStyle = "#cbd5e1";
  ctx.setLineDash([6, 4]);
  ctx.beginPath();
  ctx.moveTo(54, footY);
  ctx.lineTo(canvas.width - 54, footY);
  ctx.stroke();
  ctx.setLineDash([]);

  ctx.fillStyle = "#dcfce7";
  ctx.fillRect(56, footY + 22, 210, 30);
  ctx.fillStyle = "#047857";
  ctx.font = "bold 14px sans-serif";
  ctx.fillText("LUNAS TERVERIFIKASI", 72, footY + 42);
  ctx.fillStyle = "#475569";
  ctx.font = "13.5px sans-serif";
  ctx.fillText(`Dicetak resmi melalui BendaharaKu`, 56, footY + 76);

  const sigX = canvas.width - 185;
  ctx.textAlign = "center";
  ctx.fillStyle = "#64748b";
  ctx.font = "14px sans-serif";
  ctx.fillText(`${cfg.kota || "Jakarta"}, ${data.tanggalCetak}`, sigX, footY + 26);
  ctx.fillStyle = "#1e293b";
  ctx.font = "bold 15px sans-serif";
  ctx.fillText(cfg.jabatan_ttd || "Bendahara Umum", sigX, footY + 46);

  const midY = footY + 84;
  if (ttdImg) {
    const r = Math.min(160 / ttdImg.width, 64 / ttdImg.height, 1);
    ctx.save();
    ctx.globalCompositeOperation = "multiply";
    ctx.drawImage(ttdImg, sigX - (ttdImg.width * r) / 2, midY - (ttdImg.height * r) / 2, ttdImg.width * r, ttdImg.height * r);
    ctx.restore();
  }
  if (stempelImg) {
    const r = Math.min(110 / stempelImg.width, 82 / stempelImg.height, 1);
    ctx.save();
    ctx.globalAlpha = 0.9;
    ctx.globalCompositeOperation = "multiply";
    ctx.drawImage(stempelImg, sigX - stempelImg.width * r * 0.65, midY - (stempelImg.height * r) / 2, stempelImg.width * r, stempelImg.height * r);
    ctx.restore();
  }

  ctx.fillStyle = "#0f172a";
  ctx.font = "bold 16px sans-serif";
  ctx.fillText(cfg.nama_ttd || "Bendahara Umum", sigX, footY + 130);
  ctx.textAlign = "left";

  const link = document.createElement("a");
  const safeName = data.memberName.replace(/[^a-zA-Z0-9_-]+/g, "_");
  link.download = `Kwitansi_${safeName}_${data.year}.png`;
  link.href = canvas.toDataURL("image/png");
  link.click();
}
