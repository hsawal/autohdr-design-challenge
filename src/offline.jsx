import React from "react";
import uploadMarkup from "./upload.json";
import personal from "./personal.json";
export function ListingCreateTour({className}) {
  const highlight=(e,on)=>{e.preventDefault();e.currentTarget.querySelector('[data-dragging]').dataset.dragging=String(on)};
  return <div className={className} onDragOver={e=>highlight(e,true)} onDragLeave={e=>highlight(e,false)} onDrop={e=>highlight(e,false)}
    onClick={e=>{if(e.target.closest("button")===e.currentTarget.querySelector("button")) e.currentTarget.querySelector('input').click()}}
    dangerouslySetInnerHTML={{__html:uploadMarkup}}/>;
}
export function PersonalModels(){return <div dangerouslySetInnerHTML={{__html:personal}}/>}
