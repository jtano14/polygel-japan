"use strict";
const menuButton=document.querySelector(".menu-toggle");
const navigation=document.querySelector("#site-nav");
if(menuButton&&navigation){
  menuButton.addEventListener("click",()=>{
    const open=menuButton.getAttribute("aria-expanded")==="true";
    menuButton.setAttribute("aria-expanded",String(!open));
    navigation.classList.toggle("is-open",!open);
  });
  navigation.querySelectorAll("a").forEach(link=>link.addEventListener("click",()=>{
    navigation.classList.remove("is-open");
    menuButton.setAttribute("aria-expanded","false");
  }));
}
const year=document.querySelector("#year");
if(year)year.textContent=String(new Date().getFullYear());

const featurePanels=[...document.querySelectorAll(".feature-panel")];
const featureAccordion=document.querySelector(".feature-accordion");
function activateFeature(panel){
  featurePanels.forEach(item=>{
    const active=item===panel;
    item.classList.toggle("is-active",active);
    item.setAttribute("aria-pressed",String(active));
  });
}
featurePanels.forEach(panel=>{
  panel.addEventListener("click",()=>activateFeature(panel));
  panel.addEventListener("pointerenter",event=>{
    if(event.pointerType==="mouse"||event.pointerType==="pen")activateFeature(panel);
  });
  panel.addEventListener("focus",()=>activateFeature(panel));
});
featureAccordion?.addEventListener("pointerleave",event=>{
  if((event.pointerType==="mouse"||event.pointerType==="pen")&&featurePanels.length){
    activateFeature(featurePanels[0]);
  }
});

/* Flowing menu hover highlight and click-to-expand descriptions */
const flowRows=[...document.querySelectorAll(".flow-row")];
const flowDetails=[...document.querySelectorAll(".flow-detail")];
flowRows.forEach((row,index)=>{
  const button=row.querySelector(".flow-trigger");
  button.addEventListener("click",()=>{
    const open=button.getAttribute("aria-expanded")!=="true";
    flowRows.forEach((item,i)=>{
      const selected=open&&index===i;
      item.querySelector(".flow-trigger").setAttribute("aria-expanded",String(selected));
      flowDetails[i].hidden=!selected;
    });
  });
});

/* Reusable back-to-top button for every page */
document.querySelectorAll(".quick-top").forEach(button=>{
  button.addEventListener("click",()=>{
    window.scrollTo({top:0,behavior:window.matchMedia("(prefers-reduced-motion: reduce)").matches?"instant":"smooth"});
  });
});

/* Office selector */
const officeCards=[...document.querySelectorAll(".office-card")];
const japanesePage=document.documentElement.lang==="ja";
const officeDetails=[
  {name:"Japan",type:"TRADE & SALES",address:"1-22-9, Tsukaguchi-cho,\nAmagasaki, Hyogo,\nJapan 661-0002"},
  {name:"India",type:"HEADQUARTERS · MANUFACTURING · TRADE & SALES",address:"2204, 22nd floor, G-Square Business\nPark CHS Ltd., Opp. Sanpada Railway Station,\nSector 30A, Vashi, Navi Mumbai 400705"},
  {name:"Brunei",type:"MANUFACTURING HUB",address:"Plot 5C1B, Salambigar Industrial Park,\nBrunei Darussalam, BU1129"},
  {name:"Singapore",type:"TRADE & SALES",address:"531 Upper Cross Street,\n#02-11 Hong Lim Complex,\nSingapore 050531"},
  {name:"Florida, USA",type:"SALES OFFICE",address:"12850 Carringtonn Circle,\nNaples, FL 34105,\nUS"},
  {name:"France",type:"SALES OFFICE",address:"BIEHLER\n49 Avenue Roger Coté,\n33600 Pessac, FRANCE",mapAddress:"49 Avenue Roger Coté, 33600 Pessac, France"}
];
const officeMap=document.querySelector("#office-map-frame");
const officeDirections=document.querySelector("#office-directions");
const japanOfficeMap=officeMap?.getAttribute("src");
const japanOfficeDirections=officeDirections?.getAttribute("href");
officeCards.forEach((card,index)=>{
  card.addEventListener("click",()=>{
    if(card.hidden)return;
    officeCards.forEach((item,i)=>{
      item.classList.toggle("is-selected",i===index);
      item.setAttribute("aria-pressed",String(i===index));
    });
    const office=officeDetails[index];
    if(!office)return;
    const name=document.querySelector("#office-name");
    const type=document.querySelector("#office-type");
    const address=document.querySelector("#office-address");
    const names=["日本","インド","ブルネイ","シンガポール","米国・フロリダ","フランス"];
    const types=["貿易・販売","本社・製造・貿易・販売","製造拠点","貿易・販売","営業拠点","営業拠点"];
    if(name)name.textContent=japanesePage?names[index]:office.name;
    const city=document.querySelector("#office-city");
    if(city)city.textContent=index===0?(japanesePage?"兵庫県尼崎市":"Amagasaki, Hyogo"):index===5?(japanesePage?"ペサック":"Pessac"):"";
    if(type)type.textContent=japanesePage?types[index]:office.type;
    const phone=document.querySelector("#office-phone");
    if(phone)phone.hidden=index!==0;
    if(address)address.textContent=japanesePage&&index===0?"〒661-0002\n兵庫県尼崎市塚口町1-22-9":office.address||"";
    document.querySelectorAll("#office-directions-pending, #network .office-map-pending").forEach(element=>{
      element.hidden=Boolean(office.address);
    });
    if(officeMap&&officeDirections){
      const query=encodeURIComponent((office.mapAddress||office.address)?.replaceAll("\n"," ").replace("Carringtonn Circle","Carrington Circle")||"");
      officeMap.hidden=officeDirections.hidden=!office.address;
      if(office.address){
        const embed=index===0?japanOfficeMap:`https://www.google.com/maps?q=${query}&output=embed`;
        if(officeMap.getAttribute("src")!==embed)officeMap.setAttribute("src",embed);
        officeMap.title=japanesePage?`${names[index]}拠点の地図`:`Map of the ${office.name} office`;
        officeDirections.href=index===0?japanOfficeDirections:`https://www.google.com/maps/search/?api=1&query=${query}`;
      }
    }
  });
});


