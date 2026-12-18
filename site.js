const quote = document.querySelector("#quote");
const service = document.querySelector("#service");
const formula = document.querySelector("#formula");
const { project, budget, deadline, phone } = quote.elements;
const submit = document.querySelector("#submit-quote");
const status = document.querySelector("#quote-status");
let previousPayload;
let requestId;

const extraCare=document.querySelector("#extra-care");
const careLabel=document.querySelector("#optional-care");
const review=document.querySelector("#review");
const quotePrice=document.querySelector("#quote-price");
function showPrice(){
  const rate=formula.selectedOptions[0]?.dataset.rate;
  quotePrice.hidden=!rate || formula.parentElement.hidden;
  quotePrice.textContent=rate?"Tarif indicatif : "+rate:"";
}
const isSite=()=>service.selectedOptions[0]?.dataset.key==="site";
const careNote=()=>isSite() && extraCare.value?"Maintenance souhaitée : "+extraCare.selectedOptions[0].textContent:"";
function description(){
  return [meetingNote(),careNote(),project.value].filter(Boolean).join("\n");
}
submit.disabled = false;
const params = new URLSearchParams(location.search);
const defaultOption = formula.options[0];
const planOptions = [...formula.options].slice(1);
const requestedOption = [...service.options].find(option => option.dataset.key === params.get("prestation"));
if (requestedOption) service.value = requestedOption.value;
refreshFormulas(params.get("formule"));

service.addEventListener("change", () => {
  extraCare.value="";
  refreshFormulas("");
  careLabel.hidden=!isSite();
});
extraCare.onchange=syncProjectLimit;
phone.addEventListener("input",()=>{
  const number=phone.value.trim();
  phone.setCustomValidity(!number || (/^[0-9+(). -]{6,26}$/.test(number) && number.replace(/\D/g,"").length>=6)?"":"Saisissez au moins six chiffres, sans lettres.");
});
formula.addEventListener("change", syncProjectLimit);
for (const input of [project, budget, deadline, phone]) input.addEventListener("input", syncProjectLimit);

function refreshFormulas(selected) {
  const match = service.selectedOptions[0]?.dataset.key;
  const available = planOptions.filter(option => option.dataset.service === match);
  formula.replaceChildren(defaultOption, ...available);
  if (available.some(option => option.value === selected)) formula.value = selected;
  formula.disabled = !available.length;
  syncProjectLimit();
}

function syncProjectLimit() {
  showPrice();
  const context = [
    careNote(),
    document.querySelector('#meeting')?.value && meetingNote(),
    formula.value && "Formule souhaitée : " + formula.selectedOptions[0].textContent,
    budget.value && "Budget prévu : " + budget.value.trim(),
    deadline.value && "Échéance souhaitée : " + deadline.value,
    phone.value.trim() && "Téléphone : " + phone.value.trim()
  ].filter(Boolean);
  project.maxLength = 2000 - (context.length ? context.join("\n").length + 2 : 0);
  project.setCustomValidity(project.value.trim().length > project.maxLength
    ? "Raccourcissez la description avant d’envoyer votre demande."
    : "");
}
quote.addEventListener("submit", async (event) => {
  event.preventDefault();
  if (submit.disabled || stage!==2) return;
  dateInput.min=paris();
  if(!dateInput.checkValidity()){showStep(1);dateInput.reportValidity();return}

  const fields = Object.fromEntries(new FormData(quote));
  fields.project = description();
  const payload = JSON.stringify(fields);
  if (previousPayload !== payload) {
    previousPayload = payload;
    requestId = crypto.randomUUID();
  }
  submit.disabled = true;
  status.textContent = "Envoi de votre demande en cours…";

  try {
    const response = await fetch(quote.action, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...fields, id: requestId }),
      signal: AbortSignal.timeout(25000)
    });
    if (!response.ok || !(await response.json()).ok) throw new Error("Envoi non confirmé");

    if (JSON.stringify({...Object.fromEntries(new FormData(quote)),project:description()}) === payload) {
      quote.reset();
      phone.setCustomValidity("");
      showStep(0);
      refreshFormulas("");
    }
    previousPayload = undefined;
    status.textContent = "Votre demande de devis a bien été envoyée. Kodeo vous répondra à l’adresse indiquée.";
  } catch {
    status.textContent = "L’envoi n’a pas pu être confirmé. Réessayez ou écrivez à contact.kodeoweb@gmail.com.";
  } finally {
    submit.disabled = false;
  }
});
function meetingNote(){return dateInput.value ? "Rendez-vous souhaité (Paris) : "+dateInput.value.replace("T"," ") : ""}
const steps=[...quote.children];
const contactFields=steps.find(n=>n.querySelector('[name="name"]'));
const phoneField=phone.parentElement;
const meeting=document.createElement("div");
meeting.innerHTML='<label>Proposer un rendez-vous (facultatif, heure de Paris)<input type="datetime-local" id="meeting"></label><p class="form-help">Je vous confirme le créneau par e-mail selon mes disponibilités.</p>';
phoneField.after(meeting);
const dateInput=meeting.querySelector("input");
const paris=()=>new Intl.DateTimeFormat("sv-SE",{timeZone:"Europe/Paris",dateStyle:"short",timeStyle:"short"}).format(new Date()).replace(" ","T");
dateInput.min=paris();
if(isSite() && [...extraCare.options].some(o=>o.value===params.get("suivi")))extraCare.value=params.get("suivi");
syncProjectLimit();
const groups=[[service.parentElement,formula.parentElement,budget.closest(".fields")],[project.parentElement,meeting],[contactFields,phoneField,submit]];
const heading=document.querySelector("#step-title");
const prev=document.createElement("button"),next=document.querySelector("#next-step");
next.disabled=false;
prev.type=next.type="button";
prev.className=next.className="button";
prev.textContent="Retour";next.textContent="Continuer";
heading.after(review);
submit.before(prev,next);
let stage=0;
function showStep(n,focus=true){
  stage=n;
  heading.textContent="Étape "+(n+1)+" sur 3 : "+["votre besoin","projet et rendez-vous","vos coordonnées"][n];
  groups.forEach((g,i)=>g.forEach(el=>el.hidden=i!==n));
  careLabel.hidden=n!==0||!isSite();
  showPrice();
  review.hidden=n!==2;
  review.textContent=n===2?["Votre demande",service.value,formula.value && formula.selectedOptions[0].textContent+" ("+formula.selectedOptions[0].dataset.rate+")",careNote(),budget.value && "Budget : "+budget.value,deadline.value && "Échéance : "+deadline.value,meetingNote(),project.value].filter(Boolean).join("\n"):"";
  prev.hidden=n===0;next.hidden=n===2;
  if(focus)heading.focus();
}
prev.onclick=()=>showStep(stage-1);
next.onclick=()=>{
  dateInput.min=paris();
  syncProjectLimit();
  for(const el of groups[stage])for(const field of el.querySelectorAll("input,textarea,select"))if(!field.reportValidity())return;
  showStep(stage+1);
};
quote.addEventListener("invalid",e=>{
  const n=groups.findIndex(g=>g.some(el=>el.contains(e.target)));
  if(n>=0 && n!==stage)showStep(n,false);
},true);
quote.addEventListener("keydown",e=>{
  if(stage<2 && e.key==="Enter" && e.target.matches("input")){e.preventDefault();next.click()}
});
dateInput.oninput=syncProjectLimit;
showStep(0,false);
if(params.has("rdv")){service.value="Autre projet";refreshFormulas("");showStep(1);dateInput.focus()}
