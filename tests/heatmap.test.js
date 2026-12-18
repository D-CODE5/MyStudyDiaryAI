const { describe, it } = require("node:test");
const assert = require("node:assert/strict");
const {
  obtenerFechaLocal,
  isValidIsoDate,
  getHeatmapStartDate,
  getIntensityLevel,
  aggregateDailyMinutes,
  getMonthLabels,
  buildHeatmapData,
  formatHeatmapDetail,
} = require("../app.js");

describe("isValidIsoDate", () => {
  it("accepts valid calendar dates including leap years", () => {
    assert.equal(isValidIsoDate("2026-12-18"), true);
    assert.equal(isValidIsoDate("2024-02-29"), true);
    assert.equal(isValidIsoDate("2027-01-01"), true);
  });

  it("rejects non-existent dates and malformed values", () => {
    assert.equal(isValidIsoDate("2026-02-29"), false);
    assert.equal(isValidIsoDate("2026-02-31"), false);
    assert.equal(isValidIsoDate("18/12/2026"), false);
    assert.equal(isValidIsoDate(""), false);
    assert.equal(isValidIsoDate(null), false);
  });
});

describe("getHeatmapStartDate", () => {
  it("starts 77 days earlier when today is Monday", () => {
    // 2026-12-14 is Monday
    assert.equal(getHeatmapStartDate("2026-12-14"), "2026-09-28");
  });

  it("starts 83 days earlier when today is Sunday", () => {
    // 2026-12-20 is Sunday
    assert.equal(getHeatmapStartDate("2026-12-20"), "2026-09-28");
  });

  it("crosses year boundaries accurately", () => {
    // 2027-01-01 is Friday -> current week Monday is 2026-12-28 -> minus 77 days is 2026-10-12
    assert.equal(getHeatmapStartDate("2027-01-01"), "2026-10-12");
  });
});

describe("getIntensityLevel", () => {
  it("handles exact thresholds, decimals, extreme values, and invalid inputs", () => {
    assert.equal(getIntensityLevel(0), 0);
    assert.equal(getIntensityLevel(-10), 0);
    assert.equal(getIntensityLevel(NaN), 0);
    assert.equal(getIntensityLevel(Infinity), 0);
    assert.equal(getIntensityLevel(0.5), 1);
    assert.equal(getIntensityLevel(1), 1);
    assert.equal(getIntensityLevel(29), 1);
    assert.equal(getIntensityLevel(29.9), 1);
    assert.equal(getIntensityLevel(30), 2);
    assert.equal(getIntensityLevel(59), 2);
    assert.equal(getIntensityLevel(59.5), 2);
    assert.equal(getIntensityLevel(60), 3);
    assert.equal(getIntensityLevel(119), 3);
    assert.equal(getIntensityLevel(119.5), 3);
    assert.equal(getIntensityLevel(120), 4);
    assert.equal(getIntensityLevel(1500), 4);
  });
});

describe("aggregateDailyMinutes", () => {
  it("returns an empty map for empty or invalid input", () => {
    assert.equal(aggregateDailyMinutes([], "2026-12-18").size, 0);
    assert.equal(aggregateDailyMinutes(null, "2026-12-18").size, 0);
  });

  it("sums multiple sessions on the same day across level thresholds", () => {
    const totals = aggregateDailyMinutes(
      [
        { date: "2026-12-18", topic: "JS", minutes: 15 },
        { date: "2026-12-18", topic: "CSS", minutes: 20 },
        { date: "2026-12-18", topic: "HTML", minutes: 25 },
      ],
      "2026-12-18"
    );
    assert.equal(totals.get("2026-12-18"), 60);
    assert.equal(getIntensityLevel(totals.get("2026-12-18")), 3);
  });

  it("excludes future dates and invalid records while preserving legacy format compatibility", () => {
    const totals = aggregateDailyMinutes(
      [
        { fecha: "2026-12-17", tema: "Legacy", minutos: "30" },
        { date: "2026-12-18", topic: "Hoy", minutes: 20 },
        { date: "2026-12-19", topic: "Futuro", minutes: 100 },
        { date: "2026-02-31", topic: "Invalida", minutes: 50 },
        { date: "2026-12-16", topic: "Cero", minutes: 0 },
        { date: "2026-12-15", topic: "Negativa", minutes: -5 },
        { date: "2026-12-14", topic: "Texto", minutes: "abc" },
        { date: "2026-12-13", topic: "Infinito", minutes: Infinity },
        null,
      ],
      "2026-12-18"
    );

    assert.equal(totals.size, 2);
    assert.equal(totals.get("2026-12-17"), 30);
    assert.equal(totals.get("2026-12-18"), 20);
    assert.equal(totals.has("2026-12-19"), false);
  });

  it("keeps sessions logged at 00:30 local time on the new local day", () => {
    const earlyLocal = new Date(2026, 11, 1, 0, 30, 0);
    const localIso = obtenerFechaLocal(earlyLocal);
    const totals = aggregateDailyMinutes(
      [{ date: localIso, topic: "Madrugada", minutes: 40 }],
      localIso
    );
    assert.equal(localIso, "2026-12-01");
    assert.equal(totals.get("2026-12-01"), 40);
    assert.equal(totals.has("2026-11-30"), false);
  });
});

