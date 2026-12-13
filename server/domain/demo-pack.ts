import { defaultServiceTypes, type VehicleData } from "./vehicles.js";
export const DEMO_PACK = "asset-category-examples-v1";
const categories = [
  {
    code: "bb",
    type: "Billboards",
    owner: "Outdoor Network",
    locations: [
      "Delft roadside site",
      "Stellenbosch Arterial site",
      "Milnerton commercial site",
      "Bellville arterial site",
      "Airport approach site",
    ],
    work: [
      "Inspection",
      "Painting / corrosion treatment",
      "Structural repairs",
      "Electrical / lighting",
      "Corrective repairs",
    ],
  },
  {
    code: "tv",
    type: "TVs",
    owner: "Airports",
    locations: [
      "Departures waiting lounge",
      "Arrivals concourse",
      "Check-in hall",
      "Boarding gate lounge",
      "Baggage reclaim hall",
    ],
    work: [
      "Inspection",
      "Electrical / lighting",
      "Cleaning",
      "Corrective repairs",
      "Preventive maintenance",
    ],
  },
  {
    code: "bw",
    type: "Ball Washers",
    owner: "Golf Adds",
    locations: [
      "Practice tee station",
      "First tee station",
      "Ninth tee station",
      "Halfway-house tee",
      "Eighteenth tee station",
    ],
    work: [
      "Cleaning",
      "Preventive maintenance",
      "Painting / corrosion treatment",
      "Corrective repairs",
      "Inspection",
    ],
  },
  {
    code: "cl",
    type: "Clocks",
    owner: "Airports",
    locations: [
      "Terminal entrance clock",
      "Departures concourse clock",
      "Gate lounge clock",
      "Parking entrance clock",
      "Arrivals meeting-point clock",
    ],
    work: [
      "Inspection",
      "Electrical / lighting",
      "Cleaning",
      "Corrective repairs",
      "Preventive maintenance",
    ],
  },
  {
    code: "vh",
    type: "Vehicles",
    owner: "Outdoor Network",
    locations: [
      "Cape Town maintenance depot",
      "Airport maintenance depot",
      "Golf-course service depot",
      "Northern suburbs depot",
      "Stellenbosch maintenance depot",
    ],
    work: [
      "Inspection",
      "Preventive maintenance",
      "Corrective repairs",
      "Inspection",
      "Preventive maintenance",
    ],
  },
];
export const isPackDemoId = (id: string) =>
  /^DEMO-PACK-(BB|TV|BW|CL|VH)-00[1-5]$/.test(id);
export const isKnownDemoId = (id: string) =>
  isPackDemoId(id) || /^DEMO-BB-(00[1-9]|010)$/.test(id);
