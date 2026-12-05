import {subjects as courseSubjects,findSubject} from './subjects.js';
const sections=[['Mid-1','Mid-1 PDFs','mid1','Start strong. Revise the essentials.'],['Mid-2','Mid-2 PDFs','mid2','Your next round of revision.'],['Semester','Semester PDFs','semester','The bigger picture, all together.'],['General','Other Imp Documents','other','The useful things beyond the syllabus.']];
const driveUrl='https://drive.google.com/drive/folders/1lZDoKH0idlN9dMxU1YPHpmhqRdlWiBgL';
function shutdownMarkup(){
 return `<section class="section-shutdown" aria-labelledby="section-shutdown-title">
  <div class="section-shutdown-top"><span class="section-shutdown-eyebrow">IMPORTANT ANNOUNCEMENT</span><h2 id="section-shutdown-title">BHAAI PDFs</h2><p>WEBSITE SHUTDOWN</p></div>
  <div class="section-shutdown-body">
   <div class="section-drive-block"><h3>📚 B.Tech R23 Materials (2023–2027)</h3><p>Access all PDFs, study materials, and resources through the Google Drive link below.</p><p class="section-drive-detail"><strong>All ACETR23 syllabus subject PDFs and study materials are available in this Drive folder.</strong> You can access current and past materials here.</p><a class="section-drive-button" href="${driveUrl}" target="_blank" rel="noopener noreferrer"><span aria-hidden="true">📂</span> Access Materials on Google Drive <span aria-hidden="true">↗</span></a></div>
   <p>Due to database free-tier limitations and usage limits being exceeded, the <strong>BHAAI PDFs website has been discontinued.</strong></p>
   <p class="section-shutdown-thanks">We sincerely thank everyone who visited, downloaded PDFs, shared our website, and supported us throughout this journey. ❤️</p>
   <div class="section-shutdown-whatsapp"><span>PDF SHARING ISN'T STOPPING!</span><p><strong>EMI SEM PDFs and OM SEM PDFs</strong> will continue to be shared exclusively through our WhatsApp group.</p></div>
   <p class="section-shutdown-thankyou">Thank you for being part of BHAAI PDFs.</p>
   <p class="section-shutdown-footer">Website discontinued. PDF sharing continues via WhatsApp. ❤️</p>
   <a class="section-shutdown-creators" href="/creators-note.html">CREATORS PROFILES ↗</a>
  </div>
 </section>`;
}
export function setupLibrary({getResources,onChange,onBack=onChange}){
 const root=document.querySelector('#section-cards'),nav=document.querySelector('#shelf-navigation');let current='',subject='';
 const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 root.innerHTML=sections.map(([id,name,image,copy],i)=>`<button class="section-card" data-section="${id}"><div class="cover-wrap"><img src="/covers/${image}.webp" alt="" loading="lazy"><span class="section-number">0${i+1}</span></div><div class="section-copy"><h3>${name}</h3><p>${copy}</p><span class="section-arrow">↗</span></div></button>`).join('');
 root.onclick=e=>{const b=e.target.closest('[data-section]');if(b){current=b.dataset.section;subject='';onChange(current,'');nav.scrollIntoView({behavior:'smooth',block:'start'});}};
 nav.onclick=e=>{if(e.target.closest('[data-go-back]')){if(subject&&current!=='General'){subject='';onBack(current,'');}else{current='';subject='';onBack('','');}document.querySelector('#library').scrollIntoView({behavior:'smooth',block:'start'});return;}const b=e.target.closest('[data-subject]');if(b){subject=b.dataset.subject;onChange(current,subject);}if(e.target.closest('[data-shelf-home]')){current='';subject='';onBack('','');}if(e.target.closest('[data-shelf-back]')){subject='';onBack(current,'');}};
 return {refresh(category,selected){current=category;subject=selected;const all=getResources();const selectedSection=sections.find(x=>x[0]===current);const browsing=!!current;root.hidden=browsing;nav.hidden=!browsing;
 const showShutdown=browsing;
 nav.innerHTML=browsing?`<button type="button" class="shelf-back" data-go-back><span aria-hidden="true">←</span> Back to library</button><div class="breadcrumbs"><button data-shelf-home>Library</button><span>/</span><span>${selectedSection?.[1]||esc(current)}</span></div>${showShutdown?shutdownMarkup():''}`:'';
 const showFiles=false;
 document.querySelector('#catalogue').hidden=!showFiles;document.querySelector('.results-line').hidden=!showFiles;
 }};
}
