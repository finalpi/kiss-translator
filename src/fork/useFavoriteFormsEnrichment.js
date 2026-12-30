import { useEffect, useRef } from "react";
import { normalizeWordForms } from "../libs/favoriteWordForms";
import { logger } from "../libs/log";

export function useFavoriteFormsEnrichment({
  ready,
  isLoading,
  isFavorite,
  forms,
  favWords,
  word,
  updateWordForms,
  loading,
  pending,
  setLoading,
  notifyFavorite,
}) {
  const enrichmentAttempt = useRef(null);

  useEffect(() => {
    if (
      !ready ||
      isLoading ||
      pending.current ||
      !isFavorite ||
      !updateWordForms
    ) {
      return;
    }
    const incoming = normalizeWordForms(forms);
    const existing = normalizeWordForms(favWords[word]?.forms);
    if (!incoming.some((form) => !existing.includes(form))) return;
    const attempt = JSON.stringify([word, incoming]);
    if (enrichmentAttempt.current === attempt) return;
    enrichmentAttempt.current = attempt;
    pending.current = true;
    setLoading(true);
    void updateWordForms(word, incoming)
      .then((receipt) => {
        if (receipt.changed) notifyFavorite(word, receipt);
      })
      .catch((err) =>
        logger.child("fav-btn").info("update favorite forms", err)
      )
      .finally(() => {
        pending.current = false;
        setLoading(false);
      });
  }, [
    ready,
    isLoading,
    isFavorite,
    forms,
    favWords,
    word,
    updateWordForms,
    loading,
    pending,
    setLoading,
    notifyFavorite,
  ]);
}
