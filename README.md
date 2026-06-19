# Zajel Track

Pretty-print Zajel shipment tracking updates from the command line.

## Usage

```bash
npx zajel-track EID102663025Z
```

Example output:

```text
Tracking: EID102663025Z
Service:  Emirates ID
Status:   Reached at Zajel Delivery Hub
Route:    DUBAI -> ZAABEEL 2
Updated:  19 June 2026 02:38 PM (Friday)

Timeline
--------

19 June 2026 (Friday)
  02:38 PM  Reached at Zajel Delivery Hub
  01:19 PM  Shipment data updated
  08:27 AM  Shipment data updated
  06:06 AM  Shipment data updated

18 June 2026 (Thursday)
  06:30 PM  Reached at Zajel Sorting Hub
  06:30 PM  Shipment Received
  11:09 AM  Pickup awaited
```

## Local development

```bash
node ./bin/zajel-track.js EID102663025Z
node --check ./bin/zajel-track.js
```

## Publish

```bash
npm publish --access public
```

After publishing, the package can be run with:

```bash
npx @vincent0700/zajel-track EID102663025Z
```
