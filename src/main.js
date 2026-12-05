import {createDownloadCounts} from './download-counts.js';
import {createMaterialSharing} from './share-material.js';
import {materialTag} from './material-tag.js';
import {createBrowserNavigation} from './browser-navigation.js';
import {compareMaterials} from './material-order.js';
import {downloadFilename} from './download-filename.js';
import {materialPageUrl} from './material-link.js';
import {setupSupportSchedule} from './support-schedule.js';
import {setupAnnouncements} from './announcements.js';
import {canonicalSubject,subjects as courseSubjects} from './subjects.js';
import {setupLibrary} from './library-navigation.js';
import {setupNotes} from './notes.js';
import {setupExtras} from './extras.js';
import './style.css';
import {createClient} from '@supabase/supabase-js';
const $=s=>document.querySelector(s), esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])),canonicalCategory=value=>{const v=String(value??'').toLowerCase().replace(/[^a-z0-9]/g,'');return v.includes('mid1')||v.includes('midterm1')||v==='firstmid'?'Mid-1':v.includes('mid2')||v.includes('midterm2')||v==='secondmid'?'Mid-2':v.includes('semester')||v==='sem'?'Semester':v.includes('general')||v.includes('other')?'General':value;};
const url=import.meta.env.VITE_SUPABASE_URL||import.meta.env.NEXT_PUBLIC_SUPABASE_URL;
const key=import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY||import.meta.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
const db=url&&key?createClient(url,key):null;
const downloadCounts=createDownloadCounts(db);
const materialSharing=createMaterialSharing({db,getUrl:safeUrl,getFilename:downloadFilename});
let resources=[], category='', selectedSubject='',materialPositions={};
const navigation=setupLibrary({getResources:()=>resources,onChange(value,subject){routes.go({category:value,subject,notes:false,preview:''});},onBack(value,subject){routes.go({category:value,subject,notes:false,preview:''},{back:true});}});

const toast=message=>{$('#toast').textContent=message;$('#toast').style.display='block';clearTimeout(window.toastTimer);window.toastTimer=setTimeout(()=>$('#toast').style.display='none',4500);};
const notes=setupNotes({db,esc,getResources:()=>resources,isHome:()=>!routes.view.category&&!routes.view.notes&&!routes.view.preview&&$('#bhaai-chat').hidden,onMaterial(id){const r=resources.find(r=>r.id===id);if(!r)return;routes.go({category:r.category,subject:r.subject,notes:false,preview:''});const card=document.getElementById('resource-'+id);card?.scrollIntoView({behavior:'smooth',block:'center'});},onNavigate(open){routes.go({notes:open,preview:''},{back:!open});}});
const routes=createBrowserNavigation({onChange:restoreView});
let previewId='';
function restoreView(view,{initial=false}={}){category=view.category;selectedSubject=view.subject;render();notes.setOpen(view.notes,{scroll:false});const resource=resources.find(r=>r.id===view.preview&&r.allow_preview!==false);if(resource){showPreview(resource);}else if($('#preview').open){$('#preview').close();resetFrame();}if(!view.preview&&(!initial||view.category||view.notes)){$(view.notes?'#notes-feed':'#library').scrollIntoView({behavior:'auto',block:'start'});}}
function resetFrame(src='about:blank'){const old=$('#pdf-frame'),frame=document.createElement('iframe');frame.id='pdf-frame';frame.title='PDF document preview';frame.src=src;old.replaceWith(frame);previewId='';}

