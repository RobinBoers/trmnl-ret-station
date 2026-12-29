const minutes = iso => Math.floor(Date.parse(`${iso}Z`) / 60000)

// OVapi timestamps are local time without offset; parts, as not every runtime ships all locales
const localNow = (date = new Date()) => {
  const { year, month, day, hour, minute, second } = Object.fromEntries(
    new Intl.DateTimeFormat('en-US', {
      timeZone: 'Europe/Amsterdam',
      hourCycle: 'h23',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    }).formatToParts(date).map(p => [p.type, p.value]))
  return `${year}-${month}-${day}T${hour}:${minute}:${second}`
}

const departure = pass => ({
  line: pass.LinePublicNumber,
  destination: pass.DestinationName50,
  time: pass.TargetDepartureTime.slice(11, 16),
  delay: Math.max(0, minutes(pass.ExpectedDepartureTime) - minutes(pass.TargetDepartureTime)),
  cancelled: pass.TripStopStatus == 'CANCEL',
})

const unique = xs => [...new Set(xs)]

const strings = {
  en: { towards: 'Towards', cancelled: 'Cancelled', failed: 'No data from OVapi', empty: 'No departures' },
  nl: { towards: 'Richting', cancelled: 'Rijdt niet', failed: 'Geen data van OVapi', empty: 'Geen vertrekken' },
}

function run(input, now = localNow()) {
  const { view, language } = input.trmnl?.plugin_settings?.custom_fields_values ?? {}
  const stops = Object.values(input).filter(stop => stop?.Stop)

  // LAST: arrivals at a terminus
  const upcoming = stops
    .flatMap(stop => Object.values(stop.Passes ?? {}))
    .filter(p => p.TransportType == 'METRO' && p.JourneyStopType != 'LAST')
    .filter(p => p.TripStopStatus != 'PASSED' && p.ExpectedDepartureTime >= now)
    .sort((a, b) => a.ExpectedDepartureTime.localeCompare(b.ExpectedDepartureTime))

  const directions = view == 'split'
    ? [2, 1].map(d => upcoming.filter(p => p.LineDirection == d)).filter(ps => ps.length)
    : []

  return {
    station: stops[0]?.Stop.TimingPointName ?? 'RET metro',
    updated: now.slice(11, 16),
    failed: !stops.length,
    t: strings[language] ?? strings.en,
    groups: (directions.length ? directions : [upcoming])
      .map(ps => ps.slice(0, 8).map(departure))
      .map(departures => ({
        name: unique(departures.map(d => d.destination)).join(' / '),
        departures,
      })),
  }
}

// Docs say run(), existing recipes export transform()
function transform(input) {
  return run(input)
}
