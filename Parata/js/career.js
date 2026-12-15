renderChrome("career");
const q=s=>$(s), say=(id,type,text)=>showAlert(q(id),type,text);
const TYPES={emploi:"Emploi",stage:"Stage",apprentissage:"Apprentissage",freelance:"Freelance",benevolat:"Bénévolat"};
const MODES={sur_site:"Sur site",hybride:"Hybride",distance:"À distance"};
let me=null,careerProfile=null,jobs=[];
function jobCard(j){
 const card=el("article",{class:"panel career-job"});
 card.append(el("div",{class:"career-job-top"},el("span",{class:"career-tag"},TYPES[j.contract_type]||j.contract_type),el("span",{class:"muted"},MODES[j.work_mode]||"")));
 card.append(el("h3",{},j.title),el("p",{class:"career-company"},j.company_name),el("p",{class:"career-location"},(j.location||"Madagascar")+" · "+(j.salary_text||"Rémunération à préciser")),el("p",{class:"career-description"},j.description));
 if(j.requirements)card.append(el("p",{class:"career-requirements"},el("strong",{},"Profil recherché : "),j.requirements));
 card.append(el("p",{class:"muted"}, "Publié le "+fmtDate(j.created_at)));
 if(j.application_mode==="external" && j.application_url){
  card.append(el("span",{class:"career-external-note"},"Candidature sur un site externe · PARATA ne reçoit pas les dossiers."));
  card.append(el("a",{class:"btn btn-red btn-small",href:j.application_url,target:"_blank",rel:"noopener noreferrer"},"Postuler sur le site partenaire"));
 }else{
  const btn=el("button",{class:"btn btn-red btn-small",type:"button"},"Postuler sur PARATA");
  btn.addEventListener("click",()=>applyTo(j));card.append(btn);
 }
 return card;
}
function renderJobs(){
 const box=q("#careerJobs"),term=q("#careerSearch").value.trim().toLowerCase(),type=q("#careerTypeFilter").value,mode=q("#careerModeFilter").value;
 const filtered=jobs.filter(j=>(!type||j.contract_type===type)&&(!mode||j.work_mode===mode)&&(!term||(j.title+" "+j.company_name+" "+(j.location||"")+" "+j.description).toLowerCase().includes(term)));
 box.replaceChildren();
 if(!filtered.length){box.append(el("div",{class:"panel career-empty"},el("h3",{},jobs.length?"Aucune offre ne correspond à votre recherche.":"Aucune offre publiée pour le moment."),el("p",{},jobs.length?"Modifiez vos filtres et réessayez.":"Revenez bientôt : les premières opportunités seront publiées ici.")));return;}
 filtered.forEach(j=>box.append(jobCard(j)));
}
async function loadJobs(){
 const {data,error}=await sb.from("career_jobs").select("id,owner_id,company_name,title,contract_type,work_mode,location,description,requirements,salary_text,application_mode,application_url,created_at").eq("status","published").or("expires_at.is.null,expires_at.gte."+new Date().toISOString().slice(0,10)).order("created_at",{ascending:false}).limit(60);
 if(error)throw error;jobs=data||[];renderJobs();
}
async function applyTo(job){
 if(!me){location.href="compte.html?next=career.html";return;}
 if(!careerProfile){say("#careerProfileMsg","error","Créez d’abord votre profil candidat dans la section Mon profil.");q("#profil").scrollIntoView({behavior:"smooth"});return;}
 if(!["candidate","both"].includes(careerProfile.profile_type)){say("#careerProfileMsg","error","Votre profil est configuré comme recruteur. Modifiez-le en « Candidat et recruteur » pour postuler.");q("#profil").scrollIntoView({behavior:"smooth"});return;}
 const cover=prompt("Votre message de candidature (facultatif, 4 000 caractères maximum) :");if(cover===null)return;
 const {error}=await sb.from("career_applications").insert({job_id:job.id,candidate_id:me.id,cover_letter:cover.trim()||null});
 if(error){say("#careerProfileMsg","error",error.code==="23505"?"Vous avez déjà postulé à cette offre.":errText(error));return;}
 say("#careerProfileMsg","ok","Votre candidature a bien été envoyée.");q("#profil").scrollIntoView({behavior:"smooth"});
}
async function loadProfile(){
 const {data,error}=await sb.from("career_profiles").select("*").eq("user_id",me.id).maybeSingle();if(error)throw error;careerProfile=data;
 q("#careerAuth").hidden=true;q("#careerProfileForm").hidden=false;
 if(data){const f=q("#careerProfileForm");for(const key of ["profile_type","display_name","phone","location","headline","bio","skills","organization_name","website"])if(f.elements[key])f.elements[key].value=data[key]||"";}
 updateRecruiterForm();
 q("#tableau-carriere").hidden=false;
 await loadCareerDashboard();
}
function updateRecruiterForm(){
 const role=q("#careerType").value;
 q("#careerJobForm").hidden=!["recruiter","both"].includes(role);
 q("#careerRecruiterHint").textContent=["recruiter","both"].includes(role)?"Vos offres seront d’abord examinées par l’équipe PARATA.":"Pour publier une offre, choisissez « Recruteur / organisation » ou « Candidat et recruteur » dans votre profil.";
}
q("#careerType").addEventListener("change",updateRecruiterForm);
q("#careerProfileForm").addEventListener("submit",async e=>{
 e.preventDefault();const f=e.currentTarget,btn=f.querySelector("button[type=submit]");btn.disabled=true;
 const payload={user_id:me.id,profile_type:f.profile_type.value,display_name:f.display_name.value.trim(),phone:f.phone.value.trim()||null,location:f.location.value.trim()||null,headline:f.headline.value.trim()||null,bio:f.bio.value.trim()||null,skills:f.skills.value.trim()||null,organization_name:f.organization_name.value.trim()||null,website:f.website.value.trim()||null,updated_at:new Date().toISOString()};
 const {data,error}=await sb.from("career_profiles").upsert(payload,{onConflict:"user_id"}).select("*").single();btn.disabled=false;
 if(error){say("#careerProfileMsg","error",errText(error));return;}careerProfile=data;say("#careerProfileMsg","ok","Votre profil est enregistré.");updateRecruiterForm();
});
q("#careerJobForm").addEventListener("submit",async e=>{
 e.preventDefault();const f=e.currentTarget,btn=f.querySelector("button[type=submit]");if(!me){location.href="compte.html?next=career.html";return;}if(!careerProfile||!["recruiter","both"].includes(careerProfile.profile_type)){say("#careerJobMsg","error","Enregistrez d’abord un profil recruteur.");return;}
 btn.disabled=true;const payload={owner_id:me.id,company_name:f.company_name.value.trim(),title:f.title.value.trim(),contract_type:f.contract_type.value,work_mode:f.work_mode.value,location:f.location.value.trim()||null,description:f.description.value.trim(),requirements:f.requirements.value.trim()||null,salary_text:f.salary_text.value.trim()||null,contact_email:f.contact_email.value.trim()||null};
 const {error}=await sb.from("career_jobs").insert(payload);btn.disabled=false;if(error){say("#careerJobMsg","error",errText(error));return;}f.reset();say("#careerJobMsg","ok","Offre envoyée pour validation. Elle apparaîtra publiquement après approbation."); 
});
["#careerSearch","#careerTypeFilter","#careerModeFilter"].forEach(s=>q(s).addEventListener("input",renderJobs));
(async()=>{try{await loadJobs();me=await currentUser();if(me){await loadProfile();}else{q("#careerRecruiterHint").textContent="Connectez-vous et complétez votre profil pour publier une offre ou postuler.";}}catch(e){q("#careerJobs").replaceChildren(el("p",{class:"alert alert-error"},errText(e)));}})();
const APP_STATUS={pending:"En attente",reviewing:"En cours d’examen",shortlisted:"Présélectionné(e)",rejected:"Non retenu(e)",accepted:"Accepté(e)"};
async function loadCareerDashboard(){
 const mineBox=q("#myCareerJobs"), receivedBox=q("#receivedApplications"), appliedBox=q("#myApplications");
 const {data:owned,error:ownedError}=await sb.from("career_jobs").select("id,title,status,created_at").eq("owner_id",me.id).order("created_at",{ascending:false});
 if(ownedError)throw ownedError;
 mineBox.replaceChildren();
 if(!owned?.length)mineBox.append(el("p",{class:"muted"},"Vous n’avez pas encore publié d’offre."));
 else owned.forEach(j=>mineBox.append(el("div",{class:"career-dash-item"},el("strong",{},j.title),el("span",{class:"career-status career-status-"+j.status},j.status==="pending"?"En attente de validation":j.status==="published"?"Publiée":j.status==="closed"?"Clôturée":"Refusée"),el("small",{class:"muted"},fmtDate(j.created_at)))));
 if(owned?.length){
  const ids=owned.map(j=>j.id);
  const {data:apps,error}=await sb.from("career_applications").select("id,job_id,candidate_id,cover_letter,status,created_at").in("job_id",ids).order("created_at",{ascending:false});
  if(error)throw error;
  const candidateIds=[...new Set((apps||[]).map(a=>a.candidate_id))];
  let people=[];
  if(candidateIds.length){const pr=await sb.from("career_profiles").select("user_id,display_name,phone,location,headline,skills,bio").in("user_id",candidateIds);if(pr.error)throw pr.error;people=pr.data||[];}
  const byId=Object.fromEntries(people.map(p=>[p.user_id,p]));
  receivedBox.replaceChildren();
  if(!apps?.length)receivedBox.append(el("p",{class:"muted"},"Aucune candidature reçue pour le moment."));
  else apps.forEach(a=>{
   const p=byId[a.candidate_id]||{}, job=owned.find(j=>j.id===a.job_id);
   const status=el("select",{class:"career-status-select","aria-label":"Statut de la candidature"},Object.entries(APP_STATUS).map(([k,v])=>el("option",{value:k,selected:a.status===k},v)));
   const save=el("button",{class:"btn btn-line btn-small",type:"button"},"Mettre à jour");
   save.addEventListener("click",async()=>{save.disabled=true;const {error}=await sb.from("career_applications").update({status:status.value}).eq("id",a.id);save.disabled=false;if(error){alert(errText(error));return;}save.textContent="Enregistré";});
   receivedBox.append(el("div",{class:"career-dash-item"},el("strong",{},p.display_name||"Candidat"),el("span",{class:"muted"},(job?.title||"Offre")+" · "+fmtDate(a.created_at)),p.headline?el("p",{},p.headline):null,p.location?el("small",{class:"muted"},p.location):null,p.skills?el("p",{},"Compétences : "+p.skills):null,p.phone?el("p",{},"Téléphone : "+p.phone):null,a.cover_letter?el("p",{},"Message : "+a.cover_letter):null,status,save));
  });
 }else receivedBox.replaceChildren(el("p",{class:"muted"},"Publiez une offre pour recevoir des candidatures."));
 const {data:mineApps,error:mineError}=await sb.from("career_applications").select("id,job_id,status,created_at,career_jobs(title,company_name)").eq("candidate_id",me.id).order("created_at",{ascending:false});
 if(mineError)throw mineError;
 appliedBox.replaceChildren();
 if(!mineApps?.length)appliedBox.append(el("p",{class:"muted"},"Vous n’avez pas encore envoyé de candidature."));
 else mineApps.forEach(a=>appliedBox.append(el("div",{class:"career-dash-item"},el("strong",{},a.career_jobs?.title||"Offre"),el("span",{class:"muted"},a.career_jobs?.company_name||""),el("span",{class:"career-status"},APP_STATUS[a.status]||a.status),el("small",{class:"muted"},fmtDate(a.created_at)))));
}