const size=n=>n<1048576?`${Math.ceil(n/1024)} KB`:`${(n/1048576).toFixed(1)} MB`;
function fileUrl(r){return r.source==='GitHub'?r.url:db.storage.from('materials').getPublicUrl(r.storage_path).data.publicUrl;}
function safeUrl(r){const value=fileUrl(r);const u=new URL(value,location.origin);if(!['https:','http:'].includes(u.protocol))throw Error('Invalid file URL');return u.href;}
function render(){navigation.refresh(category,selectedSubject);let list=resources.filter(r=>(!category||r.category===category)&&(!selectedSubject||r.subject===selectedSubject));list.sort((a,b)=>compareMaterials(a,b,materialPositions));$('#count').textContent=`${list.length} ${list.length===1?'material':'materials'} · ready for your next revision`;
$('#catalogue').innerHTML=list.length?list.map(r=>{const ext=(r.source==='GitHub'?r.url:r.storage_path).split('.').pop().toUpperCase();return `<article class="card${r.card_tag==='bhaai-pick'?' card-bhaai-pick':''}" id="resource-${esc(r.id)}">${materialTag(r)}<div class="card-top">${r.demo?'<span class="pill demo-pill">DEMO SAMPLE</span>':''}<div class="file-icon">${esc(ext)}</div>${r.id===[...resources].sort((a,b)=>new Date(b.created_at)-new Date(a.created_at))[0]?.id?'<span class="new-badge">NEW</span>':''}<span class="pill">${esc(r.category)}</span></div><h3>${esc(r.title)}</h3><p class="subject">${esc(r.subject)}</p>${r.description?`<p class="description">${esc(r.description)}</p>`:''}<div class="meta"><span>${esc(r.semester)} semester</span>${r.units?`<span>Units ${esc(r.units)}</span>`:''}<span>${size(r.size)}</span><span>Added ${r.created_at?new Date(r.created_at).toLocaleDateString('en-IN'):'—'}</span>${r.updated_at&&r.updated_at!==r.created_at?`<span>Updated ${new Date(r.updated_at).toLocaleDateString('en-IN')}</span>`:''}<span class="download-count">${downloadCounts.label(r.id)} downloads · WhatsApp ${materialSharing.label(r.id)}</span></div><div class="card-actions">${r.allow_download!==false?`<button class="download" data-action="download" data-id="${esc(r.id)}"><span>↓</span><span>Download</span></button>`:''}${r.allow_preview!==false&&['PDF','DOC','DOCX','PPT','PPTX','XLS','XLSX','PNG','JPG','JPEG','TXT'].includes(ext)?`<button class="text-btn" data-action="preview" data-id="${esc(r.id)}"><span>▣</span><span>Preview</span></button>`:''}${r.allow_share!==false?`<button class="text-btn" data-action="share" data-id="${esc(r.id)}" aria-label="Share link for ${esc(r.title)}"><span>↗</span><span>Link</span></button>`:'' }${ext==='PDF'&&r.allow_whatsapp!==false?`<button class="text-btn" data-action="whatsapp-file" data-id="${esc(r.id)}"><span>◉</span><span>WhatsApp PDF</span></button>`:''}${r.allow_report!==false?`<button class="text-btn" data-action="report" data-id="${esc(r.id)}"><span>!</span><span>Report issue</span></button>`:'' }</div></article>`;}).join(''):'<div class="empty"><h3>No materials found, bhaai.</h3><p>Please check back soon or choose another subject.</p><button class="secondary" id="shelf-reset">Back to library</button></div>';
$('#shelf-reset')?.addEventListener('click',()=>routes.go({category:'',subject:'',preview:''},{back:true}));}
function createDemoResources(){
 const titles={'Mid-1':['Mid-1 Important Questions','Mid-1 Class Notes – Units 1 & 2'],'Mid-2':['Mid-2 Important Questions','Mid-2 Class Notes – Units 3 & 4'],'Semester':['Semester-End Exam Question Bank','Complete Subject Revision Notes'],'General':['Important Reference Material','Previous Question Papers']};
 return Object.entries(titles).flatMap(([category,names])=>courseSubjects.flatMap((subject,index)=>names.map((title,n)=>({
  id:'demo-'+category.toLowerCase().replace(/[^a-z0-9]/g,'')+'-'+index+'-'+n,title,subject:subject.name,category,semester:'4-1',units:category==='Mid-1'?'1–2':category==='Mid-2'?'3–4':'1–5',
  description:'Sample PDF card displayed for the temporary BHAAI PDFs portfolio demo.',size:category==='Semester'?245760:category==='General'?131072:196608,
  created_at:'2026-11-20T10:00:00.000Z',updated_at:null,source:'GitHub',url:'https://demo.invalid/bhaai-pdfs/sample.pdf',
  allow_download:true,allow_preview:true,allow_share:true,allow_whatsapp:true,allow_report:true,demo:true
 }))));
}
async function load(){
  $('#catalogue').innerHTML=Array.from({length:6},()=>'<article class="skeleton-card" aria-hidden="true"><div class="skeleton-line skeleton-icon"></div><div class="skeleton-line skeleton-title"></div><div class="skeleton-line skeleton-short"></div><div class="skeleton-line skeleton-meta"></div><div class="skeleton-line skeleton-actions"></div></article>').join('');
  $('#count').textContent='Loading your study shelf…';
  // Analytics are non-critical: load them in the background and never block materials.
  downloadCounts.load().catch(()=>{});
  materialSharing.load().catch(()=>{});
  let git=[],uploads=[],gitError='',supabaseError='';
  const gitTask=(async()=>{try{const response=await fetch('/catalogue.json',{cache:'no-store'});if(!response.ok)throw Error('Catalogue request failed ('+response.status+')');const data=await response.json();if(!Array.isArray(data))throw Error('Catalogue format is invalid');git=data.map(r=>({...r,subject:canonicalSubject(r.subject),category:canonicalCategory(r.category)}));}catch(error){gitError=error?.message||'GitHub catalogue unavailable';}})();
  const supabaseTask=(async()=>{if(!db){supabaseError='Supabase connection is not configured';return;}try{
    const materialsResult=await db.from('resources').select('*').abortSignal(AbortSignal.timeout(12000));
    if(materialsResult.error)throw materialsResult.error;
    uploads=(materialsResult.data||[]).filter(r=>r.published!==false).map(r=>({...r,subject:canonicalSubject(r.subject),category:canonicalCategory(r.category),source:'Supabase'}));
    // Sort-order metadata is optional and must not block the materials query.
    try{const orderResult=await db.from('material_order').select('resource_id,position').abortSignal(AbortSignal.timeout(8000));if(!orderResult.error)materialPositions=Object.fromEntries((orderResult.data||[]).map(r=>[r.resource_id,r.position]));}catch{}
  }catch(error){supabaseError=error?.message||'Supabase materials unavailable';}})();
  await Promise.allSettled([gitTask,supabaseTask]);
  resources=[...git,...uploads];
  const demoResources=createDemoResources();
  const missingDemo=demoResources.filter(demo=>!resources.some(real=>real.category===demo.category&&real.subject===demo.subject));
  resources=[...resources,...missingDemo];
  render();
  if(gitError&&supabaseError)$('#catalogue-status').textContent='Materials could not be loaded from either source. '+gitError+' · '+supabaseError+' — Please refresh or try again.';
  else if(gitError)$('#catalogue-status').textContent='GitHub catalogue unavailable. Showing Supabase uploads.';
  else if(supabaseError)$('#catalogue-status').textContent='Supabase uploads unavailable: '+supabaseError+'. Showing GitHub catalogue.';
  else $('#catalogue-status').textContent='';
  try{notes.refreshMaterials();}catch{}
}
function showPreview(r){if(previewId===r.id&&$('#preview').open)return;const filename=r.original_filename||downloadFilename(r);$('#preview-title').textContent=filename;$('#preview-title').title=filename;const file=safeUrl(r);const ext=new URL(file).pathname.split('.').pop().toLowerCase();const viewer=ext==='pdf'&&r.source!=='GitHub'?'/api/pdf?resource='+encodeURIComponent(r.id):file;$('#preview-new-tab').href=viewer;const src=['doc','docx','ppt','pptx','xls','xlsx'].includes(ext)?'https://view.officeapps.live.com/op/embed.aspx?src='+encodeURIComponent(file):viewer;resetFrame(src);$('#pdf-frame').title=filename;previewId=r.id;if(!$('#preview').open)$('#preview').showModal();}
async function preview(r){routes.go({category:r.category,subject:r.subject,notes:false,preview:r.id});}
$('#catalogue').addEventListener('click',async e=>{const b=e.target.closest('[data-action]');if(!b)return;const r=resources.find(r=>r.id===b.dataset.id);if(r?.demo){toast('Screenshot demo only — PDF actions are not connected.');return;}try{if(b.dataset.action==='preview'&&r.allow_preview!==false)await preview(r);if(b.dataset.action==='report'){const kinds=['Broken PDF','Wrong subject or unit','Incorrect or incomplete content','Download or sharing problem','Other'];const kind=prompt('Choose issue type by number:\n1. Broken PDF\n2. Wrong subject or unit\n3. Incorrect or incomplete content\n4. Download or sharing problem\n5. Other','1');if(kind===null)return;const issue=kinds[Number(kind)-1];if(!issue)throw Error('Enter a number from 1 to 5.');const details=prompt('Add details (optional):','')||'';const {error}=await db.from('material_reports').insert({resource_id:r.id,resource_title:r.title,issue_type:issue,details:details.slice(0,1000)});if(error)throw error;toast('Thanks. Your report was sent to Bhaai.');}if(b.dataset.action==='whatsapp-file'){b.disabled=true;b.textContent='Preparing…';await materialSharing.share(r);await materialSharing.load();render();toast('WhatsApp share opened. The browser cannot confirm delivery.');}if(b.dataset.action==='share'){const text=`${r.title} — free on Bhaai PDFs\n${materialPageUrl(r.id)}`;window.open('https://wa.me/?text='+encodeURIComponent(text),'_blank','noopener');}if(b.dataset.action==='download'&&r.allow_download!==false){b.disabled=true;b.textContent='Downloading…';const response=await fetch(safeUrl(r));if(!response.ok)throw Error('Download failed. Please try again.');const blob=await response.blob(),href=URL.createObjectURL(blob),a=document.createElement('a');a.href=href;a.download=downloadFilename(r);a.click();await downloadCounts.record(r.id);render();setTimeout(()=>URL.revokeObjectURL(href),30000);}}catch(error){toast(error.message);}finally{b.disabled=false;if(b.dataset.action==='download')b.textContent='Download ↓';}});
function closePreview(){routes.go({preview:''},{back:true});}
$('#preview-close').onclick=closePreview;$('#preview').addEventListener('cancel',event=>{event.preventDefault();closePreview();});
function openAdmin(){location.href='/adda.html';}
$('#admin-open').onclick=openAdmin;

