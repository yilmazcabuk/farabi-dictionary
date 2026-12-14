export const begin = (cards) => ({
  cards,
  index: 0,
  retry: [],
  revealed: false,
});
export function review(state, action) {
  const { cards, index, retry, revealed } = state;
  if (action === "again") return begin(retry.length ? retry : cards);
  if (index >= cards.length) return state;
  if (action === "show") return { ...state, revealed: true };
  if (!revealed || !["retry", "know"].includes(action)) return state;
  return {
    cards,
    index: index + 1,
    retry: action === "retry" ? [...retry, cards[index]] : retry,
    revealed: false,
  };
}
