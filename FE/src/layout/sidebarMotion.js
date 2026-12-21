// Blocks that move on their own when the sidebar opens or closes.
const CARDS = [
  ".dash-grid > *",
  ".dash-hero__copy",
  ".dash-hero__image",
  ".dash-kpi__icon",
  ".dash-links__item",
  ".table-card",
  ".stat-card",
  ".chart-card",
  ".simple-card",
  ".ds-card",
  ".settings-panel-card",
  ".profile-summary-card",
  ".api-key-card",
  ".gateway-connect-card",
]
  .map((selector) => `.dashboard-content ${selector}`)
  .join(", ");
const MAX_CARDS = 40;

let run = 0;

// Gives every card on the screen its own name, so the browser can pair the old
// and new position. Returns a function that removes the names again.
export function nameVisibleCards() {
  run += 1;
  const cards = [...document.querySelectorAll(CARDS)]
    .filter((card) => {
      const box = card.getBoundingClientRect();
      return box.width > 0 && box.bottom > 0 && box.top < window.innerHeight;
    })
    .slice(0, MAX_CARDS);

  const names = cards.map((card, index) => {
    const name = `card-${run}-${index}`;
    card.style.viewTransitionName = name;
    card.style.viewTransitionClass = card.tagName === "IMG" ? "picture" : "card";
    return name;
  });

  return () => {
    cards.forEach((card, index) => {
      // A newer move may have renamed this card already.
      if (card.style.viewTransitionName !== names[index]) return;
      card.style.viewTransitionName = "";
      card.style.viewTransitionClass = "";
    });
  };
}