setupExtras({getResources:()=>resources,showResource(id){const r=resources.find(r=>r.id===id);if(!r)return;routes.go({category:r.category,subject:r.subject,notes:false,preview:''});$('#library').scrollIntoView({behavior:'smooth'});},openAdmin});
document.querySelectorAll('a[href="#library"],a[href="#notes-module"]').forEach(link=>link.addEventListener('click',event=>{event.preventDefault();if(link.hash==='#library'){routes.go({category:'',subject:'',notes:false,preview:''});$('#library').scrollIntoView({behavior:'smooth'});}else{$('#notes-module').scrollIntoView({behavior:'smooth'});}}));
let sharedCardHighlightTimer=0;
async function revealSharedCard(resource){
  const run=(window.__bhaaiSharedCardRun||0)+1;window.__bhaaiSharedCardRun=run;
  clearTimeout(sharedCardHighlightTimer);
  document.querySelectorAll('.shared-card-highlight').forEach(el=>{el.classList.remove('shared-card-highlight');el.querySelector('.shared-card-badge')?.remove();});
  routes.go({category:resource.category,subject:resource.subject,notes:false,preview:''});
  // Let route rendering and layout settle before locating the target card.
  await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)));
  let card=document.getElementById('resource-'+String(resource.id));
  for(let attempt=0;!card&&attempt<30;attempt++){
    await new Promise(resolve=>setTimeout(resolve,100));
    if(run!==window.__bhaaiSharedCardRun)return;
    card=document.getElementById('resource-'+String(resource.id));
  }
  if(run!==window.__bhaaiSharedCardRun)return;
  if(!card){toast('The shared material could not be displayed. Please refresh the library.');return;}
  card.classList.add('shared-card-highlight');
  card.querySelector('.shared-card-badge')?.remove();
  const badge=document.createElement('span');badge.className='shared-card-badge';badge.textContent='SHARED CARD';card.prepend(badge);
  requestAnimationFrame(()=>{if(run===window.__bhaaiSharedCardRun)card.scrollIntoView({behavior:'smooth',block:'center'});});
  sharedCardHighlightTimer=setTimeout(()=>{if(run!==window.__bhaaiSharedCardRun)return;card.classList.remove('shared-card-highlight');badge.remove();},9000);
}
async function init(){await load();routes.sync();await notes.refresh();const params=new URLSearchParams(location.search);const sharedCard=params.get('card');if(sharedCard){const r=resources.find(item=>String(item.id)===sharedCard);if(r)await revealSharedCard(r);else toast('This material is no longer available in the library.');}const pushTweet=params.get('openTweet');if(pushTweet){routes.go({notes:true,preview:''});notes.openTweet(pushTweet);}const shared=params.get('resource');if(shared&&!routes.view.category){const r=resources.find(r=>r.id===shared);if(r){routes.go({category:r.category,subject:r.subject,notes:false,preview:''});$('#library').scrollIntoView();if(r.allow_preview!==false&&(r.source==='GitHub'?r.url:r.storage_path).toLowerCase().endsWith('.pdf'))preview(r);}else toast('This material is no longer available. Explore the library below.');}

}
setInterval(()=>{if(!document.hidden)load().catch(()=>{});},60000);
init().catch(()=>toast("The library could not finish loading. Please refresh."));

setupSupportSchedule();
setupAnnouncements({db});
