import {redisCommand as db,redisPipeline as pipe,PLAYER_SET_KEY as key} from '../lib/redis.js'
export default async function handler(req,res){
 res.setHeader('Cache-Control','no-store')
 try{
 if(req.method==='GET'){
 let users=await db(['HVALS',key])
 return res.json(users.map(x=>JSON.parse(x)).sort((a,b)=>b.at-a.at))
 }
 if(req.method!=='POST')return res.status(405).end()
 if(!process.env.TRACKER_API_KEY||req.headers['x-api-key']!==process.env.TRACKER_API_KEY)return res.status(401).end()
 let p=req.body
 if(typeof p==='string')p=JSON.parse(p)
 if(p.placeId!==1537690962||!Number.isSafeInteger(p.userId)||!/^\w{3,20}$/.test(p.username)||!Number.isFinite(p.honey))return res.status(400).end()
 let id=String(p.userId),old=JSON.parse(await db(['HGET',key,id])||'null'),at=Date.now()
 let {honey,pollen,capacity,bees,inventory,quests,hive,description,stickers,beequips}=p
 let logs=old?.logs||[],changes=[]
 if(old){
 if(honey!==old.honey)changes.push(['Honey',honey-old.honey])
 if(inventory&&old.inventory)for(let k of new Set([...Object.keys(inventory),...Object.keys(old.inventory)])){
 let n=(inventory[k]||0)-(old.inventory[k]||0);if(n)changes.push([k,n])
 }
 if(quests&&old.quests)for(let q of Object.values(quests))if(q.ready&&!Object.values(old.quests).some(t=>t.title===q.title&&t.ready))changes.push([q.title+' · พร้อมส่ง',null])
 }
 if(changes.length)logs.unshift({at,changes})
 const fresh=!old?.started||at-old.at>=60000
 let started=fresh?at:old.started,base=fresh?honey:old.base
 let row={started,base,id,name:p.username.slice(0,2)+'***'+p.username.slice(-2),at,honey,pollen,capacity,bees,inventory,quests,hive,description,stickers,beequips,logs:logs.slice(0,20)}
 await db(['HSET',key,id,JSON.stringify(row)]);res.json({ok:true})
 }catch{res.status(503).json({error:'Storage unavailable'})}
}
