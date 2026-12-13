/* Google Sheet link: paste your Apps Script Web app URL between the quotes. Empty = form works without saving. */
const SHEET_URL='https://script.google.com/macros/s/AKfycbxBQo0zDsjo2UvUevRJCqW6P7JVadaKsFI0XdC6JcYwQl8ZGF14oMx5_K8s8ELJ9Pq3uA/exec';
const menuButton=document.querySelector('.menu-toggle');
const nav=document.querySelector('.main-nav');
menuButton?.addEventListener('click',()=>{const open=nav.classList.toggle('open');menuButton.setAttribute('aria-expanded',String(open));});
nav?.querySelectorAll('a').forEach(link=>link.addEventListener('click',()=>{nav.classList.remove('open');menuButton.setAttribute('aria-expanded','false')}));
const modal=document.getElementById('registerModal');
const form=document.getElementById('interestForm');
const success=document.getElementById('formSuccess');
function openModal(category){window.mpnhaStall=category||'';modal.classList.add('open');modal.setAttribute('aria-hidden','false');document.body.style.overflow='hidden';if(category){const select=form.elements.category;select.value='Trade / stall enquiry';}setTimeout(()=>form.elements.name.focus(),100)}
function closeModal(){modal.classList.remove('open');modal.setAttribute('aria-hidden','true');document.body.style.overflow='';}
document.querySelectorAll('[data-open-register]').forEach(btn=>btn.addEventListener('click',()=>openModal(btn.dataset.category||'')));
document.querySelectorAll('[data-close-modal]').forEach(btn=>btn.addEventListener('click',closeModal));
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&modal.classList.contains('open'))closeModal()});
const esc=v=>String(v).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
form.addEventListener('submit',async e=>{e.preventDefault();
  const d=Object.fromEntries(new FormData(form).entries());const opt=form.elements.category.selectedOptions[0];const fee=+(opt?.dataset.fee||0);
  const errs=[];if((d.name||'').trim().length<3)errs.push('full name');if(!/^[6-9]\d{9}$/.test((d.phone||'').replace(/\D/g,'').slice(-10)))errs.push('valid 10-digit mobile');
  if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test((d.email||'').trim()))errs.push('valid email');if(!(d.city||'').trim())errs.push('city');if(!d.category)errs.push('member / non-member');if(!(d.organisation||'').trim())errs.push('hospital name');
  if(fee>0&&!/^[A-Za-z0-9]{6,22}$/.test((d.utr||'').trim()))errs.push('transaction / UTR number');if(!form.querySelector('.consent input').checked)errs.push('confirmation tick');
  success.classList.add('show');
  if(errs.length){success.className='form-success show err';success.textContent='Please check: '+errs.join(', ')+'.';return}
  let id='MPNHA27-'+Date.now().toString(36).toUpperCase().slice(-5),already=false;
  if(SHEET_URL){
    const btn=form.querySelector('.submit-btn'),btnHtml=btn.innerHTML;btn.disabled=true;btn.innerHTML='Saving…';
    try{
      const res=await fetch(SHEET_URL,{method:'POST',body:JSON.stringify({...d,mode:(d.utr||'').trim()?d.mode:'',stall:d.category==='Trade / stall enquiry'?(window.mpnhaStall||''):'',page:location.href})});
      const r=await res.json();
      if(!r.ok)throw new Error(r.message||'Could not save.');
      id=r.id;already=!!r.already;
    }catch(err){
      btn.disabled=false;btn.innerHTML=btnHtml;
      success.className='form-success show err';success.textContent='Your registration could not be saved. Please check your internet and try again, or call the secretariat on +91 70003 84612.';return;
    }
    btn.disabled=false;btn.innerHTML=btnHtml;
  }
  const rows=[['Registration ID',id],['Name',d.name],['Mobile',d.phone],['City',d.city],['Email',d.email],['Member / Non-member',d.category],['Hospital',d.organisation]];
  const msg='16th MPNHA Conference 2027, Ujjain — Registration\n'+rows.map(r=>r[0]+': '+r[1]).join('\n');
  success.className='form-success show';
  success.innerHTML='<div class="ticket"><small>Your registration ID</small><strong>'+esc(id)+'</strong><dl>'+rows.slice(1).map(r=>'<dt>'+esc(r[0])+'</dt><dd>'+esc(r[1])+'</dd>').join('')+'</dl></div>'+(already?'<p><b>You are already registered.</b> This is your registration ID.</p>':'')+'<p>Final step: send these details to the secretariat on WhatsApp so your registration can be confirmed.</p><a class="btn btn-primary wa" target="_blank" rel="noopener" href="https://wa.me/917000384612?text='+encodeURIComponent(msg)+'">Send on WhatsApp <span>↗</span></a>';
  form.querySelectorAll('.form-grid,.consent,.submit-btn,.form-note').forEach(el=>el.hidden=true);success.scrollIntoView({behavior:'smooth',block:'nearest'});
});
document.querySelectorAll('[data-close-modal]').forEach(btn=>btn.addEventListener('click',()=>{if(success.querySelector('.ticket')){form.reset();success.className='form-success';success.innerHTML='';form.querySelectorAll('[hidden]').forEach(el=>el.hidden=false)}}));
/* committee tabs */
document.querySelectorAll('.ctab').forEach(t=>t.addEventListener('click',()=>{document.querySelectorAll('.ctab').forEach(x=>{const on=x===t;x.classList.toggle('active',on);x.setAttribute('aria-selected',on);document.getElementById(x.dataset.panel).hidden=!on})}));
const observer=new IntersectionObserver(entries=>entries.forEach(entry=>{if(entry.isIntersecting){entry.target.classList.add('visible');observer.unobserve(entry.target)}}),{threshold:.12});document.querySelectorAll('.reveal').forEach(el=>observer.observe(el));

// Live countdown to the published conference date (local browser time).
const targetDate=new Date('2027-01-10T09:00:00+05:30').getTime();
function updateCountdown(){const diff=Math.max(0,targetDate-Date.now());const d=Math.floor(diff/86400000),h=Math.floor(diff%86400000/3600000),m=Math.floor(diff%3600000/60000),sec=Math.floor(diff%60000/1000);const values={'cd-days':d,'cd-hours':h,'cd-minutes':m,'cd-seconds':sec};Object.entries(values).forEach(([id,value])=>{const el=document.getElementById(id);if(el)el.textContent=String(value).padStart(2,'0')});}
updateCountdown();setInterval(updateCountdown,1000);