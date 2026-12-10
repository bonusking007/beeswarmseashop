# Seashop BSS dashboard

Upload this entire folder to your GitHub repository, alongside `seashop-vercel-v3/`.
Create a separate Vercel project from that repository with Root Directory `seashop-bss`.
Set these environment variables in that Vercel project for Production (and Preview if used):
- `UPSTASH_REDIS_REST_URL`: Upstash REST URL
- `UPSTASH_REDIS_REST_TOKEN`: Upstash REST token
- `TRACKER_API_KEY`: a new long random secret for the tracker

Redeploy after setting variables. In `seashop-tracker.lua`, replace only `YOUR-SITE` with the deployed site's name and `YOUR_TRACKER_API_KEY` with the same tracker API key. Keep the filled Lua file private; commit only its placeholder version. Never commit the actual Redis token.

`GET /api/player` serves dashboard data. `POST /api/player` accepts tracker updates for Bee Swarm Simulator PlaceId 1537690962. The Redis keyspace is `seashop:bss:players`.
