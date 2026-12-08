/* Preserve the currently visible section when switching languages. */
"use strict";
document.querySelectorAll(".language-switch").forEach(link=>link.addEventListener("click",()=>{
  const sections=[...document.querySelectorAll("main section[id]")];
  const selected=sections.filter(section=>section.getBoundingClientRect().top<=innerHeight*.35).pop();
  const destination=new URL(link.href,location.href);
  destination.search=location.search;
  if(selected)destination.hash=selected.id;
  else if(location.hash)destination.hash=location.hash;
  link.href=destination.href;
}));
