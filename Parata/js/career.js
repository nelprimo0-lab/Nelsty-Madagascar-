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
 const btn=el("button",{class:"btn btn-red btn-small",type:"button"},"Postuler");
 btn.addEventListener("click",()=>applyTo(j));card.append(btn);return card;
}
function renderJobs(){
 const box=q("#careerJobs"),term=q("#careerSearch").value.trim().toLowerCase(),type=q("#careerTypeFilter").value,mode=q("#careerModeFilter").value;
 const filtered=jobs.filter(j=>(!type||j.contract_type===type)&&(!mode||j.work_mode===mode)&&(!term||(j.title+" "+j.company_name+" "+(j.location||"")+" "+j.description).toLowerCase().includes(term)));
 box.replaceChildren();
 if(!filtered.length){box.append(el("div",{class:"panel career-empty"},el("h3",{},jobs.length?"Aucune offre ne correspond à votre recherche.":"Aucune offre publiée pour le moment."),el("p",{},jobs.length?"Modifiez vos filtres et réessayez.":"Revenez bientôt : les premières opportunités seront publiées ici.")));return;}
 filtered.forEach(j=>box.append(jobCard(j)));
}
async function loadJobs(){
 const {data,error}=await sb.from("career_jobs").select("id,owner_id,company_name,title,contract_type,work_mode,location,description,requirements,salary_text,created_at").eq("status","published").or("expires_at.is.null,expires_at.gte."+new Date().toISOString().slice(0,10)).order("created_at",{ascending:false}).limit(60);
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