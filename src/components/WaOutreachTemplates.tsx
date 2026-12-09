"use client";

import React, { useState } from "react";
import { Check, Copy, MessageCircle } from "lucide-react";

interface WaTemplate {
  id: string;
  label: string;
  badge: string;
  badgeClass: string;
  hint: string;
  text: string;
}

const WA_TEMPLATES: WaTemplate[] = [
  {
    id: "fleksibel_sore",
    label: "1. Chat Fleksibel (Cek Sore Ini / Besok / WA Dulu)",
    badge: "Paling Praktis",
    badgeClass: "jelly-badge-mint",
    hint: "Cocok kalau mau cek apakah sore ini masih keburu mampir atau lebih enak besok / tanya singkat lewat WA dulu.",
    text: `Assalamu'alaikum / Selamat sore Mbak/Ibu pengurus Batik Tulis Giriloyo.

Perkenalkan saya Faiz dari Jogja. Saat ini saya sedang ikut kegiatan pemberdayaan digital desa di Yogyakarta dan mengangkat Batik Tulis Giriloyo, Wukirsari sebagai studi pembelajaran kami.

Mohon izin kulonuwun, apakah sore ini sekitar pukul 16.30 masih ada pengurus atau galeri yang buka kalau saya langsung mampir sebentar untuk silaturahmi dan belajar soal alur jualan kain batik tulis?

Atau kalau sore ini sudah tutup/repot, apakah lebih nyaman saya bertanya singkat lewat WA dulu, lalu ketemu langsung besok? Kira-kira Mbak/Ibu paling longgarnya kapan ya? (Cuma 20–30 menit saja, tidak jualan/tidak memungut biaya apa pun.)

Matur nuwun sanget sebelumnya, Mbak/Ibu.`,
  },
  {
    id: "indonesia_santun",
    label: "2. Chat Indonesia Santun (Janji Kunjungan Besok Pagi)",
    badge: "Aman & Natural",
    badgeClass: "jelly-badge-indigo",
    hint: "Cocok buat janjian datang pagi (09.00–11.00 WIB) sebelum ramai rombongan wisata.",
    text: `Assalamu'alaikum / Selamat pagi Bapak/Ibu pengurus Galeri Batik Tulis Giriloyo.

Perkenalkan saya Faiz dari Jogja. Saat ini saya sedang ikut kegiatan sosial digital desa (Gotong Royong Desa Berdaya di Yogyakarta) dan tertarik mengangkat Batik Tulis Giriloyo, Wukirsari sebagai studi pembelajaran kami.

Mohon izin kulonuwun, apakah besok sekitar pukul 09.30–11.00 WIB saya boleh mampir silaturahmi ke Gazebo Wisata Giriloyo? Niat saya ingin belajar langsung soal alur jualan kain batik tulis sehari-hari dan minta masukan sebentar (sekitar 20–30 menit, tidak jualan/tidak memungut biaya apa pun).

Sekalian kalau berkenan, jam berapa yang paling longgar agar tidak mengganggu tamu/rombongan wisata?

Matur nuwun sanget sebelumnya, Bapak/Ibu.`,
  },
  {
    id: "jawa_krama",
    label: "3. Chat Sentuhan Jawa Krama Halus",
    badge: "Paling Cepat Cair",
    badgeClass: "jelly-badge-sogan",
    hint: "Sangat dihargai ibu/bapak pengurus sepuh di Imogiri & Bantul.",
    text: `Assalamu'alaikum, sugeng sonten Bapak/Ibu pengurus Paguyuban Batik Tulis Giriloyo.

Tepangaken, kula Faiz saking Yogyakarta. Kula saweg ndherek kegiatan pemberdayaan digital desa ing Jogja, lan remen sanget sinau babagan Batik Tulis Giriloyo, Wukirsari.

Nyuwun sewu badhe kulonuwun, menapa benjang enjang kirang langkung tabuh 09.30–11.00 WIB kula kepareng sowan sekedhap dhateng Gazebo Giriloyo? Kula namung badhe sinau langsung babagan caranipun dodolan kain batik tulis lan nyuwun pitedah/masukan (kirang langkung 20–30 menit kemawon, boten sadean menapa-menapa).

Menawi wonten wekdal ingkang longgar supados boten ngganggu tamu wisata, kula ndherek kersanipun Bapak/Ibu.

Matur nuwun sanget, sugeng makarya.`,
  },
];

