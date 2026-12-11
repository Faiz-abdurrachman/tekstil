import { afterEach, describe, expect, it, vi } from "vitest";
import net from "node:net";
import { configureTelegramNetwork } from "./telegram-api";

describe("configureTelegramNetwork (IPv6 Happy Eyeballs hardening)", () => {
  const originalVercel = process.env.VERCEL;
  const originalForce = process.env.TELEGRAM_FORCE_IPV4;

  afterEach(() => {
    if (originalVercel === undefined) delete process.env.VERCEL;
    else process.env.VERCEL = originalVercel;
    if (originalForce === undefined) delete process.env.TELEGRAM_FORCE_IPV4;
    else process.env.TELEGRAM_FORCE_IPV4 = originalForce;
    vi.restoreAllMocks();
  });

  it("disables autoSelectFamily on local processes", () => {
    delete process.env.VERCEL;
    delete process.env.TELEGRAM_FORCE_IPV4;
    const spy = vi.spyOn(net, "setDefaultAutoSelectFamily").mockImplementation(() => {});
    configureTelegramNetwork();
    expect(spy).toHaveBeenCalledWith(false);
  });

  it("does not touch networking on Vercel", () => {
    process.env.VERCEL = "1";
    const spy = vi.spyOn(net, "setDefaultAutoSelectFamily").mockImplementation(() => {});
    configureTelegramNetwork();
    expect(spy).not.toHaveBeenCalled();
  });

  it("honors the TELEGRAM_FORCE_IPV4=0 opt-out", () => {
    delete process.env.VERCEL;
    process.env.TELEGRAM_FORCE_IPV4 = "0";
    const spy = vi.spyOn(net, "setDefaultAutoSelectFamily").mockImplementation(() => {});
    configureTelegramNetwork();
    expect(spy).not.toHaveBeenCalled();
  });
});
