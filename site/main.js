const REPO="myousaf4qwer-svg/ZERO-CLOUD";
const RELEASES="https://api.github.com/repos/"+REPO+"/releases/latest";
const RELEASES_PAGE="https://github.com/"+REPO+"/releases";
const SOURCE="https://github.com/"+REPO;
const fallbackIds=["rpmDownload","appImageDownload","debDownload","windowsDownload","macDownload"];
const fallbackNames=["Fedora RPM","Linux AppImage","Debian package","Windows installer","macOS package"];
function assetMatch(assets, matcher){return assets.find(asset=>matcher.test(asset.name||""));}
function setDownload(id,asset,label){
 const link=document.getElementById(id);
 if(asset){link.href=asset.browser_download_url;link.classList.remove("unavailable");link.removeAttribute("aria-disabled");link.innerHTML=label+' <span>↓</span>';link.setAttribute("download",asset.name);}
 else{link.href=RELEASES_PAGE;link.classList.add("unavailable");link.removeAttribute("download");link.innerHTML="VIEW RELEASES <span>↗</span>";}
}
async function loadRelease(){
 const note=document.getElementById("downloadNote");
 try{
  const response=await fetch(RELEASES,{headers:{Accept:"application/vnd.github+json"}});
  if(!response.ok)throw new Error("No stable release is available yet.");
  const release=await response.json();
  if(release.draft||release.prerelease)throw new Error("No stable release is available yet.");
  const assets=Array.isArray(release.assets)?release.assets:[];
  const rpm=assetMatch(assets,/\.rpm$/i);
  const appImage=assetMatch(assets,/\.appimage$/i);
  const deb=assetMatch(assets,/\.deb$/i);
  const windows=assetMatch(assets,/\.exe$/i);
  const mac=assetMatch(assets,/\.dmg$/i);
  document.getElementById("releaseVersion").textContent=release.name||release.tag_name||"Latest release";
  const date=release.published_at?new Date(release.published_at):null;
  document.getElementById("releaseDate").textContent=date&&!Number.isNaN(date.getTime())?"Published "+date.toLocaleDateString():"Release assets";
  document.getElementById("visualVersion").textContent=(release.tag_name||"").replace(/^v/,"")||"STABLE";
  setDownload("rpmDownload",rpm,"DOWNLOAD .RPM");
  setDownload("appImageDownload",appImage,"DOWNLOAD APPIMAGE");
  setDownload("debDownload",deb,"DOWNLOAD .DEB");
  setDownload("windowsDownload",windows,"DOWNLOAD .EXE");
  setDownload("macDownload",mac,"DOWNLOAD .DMG");
  const missing=[!rpm&&!appImage&&!deb,!windows,!mac].filter(Boolean).length;
  note.textContent=assets.length
   ? assets.length+" release asset(s) published. Choose the package for your operating system. Verify the release notes and checksums where provided."
   : "This release has no installer assets attached yet. Open the release page for source and release notes.";
  if(!assets.length)fallbackIds.forEach((id,i)=>setDownload(id,null,"VIEW "+fallbackNames[i].toUpperCase()));
 }catch(error){
  document.getElementById("releaseVersion").textContent="Desktop release is being prepared";
  document.getElementById("releaseDate").textContent="The source code is public; installer links appear after a successful release.";
  document.getElementById("visualVersion").textContent="0.4.1";
  fallbackIds.forEach((id,i)=>setDownload(id,null,"VIEW "+fallbackNames[i].toUpperCase()));
  note.textContent=error.message+" You can inspect source code and build progress in GitHub.";
 }
}
const menuToggle=document.getElementById("menuToggle");
const mobileNav=document.getElementById("mobileNav");
menuToggle.addEventListener("click",()=>{
 const open=menuToggle.getAttribute("aria-expanded")==="true";
 menuToggle.setAttribute("aria-expanded",String(!open));
 menuToggle.textContent=open?"MENU +":"CLOSE ×";
 mobileNav.hidden=open;
});
mobileNav.querySelectorAll("a").forEach(link=>link.addEventListener("click",()=>{
 mobileNav.hidden=true;menuToggle.setAttribute("aria-expanded","false");menuToggle.textContent="MENU +";
}));
loadRelease();
