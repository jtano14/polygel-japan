(() => {
  const card = document.querySelector(".contact-card");
  if (!card) return;
  const form = card.querySelector("#contact-form");
  const front = form.closest(".contact-form-panel");
  const confirmation = card.querySelector(".contact-confirmation");
  const heading = confirmation.querySelector("h2");
  const returnButton = confirmation.querySelector("button");

  const submit = form.querySelector('button[type="submit"]');
  const status = form.querySelector("#contact-status");
  if (!submit || !status) return;
  const ja = document.documentElement.lang === "ja";
  let sending = false;
  form.addEventListener("submit", async event => {
    event.preventDefault();
    if (sending || !form.reportValidity()) return;
    sending = true;
    submit.disabled = true;
    submit.textContent = ja ? "送信中…" : "Sending…";
    status.hidden = false;
    status.textContent = ja ? "お問い合わせを送信しています…" : "Sending your inquiry…";
    try {
      const data = new FormData(form);
      const referrer = document.referrer;
      if (data.get("inquiry_source") === "Website contact section" && referrer) {
        const from = new URL(referrer);
        if (from.origin === location.origin && /\/(?:index\.html)?$/.test(from.pathname)) {
          data.set("inquiry_source", "Homepage");
        }
      }
      const response = await fetch(form.action, {
        method: "POST", body: data, headers: { Accept: "application/json" }
      });
      const result = await response.json();
      if (!response.ok || result.ok !== true) throw new Error("Submission not confirmed");
      status.hidden = true;
      status.textContent = "";
      try { sessionStorage.removeItem("polygel-japan-document-requests"); } catch (_) {}
      form.dispatchEvent(new Event("inquiry:sent"));
    } catch (_) {
      status.textContent = ja ? "送信を確認できませんでした。再度お試しいただくか、info@polygel.co.jpへご連絡ください。" : "Your inquiry could not be confirmed. Please try again or email info@polygel.co.jp.";
    } finally {
      sending = false;
      submit.disabled = false;
      submit.textContent = ja ? "送信する" : "Send Inquiry";
    }
  });

  // Reveal confirmation only after Formspree confirms success.
  form.addEventListener("inquiry:sent", () => {
    if (!confirmation.hidden) return;
    front.classList.remove("contact-card-reveal");
    front.inert = true;
    confirmation.hidden = false;
    confirmation.classList.add("contact-card-reveal");
    heading.focus({preventScroll:true});
  });

  returnButton.addEventListener("click", () => {
    form.reset();
    confirmation.classList.remove("contact-card-reveal");
    confirmation.hidden = true;
    front.inert = false;
    front.classList.add("contact-card-reveal");
    form.querySelector('[name="name"]').focus();
  });
})();