export function WaOutreachTemplates() {
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const handleCopy = async (tpl: WaTemplate) => {
    try {
      await navigator.clipboard.writeText(tpl.text);
      setCopiedId(tpl.id);
      setTimeout(() => setCopiedId((prev) => (prev === tpl.id ? null : prev)), 2200);
    } catch {
      const ta = document.createElement("textarea");
      ta.value = tpl.text;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      document.body.removeChild(ta);
      setCopiedId(tpl.id);
      setTimeout(() => setCopiedId((prev) => (prev === tpl.id ? null : prev)), 2200);
    }
  };

  return (
    <section id="template-wa" className="scroll-mt-20 space-y-4">
      <div className="flex items-center gap-2.5">
        <div className="jelly-badge-mint flex h-9 w-9 shrink-0 items-center justify-center rounded-2xl">
          <MessageCircle className="h-4.5 w-4.5" />
        </div>
        <div>
          <h2 className="font-editorial text-2xl font-semibold text-[#1E1510]">
            Template Chat WA Kulonuwun (Siap Salin 1-Klik)
          </h2>
          <p className="text-xs text-[#5A4A3F]">
            Chat 1 nomor galeri dulu; tunggu 15–30 menit jika belum terbalas baru hubungi kontak
            cadangan. Hindari jargon AI/startup di chat pertama.
          </p>
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        {WA_TEMPLATES.map((tpl) => {
          const isCopied = copiedId === tpl.id;
          return (
            <article key={tpl.id} className="liquid-glass flex flex-col p-5">
              <div className="flex items-center justify-between gap-2">
                <span className={`${tpl.badgeClass} rounded-full px-2.5 py-0.5 text-[11px] font-bold`}>
                  {tpl.badge}
                </span>
              </div>
              <h3 className="font-editorial mt-2.5 text-base font-semibold leading-snug text-[#1E1510]">
                {tpl.label}
              </h3>
              <p className="mt-1 text-[11.5px] leading-relaxed text-[#5A4A3F]">{tpl.hint}</p>

              <pre className="mt-3 flex-1 whitespace-pre-wrap rounded-2xl border border-[#E3D8CA] bg-white/90 p-3.5 font-sans text-xs leading-relaxed text-[#1E1510]">
                {tpl.text}
              </pre>

              <button
                type="button"
                onClick={() => handleCopy(tpl)}
                className={`jelly-interactive mt-3.5 inline-flex min-h-[42px] w-full items-center justify-center gap-2 rounded-full px-4 text-xs font-semibold ${
                  isCopied ? "jelly-btn-sogan" : "jelly-btn-primary"
                }`}
              >
                <span className="relative z-10 inline-flex items-center gap-1.5">
                  {isCopied ? (
                    <>
                      <Check className="h-4 w-4" />
                      Tersalin! Tinggal Paste ke WA
                    </>
                  ) : (
                    <>
                      <Copy className="h-4 w-4" />
                      Salin Template WA
                    </>
                  )}
                </span>
              </button>
            </article>
          );
        })}
      </div>

      <div className="liquid-subcard p-4 text-xs leading-relaxed text-[#5A4A3F]">
        <strong className="text-[#1E1510]">Kalimat Pembuka Lisan (Kalau Langsung Datang ke Gazebo):</strong>{" "}
        <span className="italic text-[#1E1510]">
          &ldquo;Kulonuwun Bu/Pak, saya Faiz dari Jogja. Kemarin/tadi sempat WA ke nomor galeri buat
          izin silaturahmi. Lagi belajar soal Batik Tulis Giriloyo buat kegiatan anak muda desa di
          Jogja, boleh ngobrol santai sebentar sambil lihat-lihat kainnya, Bu? Nggak lama kok, asal
          nggak ganggu kalau lagi ada tamu.&rdquo;
        </span>
      </div>
    </section>
  );
}
