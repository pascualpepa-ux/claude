import { describe, expect, it } from "vitest";
import { answerError, isValidInviteCode, medal, normalizeInviteCode, timeAgo } from "./rules";

describe("reglas", () => {
  it("rechaza explicaciones de menos de 80 caracteres", () => {
    expect(answerError("x = 2")).toMatch(/al menos 80/);
    expect(answerError(" ".repeat(100) + "corta")).toMatch(/al menos 80/);
    expect(answerError("a".repeat(80))).toBeNull();
  });

  it("normaliza y valida el código de invitación", () => {
    expect(normalizeInviteCode(" abc def ")).toBe("ABCDEF");
    expect(isValidInviteCode("ABCDEF")).toBe(true);
    expect(isValidInviteCode("ABC12F")).toBe(false);
    expect(isValidInviteCode("ABCDE")).toBe(false);
  });

  it("da medallas al top 3", () => {
    expect([0, 1, 2, 3].map(medal)).toEqual(["🥇", "🥈", "🥉", ""]);
  });

  it("formatea el tiempo relativo", () => {
    const now = new Date("2026-12-09T12:00:00Z");
    expect(timeAgo("2026-12-09T11:59:30Z", now)).toBe("recién");
    expect(timeAgo("2026-12-09T11:55:00Z", now)).toBe("hace 5 min");
    expect(timeAgo("2026-12-09T09:00:00Z", now)).toBe("hace 3 h");
    expect(timeAgo("2026-12-08T12:00:00Z", now)).toBe("hace 1 día");
  });
});

import { safeNext } from "./redirect";

describe("safeNext", () => {
  it("solo permite rutas internas", () => {
    expect(safeNext("/g/123")).toBe("/g/123");
    expect(safeNext("//evil.com")).toBe("/");
    expect(safeNext("https://evil.com")).toBe("/");
    expect(safeNext("/\\evil.com")).toBe("/");
    expect(safeNext(null)).toBe("/");
  });
});
