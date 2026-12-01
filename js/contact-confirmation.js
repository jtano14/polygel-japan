(() => {
  const card = document.querySelector(".contact-card");
  if (!card) return;
  const form = card.querySelector("#contact-form");
  const front = form.closest(".contact-form-panel");
  const confirmation = card.querySelector(".contact-confirmation");
  const heading = confirmation.querySelector("h2");
  const returnButton = confirmation.querySelector("button");

  // The delivery handler dispatches this event only after the server accepts the inquiry.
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
