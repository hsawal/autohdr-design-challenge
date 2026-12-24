import React from "react";
import {catalog,display} from "./fixtures";
import {EDIT_LANDING_TABS} from "@/app/edit/_config/edit-landing";
const tabFor = a => EDIT_LANDING_TABS.find(tab=>tab.kind===a.kind).id;
const destinations = new Set(display.flatMap(card => card.family.members.map(member => member.url)));
export function readRoute() {
  const [path,query]=location.hash.slice(2).split("?");
  const [tab,id] = path.split("/");
  const params = new URLSearchParams(query);
  params.set("tab", tab || "upload");
  const index=id ? catalog.findIndex(a=>tabFor(a)===tab && (a.id===id || a.id==="model-"+id || a.title.toLowerCase().replace(/[^a-z0-9]+/g,"-")===id)) : -1;
  const members=display[index]?.family.members;
  return {tab:params.get("tab"),params,asset:catalog[index],member:members?.[Number(params.get("variant"))]??members?.[0]};
}
export function linkTo(href) {
  if(typeof href!=="string") return;
  if(destinations.has(href)) {
    const route=readRoute(), path=href;
    if (!route.asset && path.startsWith("#/"+route.tab+"/")) {
      route.params.delete("tab");
      if (route.params.size) return path+(path.includes("?")?"&":"?")+route.params;
    }
    return path;
  }
  if(href==="/edit") return "#/upload";
  if(!href.startsWith("/edit?")) return;
  const query=new URLSearchParams(href.slice(6));
  const tab=query.get("tab");
  if(!EDIT_LANDING_TABS.some(t=>t.id===tab)) return;
  query.delete("tab");
  return "#/"+tab+(query.size?"?"+query:"");
}
export const useSearchParams=()=>readRoute().params;
export const usePathname=()=>"/edit";
const router={
  push(href,options){const url=linkTo(href);if(url) location.hash=url;if(options?.scroll) window.scrollTo(0,0)},
  replace(href){const url=linkTo(href);if(url) location.replace(url)},
  back(){history.back()},
  prefetch(){}
};
export const useRouter=()=>router;
function domProps(attributes, excluded) {
  return Object.fromEntries(Object.entries(attributes).filter(([key]) => !excluded.includes(key)));
}
export const Link=React.forwardRef(function Link({href,onClick,...attributes},ref) {
  const props=domProps(attributes,["replace","prefetch","scroll"]);
  const dest=linkTo(href);
  return <a {...props} ref={ref} href={dest} {...(!dest && {role:"link", "aria-disabled":true, tabIndex:0})} onClick={dest?onClick:e=>e.preventDefault()} />;
});
export const Image=React.forwardRef(function Image({src,fill,alt="",style,...attributes},ref) {
  const props=domProps(attributes,["priority","quality","unoptimized","loader","placeholder","blurDataURL","onLoadingComplete"]);
  return <img {...props} alt={alt} ref={ref} src={src?.src || src} style={{...(fill?{position:"absolute",height:"100%",width:"100%",inset:0}:{}),color:"transparent",...style}} />;
});
