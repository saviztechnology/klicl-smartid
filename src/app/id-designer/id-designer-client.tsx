"use client";

import Image from "next/image";
import { useState } from "react";

type CardSide = "front" | "back";

export default function IDDesignerClient() {
  const [side, setSide] = useState<CardSide>("front");

  return (
    <div className="space-y-6">
      <section className="overflow-hidden rounded-2xl border border-[#e5d5c2] bg-white shadow-sm">
        <div className="h-1 bg-gradient-to-r from-[#4b2e1f] via-[#c6a15b] to-[#4b2e1f]" />
        <div className="flex flex-col gap-4 p-5 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-lg font-bold text-[#4b2e1f]">
                KLICL Master ID Designer
              </h2>
              <span className="rounded-full border border-[#c6a15b]/50 bg-[#fbf5e9] px-3 py-1 text-xs font-bold text-[#76513b]">
                Version 1.0
              </span>
            </div>
            <p className="mt-1 text-sm text-slate-500">
              Official employee identity card template.
            </p>
          </div>

          <div className="flex rounded-xl border border-[#e8d9c7] bg-[#f8f2e9] p-1">
            <button
              type="button"
              onClick={() => setSide("front")}
              aria-pressed={side === "front"}
              className={`rounded-lg px-5 py-2.5 text-sm font-bold transition ${
                side === "front"
                  ? "bg-[#4b2e1f] text-white shadow-md"
                  : "text-[#76513b] hover:bg-white"
              }`}
            >
              Front Side
            </button>
            <button
              type="button"
              onClick={() => setSide("back")}
              aria-pressed={side === "back"}
              className={`rounded-lg px-5 py-2.5 text-sm font-bold transition ${
                side === "back"
                  ? "bg-[#4b2e1f] text-white shadow-md"
                  : "text-[#76513b] hover:bg-white"
              }`}
            >
              Back Side
            </button>
          </div>
        </div>
      </section>

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_320px]">
        <section className="rounded-2xl border border-[#e5d5c2] bg-white p-5 shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="font-bold text-[#4b2e1f]">
                {side === "front" ? "Front Design Preview" : "Back Design Preview"}
              </h3>
              <p className="mt-1 text-xs text-slate-500">
                Premium portrait PVC identity card
              </p>
            </div>
            <span className="rounded-lg border border-[#c6a15b]/50 bg-[#fbf5e9] px-3 py-1.5 text-xs font-bold text-[#76513b]">
              53.98 × 85.60 mm
            </span>
          </div>

          <div className="mt-6 flex min-h-[560px] items-center justify-center rounded-2xl bg-gradient-to-br from-[#f4eee6] via-[#eee5d9] to-[#e9ddce] p-5">
            {side === "front" ? (
              <div className="relative isolate aspect-[53.98/85.6] w-full max-w-[270px] overflow-hidden rounded-2xl border-2 border-[#c6a15b] bg-white shadow-2xl">
                <Image
                  src="/api/id-template/assets/kilimanjaro-background.jpg"
                  alt=""
                  fill
                  unoptimized
                  className="z-[-1] object-cover opacity-[0.13]"
                  sizes="270px"
                />


                <div className="absolute left-0 top-0 z-10 h-px w-full bg-gradient-to-r from-[#76513b] via-[#c6a15b] to-[#76513b]" />

                <div className="relative z-10 flex h-full flex-col items-center px-[8%] pt-[5%]">
                  <div className="relative h-[15%] w-[90%]">
                    <Image
                      src="/api/id-template/assets/klicl-logo.png"
                      alt="KLICL official logo"
                      fill
                      unoptimized
                      className="object-contain opacity-100"
                      style={{
                        filter: "brightness(0) saturate(100%) invert(16%) sepia(23%) saturate(1450%) hue-rotate(345deg) brightness(92%) contrast(90%)",
                      }}
                      sizes="210px"
                    />
                  </div>

                  <div className="mt-[2%] rounded-full bg-gradient-to-br from-[#c6a15b] via-[#f5e4b9] to-[#76513b] p-[3px] shadow-lg">
                    <div className="flex aspect-square w-[39vw] max-w-[105px] items-center justify-center overflow-hidden rounded-full border-2 border-white bg-[#f8f2e9] text-center">
                      <span className="px-1 text-[9px] font-bold text-[#76513b]">
                        EMPLOYEE PHOTO
                      </span>
                    </div>
                  </div>

                  <div className="mt-[4%] w-full text-center">
                    <p className="text-[11px] font-black uppercase leading-tight tracking-wide text-[#4b2e1f]">
                      EMPLOYEE FULL NAME
                    </p>
                    <p className="mx-auto mt-1.5 text-center text-[7px] font-extrabold tracking-widest text-[#76513b]">EMPLOYEE NUMBER</p>
                    <div className="mx-auto mt-2 h-px w-[72%] bg-gradient-to-r from-transparent via-[#c6a15b] to-transparent" />
                  </div>

                  <div className="mt-[4%] w-full space-y-[4%] text-center text-[#4b2e1f]">
                    <div>
                      <p className="text-[6px] font-extrabold tracking-[0.18em] text-[#98775b]">
                        DEPARTMENT
                      </p>
                      <p className="mt-0.5 text-[8px] font-bold">
                        Employee Department
                      </p>
                    </div>
                    <div>
                      <p className="text-[6px] font-extrabold tracking-[0.18em] text-[#98775b]">
                        UNIT
                      </p>
                      <p className="mt-0.5 text-[8px] font-bold">
                        Employee Unit
                      </p>
                    </div>
                    <div>
                      <p className="text-[6px] font-extrabold tracking-[0.18em] text-[#98775b]">
                        POSITION
                      </p>
                      <p className="mt-0.5 text-[8px] font-bold">
                        Employee Position
                      </p>
                    </div>
                  </div>

                  <div className="mt-auto mb-[5%] w-[68%] text-center">
                    <div className="mx-auto mb-1 h-px w-full bg-gradient-to-r from-transparent via-[#c6a15b] to-transparent" />
                    <div className="h-4 border-b border-[#76513b]" />
                    <p className="mt-1 text-[6px] font-black tracking-widest text-[#4b2e1f]">
                      MANAGING DIRECTOR
                    </p>
                    <p className="text-[5px] text-[#98775b]">
                      Signature pending
                    </p>
                  </div>
                </div>
              </div>
            ) : (
              <div className="relative isolate aspect-[53.98/85.6] w-full max-w-[270px] overflow-hidden rounded-2xl border-2 border-[#c6a15b] bg-[#d8c2a8] shadow-2xl">
                <Image
                  src="/api/id-template/assets/card-background-back.jpg"
                  alt="KLICL ID card back background"
                  fill
                  unoptimized
                  className="z-[-1] object-cover opacity-[0.08]"
                  sizes="270px"
                />


                <div className="absolute left-0 top-0 z-10 h-px w-full bg-gradient-to-r from-[#76513b] via-[#c6a15b] to-[#76513b]" />

                <div className="relative z-10 flex h-full flex-col items-center bg-[#f8f2e9]/30 px-[8%] pt-[9%] text-center">
                  <div className="mt-[3%] grid aspect-square w-[42%] grid-cols-[repeat(21,minmax(0,1fr))]">
                    {Array.from({ length: 441 }, (_, index) => {
                      const row = Math.floor(index / 21);
                      const col = index % 21;

                      const finderAt = (top: number, left: number) => {
                        const r = row - top;
                        const c = col - left;

                        if (r < 0 || r > 6 || c < 0 || c > 6) return null;

                        return (
                          r === 0 ||
                          r === 6 ||
                          c === 0 ||
                          c === 6 ||
                          (r >= 2 && r <= 4 && c >= 2 && c <= 4)
                        );
                      };

                      const finder =
                        finderAt(0, 0) ??
                        finderAt(0, 14) ??
                        finderAt(14, 0);

                      const isDark =
                        finder !== null
                          ? finder
                          : (row * 13 + col * 7 + row * col) % 11 < 5;

                      return (
                        <span
                          key={index}
                          className={isDark ? "bg-[#24170f]" : "bg-transparent"}
                        />
                      );
                    })}
                  </div>
                  <div className="mt-[10%] w-full px-1 text-center text-[8px] leading-[1.35] text-[#4b2e1f]">
                    <p className="font-bold">
                      This ID Card is property of
                    </p>
                    <p className="mt-1 font-black tracking-wide">
                      KILIMANJARO INTERNATIONAL
                    </p>
                    <p className="font-black tracking-wide">
                      LEATHER INDUSTRIES CO. LTD
                    </p>
                    <p className="mt-2 font-semibold">
                      If found, kindly return to the following address:
                    </p>
                    <p className="mt-1">
                      Prison Area, Opp. Moshi Technical
                    </p>
                    <p>P.O. Box 74</p>
                    <p>Moshi, Kilimanjaro, Tanzania</p>
                    <p className="mt-2 font-bold">
                      Or Nearest Police Station
                    </p>
                  </div>
                  <div className="mt-auto mb-[10%] w-full text-center">
                    <p className="text-[8px] font-black tracking-widest text-[#76513b]">
                      VALID UNTIL
                    </p>
                    <p className="mt-1 text-[10px] font-extrabold tracking-wider text-[#4b2e1f]">
                      DD / MM / YYYY
                    </p>
                  </div>
                  <div className="absolute bottom-[3%] text-[5px] font-bold tracking-widest text-[#76513b]">
                    OFFICIAL KLICL EMPLOYEE IDENTIFICATION CARD
                  </div>
                </div>
              </div>
            )}
          </div>

          <p className="mt-4 text-center text-xs text-slate-400">
            Preview only. Actual employee information and secure QR code will be
            populated during card issuance.
          </p>
        </section>

        <aside className="space-y-5">
          <section className="overflow-hidden rounded-2xl border border-[#e5d5c2] bg-white shadow-sm">
            <div className="h-1 bg-gradient-to-r from-[#4b2e1f] via-[#c6a15b] to-[#4b2e1f]" />
            <div className="p-5">
              <h3 className="font-bold text-[#4b2e1f]">
                Template Information
              </h3>
              <dl className="mt-4 space-y-4 text-sm">
                <div>
                  <dt className="text-xs text-slate-400">Template</dt>
                  <dd className="mt-1 font-semibold text-slate-700">
                    KLICL Master ID Template
                  </dd>
                </div>
                <div>
                  <dt className="text-xs text-slate-400">Version</dt>
                  <dd className="mt-1 font-semibold text-slate-700">1.0</dd>
                </div>
                <div>
                  <dt className="text-xs text-slate-400">Orientation</dt>
                  <dd className="mt-1 font-semibold text-slate-700">Portrait</dd>
                </div>
                <div>
                  <dt className="text-xs text-slate-400">Card Size</dt>
                  <dd className="mt-1 font-semibold text-slate-700">
                    53.98 × 85.60 mm
                  </dd>
                </div>
                <div>
                  <dt className="text-xs text-slate-400">Design Colors</dt>
                  <dd className="mt-2 flex flex-wrap items-center gap-2">
                    <span className="h-6 w-6 rounded-full border border-slate-200 bg-white" />
                    <span className="h-6 w-6 rounded-full bg-[#4b2e1f]" />
                    <span className="h-6 w-6 rounded-full bg-[#c6a15b]" />
                    <span className="h-6 w-6 rounded-full bg-[#d8c2a8]" />
                    <span className="text-xs text-slate-500">
                      White / Coffee / Gold
                    </span>
                  </dd>
                </div>
              </dl>
            </div>
          </section>

          <section className="rounded-2xl border border-[#e7d4b1] bg-[#fbf5e9] p-5">
            <h3 className="text-sm font-bold text-[#76513b]">
              Pending Design Assets
            </h3>
            <ul className="mt-3 space-y-2 text-xs leading-5 text-[#76513b]">
              <li className="flex gap-2">
                <span className="font-black text-[#c6a15b]">◆</span>
                Managing Director signature image
              </li>
              <li className="flex gap-2">
                <span className="font-black text-[#c6a15b]">◆</span>
                Final back-side validation wording
              </li>
              <li className="flex gap-2">
                <span className="font-black text-[#c6a15b]">◆</span>
                Secure QR code integration
              </li>
              <li className="flex gap-2">
                <span className="font-black text-[#c6a15b]">◆</span>
                Live employee photo and details
              </li>
            </ul>
          </section>
        </aside>
      </div>
    </div>
  );
}