// Each algorithm returns a sequence of snapshots and a comparison metric.
function simulate(group, mode, fields){
 const steps=[]
 function add(label, detail, cells=[]){ steps.push({label,detail,cells}) }
 function check(ok){if(!ok) throw Error("Check the input format and limits shown below.")}
 const data=fields.map(s=>{
   check(/^\d+([ ,]+\d+)*$/.test(s.trim()))
   const a=s.trim().split(/[ ,]+/).map(Number)
   check(a.length<=30 && a.every(x=>x<=999))
   return a
 })
 const [a,b,c]=data, q=b?.[0]
 if(group===0){
   const n=a.length
   check(n<=10 && a.every(x=>x>0 && x<=30) && b.length===1 && q>0 && c.length===n)
   let queue=a.map((_,i)=>i), left=a.slice(), time=0, wait=0
   if(mode===1) queue.sort((i,j)=>a[i]-a[j])
   if(mode===3) queue.sort((i,j)=>c[i]-c[j])
   while(queue.length){
     const i=queue.shift(), duration=mode===2?Math.min(q,left[i]):left[i]
     left[i]-=duration
     add('P'+(i+1), 'Runs from '+time+' to '+(time+duration)+'. Remaining burst = '+left[i],left.slice())
     Object.assign(steps.at(-1),{duration,time,i})
     time+=duration
     if(left[i]) queue.push(i)
     else wait+=time-a[i]
   }
   return {steps,value:+(wait/n).toFixed(2),unit:'Average waiting time'}
 }
 if(group===1){
   check(b.length===1 && q>=1 && q<=10)
   let frames=[], faults=0, next=0
   a.forEach((page,i)=>{
     let hit=frames.includes(page)
     if(!hit){
       faults++
       if(frames.length<q) frames.push(page)
       else {
         let slot=next
         if(mode===0) next=(next+1)%q
         else {
           const ranks=frames.map(p=>mode===1?a.slice(0,i).lastIndexOf(p):a.slice(i+1).indexOf(p))
           if(mode===1) slot=ranks.indexOf(Math.min(...ranks))
           else slot=ranks.includes(-1)?ranks.indexOf(-1):ranks.indexOf(Math.max(...ranks))
         }
         frames[slot]=page
       }
     }
     add('Page '+page,(hit?'Hit':'Fault')+' · Total faults = '+faults,frames.slice())
   })
   return {steps,value:faults,unit:'Page faults'}
 }
 if(group===2){
   check([...a,...b].every(x=>x>0))
   let free=a.slice(),miss=0
   b.forEach((size,i)=>{
     let slot=-1
     free.forEach((space,j)=>{
       if(space>=size && (slot<0 || mode===1 && space<free[slot] || mode===2 && space>free[slot])) slot=j
     })
     if(slot<0) miss++
     else free[slot]-=size
     add('P'+(i+1)+' · '+size,slot<0?'No block fits':'Allocated to block '+(slot+1),free.slice())
   })
   return {steps,value:miss,unit:'Unallocated processes'}
 }
 if(group===3){
   check(b.length===1 && [q,...a].every(x=>x<=199))
   let pending=a.slice(), head=q, total=0
   function move(x,end=false){
     const distance=Math.abs(head-x)
     total+=distance
     add(head+' → '+x,(end?'Reverse at boundary. ':'')+'Moved '+distance+' tracks · Total = '+total,[x])
     head=x
   }
   if(mode===2){
     a.filter(x=>x>=q).sort((x,y)=>x-y).forEach(x=>move(x))
     if(a.some(x=>x<q) && head<199) move(199,true)
     a.filter(x=>x<q).sort((x,y)=>y-x).forEach(x=>move(x))
   }else while(pending.length){
     if(mode===1) pending.sort((x,y)=>Math.abs(x-head)-Math.abs(y-head))
     move(pending.shift())
   }
   return {steps,value:total,unit:'Head movement'}
 }
 // Banker's safety test with flattened resource matrices.
 const width=c.length, work=c.slice(), done=[]
 check(a.length===b.length && a.length%width===0 && a.every((x,i)=>x<=b[i]))
 const rows=a.length/width
 while(done.length<rows){
   let i=0
   for(;i<rows;i++){
     if(!done.includes(i) && work.every((x,j)=>b[i*width+j]-a[i*width+j]<=x)) break
   }
   if(i===rows){
     add('Unsafe','No unfinished process can meet its remaining need.',work.slice())
     return {steps,value:'Unsafe',unit:'Safety'}
   }
   done.push(i)
   work.forEach((x,j)=>work[j]+=a[i*width+j])
   add('P'+(i+1),'Can finish and release resources. Sequence '+done.map(k=>'P'+(k+1)).join(' → '),work.slice())
 }
 return {steps,value:'Safe',unit:'Safety'}
}
if(typeof module!=='undefined') module.exports=simulate