describe("buildHeatmapData and getMonthLabels", () => {
  it("always produces 12 weeks x 7 days (84 cells) with exact today and future flags", () => {
    // 2026-12-18 is Friday -> Saturday (19) and Sunday (20) are future
    const data = buildHeatmapData(
      [
        { date: "2026-09-27", topic: "Fuera de rango", minutes: 60 },
        { date: "2026-09-28", topic: "Borde incluido", minutes: 25 },
        { date: "2026-12-18", topic: "Hoy", minutes: 45 },
        { date: "2026-12-19", topic: "Futuro", minutes: 90 },
      ],
      "2026-12-18"
    );

    assert.equal(data.startDate, "2026-09-28");
    assert.equal(data.weeks.length, 12);

    const flat = data.weeks.flat();
    assert.equal(flat.length, 84);
    assert.equal(new Set(flat.map((c) => c.date)).size, 84);

    assert.equal(flat[0].date, "2026-09-28");
    assert.equal(flat[0].minutes, 25);
    assert.equal(flat[0].level, 1);

    const todayCells = flat.filter((c) => c.isToday);
    assert.equal(todayCells.length, 1);
    assert.equal(todayCells[0].date, "2026-12-18");
    assert.equal(todayCells[0].level, 2);

    const futureCells = flat.filter((c) => c.isFuture);
    assert.deepEqual(
      futureCells.map((c) => c.date),
      ["2026-12-19", "2026-12-20"]
    );
    assert.ok(futureCells.every((c) => c.level === null && c.minutes === 0));
  });

  it("handles Monday (6 future days), Sunday (0 future days), DST transitions, and leap year", () => {
    const mondayData = buildHeatmapData([], "2026-12-14");
    assert.equal(mondayData.weeks.flat().filter((c) => c.isFuture).length, 6);
    assert.equal(mondayData.startDate, "2026-09-28");

    const sundayData = buildHeatmapData([], "2026-12-20");
    assert.equal(sundayData.weeks.flat().filter((c) => c.isFuture).length, 0);
    assert.equal(sundayData.startDate, "2026-09-28");

    // DST spring (last Sunday of March 2026-03-29)
    const dstSpring = buildHeatmapData([], "2026-04-05");
    assert.equal(new Set(dstSpring.weeks.flat().map((c) => c.date)).size, 84);
    assert.ok(dstSpring.weeks.flat().some((c) => c.date === "2026-03-29"));

    // DST autumn (last Sunday of October 2026-10-25)
    const dstAutumn = buildHeatmapData([], "2026-11-01");
    assert.equal(new Set(dstAutumn.weeks.flat().map((c) => c.date)).size, 84);
    assert.ok(dstAutumn.weeks.flat().some((c) => c.date === "2026-10-25"));

    // Leap year 2024
    const leapData = buildHeatmapData([], "2024-03-10");
    assert.equal(new Set(leapData.weeks.flat().map((c) => c.date)).size, 84);
    assert.ok(leapData.weeks.flat().some((c) => c.date === "2024-02-29"));
  });

  it("labels column 0 by its month start and avoids overlapping month labels with column 1", () => {
    // 2026-09-28..2026-10-04 contains 2026-10-01 in column 0 -> label[0] is "oct"
    const data = buildHeatmapData([], "2026-12-18");
    assert.equal(data.monthLabels.length, 12);
    assert.equal(data.monthLabels[0], "oct");
    assert.ok(data.monthLabels.includes("nov"));
    assert.ok(data.monthLabels.includes("dic"));

    // Overlap check when 1st of month is in column 1
    const customWeeks = Array.from({ length: 12 }, (_, i) =>
      Array.from({ length: 7 }, (__, j) => ({
        date: i === 0 && j === 0 ? "2026-09-28" : i === 1 && j === 3 ? "2026-10-01" : "2026-10-15",
      }))
    );
    const labels = getMonthLabels(customWeeks);
    assert.equal(labels[0], "");
    assert.equal(labels[1], "oct");
  });
});

describe("formatHeatmapDetail", () => {
  it("formats past, empty, singular, and future cells in Spanish", () => {
    assert.equal(
      formatHeatmapDetail({ date: "2026-12-18", minutes: 45, isFuture: false }),
      "18 dic 2026: 45 min"
    );
    assert.equal(
      formatHeatmapDetail({ date: "2026-12-15", minutes: 0, isFuture: false }),
      "15 dic 2026: 0 min"
    );
    assert.equal(
      formatHeatmapDetail({ date: "2026-12-14", minutes: 1, isFuture: false }),
      "14 dic 2026: 1 min"
    );
    assert.equal(
      formatHeatmapDetail({ date: "2026-12-20", minutes: 0, isFuture: true }),
      "20 dic 2026: futuro"
    );
  });
});
