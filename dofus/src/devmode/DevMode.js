import { DATA_CATEGORIES } from "../data/DataRepository.js";
import { CharacterEditor } from "./CharacterEditor.js";

export class DevMode {
  constructor({ root, repository, onClose }) {
    this.root = root; this.repository = repository; this.onClose = onClose;
    this.activeCategory = "characters"; this.selectedId = null;
    this.characterEditor = new CharacterEditor(repository);
    this.launcher = document.createElement("button");
    this.launcher.type = "button"; this.launcher.className = "devmode-launcher";
    this.launcher.textContent = "DEV"; this.launcher.title = "Ouvrir le DevMode (F2)";
    this.launcher.addEventListener("click", () => this.open()); root.appendChild(this.launcher);
    this.element = document.createElement("section"); this.element.className = "devmode-shell"; this.element.hidden = true;
    this.element.innerHTML = `
      <header class="devmode-shell__top"><div><span class="devmode-shell__eyebrow">DOFUS 1.29 · OUTILS INTERNES</span><strong>DEVMODE</strong></div><div class="devmode-shell__top-actions"><span class="devmode-shell__pending"></span><button type="button" data-action="close">Retour au jeu</button></div></header>
      <div class="devmode-shell__body"><nav class="devmode-shell__nav" aria-label="Bases de données"></nav><main class="devmode-shell__main">
        <div class="devmode-shell__toolbar"><div><h1></h1><p>Consulte, crée et prépare les données utilisées par le jeu.</p></div><button type="button" class="primary" data-action="new">+ Nouvelle fiche</button></div>
        <div class="devmode-shell__workspace"><div class="devmode-shell__records"></div><div class="devmode-shell__editor"><div class="empty-state">Sélectionne une fiche ou crée-en une nouvelle.</div></div></div>
        <footer class="devmode-shell__footer"><div class="devmode-shell__export-info"></div><div><button type="button" class="primary" data-action="send">Envoyer les fiches à GitHub</button></div></footer>
      </main></div>`;
    root.appendChild(this.element);
    this.nav=this.element.querySelector(".devmode-shell__nav"); this.records=this.element.querySelector(".devmode-shell__records");
    this.editor=this.element.querySelector(".devmode-shell__editor"); this.title=this.element.querySelector("h1");
    this.pendingLabel=this.element.querySelector(".devmode-shell__pending"); this.exportInfo=this.element.querySelector(".devmode-shell__export-info");
    this.element.addEventListener("click",this.handleClick);
    this.handleKey=(event)=>{if(event.key==="F2"){event.preventDefault();this.element.hidden?this.open():this.close();}};
    window.addEventListener("keydown",this.handleKey); this.render();
  }
  open(){this.element.hidden=false;this.launcher.hidden=true;const canvas=this.root.querySelector("canvas");if(canvas)canvas.style.visibility="hidden";this.render();}
  close(){this.element.hidden=true;this.launcher.hidden=false;this.onClose?.();}
  handleClick=(event)=>{
    const button=event.target.closest("button");if(!button)return;const action=button.dataset.action;
    if(action==="close")this.close();
    if(action==="category"){this.activeCategory=button.dataset.category;this.selectedId=null;this.render();}
    if(action==="select"){this.selectedId=button.dataset.id;this.render();}
    if(action==="new"){this.selectedId=null;this.renderEditor(null);}
    if(action==="save")this.saveGenericEditor();
    if(action==="delete")this.deleteSelected();
    if(action==="send")this.sendToGitHub();
  };
  render(){
    const pending=this.repository.pending();this.pendingLabel.textContent=`${pending.length} fiche(s) à traiter`;
    this.exportInfo.textContent=`${pending.length} fiche(s) en attente · Les données restent stockées dans ce navigateur.`;
    this.nav.replaceChildren();
    for(const category of DATA_CATEGORIES){const button=document.createElement("button");button.type="button";button.dataset.action="category";button.dataset.category=category.id;button.className=this.activeCategory===category.id?"is-active":"";
      const label=document.createElement("span");label.textContent=category.label;const count=document.createElement("small");count.textContent=this.repository.list(category.id).length;button.append(label,count);this.nav.appendChild(button);}
    const category=DATA_CATEGORIES.find((item)=>item.id===this.activeCategory);this.title.textContent=category.label;this.records.replaceChildren();
    for(const record of this.repository.list(this.activeCategory)){const button=document.createElement("button");button.type="button";button.dataset.action="select";button.dataset.id=String(record.id);button.className=String(this.selectedId)===String(record.id)?"is-selected":"";
      const name=document.createElement("strong");name.textContent=record.name;const id=document.createElement("small");id.textContent=`ID ${record.id}`;const status=document.createElement("em");status.textContent=record._devStatus==="pending"?"À traiter":"Enregistrée";button.append(name,id,status);this.records.appendChild(button);}
    if(this.selectedId!==null){const record=this.repository.list(this.activeCategory).find((item)=>String(item.id)===String(this.selectedId));if(record)this.renderEditor(record);else this.renderEmpty();}else this.renderEmpty();
  }
  renderEmpty(){this.editor.innerHTML='<div class="empty-state">Sélectionne une fiche ou clique sur « Nouvelle fiche ».</div>';}
  renderEditor(record){
    if(this.activeCategory==="characters"){
      const editor=this.characterEditor.render(record,{
        onSave:(values)=>{if(record)this.repository.update("characters",record.id,values);else{const created=this.repository.create("characters",values);this.selectedId=String(created.id);}this.render();},
        onDelete:()=>this.deleteSelected()
      });this.editor.replaceChildren(editor);return;
    }
    const value=record?JSON.stringify(record,null,2):JSON.stringify({id:"",name:"",description:""},null,2);
    this.editor.innerHTML=`<div class="devmode-editor__heading"><div><span>ÉDITEUR DE DONNÉES</span><h2>${record?"Modifier la fiche":"Créer une fiche"}</h2></div>${record?'<button type="button" data-action="delete" class="danger">Supprimer</button>':""}</div>
      <p class="devmode-editor__help">Les formulaires dédiés à cette catégorie seront ajoutés progressivement. Cette fiche technique est encore réservée à l'intégration.</p>
      <label class="devmode-editor__label">Données de la fiche<textarea spellcheck="false"></textarea></label>
      <div class="devmode-editor__actions"><span class="devmode-editor__error" role="status"></span><button type="button" class="primary" data-action="save">Enregistrer la fiche</button></div>`;
    this.editor.querySelector("textarea").value=value;
  }
  saveGenericEditor(){const textarea=this.editor.querySelector("textarea");const error=this.editor.querySelector(".devmode-editor__error");try{const value=JSON.parse(textarea.value);if(this.selectedId!==null)this.repository.update(this.activeCategory,this.selectedId,value);else{const created=this.repository.create(this.activeCategory,value);this.selectedId=String(created.id);}this.render();}catch(exception){if(error)error.textContent=exception instanceof SyntaxError?"Erreur dans les données de cette fiche.":exception.message;}}
  deleteSelected(){if(this.selectedId===null||!window.confirm("Supprimer cette fiche ?"))return;this.repository.remove(this.activeCategory,this.selectedId);this.selectedId=null;this.render();}
  sendToGitHub(){const pending=this.repository.pending();if(!pending.length){this.exportInfo.textContent="Aucune fiche en attente.";return;}
    const payload={format:"dofus-devmode-v1",createdAt:new Date().toISOString(),records:pending};const title=`[DevMode] ${pending.length} fiche(s) à intégrer`;
    const body=["## Fiches créées depuis le DevMode","","Traiter ces données et les intégrer au projet en respectant les modèles existants.","","```json",JSON.stringify(payload,null,2),"```","","<!-- DOFUS_DEVMODE_PAYLOAD -->"].join("\n");
    const url=new URL("https://github.com/biggienoobie/biggienoobieproject/issues/new");url.searchParams.set("title",title);url.searchParams.set("body",body);url.searchParams.set("labels","enhancement");window.open(url.toString(),"_blank","noopener");
    this.exportInfo.textContent="Brouillon GitHub ouvert. Clique sur « Submit new issue », puis demande-moi de traiter les fiches en attente.";}
  destroy(){this.element.removeEventListener("click",this.handleClick);window.removeEventListener("keydown",this.handleKey);this.launcher.remove();this.element.remove();}
}