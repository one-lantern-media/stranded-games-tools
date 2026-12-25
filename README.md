# stranded-games-tools

Interactive tools for strandedgames.com (One Lantern Media LLC). Plain JavaScript loaded on the site through jsDelivr, always pinned to a commit.

- `release-calendar.js`: Survival Radar release calendar. Visitors tick upcoming games and download an .ics calendar file built in the browser. It reads the dates from the release tables on the page, and adds buttons that show one table at a time. It makes no outside requests and sends nothing anywhere.
- `server-sizer.js`: game server sizer. Visitors pick a survival game, players and mods; it shows the RAM and CPU from that game's server docs (dated, with sources) and the hosts from our server guides, A to Z. It makes no outside requests and sends nothing anywhere.
- `site.js`: on every page, it marks affiliate store links rel="sponsored nofollow noopener" and sends a GA4 `outbound_click` event (store and game only). It changes attributes only.
