const find = id => document.getElementById(id);
if(find("rates")){
  const rates=JSON.parse(find("rates").textContent);
  const kind=find("kind"), pack=find("pack"), care=find("care");
  const price=p=>p.amount.toLocaleString("fr-FR")+" €";
  let shared;
  function update(){
    const offer=rates[kind.value], p=offer.plans[pack.selectedIndex];
    const extra=kind.value==="site" && rates.maintenance.plans.find(i=>i.key===care.value);
    find("careLabel").hidden=kind.value!=="site";
    const monthly=offer.monthly?p.amount:extra?.amount||0;
    const initial=offer.monthly?0:p.amount;
    const total=price({amount:initial+monthly*12});
    find("estimate").innerHTML=`<h3>${p.name}${extra?" avec "+extra.name:""}</h3>
      <strong>Dès ${price(p)}${offer.monthly?" / mois":""}${extra?" + "+price(extra)+" / mois":""}</strong>
      <p>${p.summary}</p>
      ${monthly?'<p class="year">Sur 12 mois, à partir de <b>'+total+' TTC</b> pour 12 mensualités'+(initial?' et la création du site':'')+'.</p>':''}
      <ul>${p.features.map(f=>'<li>'+f+'</li>').join("")}</ul>
      ${extra?'<p>'+extra.name+' · '+extra.summary+'</p>':''}
      <p>${offer.extra} ${extra?rates.maintenance.extra:""}</p>`;
    const query=new URLSearchParams({prestation:kind.value,formule:p.key});
    if(extra)query.set("suivi",extra.key);
    shared=location.origin+"/?"+query+"#estimation";
    find("feedback").textContent="";
    find("manual-link").hidden=true;
    find("custom").href="/devis?prestation="+kind.value;
    find("continue").href="/devis?"+query;
    find("compare").innerHTML=offer.plans.map((i,n)=>'<article><h3>'+i.name+'</h3><b>Dès '+price(i)+(offer.monthly?' / mois':'')+'</b><ul>'+i.features.map(f=>'<li>'+f+'</li>').join("")+'</ul><button class="button" type="button" aria-pressed="'+(i===p)+'" data-index="'+n+'">'+(i===p?'Sélectionnée':'Choisir')+'</button></article>').join("");
  }
  const needs={
    site:["Une page","2 à 5 pages","6 à 8 pages ou une option"],
    maintenance:["Entretien courant","Petits changements","Suivi renforcé"],
    application:["Tester une idée","Gérer mon équipe","Intégrations ou profils"]
  };
  function refresh(){
    pack.replaceChildren(...rates[kind.value].plans.map((p,i)=>new Option(needs[kind.value][i],p.key)));
    update();
  }
  document.querySelectorAll("[data-kind]").forEach(link=>link.addEventListener("click",event=>{
    if(event.ctrlKey||event.metaKey||event.shiftKey||event.altKey)return;
    event.preventDefault();
    kind.value=link.dataset.kind;
    care.value="";
    refresh();
    find("estimation").querySelector("details").open=false;
    pack.focus({preventScroll:true});
    find("estimation").scrollIntoView();
  }));
  kind.onchange=()=>{care.value="";refresh()};
  pack.onchange=care.onchange=update;
  find("compare").onclick=e=>{
    if(!e.target.matches("button"))return;
    pack.selectedIndex=+e.target.dataset.index;update();pack.focus();
  };
  const params=new URLSearchParams(location.search);
  if([...kind.options].some(o=>o.value===params.get("prestation")))kind.value=params.get("prestation");
  refresh();
  if([...pack.options].some(o=>o.value===params.get("formule")))pack.value=params.get("formule");
  if(kind.value==="site" && [...care.options].some(o=>o.value===params.get("suivi")))care.value=params.get("suivi");
  update();
  find("print").onclick=()=>{
    document.body.classList.add("print-estimate");
    window.print();
  };
  window.addEventListener("afterprint",()=>document.body.classList.remove("print-estimate"));
  find("share").onclick=async()=>{
    try{
      await navigator.clipboard.writeText(shared);
      find("feedback").textContent="Lien copié. Il contient uniquement les formules sélectionnées.";
    }catch{
      const input=find("manual-link");
      input.hidden=false; input.value=shared; input.select();
      find("feedback").textContent="Copiez le lien sélectionné.";
    }
  };
}
const pair=document.querySelector(".comparison-grid");
if(pair){
  const slider=document.createElement("label");
  slider.innerHTML='Glissez à gauche pour voir la version initiale, à droite pour la refonte.<input type="range" min="0" max="100" value="100" aria-label="Part de la version après">';
  pair.after(slider);
  pair.classList.add("wipe");
  const input=slider.querySelector("input");
  input.oninput=()=>{
    pair.style.setProperty("--split",input.value+"%");
    input.setAttribute("aria-valuetext",input.value+" % après");
  };
  input.oninput();
}

const board=document.querySelector(".live-board");
if(board){
  const link=board.querySelector(".board-open");
  for(const button of board.querySelectorAll("button")){
    button.addEventListener("click",()=>{
      const state=button.dataset.state;
      for(const tab of board.querySelectorAll("button"))tab.setAttribute("aria-pressed",String(tab===button));
      for(const row of board.querySelectorAll("li"))row.hidden=!!state && row.dataset.state!==state;
      link.href="/demo-outil-metier"+(state?"?statut="+state:"")+"#titre-demo";
    });
  }
}
