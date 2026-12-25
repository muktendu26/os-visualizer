const $=s=>document.querySelector(s)
const groups=[
 ['CPU scheduling',['FCFS','SJF','Round Robin','Priority'],['Burst times','Time quantum','Priorities'],['5 3 8 4','2','2 1 4 3'],'All arrive at 0. Enter 1–10 bursts (1–30) and one priority each. Lower numbers run first. Only Round Robin uses the positive quantum.','Gantt chart'],
 ['Page replacement',['FIFO','LRU','Optimal'],['Page references','Frames'],['7 0 1 2 0 3 0 4 2 3 0 3 2','3'],'Use 1–10 frames. Slots fill from left to right.','Frame contents'],
 ['Memory allocation',['First Fit','Best Fit','Worst Fit'],['Block sizes','Process sizes'],['100 500 200 300 600','212 417 112 426'],'Use positive sizes. Unused space remains available.','Free space per block'],
 ['Disk scheduling',['FCFS','SSTF','SCAN'],['Track requests','Initial head'],['98 183 37 122 14 124 65 67','53'],'Tracks 0–199. SCAN moves upward first and stops after the final request.','Head path'],
 ['Banker’s algorithm',['Safety check'],['Allocation','Maximum demand','Available'],['0 1 0, 2 0 0, 3 0 2, 2 1 1, 0 0 2','7 5 3, 3 2 2, 9 0 2, 2 2 2, 4 3 3','3 3 2'],'Enter both matrices row by row. Available sets the column count. Maximum must cover allocation. Unsafe means completion cannot be guaranteed.','Available resources']
]
let g=0,steps=[],pos=0,timer
function pause(){
 clearInterval(timer)
 timer=null
 $('#play').textContent='▶ Play'
}
function setup(index){
 g=index
 const [name,modes,labels,values,hint,title]=groups[g]
 $('h1').textContent=name
 document.querySelectorAll('nav button').forEach((b,i)=>b.classList.toggle('active',i===g))
 $('#heading').textContent=title
 $('#mode').innerHTML=modes.map(m=>'<option>'+m+'</option>').join('')
 $('#fields').innerHTML=labels.map((l,i)=>'<label>'+l+'<input value="'+values[i]+'"></label>').join('')
 $('#hint').textContent=hint+' Use spaces or commas, up to 30 whole numbers (0–999) per field.'
 update()
}
function update(){
 pause()
 pos=0
 const fields=Array.from(document.querySelectorAll('#fields input'),x=>x.value)
 try{
   const modes=groups[g][1]
   const runs=modes.map((m,i)=>simulate(g,i,fields))
   steps=runs[$('#mode').selectedIndex].steps
   const max=Math.max(1,...runs.map(r=>Number(r.value)||0))
   $('#results').innerHTML='<b>Final results · '+runs[0].unit+'</b>'+runs.map((r,i)=>
    '<div class="row">'+modes[i]+'<i style="width:'+(g===4?0:100*r.value/max)+'%"></i><b>'+r.value+'</b></div>').join('')
 }catch(error){
   steps=[]
   $('#results').textContent=error.message
 }
 for(const id of ['#play','#next','#slider','#reset']) $(id).disabled=!steps.length
 $('#slider').max=Math.max(1,steps.length)
 draw()
}
function draw(){
 const s=steps[pos]
 $('#slider').value=pos+1
 $('#count').textContent=s?'Step '+(pos+1)+' / '+steps.length:''
 $('#detail').textContent=s?s.label+' · '+s.detail:''
 const chart=$('#chart')
 chart.replaceChildren()
 if(!s)return
 const history=g===0||g===3
 const cells=history?steps.slice(0,pos+1):s.cells
 cells.forEach((v,i)=>{
   const box=document.createElement('div')
   box.className='cell'+(history&&i===pos?' current':'')
   const color=g===0?v.i:i
   box.style.setProperty('--shade',['#73e4bf','#aebaff','#ffc682','#eeaadc'][color%4])
   if(g===0)box.style.flexGrow=v.duration
   const caption=g===0?v.time+'–'+(v.time+v.duration):g===3?'Move '+(i+1):['','F','B','','R'][g]+(i+1)
   box.innerHTML=(history?v.label:v)+'<span>'+caption+'</span>'
   chart.append(box)
 })
 if(history)chart.scrollLeft=chart.scrollWidth
 if(pos===steps.length-1)pause()
}
function advance(){if(pos<steps.length-1)pos++;draw()}
function start(){
 if(pos===steps.length-1){pos=0;draw()}
 if(steps.length<2)return
 $('#play').textContent='Ⅱ Pause'
 timer=setInterval(advance,Number($('#speed').value))
}
groups.forEach(([name],i)=>{
 const b=document.createElement('button')
 b.textContent=name
 b.onclick=()=>setup(i)
 $('nav').append(b)
})
$('#fields').oninput=update
$('#mode').onchange=update
$('#example').onclick=()=>setup(g)
$('#play').onclick=()=>timer?pause():start()
$('#speed').onchange=()=>{if(timer){pause();start()}}
$('#next').onclick=()=>{pause();advance()}
$('#slider').oninput=e=>{pause();pos=e.target.value-1;draw()}
$('#reset').onclick=()=>{pause();pos=0;draw()}
$('#theme').onclick=e=>e.target.textContent=document.body.classList.toggle('light')?'Dark mode':'Light mode'
setup(0)
