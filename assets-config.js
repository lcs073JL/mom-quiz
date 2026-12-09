// Set these paths when the approved artwork arrives, e.g. "assets/question-1.png".
// Leave null entries to use the geometric placeholders.
window.workrightAssets = {
  landing: "assets/landing-page.png",
  questions: Array.from({ length: 10 }, (_, i) => `assets/questions/question-${i + 1}.png`),
  archetypes: ["assets/archetypes/detail-detective.png", "assets/archetypes/go-getter.png", "assets/archetypes/boundary-keeper.png", "assets/archetypes/office-bestie.png"]
};
