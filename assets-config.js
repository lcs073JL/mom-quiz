// Set these paths when the approved artwork arrives, e.g. "assets/question-1.png".
// Leave null entries to use the geometric placeholders.
window.workrightAssets = {
  landing: null,
  questions: Array.from({ length: 10 }, (_, i) => `assets/questions/question-${i + 1}.png`),
  archetypes: Array(4).fill(null)
};
