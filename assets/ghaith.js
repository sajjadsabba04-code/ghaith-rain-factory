/* صوت غيث: قراءة آلية بالعربية مع نص ظاهر دائمًا */
(function(){
  const SPK='<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M3 9v6h4l5 4V5L7 9H3zm13.5 3a4.5 4.5 0 0 0-2.5-4v8a4.5 4.5 0 0 0 2.5-4zM14 3.2v2.1a7 7 0 0 1 0 13.4v2.1a9 9 0 0 0 0-17.6z"/></svg>';
  let voice=null;
  function pick(){
    try{const vs=speechSynthesis.getVoices();voice=vs.find(v=>/^ar(-|_)SA/i.test(v.lang))||vs.find(v=>/^ar/i.test(v.lang))||null;}catch(e){}
  }
  if('speechSynthesis' in window){pick();speechSynthesis.onvoiceschanged=pick;}
  function speak(text,btn){
    if(!('speechSynthesis' in window)){if(btn)btn.querySelector('span').textContent='الصوت غير متاح، اقرأ النص';return;}
    try{
      speechSynthesis.cancel();
      document.querySelectorAll('.say.on').forEach(b=>b.classList.remove('on'));
      const u=new SpeechSynthesisUtterance(text);u.lang='ar-SA';if(voice)u.voice=voice;u.rate=.92;u.pitch=1.15;
      if(btn){btn.classList.add('on');u.onend=u.onerror=()=>btn.classList.remove('on');}
      speechSynthesis.speak(u);
    }catch(e){}
  }
  function wire(root){
    (root||document).querySelectorAll('.bubble:not([data-wired])').forEach(b=>{
      b.dataset.wired=1;
      const t=b.querySelector('.line')||b;
      const btn=document.createElement('button');btn.type='button';btn.className='say';
      btn.innerHTML=SPK+'<span>اسمع غيث</span>';
      btn.addEventListener('click',()=>speak(t.textContent.trim(),btn));
      b.appendChild(btn);
    });
  }
  window.Ghaith={speak,wire,
    store(k,v){try{localStorage.setItem('ghaith.'+k,JSON.stringify(v))}catch(e){}},
    load(k){try{return JSON.parse(localStorage.getItem('ghaith.'+k))}catch(e){return null}}};
  document.addEventListener('DOMContentLoaded',()=>wire());
})();
