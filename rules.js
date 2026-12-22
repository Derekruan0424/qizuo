// 日期按本地日历计算，避免 UTC 转换导致日期错位。
function dayKey(offset=0, now=new Date()){
  const d=new Date(now.getFullYear(),now.getMonth(),now.getDate()+offset)
  return [d.getFullYear(),d.getMonth()+1,d.getDate()].map(x=>String(x).padStart(2,'0')).join('-')
}
const slots=['08:00 – 11:00','11:00 – 14:00','14:00 – 17:00','17:00 – 20:00','20:00 – 22:00']
const rooms=['图书馆 · 南区','图书馆 · 北区','博学楼 · 301']
function started(day,time,now=new Date()){
  return new Date(day+'T'+slots[time].slice(0,5)+':00')<=now
}
// 同一日期、区域、时段对应固定的模拟占用分布。
function occupied(day,time,room,n){
  const seed=Number(day.replaceAll('-',''))+time*31+room*13
  return (n*17+seed*7+n*n*3)%37<10
}
function conflict(list,day,time){
  return list.some(r=>r.day===day && r.time===time)
}
if(typeof module!=='undefined') module.exports={dayKey,started,occupied,conflict}