export function demoPhotoPath(id: string): string | null {
  const m = id.match(
    /^demo-pack-(bb|tv|bw|cl|vh)-00[1-5]-(overview|detail|context|closeup)$/,
  );
  if (m) {
    const category = m[1],
      view = ["overview", "context"].includes(m[2]) ? "overview" : "detail";
    if (category === "bb")
      return view === "overview"
        ? "/billboard-welcome.png"
        : "/demo-maintenance-detail.png";
    return (
      "/demo-assets/" +
      (
        { tv: "tv", bw: "washer", cl: "clock", vh: "vehicle" } as Record<
          string,
          string
        >
      )[category] +
      "-" +
      view +
      ".webp"
    );
  }
  if (/^demo-photo-(00[1-9]|010)-(overview|detail)$/.test(id))
    return id.endsWith("-overview")
      ? "/billboard-welcome.png"
      : "/demo-maintenance-detail.png";
  return null;
}
export function demoPack(now = new Date(), seedRun = "preview") {
  const today = now.toLocaleDateString("en-CA", {
    timeZone: "Africa/Johannesburg",
  });
  const day = (offset: number) =>
    new Date(Date.parse(today + "T10:00:00Z") + offset * 86400000)
      .toISOString()
      .slice(0, 10);
  const rating = ["Very Good", "Good", "Fair", "Poor", "Very Poor"],
    priorities = [
      "P4 — Low",
      "P3 — Medium",
      "P3 — Medium",
      "P2 — High",
      "P1 — Urgent",
    ];
  return categories.flatMap((category, c) =>
    Array.from({ length: 5 }, (_, i) => {
      const n = String(i + 1).padStart(3, "0"),
        id = "DEMO-PACK-" + category.code.toUpperCase() + "-" + n,
        recordedAt = day(-30) + "T09:00:00.000Z";
      const photos = ["overview", "detail"].map((view) => ({
        id: "demo-pack-" + category.code + "-" + n + "-" + view,
        asset_id: id,
        name: "DEMO " + category.type + " " + view + " · illustrative photo",
        type: category.code === "bb" ? "image/png" : "image/webp",
        uploaded_at: day(-100) + "T08:30:00.000Z",
        uploaded_by: "Demo assessor",
        comment:
          "Illustrative training photo for " +
          category.type +
          ". This is fictional example data; the image is reused across examples in this category.",
        visit_id: null,
        stamped_key: null,
        scanned_at: null,
        deleted_at: null,
      }));
      let vehicle: VehicleData | undefined;
      if (category.code === "vh") {
        const current = [49500, 59250, 71000, 87000, 107000][i],
          nextKm = current + [500, 750, 1000, 2200, -200][i],
          lastKm = nextKm - 15000;
        vehicle = {
          vehicleType: ["Bakkie / pickup", "Van", "Truck", "Car", "Bus"][i],
          registration: "DEMO VEH " + (i + 1),
          odometerKm: current,
          serviceIntervalKm: 15000,
          serviceIntervalMonths: 12,
          nextServiceKm: nextKm,
          nextServiceDate: day([2, 4, 7, 60, -2][i]),
          serviceTypes: [...defaultServiceTypes],
          trips: [
            {
              id: id + "-trip-1",
              startKm: current - 120,
              endKm: current - 60,
              startTime: day(-2) + "T06:00:00.000Z",
              endTime: day(-2) + "T08:00:00.000Z",
              purpose: "DEMO · Maintenance site visit",
              recordedBy: "Demo driver",
            },
            {
              id: id + "-trip-2",
              startKm: current - 55,
              endKm: current,
              startTime: day(-1) + "T07:00:00.000Z",
              endTime: day(-1) + "T09:00:00.000Z",
              purpose: "DEMO · Return to depot",
              recordedBy: "Demo driver",
            },
          ],
          services: [
            {
              id: id + "-service-1",
              date: day(-720),
              odometerKm: lastKm - 15000,
              type: "Minor service",
              provider: "Demo workshop",
              notes: "Fictional training service: oil, filters and inspection.",
              nextServiceKm: lastKm,
              nextServiceDate: day(-358),
              recordedBy: "Demo assessor",
            },
            {
              id: id + "-service-2",
              date: day(-358),
              odometerKm: lastKm,
              type: "Major service",
              provider: "Demo workshop",
              notes:
                "Fictional training service: full inspection and service plan.",
              nextServiceKm: nextKm,
              nextServiceDate: day([2, 4, 7, 60, -2][i]),
              recordedBy: "Demo assessor",
            },
          ],
        };
      }
      const asset = {
        id,
        demo: true,
        demoPack: DEMO_PACK,
        demoSeedRun: seedRun,
        assetType: category.type,
        company: category.owner,
        location: "DEMO · " + category.locations[i],
        advertiser: "Demo advertiser " + (i + 1),
        contact: "Demo contact",
        email: "",
        phone: "",
        gps: "",
        last: day(-30),
        next: day([2, 4, 7, -2, 6][i]),
        comments:
          "DEMO ONLY · " +
          category.type +
          " example " +
          (i + 1) +
          ". Fictional training record. Current condition: " +
          rating[i] +
          ". Illustrative photographs are not evidence of a real inspection.",
        condition: rating[i],
        priority: priorities[i],
        maintenanceType: category.work[i],
        assessor: "Demo assessor",
        assessorEmail: "demo@example.invalid",
        lastAssessmentDate: day(-30),
        nextAssessmentDate: day([7, 14, 30, 60, -1][i]),
        latestAssessmentId: id + "-assessment-current",
        ...(vehicle ? { vehicle } : {}),
      };
      const assessments = [
        {
          id: id + "-assessment-earlier",
          date: day(-100),
          nextDue: day(-30),
          condition: ["Good", "Fair", "Poor", "Fair", "Poor"][i],
          priority: "P3 — Medium",
          notes:
            "DEMO ONLY · Earlier illustrative condition assessment for comparison. No actual site inspection took place.",
        },
        {
          id: id + "-assessment-current",
          date: day(-30),
          nextDue: asset.nextAssessmentDate,
          condition: asset.condition,
          priority: asset.priority,
          notes: asset.comments,
        },
      ].map((a) => ({
        id: a.id,
        asset_id: id,
        assessment_date: a.date,
        next_due_date: a.nextDue,
        recorded_at: a.date + "T09:00:00.000Z",
        recorded_by: "Demo assessor",
        condition: a.condition,
        priority: a.priority,
        snapshot: JSON.stringify({
          asset: {
            ...asset,
            condition: a.condition,
            priority: a.priority,
            comments: a.notes,
          },
          assessmentDate: a.date,
          nextDueDate: a.nextDue,
          recordedAt: a.date + "T09:00:00.000Z",
          recordedBy: "Demo assessor",
          photos,
        }),
      }));
      return { asset, photos, assessments, updated: recordedAt };
    }),
  );
}
