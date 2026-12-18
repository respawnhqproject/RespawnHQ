RespawnHQ initial connected release
Unzip and upload the RespawnHQ folder to https://app.netlify.com/drop. After deployment, configure Supabase Auth Site URL and redirect allowlist to the actual HTTPS Netlify URL. Test sign-up, confirmation, login, bookmarks, discovery submission and voting. Public content is read from the existing Supabase tables; empty feeds are intentional until researched content is published. No AI API. This is an initial release, not a fully populated production site. Game artwork and advanced admin dashboard are not included. Database access uses the public publishable key; never put secret keys in the frontend. Daily content can be changed in Supabase without redeploying. 

Connection test passed. Codex fetched RespawnHQ from GitHub.
