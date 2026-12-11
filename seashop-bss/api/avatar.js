export default async function handler(req,res){
const id=req.query.id;
if(typeof id!=='string'||!/^\d{1,16}$/.test(id))return res.status(400).end();
try{const r=await fetch('https://thumbnails.roblox.com/v1/users/avatar-headshot?userIds='+id+'&size=150x150&format=Png&isCircular=false');const t=(await r.json()).data?.[0];if(!r.ok||t?.state!=='Completed'||String(t.targetId)!==id)throw Error();const url=new URL(t.imageUrl);if(url.protocol!=='https:'||!url.hostname.endsWith('.rbxcdn.com'))throw Error();res.setHeader('Cache-Control','public, max-age=300, s-maxage=3600');res.redirect(302,url.href)}catch{res.setHeader('Cache-Control','no-store');res.status(503).end()}}