/* Prefill contact inquiries from application, product and document links. */
const documentContactForm=document.querySelector("#contact-form");
if(documentContactForm){
  const ja=document.documentElement.lang==="ja";
  const tr=window.polygelJa||((v)=>v);
  const params=new URLSearchParams(window.location.search);
  const topic=documentContactForm.querySelector('[name="topic"]');
  const message=documentContactForm.querySelector('[name="message"]');
  const source=documentContactForm.querySelector('[name="inquiry_source"]');
  const validTopics=["General Inquiry","Product Inquiry","Application Inquiry","Business Partnership"];
  const requestedTopic=params.get("inquiry");
  const requestedSource=params.get("source");
  if(requestedTopic&&validTopics.includes(requestedTopic)&&topic)topic.value=requestedTopic;
  if(requestedSource&&source)source.value=requestedSource.slice(0,160);
  if(requestedSource&&message)message.value=(ja?"件名：":"Regarding: ")+tr(requestedSource.slice(0,160))+"\n\n";
  try{
    const requests=JSON.parse(sessionStorage.getItem("polygel-japan-document-requests")||"[]");
    if(Array.isArray(requests)&&requests.length&&message){
      const lines=requests.filter(item=>item&&typeof item.family==="string"&&typeof item.document==="string").map(item=>"- "+tr(item.family)+": "+tr(item.document));
      if(lines.length){
        message.value=(ja?"技術資料のご請求：\n":"Technical document request:\n")+lines.join("\n")+(ja?"\n\nその他のご要望：\n":"\n\nAdditional information:\n");
        if(topic)topic.value="Product Inquiry";
        if(source)source.value="Technical document request";
      }
    }
  }catch(_){}
}

/* Phone office details: expand immediately below the selected country.
   On desktop the original shared detail panel stays below the office grid. */
(()=>{
  const grid=document.querySelector("#network .office-grid");
  const panel=document.querySelector("#network .office-panel");
  if(!grid||!panel)return;
  const cards=[...grid.querySelectorAll(".office-card")];
  const mobile=window.matchMedia("(max-width:700px)");
  let expanded=-1;
  function sync(){
    if(mobile.matches){
      if(expanded<0){panel.hidden=true;return;}
      cards[expanded].after(panel);
      panel.hidden=false;
    }else{
      grid.after(panel);
      panel.hidden=false;
    }
  }
  cards.forEach((card,index)=>{
    card.addEventListener("click",()=>{
      if(card.hidden||!mobile.matches)return;
      expanded=expanded===index?-1:index;
      if(expanded<0){
        cards.forEach(item=>{item.classList.remove("is-selected");item.setAttribute("aria-pressed","false");});
      }
      sync();
    });
  });
  if(mobile.addEventListener)mobile.addEventListener("change",sync);
  else mobile.addListener(sync);
  sync();
})();

/* Reveal the homepage contact heading once it comes into view. */
const contactHeading=document.querySelector(".contact-cta h2");
if(contactHeading && "IntersectionObserver" in window && !window.matchMedia("(prefers-reduced-motion: reduce)").matches){
  const observer=new IntersectionObserver(entries=>{
    if(!entries[0].isIntersecting)return;
    observer.disconnect();
    let wordIndex=0;
    contactHeading.querySelectorAll(":scope > span").forEach(line=>{
      const words=line.textContent.split(" ");
      line.replaceChildren();
      words.forEach((word,index)=>{
        if(index>0)line.append(" ");
        const piece=document.createElement("span");
        piece.style.display="inline-block";
        piece.textContent=word;
        line.append(piece);
        piece.animate([
          {opacity:0,filter:"blur(9px)",transform:"translateY(-.28em)"},
          {opacity:1,filter:"blur(0)",transform:"translateY(0)"}
        ],{duration:430,delay:wordIndex++ * 95,easing:"ease-out",fill:"backwards"});
      });
    });
  },{threshold:.4});
  observer.observe(contactHeading);
}

/* Keep product sections in the same visual and keyboard order at each width. */
(()=>{
  const workspace=document.querySelector(".product-workspace");
  const information=workspace?.querySelector(":scope > .technical-panel");
  const documents=workspace?.querySelector(":scope > .document-area");
  const basket=workspace?.querySelector(":scope > .request-basket");
  if(!information||!documents||!basket)return;

  const mobile=window.matchMedia("(max-width:700px)");
  function updateOrder(){
    if(mobile.matches){
      if(information.nextElementSibling!==documents)documents.before(information);
    }else if(basket.nextElementSibling!==information){
      basket.after(information);
    }
  }
  mobile.addEventListener("change",updateOrder);
  updateOrder();
})();
