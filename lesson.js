(function(){
window.T=(h,r)=>`<div class="wrap"><table><tr>${h.map(x=>`<th>${x}</th>`).join("")}</tr>${r.map(x=>`<tr>${x.map((c,i)=>`<td${i?' class="es"':""}>${c}</td>`).join("")}</tr>`).join("")}</table></div>`;
window.PR=["yo","tú","él, ella, usted","nosotros","vosotros","ellos, ustedes"];
window.conj=(name,forms)=>T(["",name],forms.map((f,i)=>[PR[i],f]));
const n=new URLSearchParams(location.search).get("n")||"5";
const app=document.getElementById("app");
const sc=document.createElement("script");sc.src="lessons/l"+n+".js";
sc.onload=render;sc.onerror=()=>app.innerHTML='<p>Такого урока ещё нет. <a href="lessons.html">К списку уроков</a></p>';
document.head.appendChild(sc);
function speak(t){try{const u=new SpeechSynthesisUtterance(t);u.lang="es-ES";speechSynthesis.cancel();speechSynthesis.speak(u)}catch(e){}}
const KEY="es-lesson-"+n;let P={};try{P=JSON.parse(localStorage.getItem(KEY)||"{}")}catch(e){}
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(P))}catch(e){}};
function render(){
  const L=window.LESSON;document.title=L.title;
  let h=`<h1>${L.title}</h1><p class="sub">${L.sub} Нажмите на испанскую фразу, и она прозвучит.</p><nav class="nav">`;
  L.sections.forEach(s=>h+=`<a href="#${s.id}">${s.nav||s.title}</a>`);
  h+=`<a href="#w">Письменно</a></nav>`;
  L.sections.forEach(s=>h+=`<section id="${s.id}"><h2>${s.title}</h2><div class="box">${s.html}</div><div class="quiz" data-id="${s.id}"></div></section>`);
  h+=`<section id="w"><h2>Письменно: пришлите мне в чат</h2><div class="box"><p>Здесь нужно писать самой. Ответы отправьте мне в чат, можно несколькими сообщениями. Когда закончите, напишите <b>«всё»</b>.</p>${L.write}</div></section>`;
  const prev=+n>1?`<a href="urok.html?n=${+n-1}">← Урок ${+n-1}</a>`:"<span></span>",next=+n<13?`<a href="urok.html?n=${+n+1}">Урок ${+n+1} →</a>`:"<span></span>";
  h+=`<div class="lnav"><a href="lessons.html">Все уроки</a><a href="index.html">Карточки</a><a href="glagoly.html">Глаголы</a></div>`;
  app.innerHTML=h;
  document.querySelectorAll(".quiz").forEach(mount);
}
function mount(el){
  const id=el.dataset.id,items=window.LESSON.sections.find(s=>s.id===id).quiz||[];
  if(!items.length){el.remove();return}
  let score=0,answered=0;
  el.innerHTML=`<div class="score"><span></span><button type="button">Заново</button></div><div></div>`;
  const label=el.firstChild.firstChild,list=el.lastChild;
  const upd=()=>{label.textContent=`Верно: ${score} из ${items.length}`+(answered===items.length?(score===items.length?" — без ошибок":" — ошибки можно перерешать"):"");
    if(answered===items.length){P[id]={s:score,t:items.length};save()}};
  const build=()=>{
    score=0;answered=0;list.innerHTML="";upd();
    items.forEach(([t,opts,a,why])=>{
      const q=document.createElement("div");q.className="q";
      q.innerHTML=`<div class="qt">${t.replace("___","<b>___</b>")}</div><div class="opts"></div><div class="ex" hidden></div>`;
      const box=q.querySelector(".opts"),ex=q.querySelector(".ex");
      const btns=[];
      opts.map((_,i)=>i).sort(()=>Math.random()-.5).forEach(i=>{
        const o=opts[i],b=document.createElement("button");b.type="button";b.textContent=o;btns[i]=b;
        b.onclick=()=>{
          if(q.dataset.done)return;q.dataset.done=1;answered++;
          const ok=i===a;if(ok)score++;
          b.classList.add(ok?"right":"wrong");
          if(!ok)btns[a].classList.add("right");
          ex.hidden=false;ex.textContent=(ok?"Верно. ":"Не так. ")+why;
          upd();speak(opts[a]);
        };
        box.appendChild(b);
      });
      list.appendChild(q);
    });
  };
  el.querySelector(".score button").onclick=build;build();
}
document.addEventListener("click",e=>{const t=e.target.closest(".es");if(t)speak(t.textContent.replace(/^\d+\s*/,""))});
})();
