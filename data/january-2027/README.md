# Toronto Finds — December 28, 2026 / January 2027 batch

20 finds: 5 freebies, 4 deals, 6 events, 4 pop-ups and 1 food promotion. Research checked December 28, 2026; dates are Toronto local time. Each find includes a source URL and attendee-facing details.

## Import

From the repository root on the branch containing these files:

1. Make sure the existing Sanity project settings and write token are available in your local `.env.local`. Never commit the token.
2. Run `node scripts/import-venues.mjs data/january-2027/venues.json`.
3. In Sanity Studio, review and publish any new venue drafts. Check for venue duplicates under alternate slugs, and geocode missing venue locations using the existing Studio tool before publishing. The venue importer skips existing exact slugs.
4. Run `node scripts/import-finds.mjs data/january-2027/finds.json`.
5. Review and publish the find drafts in Studio. Check for stale offers, sold-out events, and existing listings with different slugs. Link existing brands where applicable and add approved official images if needed.

The scripts create drafts only; they do not automatically publish. Existing records with the same slug are skipped. A find with a venue reference requires that venue to be published first. Nationwide deals, transit and multi-restaurant offers deliberately have no artificial single location. No brand IDs or map coordinates have been invented.

## Date fields

- Event start and end times follow the organizers when available.
- Brampton and Mississauga NYE fireworks are announced for midnight, but no exact finish is announced. The 1 AM cutoff is for automatic listing expiry only; the restriction text makes this clear. 
- For promotions published with dates only, midnight start and 11:59 PM end represent the validity period/expiry cutoff, not opening hours. Retail store and restaurant hours vary.
- STACKT lists noon–10 PM in its event header and FAQ, but the venue page also mentions 11 PM elsewhere. The batch uses the earlier published end time; exhibitors may have shorter or different hours.
- GO and UP Express share a listing; the end date is for GO. UP Express is free until end of overnight service, not necessarily 8 AM.
- The Harbourfront DJ skate entry is a recurring series, not a daily event; the detailed description indicates Saturday sessions.
- The Ripley's offer is restricted to ROM members, the LEGO offer to adult LEGO Insiders, and the museum free nights may require advance reservations.

## Sources and additional checks

Official LEGO store calendars for the four linked GTA malls:
- https://www.lego.com/en-us/stores/store/toronto-eaton-centre
- https://www.lego.com/en-ca/stores/store/yorkdale-shopping-centre
- https://www.lego.com/en-ca/stores/store/sherway-gardens
- https://www.lego.com/en-ca/stores/store/square-one

UP Express: https://www.upexpress.com/en/about-up/ring-in-2027-with-free-rides-on-new-years-eve

AGO January 6 ticket page: https://visit.ago.ca/59813/61795

Event and promotional details may change after research. These files do not modify website code, newsletter settings, or live CMS data.
