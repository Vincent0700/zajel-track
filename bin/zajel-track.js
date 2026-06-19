#!/usr/bin/env node

const API_URL = 'https://zajel.com/tracking/GetShipmentInformation';

const STATUS_LABELS = new Map([
  ['reachedathub', 'Reached at Zajel Delivery Hub'],
  ['softdata_update', 'Shipment data updated'],
  ['pickup_awaited', 'Pickup awaited'],
  ['inscan_at_hub', 'Reached at Zajel Sorting Hub'],
  ['reached_at_hub', 'Reached at Zajel Delivery Hub'],
  ['pickup_completed', 'Shipment Received'],
  ['accept', 'Out For Delivery'],
  ['delivered', 'Delivered Successfully'],
]);

function printHelp() {
  console.log(`Usage:
  zajel-track <tracking-number>

Example:
  npx @vincent0700/zajel-track EID102663025Z`);
}

function formatStatus(status) {
  if (!status) {
    return '-';
  }

  return STATUS_LABELS.get(status) ?? status;
}

function valueOrDash(value) {
  return value === null || value === undefined || value === '' ? '-' : String(value);
}

function formatRoute(shipment) {
  const origin = shipment.origin?.city ?? shipment.origin?.region;
  const destination = shipment.destination?.region ?? shipment.destination?.city;
  return `${valueOrDash(origin)} -> ${valueOrDash(destination)}`;
}

function getTrackTimestamp(track) {
  return Date.parse(track.TrackDateTime ?? '') || 0;
}

function sortTracksNewestFirst(tracks) {
  return [...tracks].sort((left, right) => getTrackTimestamp(right) - getTrackTimestamp(left));
}

function groupTracksByIsoDate(tracks) {
  const groups = new Map();

  for (const track of tracks) {
    const key = String(track.TrackDateTime ?? '').slice(0, 10) || valueOrDash(track.TrackDate);
    const group = groups.get(key);

    if (group) {
      group.push(track);
    } else {
      groups.set(key, [track]);
    }
  }

  return [...groups.values()];
}

function renderShipment(shipment) {
  const tracks = sortTracksNewestFirst(Array.isArray(shipment.tracks) ? shipment.tracks : []);
  const latest = tracks[0];

  if (!latest) {
    return [
      `Tracking: ${valueOrDash(shipment.tracking_number)}`,
      `Service:  ${valueOrDash(shipment.serviceType)}`,
      `Status:   ${formatStatus(shipment.status)}`,
      `Route:    ${formatRoute(shipment)}`,
      '',
      'No tracking updates found.',
    ].join('\n');
  }

  const lines = [
    `Tracking: ${valueOrDash(shipment.tracking_number)}`,
    `Service:  ${valueOrDash(shipment.serviceType)}`,
    `Status:   ${formatStatus(latest.TrackStatus)}`,
    `Route:    ${formatRoute(shipment)}`,
    `Updated:  ${valueOrDash(latest.TrackDate)} ${valueOrDash(latest.TrackTime)} (${valueOrDash(latest.TrackDay)})`,
    '',
    'Timeline',
    '--------',
  ];

  for (const group of groupTracksByIsoDate(tracks)) {
    const [first] = group;
    lines.push('', `${valueOrDash(first.TrackDate)} (${valueOrDash(first.TrackDay)})`);

    for (const track of sortTracksNewestFirst(group)) {
      const details = [
        valueOrDash(track.ServiceArea) !== '-' ? ` @ ${track.ServiceArea}` : '',
        valueOrDash(track.Info) !== '-' ? ` - ${track.Info}` : '',
        valueOrDash(track.ProblemDescription) !== '-' ? ` - ${track.ProblemDescription}` : '',
      ].join('');

      lines.push(`  ${valueOrDash(track.TrackTime).padEnd(8, ' ')}  ${formatStatus(track.TrackStatus)}${details}`);
    }
  }

  return lines.join('\n');
}

async function fetchShipment(trackingNumber) {
  const url = new URL(API_URL);
  url.searchParams.set('Ids', trackingNumber);

  const response = await fetch(url, {
    headers: {
      accept: 'application/json',
      'user-agent': '@vincent0700/zajel-track',
    },
  });

  if (!response.ok) {
    throw new Error(`Zajel returned HTTP ${response.status}`);
  }

  const payload = await response.json();

  if (!Array.isArray(payload) || payload.length === 0) {
    throw new Error(`No shipment found for ${trackingNumber}`);
  }

  return payload[0];
}

async function main() {
  const trackingNumber = process.argv[2];

  if (!trackingNumber || trackingNumber === '-h' || trackingNumber === '--help') {
    printHelp();
    process.exitCode = trackingNumber ? 0 : 1;
    return;
  }

  try {
    const shipment = await fetchShipment(trackingNumber);
    console.log(renderShipment(shipment));
  } catch (error) {
    console.error(`Error: ${error.message}`);
    process.exitCode = 1;
  }
}

await main();
