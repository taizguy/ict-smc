export interface CurriculumSource {
  title: string;
  url: string;
  scope: string;
  passages?: { label: string; url: string; note: string }[];
}

// This date records our editorial clarification, not a full video/transcript review.
export const curriculumReviewDate = '2026-10-19';
export const curriculumReviewLabel = '19 October 2026';

export const ictOfficialAccounts = {
  youtube: 'https://www.youtube.com/innercircletrader',
  x: 'https://x.com/I_Am_The_ICT',
};

export const curriculumSources = {
  breaker2022: { title: "ICT 2022 Mentorship — Episode 39", url: "https://www.youtube.com/watch?v=yFpHbBnsK_c&t=1220s", scope: '' },
  swingElementsCore: { title: "ICT Core Month 6 — Elements To Successful Swing Trading", url: "https://www.youtube.com/watch?v=Xs1i0aIeTME&t=24s", scope: '' },
  swingClassicCore: { title: "ICT Core Month 6 — Classic Swing Trading Approach", url: "https://www.youtube.com/watch?v=g--tikwaupk&t=39s", scope: '' },
  cotCore: { title: "ICT Core Month 10 — Commitment Of Traders", url: "https://www.youtube.com/watch?v=9H4iaaQXV5Y&t=48s", scope: '' },
  openInterestCore: { title: "ICT Core Month 10 — Open Interest & Smart Money Footprints", url: "https://www.youtube.com/watch?v=qRYkTWePXF0&t=138s", scope: '' },
  cotDefinitions: {"title":"CFTC — About the COT Reports and release schedule","url":"https://www.cftc.gov/MarketReports/CommitmentsofTraders/AbouttheCOTReports/index.htm","scope":"Reviewed 20 October 2026: report coverage, Tuesday snapshots and usual Friday 15:30 Eastern publication. Consult the release schedule for holiday exceptions."},
  cotCategories: {"title":"CFTC — COT Explanatory Notes","url":"https://www.cftc.gov/MarketReports/CommitmentsofTraders/ExplanatoryNotes/index.htm","scope":"Reviewed 20 October 2026: commercial classification and the limits of nonreportable-position categories. Category labels do not reveal every trader’s intent."},
  openInterestDefinition: {"title":"CME Group — About Volume","url":"https://www.cmegroup.com/trading/about-volume.html","scope":"Reviewed 20 October 2026: each open contract has a buyer and seller, but open interest counts one side. The aggregate does not identify which category bought."},
  reaperVariant2026: { title: "Futures Commentary — 9 June 2026: Reaper Variant", url: "https://www.youtube.com/watch?v=18vX-vv2bsg&t=1010s", scope: '' },
  suspension2026: { title: "ICT 2026 Futures Weekend Review — 11 April 2026", url: "https://www.youtube.com/watch?v=RY67bW2UhxY&t=650s", scope: '' },
  enigma2026: { title: "Enigma FVG Projections & Protractions — 27 June 2026", url: "https://www.youtube.com/watch?v=rbNhlJSXDaA&t=660s", scope: '' },
  reaperExample2026: { title: "ICT Reaper FVG — Long NQ Terminus Daily V.I., 8 June 2026", url: "https://www.youtube.com/watch?v=kzeFqGK9gCQ", scope: '' },
  premarket2026: { title: "Midnight ET Principles in Relationship to Pre-Market Session", url: "https://www.youtube.com/watch?v=KHkUPAsdyfk", scope: '' },
  firstHour2026: { title: "Friday Review on NQ — Pre-Market Session Rules Revisited", url: "https://www.youtube.com/watch?v=4KW2acdPi-M&t=1050s", scope: '' },
  quarterlyCore: { title: "ICT Core Month 5 — Using IPDA Data Ranges", url: "https://www.youtube.com/watch?v=LRKtiysz4nA&t=996s", scope: '' },
  allocationCore: { title: "ICT Core Month 5 — Money Management", url: "https://www.youtube.com/watch?v=crPpMwgwa7k&t=382s", scope: '' },
  twentyPipsCore: { title: "ICT Core Month 9 — 20 Pips Per Day", url: "https://www.youtube.com/watch?v=km0haQkTalc", scope: '' },
  routineCore: { title: "ICT Core Month 9 — Day Trade Routine", url: "https://www.youtube.com/watch?v=cqf8nH54bb8&t=2576s", scope: '' },
  reversalsCore: { title: "ICT Core Month 9 — Market Reversals", url: "https://www.youtube.com/watch?v=KrGTimL3YRQ&t=483s", scope: '' },
  venom2025: { title: "2025 ICT Lecture — Venom Model Tutorial, 3 April 2025", url: "https://www.youtube.com/watch?v=7wL2oyebbvU", scope: '' },
  sickSister2023: { title: "2023 ICT — Sick Sister Consolidation Example, 8 May 2023", url: "https://www.youtube.com/watch?v=VSSwM6rDIg0", scope: '' },
  onboarding2026: { title: "2026 ICT — How New Students Should Start, Part 1", url: "https://www.youtube.com/watch?v=BWEPtHZ1Y2Y", scope: '' },
  nfp2026: { title: "2026 ICT — NFP Nasdaq Study Example", url: "https://www.youtube.com/watch?v=hIusATccCcM", scope: '' },
  firstGap2025: { title: "2025 ICT Lecture — How to Disqualify First Presented FVGs", url: "https://www.youtube.com/watch?v=y63zsrLCcCw&t=480s", scope: '' },
  coreMultiAsset: { title: "ICT Core Month 10 — Importance of Multi-Asset Analysis", url: "https://www.youtube.com/watch?v=gs3KMgz84yc", scope: '' },
  charter13: { title: "ICT Charter Price Action Model 13 — 2022 Model Follow-up", url: "https://www.youtube.com/watch?v=kNlySn81dmo", scope: '' },
  silverBullet2023: { title: "2023 ICT Mentorship — Silver Bullet Time Based Trading Model", url: "https://www.youtube.com/watch?v=tRq1hyGGtl4", scope: '' },
  structure: { title: "ICT 2022 Mentorship — Episode 3", url: "https://www.youtube.com/watch?v=nQfHZ2DEJ8c", scope: '' },
  gaps: { title: "ICT 2022 Mentorship — Episode 6", url: "https://www.youtube.com/watch?v=Bkt8B3kLATQ", scope: '' },
  orderBlocks2022: { title: "ICT 2022 Episode 3 — Order Block Discussion", url: "https://www.youtube.com/watch?v=nQfHZ2DEJ8c", scope: '' },
  blocks: { title: "ICT Order Blocks & Tape Reading — 18 April 2024", url: "https://www.youtube.com/watch?v=BxR3tVRS_FI", scope: '' },
  ote: { title: "OTE Primer — Intro To ICT Optimal Trade Entry", url: "https://www.youtube.com/watch?v=Cg0-CFJOJvg", scope: '' },
  matching: {"title":"CME Group — How Agricultural Markets Operate","url":"https://www.cmegroup.com/education/articles-and-reports/overview-what-makes-ags-markets-work","scope":"Exchange explanation of matching and allocation, including FIFO and pro-rata. Check the rules for the particular product and venue."},
  stops: {"title":"Investor.gov — Stop Order","url":"https://www.investor.gov/introduction-investing/investing-basics/glossary/stop-order","scope":"Stock stop-market orders become market orders when triggered and may execute away from the stop price. Other products and order types have their own rules."},
  hours: {"title":"NYSE — Holidays and Trading Hours","url":"https://www.nyse.com/trade/hours-calendars","scope":"Primary reference for the normal U.S. equity core session and calendar exceptions; it does not define every futures or FX session."},
  clock: {"title":"NIST — Daylight Saving Time Rules","url":"https://www.nist.gov/pml/time-and-frequency-division/popular-links/daylight-saving-time-dst","scope":"Primary reference for U.S. clock changes. Convert New York session references using the date rather than a fixed UTC offset."},
  mnq: {"title":"CME Group — Micro E-mini Nasdaq-100 Specifications","url":"https://www.cmegroup.com/markets/equities/nasdaq/micro-e-mini-nasdaq-100.contractSpecs.html","scope":"MNQ uses $2 per index point and a 0.25-point minimum tick. Distinguish the $0.50 tick value from the point value."},
  employment: {"title":"BLS — Employment Situation Release Schedule","url":"https://www.bls.gov/schedule/news_release/empsit.htm","scope":"Check the actual release date and time; do not replace the official schedule with an unchanging first-Friday assumption."},
  fed: {"title":"Federal Reserve — FOMC Calendars","url":"https://www.federalreserve.gov/monetarypolicy/fomccalendars.htm","scope":"Primary meeting and release calendar. A decision statement and a press conference are separate events."},
};

export function isEpisodeOrVideoSource(source: Pick<CurriculumSource, 'title' | 'url'>): boolean {
  return (
    /youtube\.com|youtu\.be|playlist\?list=/i.test(source.url) ||
    /\b(episode\s+\d+|ep\.?\s*\d+|ict\s+20\d\d|ict\s+core\s+month|month\s+\d+|mentorship|the inner circle trader\s+—)/i.test(
      source.title,
    )
  );
}

export const curriculumReviewCopy = {
  heading: 'Sources and interpretation',
  date: 'Editorial clarification updated',
  scope: 'LearnSMC explanations and checklists are original study notes. Reference links below document official exchange, regulatory, or technical specifications; independent verification of trading performance is not claimed.',
  subjectivity: 'Where judgment is involved',
  exercise: 'Before chart replay, write the instrument, timeframe, session, entry condition, invalidation and costs. Record qualifying failures as well as successes, and keep later data separate from the examples used to choose your rules.',
  primary: 'Official specifications and reference documentation',
  accounts: 'Official ICT accounts',
  youtube: 'ICT YouTube channel',
  x: 'ICT on X',
  access: 'The X profile could not be read during this review. No post-specific claims or quotations have been added.',
  corrections: 'Report a content correction',
};
