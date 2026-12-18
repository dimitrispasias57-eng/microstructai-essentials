'use strict';
const $=s=>document.querySelector(s),root=$('#root'),esc=x=>String(x).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const arrow='<span class="arrow" aria-hidden="true">→</span>', cellKeys=['Cell-X100','Cell-X010','Cell-X133','Cell-X034','Cell-X005','Cell-X060','Cell-X113','Cell-X168'];
const tasks={
 cell:{title:'Single cell',tag:'Red blood cells',desc:'Outline one cell to measure its size and how round it is.',input:'96 × 96 grayscale image',action:'Find the cell',lead:'Use a centred, native 96 × 96 DPC image of one red blood cell. DPC means differential phase contrast. Keep the original pixels.',samples:cellKeys,
 metrics:[['Area','px²','How many pixels belong to the cell.'],['Equivalent diameter','px','The diameter of a circle with this same area.'],['Circularity','','How close the outline is to a circle. A value near 1 is rounder.']]},
 movie:{title:'Cell clustering',tag:'Recording',desc:'See how the spaces between cells change over time.',input:'Video clip',action:'Analyze recording',lead:'Choose a short recording with bright gaps between cells. Use the original, constant frame rate. The default camera settings analyze the central 70% of each dimension.',samples:['Clustering'],
 metrics:[['Gap coverage','%','How much of the central field the software marked as gaps.'],['Separate gaps','','The number of disconnected white regions in this frame.'],['Aggregation index','','An exploratory pattern score on a 0–100 scale. A dash means the quality checks withheld it.']]},
 structure:{title:'Image structure',tag:'Particles & fibres',desc:'Find bright or dark shapes and measure how much space they cover.',input:'One image',action:'Find structures',lead:'Choose whether the structures you want are lighter or darker than the background. The app separates the two groups by brightness and removes regions smaller than 40 pixels.',samples:['Particles','Fibres'],
 metrics:[['Coverage','%','The share of the image covered by the white mask.'],['Separate regions','','Each connected patch counts once. Touching shapes can merge into one region.'],['Mean area','px²','The average number of pixels per connected region.']]},
 compare:{title:'Compare masks',tag:'Check an outline',desc:'See where a proposed outline matches a reference and where it differs.',input:'Two binary masks',action:'Compare masks',lead:'Use two black-and-white masks of the same subject, aligned on the same pixel grid. White marks the object. The first is your prediction and the second is your chosen reference.',samples:['Masks'],
 metrics:[['Dice overlap','%','Twice the shared area divided by the sum of both mask areas. Identical masks score 100%.'],['Precision','%','How much of the proposed mask lies inside the reference.'],['Recall','%','How much of the reference area the proposal captures.']]}
};
const names={'Cell-X100':'Round cell','Cell-X010':'Elongated cell','Cell-X133':'Curved cell','Cell-X034':'Crowded field','Cell-X005':'Tilted cell','Cell-X060':'Bent outline','Cell-X113':'Broad cell','Cell-X168':'Central disc',Clustering:'Discs moving together',Masks:'Offset ovals',Particles:'Seven dark particles',Fibres:'Intersecting fibres'};
const pol=k=>k==='Particles'?'dark':'bright';
const sample=(k,p=pol(k))=>practice[k+p]||practice[k];
const imgFor=k=>k==='Clustering'?practice.Clustering.frames[0].pics[0]:sample(k).pics[k==='Masks'?2:0];
const desc=k=>k.startsWith('Cell-')?'Public DPC · '+k.slice(5)+' · 96 × 96':k==='Clustering'?'Synthetic · 8 s · 3 fps':k==='Masks'?'Synthetic · two masks':'Synthetic · '+(k==='Fibres'?'light':'dark')+' on '+(k==='Fibres'?'dark':'light');
let state={},rev=0,clock,videoURL;
$('#local').textContent='Cloud edition';
function clean(){
 rev++;stop();if(videoURL)URL.revokeObjectURL(videoURL);videoURL=null;state={};
}
function page(content,nav='home'){
 root.innerHTML=content;
 document.querySelectorAll('nav button').forEach(el=>{el.classList.toggle('current',el.dataset.nav===nav);if(el.dataset.nav===nav)el.setAttribute('aria-current','page');else el.removeAttribute('aria-current')});
 window.scrollTo(0,0);
}
function home(){
 page(`<section class="hero"><div><div class="eyebrow">Guided example · 2 minutes</div>
 <h1>Measure your first cell</h1><p>Check a real cell outline and learn what the measurements mean.</p>
 <button class="light" data-example="Cell-X100">Try the example ${arrow}</button></div>
 <div class="heroimage"><img src="Samples/Cell-X100.png" alt=""><div class="target"></div><span class="stamp">DPC microscopy · erythroSight</span></div></section>
 <div class="between"><h2>What would you like to study?</h2><button class="link" data-nav="guide">Help me choose →</button></div>
 <div class="grid">${Object.entries(tasks).map(([m,t])=>`<button class="card" data-task="${m}"><img class="thumb" src="${m==='cell'?sample('Cell-X133').pics[2]:imgFor(m==='structure'?'Fibres':t.samples[0])}" alt=""><span class="content"><span class="tag">${t.tag}</span><h3>${t.title}</h3><p>${t.desc}</p><span class="small between">${t.input}${arrow}</span></span></button>`).join('')}</div>
 <div class="notice between">Use a sample or upload a de-identified file for cloud processing. Save your results before leaving.<button class="link" data-nav="library">Browse samples →</button></div>`);
}
function row(k){return `<button class="sample" data-example="${k}"><img src="${imgFor(k)}" alt=""><span>${names[k]}<span class="small">${desc(k)}</span></span>${arrow}</button>`}
const credit='<p class="small">Cell images cropped at the original scale from <a href="https://doi.org/10.20383/103.0916" target="_blank" rel="noopener">Shrestha et al., erythroSight (2024)</a> · <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noopener">CC BY 4.0</a>. Other examples are computer-generated.</p>';
function library(){
 page(`<div class="between"><h1>Sample library</h1><a href="Samples.zip" class="primary" download>Download all samples ↓</a></div>
 <p>Pick a sample to open its guided analysis. Examples use saved results from the v5.2 engine.</p>
 <div class="cols"><section class="box"><h2>Cell images</h2><p>Compare a round outline with a long or curved one.</p>${cellKeys.map(row).join('')}</section>
 <section class="box"><h2>Practice recording</h2><video controls playsinline preload="metadata" style="width:100%;margin-top:16px;border-radius:12px" src="Samples/Clustering.mp4"></video>${row('Clustering')}<h3 style="margin:22px 0 14px">Shapes and masks</h3>${['Particles','Fibres','Masks'].map(row).join('')}${credit}</section></div>`,'library');
}
function guide(){
 page(`<h1>Which tool do I need?</h1><p>Start with what you have. Each tool opens with an example and a short explanation.</p>
 <div class="guide">${Object.entries(tasks).map(([m,t])=>`<h3><button class="link" data-task="${m}">${t.title} →</button></h3><p>${t.lead}</p>`).join('')}</div>
 <h2 style="margin:28px 0 14px">Quick guide</h2>
 ${[['What is a mask?','A black-and-white picture of the selected area. White is included and black is ignored. The orange line shows that selection on the source image. Check for missing edges and pieces of the background.'],
 ['When should I reject an outline?','Reject it if it misses part of the target, includes a neighbour, or you cannot tell where the edge is. Do not use values from a poor outline. You can try another input or use the advanced app.'],
 ['What do px and px² mean?','Pixels measure distance on the image. Square pixels measure area. A real distance in micrometres requires a separate calibration for the same camera and magnification.'],
 ['Why is the aggregation index sometimes blank?','Poor contrast, implausible masks or unreliable timing can make a score unusable. A dash means no trusted score. A score of zero has a different meaning. Gap coverage is a description of a mask, not a physical measurement of aggregation.'],
 ['How do I save results?','Use Save CSV for the numbers. Print report opens your print dialog where you can save a PDF. Save mask exports the black-and-white selection as a PNG. A recording CSV includes every frame.'],
 ['Where are my files processed?','When you run an analysis, the selected files go to this Streamlit server. Use only de-identified research files you have permission to share. Download results before leaving. The sample library uses precomputed examples.'],
 ['What is in the advanced app?','Use the separate cloud app for calibration, multi-cell review, same-cell dynamics, Cellpose proposals, validation studies and detailed reports. For long or private recordings, use the v5.2 desktop companion.']
 ].map(([q,a])=>`<details><summary>${q}</summary><p>${a}</p></details>`).join('')}
 <div class="notice">For exploratory research. These tools do not diagnose disease, measure stiffness or replace independent validation.</div>${credit}`,'guide');
}
function steps(n){return '<div class="steps">'+['Choose input','Check image','Read results'].map((s,i)=>`<span class="step ${i<=n?'active':''}"><b>${i<n?'✓':i+1}</b>${s}</span>`).join('')+'</div>'}
function polarity(p){return `<label class="field">What stands out? <select id="pol"><option value="bright" ${p==='bright'?'selected':''}>Light shapes on dark</option><option value="dark" ${p==='dark'?'selected':''}>Dark shapes on light</option></select></label>`}
function choose(m){
 const t=tasks[m],movie=m==='movie',pair=m==='compare';
 const field=(n,label)=>`<label class="drop"><span>${label}</span><input id="f${n}" type="file" accept="${movie?'.mov,.mp4,.avi':pair?'.png,.bmp,.tif,.tiff':'.png,.jpg,.jpeg,.bmp,.tif,.tiff'}" required></label>`;
 page(`<button class="back" data-nav="home">← All tools</button><h1>${t.title}</h1>${steps(0)}<div class="cols">
 <div class="box"><h2>Use your own ${movie?'recording':pair?'masks':'image'}</h2><p>${t.lead}</p>
 <p class="notice">Files go to Streamlit for analysis. Use only authorised, de-identified research files. Exclude patient information.</p><form id="form">${field(0,movie?'Video clip':pair?'1 · Proposed mask':'Original image')}${pair?field(1,'2 · Reference mask'):''}
 <p class="small">${movie?'MP4, MOV or AVI · 2–200 frames · 32 MiB maximum. Up to 16 million decoded channel pixels.':m==='cell'?'8-bit grayscale · 96 × 96 · up to 1 MiB. No resizing.':pair?'Lossless binary files · up to 1 million pixels and 8 MiB each · same dimensions · 0 and 1 or 0 and 255.':'PNG, JPEG, BMP or single-page TIFF · 8-bit · up to 1 million pixels and 8 MiB.'}</p>
 ${m==='structure'?polarity('bright'):''}
 ${movie||m==='cell'||pair?`<label class="tick"><input type="checkbox" required>${movie?'I checked the recording order and frame rate.':pair?'These masks are aligned and show the same subject.':'This is a centred, native DPC crop of one red blood cell.'}</label>`:''}
 <div class="actions"><button type="submit" class="primary" id="run">${t.action} ${arrow}</button></div></form>
 <div id="status" role="status"></div></div>
 <div class="box"><h2>Try a sample</h2><p>Open a worked example with the steps explained.</p>${t.samples.slice(0,3).map(row).join('')}<button class="link" data-nav="library">Full sample library →</button></div></div>`);
 $('#form').onsubmit=async e=>{
   e.preventDefault();const my=++rev;
   const files=[$('#f0').files[0]];if(pair)files.push($('#f1').files[0]);
   const limit=movie?32:m==='cell'?1:8;
   if(files.some(f=>!f.size||f.size>limit*1048576))return error('Select a nonempty file within the '+limit+' MiB limit.');
   state={m,files,p:$('#pol')?.value};
   if(movie)videoURL=URL.createObjectURL(files[0]);
   await run(my);
 };
}
function error(msg){if($('#status'))$('#status').innerHTML='<div class="error">'+esc(msg)+'</div>'}
function encode(file){return new Promise((ok,no)=>{const reader=new FileReader();reader.onload=()=>ok(reader.result.split(',')[1]);reader.onerror=()=>no(Error('Could not read the file.'));reader.readAsDataURL(file)})}
async function run(my,review){
 const controls=Array.from(root.querySelectorAll('form button,form input,select,#ok,#change,#review'));controls.forEach(e=>e.disabled=true);
 $('#status').innerHTML='<div class="hint">Processing your files online… The first analysis may take a little longer.</div>';
 try{
   const {m,p,files}=state;
   const encoded=await Promise.all(files.map(encode));if(my!==rev)return;
   const result=await analyzeOnline({mode:m,files:encoded,config:{polarity:p,review}});if(my!==rev)return;
   if(result.error)throw Error(result.error);
   state.r=result;state.i=0;state.done=!!result.values||!!result.frames;
   inspect();
 }catch(e){if(my===rev){error(e instanceof TypeError?'Please reload the app and try again.':e.message);controls.forEach(el=>el.disabled=false)}}
}
function example(k,p=pol(k)){
 const m=Object.keys(tasks).find(m=>tasks[m].samples.includes(k));
 state={k,m,p,r:sample(k,p),i:0,done:['movie','compare'].includes(m)};
 inspect();
}
function stop(){clearInterval(clock);clock=null;if($('#play'))$('#play').textContent='Play frames'}
function format(v){return v==null?'—':Number(v.toFixed(3)).toLocaleString('en-US',{maximumFractionDigits:3})}
function current(){return state.r.frames?state.r.frames[state.i]:state.r}
function panes(){
 const {m}=state;
 const labels=m==='compare'?['Proposed mask','Reference mask','Overlap map']:['Original','Selected area','Outline'];
 return '<div class="panes '+(m==='cell'?'cell':'')+'">'+current().pics.map((src,i)=>`<div class="pane"><strong>${labels[i]}</strong><button class="zoom" data-zoom="${i}" aria-label="Enlarge ${labels[i]}"><img src="${src}" alt="${labels[i]}"></button></div>`).join('')+'</div>';
}
function metrics(){
 const {m,r}=state;
 return '<div class="metrics">'+tasks[m].metrics.map(([label,unit,help],i)=>{const v=current().values[i];return `<div class="box"><strong>${label}</strong><div class="big">${format(v)} ${v==null?'':unit}</div><p>${help}</p></div>`}).join('')+'</div>';
}
function frameLabel(){return 'Frame '+(state.i+1)+' of '+state.r.frames.length+' · '+format(current().t)+' s'}
function plot(){
 const data=state.r.frames,v=data.map(r=>r.values[0]),max=Math.max(1,...v)*1.12,last=data.length-1;
 const pos=i=>[40+i*495/last,98-88*v[i]/max];
 return `<svg class="chart" viewBox="0 0 550 122" preserveAspectRatio="none" role="img" aria-label="Gap coverage over time"><g stroke="#d7e3de"><path d="M40 10H535 M40 54H535 M40 98H535"/></g><g fill="#4a6665" font-size="12"><text x="0" y="15">${max.toFixed(0)}%</text><text x="14" y="99">0%</text><text x="40" y="119">0 s</text><text x="535" text-anchor="end" y="119">${format(data[last].t)} s</text></g><path fill="#d9eee8" d="M40 98 L${data.map((r,i)=>pos(i).join(' ')).join(' L')} L535 98Z"/><polyline fill="none" stroke="#146d60" stroke-width="2.6" points="${data.map((r,i)=>pos(i).join(',')).join(' ')}"/><circle cx="${pos(state.i)[0]}" cy="${pos(state.i)[1]}" r="5" fill="#d67832" stroke="white" stroke-width="2"/></svg>`;
}
function move(i){
 state.i=i;
 $('#images').innerHTML=panes();$('#data').innerHTML=metrics();$('#position').textContent=frameLabel();$('#graph').innerHTML=plot();$('#slider').value=i;
}
function inspect(){
 const {m,k,r,done,p}=state,t=tasks[m],pair=m==='compare',movie=m==='movie',cell=m==='cell';
 const title=k?names[k]:(pair?'Your masks':movie?'Your recording':'Your image');
 const msg=pair?'Teal is shared. Orange shows extra pixels in your proposal. Purple shows reference pixels it missed.':movie?'White marks detected gaps. Check that the orange boundaries follow spaces between the cells.':'White pixels will be measured. Check that the orange line follows '+(cell?'the central cell without including its neighbours.':'the shapes you want, rather than the background.');
 const n=movie?r.frames.filter(f=>f.values[2]!=null).length:0;
 const advice= k==='Cell-X100'?'Look at the round cell in the centre. The nearby cells should stay outside the orange line.':k==='Cell-X010'?'Inspect both narrow tips. Compare circularity with the round cell example.':k==='Fibres'?'Follow the crossings. Touching fibres are counted as one connected structure.':k==='Particles'?'Try to find all seven dark particles. The white selection should show seven islands.':k==='Masks'?'The two ovals are offset. Look for an orange edge on the right and a purple edge on the left.':k==='Clustering'?'Drag the slider to compare the beginning and end. The synthetic discs move closer together.':'';
 page(`<button class="back noprint" data-task="${m}">← Change input</button>
 <div class="between"><h1>${title}</h1><span class="pill">${k?'Practice · '+desc(k):'Cloud analysis · '+t.title}</span></div>
 ${steps(done?2:1)}
 <div class="box"><div class="between"><h2>${pair?'Where do the masks overlap?':movie?'Inspect the gaps':'Check the outline'}</h2><span class="small">${r.width} × ${r.height} px${movie?' · '+format(r.fps)+' fps · central crop':''}</span></div>
 <p>${msg}</p>
 ${advice?'<div class="hint">'+advice+'</div>':''}
 <div id="images">${panes()}</div>
 <div class="small noprint">Select an image to enlarge it.</div>
 ${movie?`<div class="player"><div><div class="between"><strong>Gap coverage</strong><span id="position" class="small">${frameLabel()}</span></div><div id="graph">${plot()}</div><div class="row noprint"><button class="secondary" id="play">Play frames</button><input id="slider" aria-label="Frame" type="range" min="0" max="${r.frames.length-1}" value="${state.i}"></div></div><div class="noprint"><details style="margin:0"><summary>Original video · full frame</summary><video controls preload="metadata" src="${k?'Samples/Clustering.mp4':videoURL}"></video><p class="small">Video playback uses your browser’s codecs. The slider shows the analyzed frames separately.</p></details><div class="warning">${n} of ${r.frames.length} frames have a trusted aggregation index. ${n?'Use only available scores.':'The score is withheld. A dash does not mean zero.'} Gap coverage describes the image only.</div></div></div>`:''}
 ${m==='structure'?'<div class="row noprint">'+polarity(p)+'<button class="secondary" style="margin-top:15px" id="change">Update selection</button></div>':''}
 ${r.warnings.length?'<details><summary>Quality checks · '+(movie?'why some scores may be missing':'check the outline carefully')+'</summary><p>'+(movie?'If the app cannot find a reliable start or clear gaps, only describe the visible pattern.':'The model flagged a possible problem. If the boundary is unclear, reject the outline.')+'</p><p class="small">'+r.warnings.map(x=>esc(x)).join('<br>')+'</p></details>':''}
 ${done?'':k?`<div class="actions"><button class="primary" id="practiceNext">Show example results ${arrow}</button><span class="small">Saved practice values · no human approval recorded</span></div>`:
 `<form id="approve"><label class="tick"><input id="ok" type="checkbox" required>I inspected all three panels and the outline fits the intended target.</label>
 <div class="row"><input type="text" aria-label="Reviewer initials" id="review" placeholder="Your initials" required pattern="[A-Za-z0-9_\\-]{1,16}" maxlength="16"><button class="primary">Accept and measure</button><button type="button" class="secondary" id="reject">Reject outline</button></div></form>`}
 <div id="status" role="status"></div></div>
 ${done?`<section class="result" id="results"><div class="between"><h2>${k?'Practice results':'Results'}</h2>${movie?'<span class="small">Values follow the selected frame</span>':''}</div>
 <div id="data">${metrics()}</div>
 <p>${pair?'Overlap depends on the quality of the reference. It does not prove biological accuracy.':movie?'The chart shows the full recording. Only available aggregation scores appear in the CSV. These results cannot establish physical aggregation strength.':k?'These are saved sample measurements for learning only. No human review has been recorded.':('Reviewed by '+esc(r.meta.review.code)+' · '+esc(r.meta.review.utc))}</p>
 <div class="actions noprint"><button class="primary" id="csv">Save ${movie?'all frames · ':''}CSV ↓</button><button class="secondary" id="save">Save ${pair?'overlap map':movie?'frame mask':'mask'} ↓</button><button class="secondary" id="print">Print report</button><button class="link" data-nav="home">Start over</button></div></section>`:''}
 <details><summary>About this analysis</summary><p>${t.lead}</p><p>Method · ${({cell:'Native RBC v1.1 model. A proposed outline can be wrong even without a warning.',structure:'Otsu brightness threshold on grayscale intensity · '+p+' foreground · 40 px² minimum.',movie:'Standard RBC Gap Mode · default USB preset · original video timestamps. No camera-specific scale.',compare:'Pixel-by-pixel binary overlap. There is no automatic alignment.'})[m]}</p><p class="small">Original input SHA-256 · ${r.meta.sha256.join(' · ')}</p></details>
 ${k?credit:''}
 <dialog><div class="between"><b id="zoomlabel"></b><button id="close" class="secondary">Close ×</button></div><img id="large" alt="Enlarged inspection view"></dialog>`);
 if(movie)$('#slider').oninput=e=>{stop();move(+e.target.value)};
 if($('#approve'))$('#approve').onsubmit=e=>{
   e.preventDefault();run(++rev,{inspected:$('#ok').checked,grade:'GOOD',code:$('#review').value,utc:new Date().toISOString(),mask:r.meta.mask_sha256,source:r.meta.sha256[0]});
 };
 if($('#pol'))$('#pol').onchange=()=>{
   $('#approve')?.remove();$('#results')?.remove();$('#practiceNext')?.remove();$('#status').innerHTML='<div class="hint">Select Update selection to view the new outline.</div>';
 };
}
function save(url,name){const a=document.createElement('a');a.href=url;a.download=name;document.body.appendChild(a);a.click();a.remove()}
function csv(){
 const {m,r,k}=state,meta=r.meta,key=k?'practice_'+k:'cloud_'+m;
 const rows=[['mode','source','status','reviewer','utc','frame','time_s',...tasks[m].metrics.map(([name,unit])=>name+(unit?' ('+unit+')':'')),'source_sha256','mask_sha256','quality_messages','settings']];
 (r.frames||[r]).forEach((x,i)=>rows.push([m,k||'cloud',k?'PRACTICE_ONLY':meta.review?'REVIEWED_GOOD':'EXPLORATORY',meta.review?.code||'',meta.review?.utc||'',r.frames?i+1:'',x.t??'',...x.values,meta.sha256.join(' '),meta.mask_sha256||'',r.warnings.join(' '),JSON.stringify(meta.settings||meta.model||{})]));
 const quote=x=>'"'+String(x??'').replace(/"/g,'""')+'"';
 const content=rows.map(row=>row.map(quote).join(',')).join('\r\n');
 const url=URL.createObjectURL(new Blob([content],{type:'text/csv;charset=utf-8'}));save(url,key+'.csv');setTimeout(()=>URL.revokeObjectURL(url),2000)
}
document.addEventListener('click',e=>{
 const el=e.target.closest('button');if(!el)return;
 const {nav,task,example:k,zoom}=el.dataset;
 if(nav||task||k){
   clean();if(nav)({home,library,guide})[nav]();else if(task)choose(task);else example(k);return;
 }
 if(zoom!==undefined){
   $('#zoomlabel').textContent=el.querySelector('img').alt;$('#large').src=current().pics[+zoom];if(state.m==='cell')$('#large').style.imageRendering='pixelated';$('dialog').showModal();stop();return
 }
 switch(el.id){
   case 'close':$('dialog').close();break;
   case 'practiceNext':state.done=true;inspect();$('#results').scrollIntoView({block:'center'});break;
   case 'change':{
    const p=$('#pol').value;if(state.k)example(state.k,p);else{state.p=p;run(++rev)}break;
   }
   case 'reject':$('#approve').remove();$('#status').innerHTML='<div class="warning">Outline rejected. Measurements are withheld. Choose a different input or adjust the selection.</div>';break;
   case 'play':
    if(clock){stop();break}
    if(state.i===state.r.frames.length-1)move(0);
    el.textContent='Pause';clock=setInterval(()=>{if(state.i+1>=state.r.frames.length){stop();return}move(state.i+1)},Math.max(100,Math.min(1500,1000/state.r.fps)));break;
   case 'csv':csv();break;
   case 'save':stop();save(current().pics[state.m==='compare'?2:1],(state.k?'practice_':'cloud_')+state.m+'_'+(state.i+1)+'.png');break;
   case 'print':stop();window.print();break;
 }
});
home();
