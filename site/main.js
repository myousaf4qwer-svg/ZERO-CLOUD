const REPO="myousaf4qwer-svg/ZERO-CLOUD";
const RELEASES="https://api.github.com/repos/"+REPO+"/releases/latest";
const RELEASES_PAGE="https://github.com/"+REPO+"/releases";
const fallbackIds=["rpmDownload","appImageDownload","debDownload","windowsDownload","macDownload"];
const fallbackNames=["Fedora RPM","Linux AppImage","Debian package","Windows installer","macOS package"];
function assetMatch(assets,matcher,preferredArch="x64"){
 const matches=assets.filter(asset=>matcher.test(asset.name||""));
 matches.sort((a,b)=>Number(!a.name.toLowerCase().includes(preferredArch))-Number(!b.name.toLowerCase().includes(preferredArch)));
 return matches[0]||null;
}
function setDownload(id,asset,label){
 const link=document.getElementById(id);
 if(asset){link.href=asset.browser_download_url;link.classList.remove("unavailable");link.removeAttribute("aria-disabled");link.innerHTML=label+' <span>↓</span>';link.setAttribute("download",asset.name);}
 else{link.href=RELEASES_PAGE;link.classList.add("unavailable");link.removeAttribute("download");link.innerHTML="VIEW RELEASES <span>↗</span>";}
}
function renderAdditionalAssets(assets,primaryAssets){
 const container=document.getElementById("allDownloads"),heading=document.getElementById("allDownloadsHeading");
 if(!container||!heading)return;
 container.replaceChildren();
 const primaryNames=new Set(primaryAssets.filter(Boolean).map(asset=>asset.name));
 const additional=assets.filter(asset=>!primaryNames.has(asset.name));
 if(!additional.length){container.hidden=true;heading.hidden=true;return;}
 for(const asset of additional){
  const link=document.createElement("a");link.className="release-asset";link.href=asset.browser_download_url;link.target="_blank";link.rel="noopener";
  const filename=document.createElement("span");filename.textContent=asset.name;
  const meta=document.createElement("small");const size=Number(asset.size)||0;
  meta.textContent=size?((size/1048576).toFixed(1)+" MB · DOWNLOAD ↗"):"DOWNLOAD ↗";
  link.append(filename,meta);container.append(link);
 }
 container.hidden=false;heading.hidden=false;
}
async function loadRelease(){
 const note=document.getElementById("downloadNote");
 try{
  const response=await fetch(RELEASES,{headers:{Accept:"application/vnd.github+json"}});
  if(!response.ok)throw new Error("No stable release is available yet.");
  const release=await response.json();if(release.draft||release.prerelease)throw new Error("No stable release is available yet.");
  const assets=Array.isArray(release.assets)?release.assets:[];
  const rpm=assetMatch(assets,/\.rpm$/i),appImage=assetMatch(assets,/\.appimage$/i),deb=assetMatch(assets,/\.deb$/i);
  const windows=assetMatch(assets,/-setup\.exe$/i)||assetMatch(assets,/\.exe$/i),mac=assetMatch(assets,/\.dmg$/i);
  document.getElementById("releaseVersion").textContent=release.name||release.tag_name||"Latest release";
  const date=release.published_at?new Date(release.published_at):null;
  document.getElementById("releaseDate").textContent=date&&!Number.isNaN(date.getTime())?"Published "+date.toLocaleDateString():"Release assets";
  document.getElementById("visualVersion").textContent=(release.tag_name||"").replace(/^v/,"")||"STABLE";
  setDownload("rpmDownload",rpm,"DOWNLOAD .RPM");setDownload("appImageDownload",appImage,"DOWNLOAD APPIMAGE");
  setDownload("debDownload",deb,"DOWNLOAD .DEB");setDownload("windowsDownload",windows,"DOWNLOAD WINDOWS .EXE");setDownload("macDownload",mac,"DOWNLOAD .DMG");
  renderAdditionalAssets(assets,[rpm,appImage,deb,windows,mac]);
  note.textContent=assets.length?assets.length+" release asset(s) published across Linux, Windows and macOS. Primary buttons select x64 where available; all remaining formats and ARM64 builds appear below.":"This release has no installer assets attached yet. Open the release page for source and release notes.";
  if(!assets.length)fallbackIds.forEach((id,i)=>setDownload(id,null,"VIEW "+fallbackNames[i].toUpperCase()));
 }catch(error){
  document.getElementById("releaseVersion").textContent="Desktop release is being prepared";
  document.getElementById("releaseDate").textContent="The source code is public; installer links appear after a successful release.";
  document.getElementById("visualVersion").textContent="0.5.0";
  fallbackIds.forEach((id,i)=>setDownload(id,null,"VIEW "+fallbackNames[i].toUpperCase()));
  const container=document.getElementById("allDownloads"),heading=document.getElementById("allDownloadsHeading");
  if(container)container.hidden=true;if(heading)heading.hidden=true;note.textContent=error.message+" You can inspect source code and build progress in GitHub.";
 }
}
const menuToggle=document.getElementById("menuToggle"),mobileNav=document.getElementById("mobileNav");
menuToggle.addEventListener("click",()=>{const open=menuToggle.getAttribute("aria-expanded")==="true";menuToggle.setAttribute("aria-expanded",String(!open));menuToggle.textContent=open?"MENU +":"CLOSE ×";mobileNav.hidden=open;});
mobileNav.querySelectorAll("a").forEach(link=>link.addEventListener("click",()=>{mobileNav.hidden=true;menuToggle.setAttribute("aria-expanded","false");menuToggle.textContent="MENU +";}));
loadRelease();
