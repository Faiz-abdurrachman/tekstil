"use client";

import React from "react";

interface DemoPhoneFrameProps {
  children: React.ReactNode;
}

/**
 * Sharp CSS-only smartphone shell used for the desktop showcase stage.
 * The screen width is driven by the `--phone-w` custom property set by the
 * viewport shell, keeping the device proportional to the available height.
 * No raster assets means the bezel stays crisp at every resolution.
 */
export function DemoPhoneFrame({ children }: DemoPhoneFrameProps) {
  return (
    <div
      data-testid="demo-phone-frame"
      className="relative shrink-0 bg-gradient-to-b from-[#3B2F27] via-[#1D1612] to-[#120D0A] p-[9px] shadow-[0_42px_90px_-34px_rgba(29,22,18,0.55),0_0_0_1px_rgba(197,160,89,0.45)]"
      style={{
        width: "calc(var(--phone-w) + 18px)",
        borderRadius: "calc(var(--phone-w) * 0.14)",
      }}
    >
      {/* Matte side hardware */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute top-[19%] -left-[2px] h-[7%] w-[3px] rounded-full bg-[#C5A059]/55"
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute top-[28%] -left-[2px] h-[11%] w-[3px] rounded-full bg-[#C5A059]/40"
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute top-[24%] -right-[2px] h-[14%] w-[3px] rounded-full bg-[#C5A059]/45"
      />

      <div
        className="relative overflow-hidden bg-[#FAF6F0]"
        style={{
          height: "var(--phone-h, calc(var(--phone-w) / 0.462))",
          borderRadius: "calc(var(--phone-w) * 0.115)",
        }}
      >
        <div className="flex h-full flex-col">
          {/* Device safe area: keeps the Dynamic Island clear of the app header */}
          <div
            data-testid="demo-phone-statusbar"
            className="relative shrink-0 overflow-hidden bg-[#FCF9F4]"
            style={{ height: "calc(var(--phone-w) * 0.112)" }}
          >
            <div className="flex h-full items-center justify-between px-[8.5%] text-[#1D1612]">
              <span
                className="font-mono-num leading-none font-semibold"
                style={{ fontSize: "calc(var(--phone-w) * 0.032)" }}
              >
                09:41
              </span>
              <span
                className="flex items-center leading-none"
                style={{ gap: "calc(var(--phone-w) * 0.014)" }}
              >
                <span
                  className="font-mono-num font-semibold"
                  style={{ fontSize: "calc(var(--phone-w) * 0.026)" }}
                >
                  5G
                </span>
                <span
                  className="relative inline-block rounded-[3px] border border-[#1D1612]/55"
                  style={{
                    width: "calc(var(--phone-w) * 0.062)",
                    height: "calc(var(--phone-w) * 0.03)",
                    padding: "1.5px",
                  }}
                >
                  <span className="block h-full w-full rounded-[1px] bg-[#1E6B47]" />
                </span>
              </span>
            </div>

            {/* Dynamic Island style camera pill, inside the safe area */}
            <span
              data-testid="demo-phone-camera"
              aria-hidden="true"
              className="pointer-events-none absolute left-1/2 z-20 -translate-x-1/2 rounded-full bg-[#0B0907] shadow-[inset_0_1px_0_rgba(255,255,255,0.08)]"
              style={{
                top: "calc(var(--phone-w) * 0.022)",
                width: "28%",
                height: "calc(var(--phone-w) * 0.068)",
              }}
            />
          </div>

          {/* App viewport starts below the camera pill */}
          <div className="relative min-h-0 flex-1 overflow-hidden">{children}</div>
        </div>

        {/* Inner glass hairline */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-10 ring-1 ring-white/10 ring-inset"
          style={{ borderRadius: "calc(var(--phone-w) * 0.115)" }}
        />
      </div>
    </div>
  );
}
