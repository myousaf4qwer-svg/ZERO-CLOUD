const params=new URLSearchParams(location.search);
const template=params.get("template")||"https://www.google.com/search?q=%s";
const name=params.get("name")||"Google";
const privateMode=params.get("private")==="1";
document.getElementById("engineName").textContent=name;
document.getElementById("privatePill").classList.toggle("hidden",!privateMode);
const form=document.getElementById("startSearch");
const input=document.getElementById("startQuery");
function validTemplate(value){
 if((value.match(/%s/g)||[]).length!==1)return false;
 try{const u=new URL(value.replace("%s","zero-browser"));return u.protocol==="https:"||(u.protocol==="http:"&&["localhost","127.0.0.1","[::1]"].includes(u.hostname));}catch{return false;}
}
form.addEventListener("submit",(event)=>{
 event.preventDefault();const query=input.value.trim();if(!query)return;
 if(!validTemplate(template)){input.value="";return;}
 window.location.assign(template.replace("%s",encodeURIComponent(query)));
});
input.focus();