const MAX_ROWS = 16;

const strings = {
  en: {
    towards: "Towards",
    cancelled: "Cancelled",
    failed: "No data from OVapi",
    empty: "No departures",
  },
  nl: {
    towards: "Richting",
    cancelled: "Rijdt niet",
    failed: "Geen data van OVapi",
    empty: "Geen vertrektijden",
  },
};

// This converts a date object to the local time format expected by the OVapi.
const local_now = (date = new Date()) => {
  const format = new Intl.DateTimeFormat("en-US", {
    timeZone: "Europe/Amsterdam",
    hourCycle: "h23",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  });

  const parts = format.formatToParts(date).map((p) => [p.type, p.value]);
  const { year, month, day, hour, minute, second } = Object.fromEntries(parts);
  return `${year}-${month}-${day}T${hour}:${minute}:${second}`;
};

const minutes = (iso) => Math.floor(Date.parse(`${iso}Z`) / 60000);

function run(input, now = local_now()) {
  const settings = input.trmnl?.plugin_settings?.custom_fields_values ?? {};

  const stops = Object.values(input).filter((stop) => stop?.Stop);
  const station = stops[0]?.Stop.TimingPointName ?? "RET metro";

  const { aliases = {} } = JSON.parse(settings.config || "{}");

  const upcoming = stops
    .flatMap((stop) => Object.values(stop.Passes ?? {}))
    .filter((p) => p.TransportType == "METRO")
    .filter((p) => p.JourneyStopType != "LAST")
    .filter((p) => p.TripStopStatus != "PASSED")
    .filter((p) => p.ExpectedDepartureTime >= now)
    .sort((a, b) =>
      a.ExpectedDepartureTime.localeCompare(b.ExpectedDepartureTime),
    );

  let lists = [upcoming];

  if (settings.view == "split") {
    const directions = [2, 1]
      .map((d) => upcoming.filter((p) => p.LineDirection == d))
      .filter((ps) => ps.length);

    // Only show separate lists if both directions actually have departures.
    if (directions.length) lists = directions;
  }

  const groups = lists.map((passes) => {
    const departures = passes.slice(0, MAX_ROWS).map((p) => ({
      line: p.LinePublicNumber,
      destination: aliases[p.DestinationName50] ?? p.DestinationName50,
      time: p.TargetDepartureTime.slice(11, 16),
      delay: Math.max(
        0,
        minutes(p.ExpectedDepartureTime) - minutes(p.TargetDepartureTime),
      ),
      cancelled: p.TripStopStatus == "CANCEL",
    }));

    const destinations = new Set(departures.map((d) => d.destination));
    return { name: [...destinations].join(" / "), departures };
  });

  return {
    station: aliases[station] ?? station,
    updated: now.slice(11, 16),
    failed: !stops.length,
    t: strings[settings.language] ?? strings.en,
    groups,
  };
}

// Backwards-compatibility
function transform(input) {
  return run(input);
}
