"use strict";
/* Optional analytics: load Google Analytics only after affirmative consent. */
(function(){
  const KEY="polygel-japan-cookie-consent-v2";
  const GA_ID="G-SYL6D8JEXB";
  const DISABLE="ga-disable-"+GA_ID;
  let choice=null;
  let analyticsLoaded=false;
  try{choice=localStorage.getItem(KEY)}catch(_){}
  window[DISABLE]=choice!=="accept";

  const banner=document.createElement("dialog");
  banner.className="cookie-banner";
  const ja=document.documentElement.lang==="ja";
  banner.setAttribute("aria-label",ja?"Cookie設定":"Cookie preferences");
  banner.innerHTML=ja?'<div class="cookie-banner-inner"><p>当社は、ウェブサイトの利用状況を把握しサービスを改善するため、任意の分析用Cookieを使用します。同意されるまでアクセス解析は無効です。<a href="../privacy.html">プライバシーポリシー</a>をご覧ください。</p><div class="cookie-actions"><button type="button" data-cookie-choice="reject">拒否する</button><button type="button" data-cookie-choice="accept">分析用Cookieに同意</button></div></div>':'<div class="cookie-banner-inner"><p>Polygel Japan uses optional analytics cookies to understand website traffic and improve our services. Analytics remains off unless you accept. Read our <a href="privacy.html">Privacy Policy</a>.</p><div class="cookie-actions"><button type="button" data-cookie-choice="reject">Reject</button><button type="button" data-cookie-choice="accept">Accept analytics</button></div></div>';
  document.body.appendChild(banner);
  if(choice!=="accept"&&choice!=="reject")banner.show();

  // Remove query strings and fragments to avoid transmitting inquiry details.
  function cleanURL(value){
    try{
      const url=new URL(value);
      if(!["https:","http:"].includes(url.protocol))return "";
      return url.origin+(url.origin===location.origin?url.pathname:"/");
    }catch(_){return ""}
  }

  function loadAnalytics(){
    if(choice!=="accept"||analyticsLoaded)return;
    window[DISABLE]=false;
    analyticsLoaded=true;
    window.dataLayer=window.dataLayer||[];
    window.gtag=function(){window.dataLayer.push(arguments)};
    window.gtag("consent","default",{
      analytics_storage:"granted",ad_storage:"denied",
      ad_user_data:"denied",ad_personalization:"denied"
    });
    window.gtag("js",new Date());
    window.gtag("set",{page_location:cleanURL(location.href),page_referrer:cleanURL(document.referrer)});
    window.gtag("config",GA_ID,{
      allow_google_signals:false,allow_ad_personalization_signals:false
    });
    const script=document.createElement("script");
    script.async=true;
    script.src="https://www.googletagmanager.com/gtag/js?id="+encodeURIComponent(GA_ID);
    document.head.appendChild(script);
  }

  function clearAnalyticsCookies(){
    const names=["_ga","_ga_"+GA_ID.slice(2)];
    const host=location.hostname;
    const paths=["/"];
    if(location.pathname.startsWith("/polygel-japan/"))paths.push("/polygel-japan","/polygel-japan/");
    for(const name of names)for(const path of paths){
      const expired=name+"=; Max-Age=0; path="+path;
      document.cookie=expired;
      document.cookie=expired+"; domain="+host;
      if(host==="www.polygel.co.jp")document.cookie=expired+"; domain=polygel.co.jp";
    }
  }

  function applyChoice(value){
    choice=value;
    if(value==="accept"){
      window[DISABLE]=false;
      loadAnalytics();
    }else{
      window[DISABLE]=true;
      try{clearAnalyticsCookies()}catch(_){}
    }
  }

  if(choice==="accept")loadAnalytics();
  function choose(value){
    let persisted=false;
    try{localStorage.setItem(KEY,value);persisted=true}catch(_){}
    banner.close();
    applyChoice(value);
    // Reload after revocation to unload Google's script entirely.
    if(value==="reject"&&analyticsLoaded&&persisted)location.reload();
  }

  banner.querySelectorAll("[data-cookie-choice]").forEach(button=>
    button.addEventListener("click",()=>choose(button.dataset.cookieChoice)));
  document.querySelectorAll(".cookie-settings-trigger").forEach(button=>button.addEventListener("click",()=>{
    if(banner.open)banner.close();
    banner.showModal();
  }));
  window.addEventListener("storage",event=>{
    if(event.key!==KEY&&event.key!==null)return;
    if(event.newValue==="accept"){
      applyChoice("accept");
      if(banner.open)banner.close();
    }else{
      applyChoice(event.newValue==="reject"?"reject":null);
      if(analyticsLoaded)location.reload();
      else if(choice===null&&!banner.open)banner.show();
      else if(choice==="reject"&&banner.open)banner.close();
    }
  });

  // This existing event is emitted only after Formspree confirms success.
  const form=document.querySelector("#contact-form");
  if(form)form.addEventListener("inquiry:sent",()=>{
    if(choice!=="accept"||!analyticsLoaded||window[DISABLE])return;
    const source=form.querySelector('[name="inquiry_source"]');
    const technical=source?.value==="Technical document request";
    const params={inquiry_kind:technical?"technical_document":"general_inquiry"};
    window.gtag("event","generate_lead",params);
    if(technical)window.gtag("event","technical_document_request");
  });
})();
