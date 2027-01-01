// Basic consent mode. No Google code, cookies or analytics request unless explicitly allowed.
// Enhanced Measurement and automatic event/user-data detection verified OFF; single intended
// destination G-D078VCEM0P. Maintain these settings and run real network QA before activation.
(() => {
  const origin = 'https://glitchquarry.com';
  if (location.origin !== origin) return;
  const id = 'G-D078VCEM0P';
  const key = 'gq.analytics.v1';
  const disabled = 'ga-disable-' + id;
  // Only static, known-public pages and public in-page anchors. Never send arbitrary URL paths,
  // query parameters, auth callbacks, fragment tokens, user/session IDs or form/search data.
  const paths = new Map(/* GQ_PUBLIC_ROUTES_START */[
  [
    "/",
    "Glitch Quarry | Dig deeper. Play smarter."
  ],
  [
    "/guides/",
    "Gaming hints and tips by game | Glitch Quarry"
  ],
  [
    "/games/gta-6/",
    "GTA 6 hints and tips: interactive map, secrets and puzzle codes | Glitch Quarry"
  ],
  [
    "/guides/gta-6-giant-crab/",
    "GTA 6 giant crab: Pelican Valley safe code, boathouse code and where Karkinos goes | Glitch Quarry"
  ],
  [
    "/guides/gta-6-sunrise-rv-park/",
    "GTA 6 Sunrise RV Park safe code: 6769 and the correct dock building | Glitch Quarry"
  ],
  [
    "/guides/gta-6-fishing/",
    "How to fish in GTA 6: PS5 and Xbox controls, lures and easier reeling | Glitch Quarry"
  ],
  [
    "/guides/gta-6-cheat-codes/",
    "Why GTA 6 cheat codes don't work: story completion, unlocks and save warnings | Glitch Quarry"
  ],
  [
    "/games/assassins-creed-odyssey/",
    "Assassin’s Creed Odyssey hints and tips: locations, tombs and legendary gear | Glitch Quarry"
  ],
  [
    "/games/monopoly-go/",
    "Monopoly GO dice calculator and multiplier planner | Glitch Quarry"
  ],
  [
    "/games/minecraft/",
    "Minecraft guides, updates and survival tips | Glitch Quarry"
  ],
  [
    "/games/war-thunder/",
    "War Thunder guides, game modes and events | Glitch Quarry"
  ],
  [
    "/guides/monopoly-go-dice-odds/",
    "Monopoly GO dice odds and the 6, 7, 8 strategy | Glitch Quarry"
  ],
  [
    "/guides/blox-fruits-final-free-fruit-event-how-to-find-the-gift-drop-every-four-hours-0c90c286-faf5-4950-95ea-535946f29da8/",
    "Blox Fruits final free fruit event: how to find the gift drop every four hours | Glitch Quarry"
  ],
  [
    "/guides/ea-fc-27-streamlined-sbcs-what-item-score-means-and-how-to-avoid-wasting-players-2109f39d-e855-415f-aaaf-2d67b74539cc/",
    "EA FC 27 Streamlined SBCs: what Item Score means and how to avoid wasting players | Glitch Quarry"
  ],
  [
    "/guides/assassin-s-creed-odyssey-kephallonia-riddles-ashes-to-ashes-bottomless-lake-and-fata-26e9ec08-48a9-4ac8-ad6c-7abb5d7bc323/",
    "Assassin’s Creed Odyssey Kephallonia riddles: Ashes to Ashes, Bottomless Lake and Fatal Attraction | Glitch Quarry"
  ],
  [
    "/news/fortnite-infinite-hours-returns-2-3-january-uk-session-times-and-frozen-sprite-bonus-5fc733fd-1f9c-42cd-bebb-c067161fa185/",
    "Fortnite Infinite Hours returns 2–3 January: UK session times and Frozen Sprite bonus | Glitch Quarry"
  ],
  [
    "/news/playstation-plus-january-2027-games-claim-december-titles-by-4-january-aa8114bc-f1c5-412e-9c58-8e38c7049a41/",
    "PlayStation Plus January 2027 games: claim December titles by 4 January | Glitch Quarry"
  ],
  [
    "/guides/clash-of-clans-crafted-defences-season-5-which-defence-should-you-choose-d14d6a2d-186f-451e-8935-1b3897c2a2d7/",
    "Clash of Clans Crafted Defences Season 5: which defence should you choose? | Glitch Quarry"
  ],
  [
    "/guides/monopoly-go-spidey-friends-racers-how-to-win-with-the-best-multipliers-and-boosts-9691ca93-1b44-4006-9d15-7bb4edad4d81/",
    "Monopoly GO Spidey & Friends Racers: how to win with the best multipliers and boosts | Glitch Quarry"
  ],
  [
    "/news/stranger-than-heaven-launches-15-january-free-xbox-prologue-demo-and-save-carryover-29f212d7-0160-4899-a477-a00dc088663a/",
    "Stranger Than Heaven launches 15 January: free Xbox prologue demo and save carryover | Glitch Quarry"
  ],
  [
    "/guides/marvel-rivals-new-year-2027-title-how-to-claim-the-free-times-square-reward-3aab490a-caec-4fe0-8dac-73d68d0fa588/",
    "Marvel Rivals New Year 2027 title: how to claim the free Times Square reward | Glitch Quarry"
  ],
  [
    "/news/war-thunder-free-festive-loading-screen-one-battle-to-unlock-before-8-january-ced7db82-3912-4203-8a5e-22a2d229e536/",
    "War Thunder free festive loading screen: one battle to unlock before 8 January | Glitch Quarry"
  ],
  [
    "/guides/gta-6-bank-jobs-unlock-teller-robberies-complete-cash-drawers-and-safes-59b61449-e7e2-452c-92d0-5ca56d95c80e/",
    "GTA 6 bank jobs: unlock teller robberies, complete cash drawers and safes | Glitch Quarry"
  ],
  [
    "/guides/gta-6-vault-jobs-unlock-that-s-where-the-money-is-and-all-eight-big-banks-c84d6c26-b2cd-49b4-8a7d-50ca865e5d0a/",
    "GTA 6 vault jobs: unlock That’s Where the Money Is and all eight big banks | Glitch Quarry"
  ],
  [
    "/news/marvel-rivals-season-12-the-emperor-returns-launches-8-january-20a9ef7f-c69c-49a1-a364-39654d5e74ad/",
    "Marvel Rivals Season 12: The Emperor Returns launches 8 January | Glitch Quarry"
  ],
  [
    "/news/gran-turismo-7-new-year-gifts-five-daily-tickets-available-through-4-january-a2eaa8eb-5d00-44a1-9996-dd38703e3356/",
    "Gran Turismo 7 New Year gifts: five daily tickets available through 4 January | Glitch Quarry"
  ],
  [
    "/news/steam-awards-2026-voting-closes-2-january-at-6pm-uk-f860a0d2-f1db-4743-93ad-d1243c01249b/",
    "Steam Awards 2026: voting closes 2 January at 6pm UK | Glitch Quarry"
  ],
  [
    "/guides/assassin-s-creed-odyssey-legendary-animals-how-to-start-daughters-of-artemis-and-tra-237ab526-0235-400b-99ce-0e93440073fd/",
    "Assassin’s Creed Odyssey legendary animals: how to start Daughters of Artemis and track all eight hunts | Glitch Quarry"
  ],
  [
    "/guides/assassin-s-creed-odyssey-how-to-find-ancient-steles-and-earn-22-extra-ability-points-b94b7228-47c2-4c58-978b-8cc16da010c8/",
    "Assassin’s Creed Odyssey: how to find Ancient Steles and earn 22 extra ability points | Glitch Quarry"
  ],
  [
    "/guides/minecraft-java-edition-how-to-back-up-your-world-before-an-update-or-testing-mods-0789384d-9724-4f7f-88ec-ebb62af72011/",
    "Minecraft Java Edition: how to back up your world before an update or testing mods | Glitch Quarry"
  ],
  [
    "/guides/monopoly-go-super-stickers-how-to-trade-them-in-super-blitz-and-keep-your-super-toke-460500f3-57ce-42c7-97a9-2b03f73a1cd7/",
    "Monopoly GO Super Stickers: how to trade them in Super Blitz and keep your Super Tokens | Glitch Quarry"
  ],
  [
    "/guides/fortnite-denial-reason-code-9-how-to-fix-crossplay-and-join-friends-on-other-platfor-6a34e913-8f43-4c8b-842c-db22cca5caf5/",
    "Fortnite denial reason code 9: how to fix crossplay and join friends on other platforms | Glitch Quarry"
  ],
  [
    "/guides/apex-legends-lag-and-high-ping-how-to-check-your-connection-and-choose-a-data-centre-6e942b61-7676-4fd0-9265-0b5a4cfefc3a/",
    "Apex Legends lag and high ping: how to check your connection and choose a data centre | Glitch Quarry"
  ],
  [
    "/guides/clash-royale-evolutions-not-activating-how-card-slots-shards-and-evolution-cycles-wo-b097f0aa-96ba-4102-8b66-1bcd793ae5cd/",
    "Clash Royale Evolutions not activating? How card slots, shards and evolution cycles work | Glitch Quarry"
  ],
  [
    "/guides/gta-online-g-s-cache-how-to-find-the-daily-hidden-package-b396776b-98eb-4b74-8e76-deaa3b0fe4b1/",
    "GTA Online G's Cache: how to find the daily hidden package | Glitch Quarry"
  ],
  [
    "/guides/apex-legends-which-practice-mode-should-new-and-returning-players-use-2d51a414-fbdc-486f-babf-2a1e6960fc80/",
    "Apex Legends: which practice mode should new and returning players use? | Glitch Quarry"
  ],
  [
    "/guides/marvel-contest-of-champions-how-to-farm-rank-up-materials-with-daily-quests-4d7a9abe-f0ec-4a34-9443-cf5efa9651f5/",
    "Marvel Contest of Champions: how to farm rank-up materials with Daily Quests | Glitch Quarry"
  ],
  [
    "/guides/warzone-how-to-bring-back-teammates-and-plan-buy-station-cash-5ddcff7f-9626-4d47-a0cc-4ec8676db4cd/",
    "Warzone: how to bring back teammates and plan Buy Station cash | Glitch Quarry"
  ],
  [
    "/guides/gta-online-how-to-sell-business-stock-in-an-invite-only-session-64aebb2f-1a23-49cd-a68e-1fbbc0cd9ec0/",
    "GTA Online: how to sell business stock in an Invite Only session | Glitch Quarry"
  ],
  [
    "/guides/valorant-how-to-warm-up-in-the-range-while-waiting-for-matchmaking-74adc285-a67b-48fd-81a4-05a3c0094b60/",
    "VALORANT: how to warm up in the Range while waiting for matchmaking | Glitch Quarry"
  ],
  [
    "/guides/clash-of-clans-how-to-unlock-b-o-b-as-your-extra-home-village-builder-838e77a4-d6a5-4e1a-aea1-d0c152a28b88/",
    "Clash of Clans: how to unlock B.O.B. as your extra Home Village builder | Glitch Quarry"
  ],
  [
    "/guides/marvel-rivals-how-to-use-the-practice-range-to-learn-a-new-hero-9e765b70-c71f-415a-b88c-6e1761fc74b8/",
    "Marvel Rivals: how to use the Practice Range to learn a new hero | Glitch Quarry"
  ],
  [
    "/guides/fortnite-how-to-turn-on-visual-sound-effects-for-footsteps-and-chests-b55c560c-f5a5-42b6-b874-2772b3f63e16/",
    "Fortnite: how to turn on visual sound effects for footsteps and chests | Glitch Quarry"
  ],
  [
    "/guides/clash-royale-how-to-replay-a-lost-matchup-using-free-practice-mode-c4556fed-804c-4a3c-86b5-43fee79cd23d/",
    "Clash Royale: how to replay a lost matchup using free Practice Mode | Glitch Quarry"
  ],
  [
    "/guides/league-of-legends-how-to-practise-minion-last-hits-using-last-hit-assist-ce8b916c-9d04-404f-ba86-d13c13038424/",
    "League of Legends: how to practise minion last hits using Last Hit Assist | Glitch Quarry"
  ],
  [
    "/guides/war-thunder-how-to-create-and-switch-saved-vehicle-presets-e8aa629c-6bf3-4658-bc24-c7eacacf653f/",
    "War Thunder: how to create and switch saved vehicle presets | Glitch Quarry"
  ],
  [
    "/guides/counter-strike-2-how-to-use-built-in-map-guides-in-practice-mode-ee47fcc9-54f3-4593-b13f-dd684fdd349d/",
    "Counter-Strike 2: how to use built-in map guides in Practice mode | Glitch Quarry"
  ],
  [
    "/guides/ea-fc-27-defending-tips-how-to-practise-jockeying-and-manual-switching-4512beb2-ee92-481a-b692-833300052c6f/",
    "EA FC 27 defending tips: how to practise jockeying and manual switching | Glitch Quarry"
  ],
  [
    "/guides/monopoly-go-quick-wins-when-daily-tasks-reset-and-how-to-claim-weekly-rewards-9794c494-6560-4f5a-a263-1d1bfde4fac9/",
    "Monopoly GO Quick Wins: when daily tasks reset and how to claim weekly rewards | Glitch Quarry"
  ],
  [
    "/guides/how-to-reduce-lag-in-roblox-graphics-settings-and-connection-troubleshooting-d41d45a9-d3a9-4549-8bbe-60af579d4032/",
    "How to reduce lag in Roblox: graphics settings and connection troubleshooting | Glitch Quarry"
  ],
  [
    "/guides/minecraft-coordinates-how-to-find-your-base-again-on-java-and-bedrock-dc1e7ff9-200a-440c-858c-5356febebaa0/",
    "Minecraft coordinates: how to find your base again on Java and Bedrock | Glitch Quarry"
  ],
  [
    "/guides/valorant-replay-bookmarks-how-to-mark-key-moments-on-pc-and-console-b7252ddb-2a7a-4e62-866a-1c6450805a2d/",
    "VALORANT replay bookmarks: how to mark key moments on PC and console | Glitch Quarry"
  ],
  [
    "/guides/fc-mobile-redeem-codes-not-working-how-to-check-your-account-claim-rewards-and-avoid-b7c8983e-3017-449c-873f-02c2e1af9772/",
    "FC Mobile redeem codes not working? How to check your account, claim rewards and avoid scams | Glitch Quarry"
  ],
  [
    "/guides/marvel-contest-of-champions-battlegrounds-season-44-faction-event-eligibility-and-ja-0ae5ab45-0f1d-4821-96c9-f236d62d568a/",
    "Marvel Contest of Champions Battlegrounds Season 44: faction event eligibility and January deadline | Glitch Quarry"
  ],
  [
    "/guides/apex-legends-winter-express-how-the-festive-train-mode-works-before-5-january-37fa852f-b1b8-4727-8a5f-670ecea1496e/",
    "Apex Legends Winter Express: how the festive train mode works before 5 January | Glitch Quarry"
  ],
  [
    "/guides/league-of-legends-ranked-season-ends-6-january-how-ranked-rush-and-timeless-rewards-9d0bdccc-3f3f-4a0b-b83f-6fb64042afb2/",
    "League of Legends ranked season ends 6 January: how Ranked Rush and Timeless rewards work | Glitch Quarry"
  ],
  [
    "/news/helldivers-2-festival-of-reckoning-free-reckoning-s-cheer-cape-and-100-medals-5c2492fa-8f07-466e-a18e-9b054c8e39fe/",
    "Helldivers 2 Festival of Reckoning: free Reckoning's Cheer cape and 100 Medals | Glitch Quarry"
  ],
  [
    "/guides/counter-strike-2-how-to-earn-the-2027-service-medal-and-premier-season-five-coin-737f970a-727e-4b70-b09c-79cc008fb14f/",
    "Counter-Strike 2: how to earn the 2027 Service Medal and Premier Season Five Coin | Glitch Quarry"
  ],
  [
    "/news/ended-fortnite-double-xp-day-26-27-december-eligible-modes-and-event-recap-8c316345-f73a-46ac-85a4-10f0dfb9ff18/",
    "ENDED: Fortnite Double XP Day 26–27 December – eligible modes and event recap | Glitch Quarry"
  ],
  [
    "/news/live-clash-royale-free-pass-royale-claim-by-3-january-at-10pm-uk-188da8cf-5d0f-40b2-b8d8-cd4016ec7f79/",
    "LIVE: Clash Royale free Pass Royale – claim by 3 January at 10pm UK | Glitch Quarry"
  ],
  [
    "/guides/fc-mobile-winter-wonders-daily-calendar-and-free-event-rewards-guide-0897b80a-107d-4cba-b6f4-9237d8936f19/",
    "FC Mobile Winter Wonders: daily calendar and free event rewards guide | Glitch Quarry"
  ],
  [
    "/guides/minecraft-snowball-showdown-how-to-earn-capes-and-twitch-drops-from-26-december-1013298b-a7c3-4409-9280-b718a5535642/",
    "Minecraft Snowball Showdown: how to earn capes and Twitch Drops from 26 December | Glitch Quarry"
  ],
  [
    "/guides/roblox-giftsplosion-2026-next-free-avatar-gift-opening-31-december-20584d2b-02c7-4f4e-938a-46befef8b76c/",
    "Roblox Giftsplosion 2026: next free avatar gift opening 31 December | Glitch Quarry"
  ],
  [
    "/guides/clash-royale-fight-the-holiday-spirit-album-how-to-collect-snippets-and-unlock-rewar-d92abfb6-49e6-4cec-bb44-2b1550d40834/",
    "Clash Royale Fight the Holiday Spirit album: how to collect snippets and unlock rewards | Glitch Quarry"
  ],
  [
    "/news/merry-christmas-from-glitch-quarry-e70475a8-0022-4d24-9e45-41dcbfe2e8f8/",
    "Merry Christmas from Glitch Quarry! | Glitch Quarry"
  ],
  [
    "/guides/ended-clash-royale-christmas-gifts-naughty-or-nice-reward-recap-24176e1a-0d0f-4bfe-89e9-afa983022f0e/",
    "ENDED: Clash Royale Christmas gifts – Naughty or Nice reward recap | Glitch Quarry"
  ],
  [
    "/guides/war-thunder-aerosledge-event-schedule-stage-points-and-how-to-claim-rewards-8cdf860e-97ec-4fdd-80b6-f5dc6e1171d7/",
    "War Thunder Aerosledge event: schedule, stage points and how to claim rewards | Glitch Quarry"
  ],
  [
    "/guides/roblox-replay-2026-how-to-see-your-year-in-review-and-why-it-may-be-missing-9f89abfa-0c74-440e-b365-bc38f079dbb4/",
    "Roblox Replay 2026: how to see your year in review and why it may be missing | Glitch Quarry"
  ],
  [
    "/guides/marvel-rivals-moon-knight-will-of-galacta-twitch-drops-how-to-claim-before-8-january-49d86e60-f3e7-4246-9afe-28ffb3927f70/",
    "Marvel Rivals Moon Knight Will of Galacta Twitch Drops: how to claim before 8 January | Glitch Quarry"
  ],
  [
    "/guides/marvel-rivals-winter-gift-how-to-get-the-free-cool-headed-emote-7605d6c5-105b-436c-8c71-986c3ba794b9/",
    "Marvel Rivals Winter Gift: how to get the free Cool-Headed emote | Glitch Quarry"
  ],
  [
    "/guides/ea-sports-fc-27-and-fc-mobile-team-of-the-year-voting-how-to-vote-before-8-january-96cad97e-ac5e-42bb-96cb-67954a25202d/",
    "EA Sports FC 27 and FC Mobile Team of the Year voting: how to vote before 8 January | Glitch Quarry"
  ],
  [
    "/guides/minecraft-java-26-4-how-to-get-brittle-ice-and-why-it-breaks-2e44171d-2fdd-4839-bf5d-05bcf7e2565e/",
    "Minecraft Java 26.4: how to get Brittle Ice and why it breaks | Glitch Quarry"
  ],
  [
    "/guides/ea-sports-fc-27-how-to-practise-low-driven-finesse-shots-6389e49c-23fa-45f0-9767-1b88bdae222e/",
    "EA Sports FC 27: how to practise low-driven finesse shots | Glitch Quarry"
  ],
  [
    "/guides/monopoly-go-free-reward-links-not-working-already-claimed-vs-expired-682b9b01-c642-46b0-a8b4-9d2604181a5c/",
    "Monopoly GO free reward links not working? Already claimed vs expired | Glitch Quarry"
  ],
  [
    "/news/confirmed-zelda-live-action-film-first-trailer-and-new-cast-revealed-49fb47cc-e34f-486f-994a-140f45650467/",
    "CONFIRMED: Zelda live-action film first trailer and new cast revealed | Glitch Quarry"
  ],
  [
    "/news/confirmed-xbox-and-skydance-announce-halo-film-and-warcraft-tv-series-60bdb58a-951f-4ffc-9302-2e782f108716/",
    "CONFIRMED: Xbox and Skydance announce Halo film and Warcraft TV series | Glitch Quarry"
  ],
  [
    "/news/unverified-rumour-cillian-murphy-and-red-dead-redemption-3-what-is-actually-known-63b18b20-bbaa-4b2d-a3f8-47b3dc730717/",
    "UNVERIFIED RUMOUR: Cillian Murphy and Red Dead Redemption 3 – what is actually known? | Glitch Quarry"
  ],
  [
    "/news/confirmed-007-first-light-sequel-in-development-e2e105d5-5a67-4c62-89b7-73c891035a56/",
    "CONFIRMED: 007 First Light sequel in development | Glitch Quarry"
  ],
  [
    "/guides/roblox-private-servers-how-to-play-with-friends-and-avoid-unwanted-renewals-0334fdd3-c2e3-496e-b488-6d3489ae0d28/",
    "Roblox private servers: how to play with friends and avoid unwanted renewals | Glitch Quarry"
  ],
  [
    "/guides/ea-sports-fc-ultimate-team-evolutions-preview-a-chain-before-you-commit-472c5544-1333-4acb-8fb5-548f938667ca/",
    "EA Sports FC Ultimate Team Evolutions: preview a chain before you commit | Glitch Quarry"
  ],
  [
    "/guides/monopoly-go-sticker-trading-how-to-use-safe-exchange-7385b5bd-5d46-41ac-ba77-641bdb8be56a/",
    "Monopoly GO sticker trading: how to use Safe Exchange | Glitch Quarry"
  ],
  [
    "/guides/war-thunder-new-year-s-action-movie-how-to-earn-marks-of-distinction-3240467a-3e9f-48bd-b7ae-277f740ef622/",
    "War Thunder New Year's Action Movie: how to earn Marks of Distinction | Glitch Quarry"
  ],
  [
    "/guides/valorant-night-ride-player-card-code-and-how-to-claim-it-5ffc5b6c-056a-4afc-9db4-fff03e116ef7/",
    "VALORANT Night Ride Player Card: code and how to claim it | Glitch Quarry"
  ],
  [
    "/guides/clash-of-clans-winter-hunt-mega-c-o-o-k-i-e-and-controllable-hunt-dates-9d60a649-2536-47fa-a4bb-ce87549f1dd3/",
    "Clash of Clans Winter Hunt: Mega C.O.O.K.I.E. and Controllable Hunt dates | Glitch Quarry"
  ],
  [
    "/guides/fortnite-reload-how-to-become-ultra-doom-on-doomsday-island-ed4a895b-314c-43fe-b1d8-d01e52b4267a/",
    "Fortnite Reload: how to become Ultra Doom on Doomsday Island | Glitch Quarry"
  ],
  [
    "/news/valorant-patch-13-11-warden-buffs-and-ranked-pc-requirements-1601ece1-7a77-49c0-a118-a02b8619fe0b/",
    "Valorant patch 13.11: Warden buffs and ranked PC requirements | Glitch Quarry"
  ],
  [
    "/guides/minecraft-deep-freeze-what-changed-and-how-to-get-started-507e4324-c467-4e6a-8029-7de14a02a91c/",
    "Minecraft Deep Freeze: what changed and how to get started | Glitch Quarry"
  ],
  [
    "/news/clash-royale-opens-bot-reporting-campaign-until-31-january-6d37a2db-00ac-4ecf-a764-fc4b0e3606d6/",
    "Clash Royale opens bot reporting campaign until 31 January | Glitch Quarry"
  ],
  [
    "/news/war-thunder-how-to-earn-the-evergreen-gnome-before-4-january-90778643-19e7-41bb-976c-63d693b2b5fa/",
    "War Thunder: How to earn the Evergreen Gnome before 4 January | Glitch Quarry"
  ],
  [
    "/news/confirmed-the-simpsons-hit-run-returns-in-summer-2027-b9584955-8d84-4911-86e3-6a141fff206d/",
    "CONFIRMED: The Simpsons Hit & Run returns in summer 2027 | Glitch Quarry"
  ],
  [
    "/news/gta-online-claim-a-free-monstrociti-0f426b7b-0203-4565-b4e6-2b3ca9e645a7/",
    "GTA Online: claim a free MonstroCiti | Glitch Quarry"
  ],
  [
    "/news/marvel-rivals-doomsday-and-winter-splash-festival-3b5c5631-0f66-4a22-89d6-d02490b08837/",
    "Marvel Rivals: Doomsday and Winter Splash Festival | Glitch Quarry"
  ],
  [
    "/news/dracula-joins-marvel-rivals-in-season-11-5-b51e3d5f-0444-47ba-a2ed-efcca8cefe33/",
    "Dracula joins Marvel Rivals in Season 11.5 | Glitch Quarry"
  ],
  [
    "/news/winterfest-2026-14-presents-and-festive-gameplay-df02df0c-7fab-4517-99e7-28af6784a250/",
    "Winterfest 2026: 14 presents and festive gameplay | Glitch Quarry"
  ],
  [
    "/news/bo7-multiplayer-meta-watch-18-december-32acef85-34b6-4d80-a763-5182c9167843/",
    "BO7 Multiplayer meta watch — 18 December | Glitch Quarry"
  ],
  [
    "/news/bo7-zombies-meta-watch-18-december-3e3c900d-0dd6-4dee-b3fc-77333ad5398c/",
    "BO7 Zombies meta watch — 18 December | Glitch Quarry"
  ],
  [
    "/news/marvel-rivals-meta-watch-18-december-a81d4dfd-926f-4647-bf9c-2d017ac0408c/",
    "Marvel Rivals meta watch — 18 December | Glitch Quarry"
  ],
  [
    "/news/warzone-ranked-meta-watch-18-december-cc29e400-4e55-4584-8026-d721937c4a91/",
    "Warzone Ranked meta watch — 18 December | Glitch Quarry"
  ],
  [
    "/news/warzone-weekly-meta-december-14-24037729-0903-44ee-a4cb-69806dda07eb/",
    "Warzone weekly meta: December 14 | Glitch Quarry"
  ],
  [
    "/news/earn-the-nightcrawler-doomsday-costume-267508e4-1f05-495d-96d3-cd5a245eab72/",
    "Earn the Nightcrawler Doomsday costume | Glitch Quarry"
  ],
  [
    "/news/season-11-5-introduces-dracula-28393e7c-d1a8-43be-bb36-8d7d714e82f7/",
    "Season 11.5 introduces Dracula | Glitch Quarry"
  ],
  [
    "/news/warzone-november-stability-and-equipment-fixes-32a85954-9260-4a42-87d6-a793e180d4d1/",
    "Warzone: November stability and equipment fixes | Glitch Quarry"
  ],
  [
    "/guides/build-around-engagement-distance-6bd60a70-c630-4de1-acdf-5b9ac9f92b90/",
    "Build around engagement distance | Glitch Quarry"
  ],
  [
    "/news/doomsday-twitch-drops-6c8bd9ee-a44c-46b8-a93e-a7f3bdb40d45/",
    "Doomsday Twitch Drops | Glitch Quarry"
  ],
  [
    "/news/winter-splash-festival-returns-a30252f3-baa7-4651-bedb-e818843c7ffb/",
    "Winter Splash Festival returns | Glitch Quarry"
  ],
  [
    "/news/marvel-rivals-december-17-update-b9f697ee-1189-4d35-821f-747d6bcbdb78/",
    "Marvel Rivals: December 17 update | Glitch Quarry"
  ],
  [
    "/games/",
    "All games: gaming guides, news and META | Glitch Quarry"
  ],
  [
    "/codes/",
    "Gaming redeem codes: live Code Vault | Glitch Quarry"
  ],
  [
    "/news/",
    "Gaming news and updates | Glitch Quarry"
  ],
  [
    "/games/call-of-duty/",
    "Call of Duty news, guides and gaming intelligence | Glitch Quarry"
  ],
  [
    "/games/marvel-rivals/",
    "Marvel Rivals news, guides and gaming intelligence | Glitch Quarry"
  ],
  [
    "/games/gta-online/",
    "GTA Online news, guides and gaming intelligence | Glitch Quarry"
  ],
  [
    "/games/fortnite/",
    "Fortnite news, guides and gaming intelligence | Glitch Quarry"
  ],
  [
    "/games/counter-strike-2/",
    "Counter-Strike 2 news, guides and gaming intelligence | Glitch Quarry"
  ],
  [
    "/games/valorant/",
    "Valorant news, guides and gaming intelligence | Glitch Quarry"
  ],
  [
    "/games/league-of-legends/",
    "League of Legends news, guides and gaming intelligence | Glitch Quarry"
  ],
  [
    "/games/roblox/",
    "Roblox news, guides and gaming intelligence | Glitch Quarry"
  ],
  [
    "/games/ea-sports-fc/",
    "EA Sports FC news, guides and gaming intelligence | Glitch Quarry"
  ],
  [
    "/games/marvel-contest-of-champions/",
    "Marvel Contest of Champions news, guides and gaming intelligence | Glitch Quarry"
  ],
  [
    "/games/clash-royale/",
    "Clash Royale news, guides and gaming intelligence | Glitch Quarry"
  ],
  [
    "/games/clash-of-clans/",
    "Clash of Clans news, guides and gaming intelligence | Glitch Quarry"
  ],
  [
    "/games/apex-legends/",
    "Apex Legends news, guides and gaming intelligence | Glitch Quarry"
  ],
  [
    "/meta/",
    "Gaming META rankings and tier lists | Glitch Quarry"
  ],
  [
    "/glitches-spots/",
    "Gaming discoveries, spots and community | Glitch Quarry"
  ],
  [
    "/games/call-of-duty/meta/",
    "Call of Duty Loadout intelligence | Glitch Quarry"
  ],
  [
    "/games/call-of-duty/guides/",
    "Call of Duty Hints and tips | Glitch Quarry"
  ],
  [
    "/games/call-of-duty/news/",
    "Call of Duty News and updates | Glitch Quarry"
  ],
  [
    "/games/call-of-duty/codes/",
    "Call of Duty Codes and rewards | Glitch Quarry"
  ],
  [
    "/games/marvel-rivals/meta/",
    "Marvel Rivals Hero rankings | Glitch Quarry"
  ],
  [
    "/games/marvel-rivals/guides/",
    "Marvel Rivals Hints and tips | Glitch Quarry"
  ],
  [
    "/games/marvel-rivals/news/",
    "Marvel Rivals News and updates | Glitch Quarry"
  ],
  [
    "/games/marvel-rivals/codes/",
    "Marvel Rivals Codes and rewards | Glitch Quarry"
  ],
  [
    "/games/gta-online/guides/",
    "GTA Online Hints and tips | Glitch Quarry"
  ],
  [
    "/games/gta-online/news/",
    "GTA Online News and updates | Glitch Quarry"
  ],
  [
    "/games/fortnite/meta/",
    "Fortnite Mode-specific picks | Glitch Quarry"
  ],
  [
    "/games/fortnite/guides/",
    "Fortnite Hints and tips | Glitch Quarry"
  ],
  [
    "/games/fortnite/news/",
    "Fortnite News and updates | Glitch Quarry"
  ],
  [
    "/games/fortnite/codes/",
    "Fortnite Codes and rewards | Glitch Quarry"
  ],
  [
    "/games/counter-strike-2/meta/",
    "Counter-Strike 2 Competitive picks | Glitch Quarry"
  ],
  [
    "/games/counter-strike-2/guides/",
    "Counter-Strike 2 Hints and tips | Glitch Quarry"
  ],
  [
    "/games/valorant/meta/",
    "Valorant Agent rankings | Glitch Quarry"
  ],
  [
    "/games/valorant/guides/",
    "Valorant Hints and tips | Glitch Quarry"
  ],
  [
    "/games/valorant/news/",
    "Valorant News and updates | Glitch Quarry"
  ],
  [
    "/games/valorant/codes/",
    "Valorant Codes and rewards | Glitch Quarry"
  ],
  [
    "/games/league-of-legends/meta/",
    "League of Legends Champion rankings | Glitch Quarry"
  ],
  [
    "/games/league-of-legends/guides/",
    "League of Legends Hints and tips | Glitch Quarry"
  ],
  [
    "/games/minecraft/guides/",
    "Minecraft Hints and tips | Glitch Quarry"
  ],
  [
    "/games/roblox/guides/",
    "Roblox Hints and tips | Glitch Quarry"
  ],
  [
    "/games/roblox/codes/",
    "Roblox Codes and rewards | Glitch Quarry"
  ],
  [
    "/games/ea-sports-fc/meta/",
    "EA Sports FC Formations & tactics | Glitch Quarry"
  ],
  [
    "/games/ea-sports-fc/guides/",
    "EA Sports FC Hints and tips | Glitch Quarry"
  ],
  [
    "/games/ea-sports-fc/codes/",
    "EA Sports FC Codes and rewards | Glitch Quarry"
  ],
  [
    "/games/ea-sports-fc/ultimate-team/",
    "EA Sports FC Ultimate Team | Glitch Quarry"
  ],
  [
    "/games/ea-sports-fc/upcoming/",
    "EA Sports FC Upcoming cards | Glitch Quarry"
  ],
  [
    "/games/war-thunder/meta/",
    "War Thunder Vehicle intelligence | Glitch Quarry"
  ],
  [
    "/games/war-thunder/guides/",
    "War Thunder Hints and tips | Glitch Quarry"
  ],
  [
    "/games/war-thunder/news/",
    "War Thunder News and updates | Glitch Quarry"
  ],
  [
    "/games/war-thunder/codes/",
    "War Thunder Codes and rewards | Glitch Quarry"
  ],
  [
    "/games/marvel-contest-of-champions/meta/",
    "Marvel Contest of Champions Champion intelligence | Glitch Quarry"
  ],
  [
    "/games/marvel-contest-of-champions/guides/",
    "Marvel Contest of Champions Hints and tips | Glitch Quarry"
  ],
  [
    "/games/marvel-contest-of-champions/codes/",
    "Marvel Contest of Champions Codes and rewards | Glitch Quarry"
  ],
  [
    "/games/monopoly-go/guides/",
    "Monopoly GO Hints and tips | Glitch Quarry"
  ],
  [
    "/games/monopoly-go/dice-calculator/",
    "Monopoly GO Dice calculator | Glitch Quarry"
  ],
  [
    "/games/clash-royale/meta/",
    "Clash Royale Deck rankings | Glitch Quarry"
  ],
  [
    "/games/clash-royale/guides/",
    "Clash Royale Hints and tips | Glitch Quarry"
  ],
  [
    "/games/clash-royale/news/",
    "Clash Royale News and updates | Glitch Quarry"
  ],
  [
    "/games/clash-royale/codes/",
    "Clash Royale Codes and rewards | Glitch Quarry"
  ],
  [
    "/games/clash-of-clans/meta/",
    "Clash of Clans Army recommendations | Glitch Quarry"
  ],
  [
    "/games/clash-of-clans/guides/",
    "Clash of Clans Hints and tips | Glitch Quarry"
  ],
  [
    "/games/apex-legends/meta/",
    "Apex Legends Legend & weapon picks | Glitch Quarry"
  ],
  [
    "/games/apex-legends/guides/",
    "Apex Legends Hints and tips | Glitch Quarry"
  ],
  [
    "/games/gta-6/guides/",
    "GTA 6 Hints and tips | Glitch Quarry"
  ],
  [
    "/games/gta-6/map/",
    "GTA 6 Interactive map | Glitch Quarry"
  ],
  [
    "/games/assassins-creed-odyssey/guides/",
    "Assassin’s Creed Odyssey Hints and tips | Glitch Quarry"
  ],
  [
    "/games/assassins-creed-odyssey/locations/",
    "Assassin’s Creed Odyssey Location finder | Glitch Quarry"
  ]
]/* GQ_PUBLIC_ROUTES_END */);
  const anchors = new Set(['', '#home', '#games', '#news', '#meta', '#codes', '#community', '#featured-tools', '#hints']);
  const movedRootAnchors=new Set(['#games','#news','#meta','#codes','#community','#hints']);
  const safe = () => location.origin === origin && paths.has(location.pathname) &&
    !location.search && anchors.has(location.hash) && !(location.pathname==='/'&&movedRootAnchors.has(location.hash));
  // This script is deferred before Supabase/app.js, so an auth callback stays untracked
  // even if another script subsequently strips the private parameters from its URL.
  const cleanEntry = safe();
  let loaded = false, revoked = false, choice = null, script, preferenceWarning = "";
  window[disabled] = true;
  function read() {
    try { return localStorage.getItem(key); } catch { return choice; }
  }
  function save(value) {
    choice = value;
    try {
      localStorage.setItem(key, value);
      return localStorage.getItem(key) === value;
    } catch { return false; }
  }
  function referrer() {
    try {
      const u = new URL(document.referrer);
      return ['http:', 'https:'].includes(u.protocol) ? u.origin : '';
    } catch { return ''; }
  }
  function enable() {
    if (loaded || revoked || !cleanEntry || !safe() || choice !== 'yes') return;
    loaded = true;
    window[disabled] = false;
    window.dataLayer = window.dataLayer || [];
    function tag() { window.dataLayer.push(arguments); }
    tag('consent', 'default', {
      analytics_storage:'denied', ad_storage:'denied',
      ad_user_data:'denied', ad_personalization:'denied'
    });
    tag('consent', 'update', {analytics_storage:'granted', ad_storage:'denied',
      ad_user_data:'denied', ad_personalization:'denied'});
    tag('js', new Date());
    const page = {page_location:origin + location.pathname, page_referrer:referrer(), page_title:paths.get(location.pathname)};
    tag('set', {allow_google_signals:false, allow_ad_personalization_signals:false});
    tag('config', id, {
      ...page, allow_google_signals:false, allow_ad_personalization_signals:false,
      cookie_domain:location.hostname, send_page_view:false
    });
    tag('event', 'page_view', {...page, send_to:id});
    script = document.createElement('script');
    script.async = true;
    script.referrerPolicy = 'no-referrer';
    script.src = 'https://www.googletagmanager.com/gtag/js?id=' + id;
    document.head.append(script);
  }
  function eraseCookies() {
    for (const name of ['_ga', '_ga_' + id.slice(2)]) {
      for (const domain of ['', '; Domain=' + location.hostname, '; Domain=.' + location.hostname]) {
        document.cookie = name + '=; Max-Age=0; Path=/' + domain + '; Secure; SameSite=Lax';
      }
    }
  }
  function disable(persisted) {
    window[disabled] = true;
    if (script) script.remove();
    if (loaded) revoked = true;
    eraseCookies();
    // Never reload a callback/private URL. The gate remains closed for this page.
    if (loaded && persisted && safe()) location.reload();
  }
  const host = document.createElement('div');
  document.body.append(host);
  const ui = host.attachShadow({mode:'open'});
  ui.innerHTML = `<style>
    :host{display:block;padding:8px;color:white;text-align:center;font:15px/1.55 system-ui,sans-serif}
    section[hidden]{display:none!important}
    section{position:fixed;bottom:max(12px,env(safe-area-inset-bottom));left:50%;transform:translateX(-50%);z-index:1000;
      width:min(440px,calc(100vw - 24px));box-sizing:border-box;padding:16px;max-height:70vh;overflow:auto;
      background:#15161d;border:1px solid #676777;border-radius:10px;box-shadow:0 6px 28px #0009}
    p{margin:6px 0}a{color:white;text-decoration:underline}button{color:white;background:#272833;border:1px solid #aaa;
      border-radius:5px;font:inherit;min-height:44px;padding:9px 14px;margin:5px;cursor:pointer}
    button:hover{border-color:#ff4053}button:focus-visible,a:focus-visible{outline:3px solid #ff4053;outline-offset:3px}
    .actions{display:flex;flex-wrap:wrap;justify-content:center;gap:4px}
    .actions button{flex:1 1 112px}
  </style>
  <button id="manage" type="button" aria-controls="analytics-panel" aria-expanded="false">Analytics settings</button>
  <section id="analytics-panel" aria-labelledby="analytics-title" hidden>
    <strong id="analytics-title">Allow analytics cookies?</strong>
    <p>Optional Google Analytics cookies measure visits and returning visitors on public pages. Google receives measurement data only when allowed; some visits will not be measured. No advertising cookies are enabled by this site.</p>
    <p>Change your choice at any time in Analytics settings at the bottom of any page.</p>
    <a href="https://policies.google.com/technologies/partner-sites" target="_blank" rel="noopener noreferrer">How Google uses data</a>
    <p id="status" role="status"></p>
    <div class="actions"><button id="yes" type="button">Allow</button><button id="no" type="button">Decline</button></div>
  </section>`;
  const panel = ui.querySelector('section');
  const get = name => ui.getElementById(name);
  function status() {
    get('status').textContent = choice === 'yes'
      ? (!cleanEntry || !safe() ? 'Allowed, but this page is not measured.' : 'Currently allowed')
      : 'Currently off';
    if (preferenceWarning) get('status').textContent += ' ' + preferenceWarning;
  }
  function open() {
    status();
    panel.hidden = false;
    get('manage').setAttribute('aria-expanded','true');
  }
  function close(focus = false) {
    panel.hidden = true;
    get('manage').setAttribute('aria-expanded','false');
    if (focus) get('manage').focus();
  }
  get('manage').onclick = () => { if (panel.hidden) { open(); get('yes').focus(); } else close(true); };
  panel.addEventListener('keydown', e => { if (e.key === 'Escape') close(true); });
  function choose(value) {
    const persisted = save(value);
    preferenceWarning = persisted ? '' : 'This browser could not save your choice for future visits. Your choice applies to this page; clear your site data if a previous consent remains stored.';
    if (persisted) close(true);
    else open();
    if (value === 'yes') {
      if (revoked && persisted && cleanEntry && safe()) location.reload();
      else enable();
    } else disable(persisted);
  }
  get('yes').onclick = () => choose('yes');
  get('no').onclick = () => choose('no');
  window.addEventListener('storage', e => {
    if (e.key !== key && e.key !== null) return;
    choice = read();
    if (choice === 'yes') { close(); enable(); }
    else { disable(true); if (!choice && cleanEntry && safe()) open(); else close(); }
  });
  const unsafeNavigation = () => { if (!safe() && loaded) disable(false); };
  window.addEventListener('hashchange', unsafeNavigation);
  window.addEventListener('popstate', unsafeNavigation);
  choice = read();
  if (choice === 'yes') enable();
  else if (choice !== 'no' && cleanEntry && safe()) open();
})();
