import { sample } from './sample.js';
import { get, items } from './themes.js';

const storageKey = 'cv-paper.draft.v1';
const colorPattern = /^#[\da-f]{6}$/i;
const photoPattern = /^data:image\/jpeg;base64,[a-z\d+/]+=*$/i;

export function loadDraft() {
  let saved;
  try {
    saved = JSON.parse(localStorage.getItem(storageKey));
  } catch {
    // Storage can be disabled or contain an invalid draft.
  }

  const palette = {};
  for (const { id } of items) {
    const color = saved?.palette?.[id];
    if (typeof color === 'string' && colorPattern.test(color)) palette[id] = color;
  }

  const photo = saved?.photo;
  return {
    value: typeof saved?.value === 'string' ? saved.value : sample,
    theme: get(saved?.theme).id,
    fit: saved?.fit !== false,
    palette,
    photo: typeof photo === 'string' && photo.length < 900000 && photoPattern.test(photo) ? photo : '',
  };
}

export function saveDraft(draft) {
  localStorage.setItem(storageKey, JSON.stringify(draft));
}
