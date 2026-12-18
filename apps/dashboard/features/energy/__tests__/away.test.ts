import { describe, expect, it } from "vitest"

import { clipAwayBands, clipDailyBands, isInAwayBand } from "../away"
import { AwayPeriodSchema } from "../schemas"

const T = (iso: string) => Date.parse(iso)

describe("AwayPeriodSchema", () => {
  it("parses aware datetimes to epoch ms, defaults kind, and ignores unknown fields", () => {
    const parsed = AwayPeriodSchema.parse({
      start: "2026-12-16T00:00:00+07:00",
      end: "2026-12-18T00:00:00+07:00",
      confidence: 0.92,
      extra_field: "ignored",
    })
    expect(parsed).toEqual({
      start: T("2026-12-16T00:00:00+07:00"),
      end: T("2026-12-18T00:00:00+07:00"),
      kind: "away",
      confidence: 0.92,
    })
  })

  it("rejects naive datetimes, out-of-range confidence, and unknown kinds", () => {
    expect(() =>
      AwayPeriodSchema.parse({
        start: "2026-12-16T00:00:00",
        end: "2026-12-18T00:00:00+07:00",
        kind: "away",
        confidence: 0.9,
      })
    ).toThrow()

    expect(() =>
      AwayPeriodSchema.parse({
        start: "2026-12-16T00:00:00Z",
        end: "2026-12-18T00:00:00Z",
        kind: "away",
        confidence: 1.2,
      })
    ).toThrow()

    expect(() =>
      AwayPeriodSchema.parse({
        start: "2026-12-16T00:00:00Z",
        end: "2026-12-18T00:00:00Z",
        kind: "home",
        confidence: 0.8,
      })
    ).toThrow()
  })
})

describe("clipAwayBands", () => {
  const rangeStart = T("2026-12-12T00:00:00+07:00")
  const rangeEnd = T("2026-12-19T00:00:00+07:00")

  it("returns no bands when there are no periods or none overlap the range", () => {
    expect(clipAwayBands([], rangeStart, rangeEnd)).toEqual([])
    expect(
      clipAwayBands(
        [
          {
            start: T("2026-12-01T00:00:00+07:00"),
            end: T("2026-12-12T00:00:00+07:00"), // touches left edge only
          },
          {
            start: T("2026-12-19T00:00:00+07:00"), // touches right edge only
            end: T("2026-12-20T00:00:00+07:00"),
          },
        ],
        rangeStart,
        rangeEnd
      )
    ).toEqual([])
  })

  it("clips periods that extend outside either side of the range", () => {
    expect(
      clipAwayBands(
        [
          {
            start: T("2026-12-10T00:00:00+07:00"),
            end: T("2026-12-13T12:00:00+07:00"),
          },
          {
            start: T("2026-12-18T06:00:00+07:00"),
            end: T("2026-12-21T00:00:00+07:00"),
          },
        ],
        rangeStart,
        rangeEnd
      )
    ).toEqual([
      { start: rangeStart, end: T("2026-12-13T12:00:00+07:00") },
      { start: T("2026-12-18T06:00:00+07:00"), end: rangeEnd },
    ])
  })

  it("keeps interior periods intact, sorts, merges overlapping/adjacent ones, and drops inverted spans", () => {
    expect(
      clipAwayBands(
        [
          {
            start: T("2026-12-17T00:00:00+07:00"),
            end: T("2026-12-18T00:00:00+07:00"),
          },
          {
            start: T("2026-12-16T00:00:00+07:00"),
            end: T("2026-12-17T00:00:00+07:00"),
          },
          {
            start: T("2026-12-15T00:00:00+07:00"),
            end: T("2026-12-14T00:00:00+07:00"), // inverted
          },
        ],
        rangeStart,
        rangeEnd
      )
    ).toEqual([
      {
        start: T("2026-12-16T00:00:00+07:00"),
        end: T("2026-12-18T00:00:00+07:00"),
      },
    ])
    expect(
      clipAwayBands(
        [{ start: rangeStart, end: rangeEnd }],
        rangeEnd,
        rangeStart
      )
    ).toEqual([])
  })
})

describe("clipDailyBands", () => {
  const dates = [
    "2026-12-14",
    "2026-12-15",
    "2026-12-16",
    "2026-12-17",
    "2026-12-18",
  ]

  it("maps whole local away days to exact slot indices and clips overhanging periods", () => {
    expect(clipDailyBands([], dates)).toEqual([])
    expect(
      clipDailyBands(
        [
          {
            start: T("2026-12-16T00:00:00+07:00"),
            end: T("2026-12-18T00:00:00+07:00"),
          },
        ],
        dates
      )
    ).toEqual([{ from: 2, to: 4 }])

    // Partly before the first displayed day
    expect(
      clipDailyBands(
        [
          {
            start: T("2026-12-12T00:00:00+07:00"),
            end: T("2026-12-15T12:00:00+07:00"),
          },
        ],
        dates
      )
    ).toEqual([{ from: 0, to: 1.5 }])
  })

  it("returns no bands when dates is empty or period does not overlap", () => {
    expect(
      clipDailyBands(
        [
          {
            start: T("2026-12-16T00:00:00+07:00"),
            end: T("2026-12-18T00:00:00+07:00"),
          },
        ],
        []
      )
    ).toEqual([])
    expect(
      clipDailyBands(
        [
          {
            start: T("2026-12-01T00:00:00+07:00"),
            end: T("2026-12-03T00:00:00+07:00"),
          },
        ],
        dates
      )
    ).toEqual([])
  })
})

describe("isInAwayBand", () => {
  it("matches timestamps inside [start, end) and excludes the end instant", () => {
    const bands = [
      {
        start: T("2026-12-16T00:00:00+07:00"),
        end: T("2026-12-18T00:00:00+07:00"),
      },
    ]
    expect(isInAwayBand(T("2026-12-15T23:59:59+07:00"), bands)).toBe(false)
    expect(isInAwayBand(T("2026-12-16T00:00:00+07:00"), bands)).toBe(true)
    expect(isInAwayBand(T("2026-12-17T12:00:00+07:00"), bands)).toBe(true)
    expect(isInAwayBand(T("2026-12-18T00:00:00+07:00"), bands)).toBe(false)
  })
})
