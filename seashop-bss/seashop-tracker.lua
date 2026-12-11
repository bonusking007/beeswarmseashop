local URL = "https://beeswarmseashop-seashop-bss.vercel.app/api/player"
local KEY = "bonuschin007"
local DESCRIPTION = "กำลังฟาร์ม"
if game.PlaceId ~= 1537690962 then return end
if not game:IsLoaded() then game.Loaded:Wait() end
local rs=game:GetService("ReplicatedStorage")
local http=game:GetService("HttpService")
local player=game.Players.LocalPlayer
local core=player:WaitForChild("CoreStats")
local read=require(rs:WaitForChild("GetLocalPlayerStats"))
local run={}
getgenv().SeaBSS=run
local function value(x,s)
 if type(x)=="function" then local ok,v=pcall(x,s);if ok then return v end;return nil end
 return x
end
local function quests(s)
 local m=require(rs.Quests)
 local defs,out={},{}
 for _,d in pairs(m.GetAllQuests(s)) do if d.Name then defs[d.Name]=d end end
 for _,q in pairs(s.Quests.Active) do
  local d=defs[q.Name]
  local row={title=tostring(q.Name),tasks={}}
  table.insert(out,row)
  if d then
   local ok=pcall(function()
    local ready=true
    for i,t in ipairs(m.ResolveTasks(d,s)) do
     local kind=value(t.Type,s)
     local zone,color=value(t.Zone,s),value(t.Color,s)
     local goal=tonumber(value(t.Amount,s))
     local totals=s.Totals or {}
     local n
     if kind=="Collect Pollen" or kind=="Collect Goo" then
      local f=totals[kind=="Collect Goo" and "Goo" or "Pollen"] or {}
      if zone then n=(f.Zones or {})[zone] elseif color then n=(f.Colors or {})[color] else n=f.All end
     elseif kind=="Defeat Monsters" then n=(totals.Kills or {})[value(t.MonsterType,s)]
     elseif kind=="Collect Tokens" then n=(totals.Collectibles or {})[value(t.Tag,s)]
     elseif kind=="Collect Honey" then n=totals.Honey end
     local start=(q.StartValues or {})[i]
     local now=type(n)=="number" and type(start)=="number" and math.max(0,n-start) or nil
     if not now or not goal or now<goal then ready=false end
     table.insert(row.tasks,{text=tostring(value(t.Description,s) or kind or "Task"),now=now,goal=goal})
    end
    row.ready=ready and #row.tasks>0
   end)
   if not ok then warn("Quest unavailable",q.Name) end
  end
 end
 return out
end
local function count(t,keys)
 if type(t)~="table" then return nil end
 local n=0
 for _,k in ipairs(keys) do for _ in pairs(t[k] or {}) do n=n+1 end end
 return n
end
local function send()
 local s=read()
 local inv={}
 for k,v in pairs(s.Eggs) do if type(v)=="number" and v>0 then inv[k]=v end end
 local hive={}
 local function scan(t,depth)
  if depth>4 or type(t)~="table" then return end
  if t.Lvl and (t.Type or t.Name) then
   table.insert(hive,{name=tostring(t.Type or t.Name),level=tonumber(t.Lvl)})
  else for _,v in pairs(t) do scan(v,depth+1) end end
 end
 scan(s.Honeycomb,0)
 local ok,q=pcall(quests,s)
 if not ok then warn(q) end
 local data={placeId=game.PlaceId,userId=player.UserId,username=player.Name,description=DESCRIPTION,honey=core.Honey.Value,pollen=core.Pollen.Value,capacity=core.Capacity.Value,inventory=inv,hive=hive,bees=#hive>0 and #hive or nil,quests=ok and q or nil,stickers=count(s.Stickers,{"Book","Inbox"}),beequips=count(s.Beequips,{"Case","Storage","Inbox"})}
 local r=request({Url=URL,Method="POST",Headers={["Content-Type"]="application/json",["X-API-Key"]=KEY},Body=http:JSONEncode(data)})
 assert(r and r.StatusCode==200,"HTTP "..tostring(r and r.StatusCode))
 print("[SeaBSS] synced")
end
while getgenv().SeaBSS==run do
 local ok,e=pcall(send)
 if not ok then warn("[SeaBSS]",e) end
 task.wait(15)
end
