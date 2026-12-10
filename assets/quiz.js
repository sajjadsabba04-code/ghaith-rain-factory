/* محرك تقييمات المسارات: سؤال في كل مرة + تغذية راجعة فورية + نتيجة نهائية */
(function(){
  const Q=window.QUIZ;const $=id=>document.getElementById(id);const L='أبجد';
  let i=0,score=0,answered=false;const log=[];
  function show(){
    const q=Q.qs[i];answered=false;
    $('qn').textContent='السؤال '+(i+1)+' من '+Q.qs.length;$('qs').textContent=q.s||'';
    $('pb').style.width=(i/Q.qs.length*100)+'%';
    $('qt').innerHTML=q.q;$('fb').className='fb';$('nx').classList.add('hidden');
    const order=q.o.map((_,k)=>k);
    $('qo').innerHTML=order.map(k=>`<button class="opt" data-k="${k}"><span class="k">${L[k]}</span><span></span></button>`).join('');
    $('qo').querySelectorAll('.opt').forEach(b=>{const k=+b.dataset.k;b.lastChild.textContent=q.o[k];b.onclick=()=>pick(b,k)});
  }
  function pick(b,k){
    if(answered)return;answered=true;const q=Q.qs[i];const ok=k===q.a;if(ok)score++;log.push(ok);
    $('qo').querySelectorAll('.opt').forEach(x=>{x.disabled=true;if(+x.dataset.k===q.a)x.classList.add('right')});
    if(!ok)b.classList.add('wrong');
    const fb=$('fb');fb.className='fb '+(ok?'ok':'no');
    fb.textContent=(ok?(['أحسنت! ','رائع! ','إجابة صحيحة! '][i%3]):'ليست الإجابة الصحيحة. ')+q.why;
    $('nx').classList.remove('hidden');$('nx').textContent=i===Q.qs.length-1?'اعرض نتيجتي':'السؤال التالي';
  }
  function end(){
    $('qz').classList.add('hidden');$('res').classList.remove('hidden');
    const n=Q.qs.length,pc=Math.round(score/n*100),pass=score>=Q.pass;
    $('rs').textContent=score+' من '+n;$('rp').textContent=pc+'%';
    const st=Math.round(score/n*5);$('rst').textContent='★'.repeat(st)+'☆'.repeat(5-st);
    const msg=pass?Q.passMsg:Q.failMsg;$('rm').textContent=msg;
    $('rg').src='assets/img/'+(pass?'ghaith-celebrate':'ghaith-think')+'.webp';
    $('rnext').href=pass?Q.nextOk:Q.nextNo;$('rnext').textContent=pass?Q.nextOkTxt:Q.nextNoTxt;
    $('rlist').innerHTML=Q.qs.map((q,k)=>`<li>${log[k]?'✓':'✗'} ${q.s||''}</li>`).join('');
    try{localStorage.setItem('ghaith.'+Q.id,JSON.stringify({score,n,at:Date.now()}))}catch(e){}
    Ghaith.wire();Ghaith.speak(msg);
  }
  $('nx').onclick=()=>{if(i<Q.qs.length-1){i++;show();window.scrollTo({top:0,behavior:'smooth'})}else end()};
  $('again').onclick=()=>{i=0;score=0;log.length=0;$('res').classList.add('hidden');$('qz').classList.remove('hidden');show()};
  show();
})();
