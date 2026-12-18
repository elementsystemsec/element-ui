/* Recorrido ASCII: conserva una sola instancia durante toda la navegación. */
addEventListener('DOMContentLoaded',()=>{
 const host=document.querySelector('[data-ascii-native]'),a=window.ElementUI?.ASCII?.get(host);if(!host||!a)return;
 const theme=document.getElementById('ascii-site-theme');theme?.addEventListener('click',()=>document.getElementById('theme')?.click());
 const list=document.getElementById('av-list'),r=window.EUI;
 if(list&&r)for(const [i,c] of r.components.entries()){
  const li=document.createElement('li');li.className='row';const link=document.createElement('a');link.href=`docs/${c.id}.html`;
  for(const [cl,t] of [['row-n',String(i+1).padStart(2,'0')],['row-s',c.symbol],['row-name',c.name],['row-desc',c.description],['row-tags',(c.categories||[]).join(' · ')],['row-kb',c.size?(c.size.gzip/1024).toFixed(1)+' kB':''],['row-arrow','→']]){const span=document.createElement('span');span.className=cl;span.textContent=t;link.append(span)}li.append(link);list.append(li);
 }
 const steps=[...host.querySelectorAll('.av-step')],links=[...host.querySelectorAll('.av-rail a')],word=host.querySelector('#av-word');let queued=false,active=null;
 const tick=()=>{queued=false;if(!steps.length)return;const y=innerHeight*.53;let current=steps.find(s=>{const b=s.getBoundingClientRect();return b.top<=y&&b.bottom>y});if(!current&&steps[0].getBoundingClientRect().top<y)current=steps[steps.length-1];host.classList.toggle('is-story',!!current);if(current!==active){active=current;if(word)word.textContent=current?.dataset.word||'ASCII';links.forEach(l=>{if(l.hash==='#'+current?.id)l.setAttribute('aria-current','step');else l.removeAttribute('aria-current')});}};
 const queue=()=>{if(!queued){queued=true;requestAnimationFrame(tick)}};addEventListener('scroll',queue,{passive:true});addEventListener('resize',queue);tick();
 const code=document.getElementById('ascii-live-code');if(code){let prev='';const update=()=>{const val='const avatar = ElementUI.ASCII.get("[data-element-ascii]");\navatar.configure('+JSON.stringify(a.settings,null,2)+');';if(val!==prev){prev=val;code.textContent=val;}};update();setInterval(update,350)}
});
