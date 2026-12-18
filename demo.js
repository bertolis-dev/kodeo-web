const statuses = [
  ["nouveau", "À traiter"],
  ["encours", "En cours"],
  ["termine", "Terminée"]
];
const initialRequests = [
  { title: "Préparer une première estimation", category: "Devis", status: "nouveau" },
  { title: "Vérifier une demande de support", category: "Assistance", status: "nouveau" },
  { title: "Relire les textes de la page Services", category: "Contenu", status: "encours" },
  { title: "Valider les coordonnées de contact", category: "Site web", status: "termine" }
];
const requests = initialRequests.map(request => ({ ...request }));
const filter = document.querySelector("#demo-filter");
const list = document.querySelector("#demo-list");
const reset = document.querySelector("#demo-reset");
const announcement = document.querySelector("#demo-announcement");

function render() {
  list.replaceChildren();
  for (const [status] of statuses) {
    document.querySelector("#demo-count-" + status).textContent =
      requests.filter(request => request.status === status).length;
  }
  for (const [index, request] of requests.entries()) {
    if (filter.value && request.status !== filter.value) continue;
    const item = document.createElement("li");
    const text = document.createElement("div");
    const title = document.createElement("strong");
    title.textContent = request.title;
    const category = document.createElement("p");
    category.textContent = request.category;
    text.append(title, category);
    const label = document.createElement("label");
    label.textContent = "Statut";
    const select = document.createElement("select");
    select.setAttribute("aria-label", "Statut de la demande " + request.title);
    select.dataset.index = index;
    for (const [value, name] of statuses) select.add(new Option(name, value));
    select.value = request.status;
    label.append(select);
    item.append(text,label);
    list.append(item);
  }
  if (!list.children.length) {
    const empty = document.createElement("li");
    empty.textContent = "Aucune demande dans ce statut.";
    list.append(empty);
  }
}

filter.disabled = false;
reset.disabled = false;
filter.addEventListener("change", render);
list.addEventListener("change", event => {
  const change = event.target;
  const request = requests[Number(change.dataset.index)];
  if (!request) return;
  request.status = change.value;
  announcement.textContent = "Le statut de la demande a été modifié.";
  render();
  const next = list.querySelector('[data-index="' + change.dataset.index + '"]');
  (next ?? filter).focus();
});
reset.addEventListener("click", () => {
  for (const [index, initial] of initialRequests.entries()) requests[index].status = initial.status;
  filter.value = "";
  announcement.textContent = "La démonstration a été réinitialisée.";
  render();
});
const initialFilter=new URLSearchParams(location.search).get("statut");
if(statuses.some(([key])=>key===initialFilter))filter.value=initialFilter;
render();
