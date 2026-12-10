"use strict";

const app = document.querySelector("#app");
const menu = document.querySelector("#share-menu");
const takeawayDialog = document.querySelector("#takeaway-dialog");
const assets = window.workrightAssets;
const symbols = ["star", "triangle", "square", "circle"];
const cardColours = ["#FFF0B8", "#FFD6C4", "#E8F1D6", "#F5DCE8"];
const resourcesUrl = "https://www.mom.gov.sg/employment-practices/employment-act/workright";
const quizUrl = new URL(location.pathname, location.href).href;
const selections = Array(quiz.questions.length).fill(null);
let answerOrders = [];
let step = 0;
let winner = 0;
let shareImagePromise;
let shareObjectUrl;

function escapeHtml(value) {
  const node = document.createElement("span");
  node.textContent = value;
  return node.innerHTML;
}

function paragraphs(copy) {
  return copy.map(p => `<p>${escapeHtml(p)}</p>`).join("");
}

function button(label, action, style = "") {
  return `<button type="button" class="button ${style}" data-action="${action}">${escapeHtml(label)}</button>`;
}

function actionRays() {
  return '<svg class="action-rays" viewBox="0 0 40 40" aria-hidden="true" focusable="false"><path d="M10 17 8 4M20 20 29 7M24 29 37 26" fill="none" stroke="currentColor" stroke-width="5" stroke-linecap="round"/></svg>';
}

function symbol(index) {
  return `<span class="symbol ${symbols[index]}" aria-hidden="true"></span>`;
}

function decorGraphic(name) {
  return `<img class="supporting-graphic decor-${name}" src="assets/decor/${name}.svg" alt="" aria-hidden="true" draggable="false">`;
}

function artwork(label, imagePath = null, kind = "", index = null) {
  return `<div class="artwork ${kind} ${imagePath ? "has-image" : ""}" aria-label="${escapeHtml(label)}" role="img">
    <span class="art-accent" aria-hidden="true"></span>
    
    <div class="art-card ${index === null ? "" : "result-card"}" style="--card:${cardColours[index] || "#f4eafa"}">
      ${imagePath
        ? `<img class="artwork-image" src="${escapeHtml(imagePath)}" alt="">`
        : `${index === null ? '<span class="symbol picture" aria-hidden="true"></span>' : symbol(index)}
          <span class="art-label">${escapeHtml(label)}</span>`}
    </div>
  </div>`;
}

function show(name, markup) {
  if (menu.open) menu.close();
  if (takeawayDialog.open) takeawayDialog.close();
  app.className = name;
  app.innerHTML = markup;
  window.scrollTo(0, 0);
  const title = app.querySelector("h1");
  title.tabIndex = -1;
  title.focus({ preventScroll: true });
  document.title = `${title.textContent} · Workright Quiz`;
}

function landing() {
  show("landing", `<h1>What’s your <span class="highlight">Workright</span><br>personality?</h1>
    ${artwork("Landing artwork", assets.landing, "hero")}
    <p class="landing-lead">Explore 10 first-job scenarios and discover your workplace personality.</p>
    ${button("Start quiz", "start")}
    <div class="landing-details">
      <p>From landing a job to learning the ropes, there’s plenty to figure out at the start of your career.</p>
      <p>Take our Workright Quiz to get the lowdown on your rights and discover what your go-to moves say about your work personality.</p>
    </div>`);
}

function startQuiz() {
  selections.fill(null);
  answerOrders = quiz.questions.map(() => [0, 1, 2, 3]);
  step = 0;
  question();
}

function takeawayCopy(text, question) {
  let html = escapeHtml(text);
  for (const link of question.takeLinks || []) {
    if (!/^https:\/\//.test(link.url)) continue;
    const label = escapeHtml(link.text);
    html = html.replace(label, `<a href="${escapeHtml(link.url)}" target="_blank" rel="noopener noreferrer">${label}</a>`);
  }
  return html;
}

function takeawayMarkup() {
  const q = quiz.questions[step];
  const [first, ...rest] = q.take;
  const panels = step === 0
    ? [0, 1, 2].map(i =>
      `<section class="takeaway-panel with-title"><h3>${escapeHtml(rest[i * 2].replace(/^\d+\)\s*/, ""))}</h3><p>${takeawayCopy(rest[i * 2 + 1], q)}</p></section>`).join("")
    : rest.map(p => `<div class="takeaway-panel"><p>${takeawayCopy(p, q)}</p></div>`).join("");
  return `<section class="takeaway-section" aria-labelledby="takeaway-title">
    <p class="eyebrow orange">WORKRIGHT TAKEAWAY ${actionRays()}</p>
    <h2 class="takeaway-title" id="takeaway-title">${takeawayCopy(first, q)}</h2>
    <div class="takeaway-panels">${panels}</div>
  </section>`;
}

function questionContext(q) {
  return q.context.split("\n\n").map(copy => {
    let html = escapeHtml(copy);
    if (q.n === 2) {
      const quote = escapeHtml("“Are you planning to get married soon?”");
      html = html.replace(quote, `<em class="interview-quote">${quote}</em>`);
    }
    return `<p>${html}</p>`;
  }).join("");
}

function question() {
  const q = quiz.questions[step];
  const answers = answerOrders[step].map(archetype => {
    const checked = selections[step] === archetype;
    return `<label class="answer" data-selected="${checked}">
      <input type="radio" name="answer" value="${archetype}" ${checked ? "checked" : ""}>
      <span class="radio" aria-hidden="true"></span><span>${escapeHtml(q.answers[archetype])}</span>
    </label>`;
  }).join("");
  show("quiz-layout", `<div class="visual-column">${artwork("Question " + (step + 1) + " artwork", assets.questions[step])}</div>
    <div class="content-column">
      <div class="progress-group"><p class="eyebrow">QUESTION ${step + 1} OF ${quiz.questions.length}</p>
        <progress value="${step + 1}" max="${quiz.questions.length}" aria-label="Question ${step + 1} of ${quiz.questions.length}"></progress></div>
      <div class="context">${questionContext(q)}</div>
      <h1 id="question-title" class="question-title">${escapeHtml(q.title)}</h1>
      <div class="answers" role="radiogroup" aria-labelledby="question-title">${answers}</div>
      <p class="sr-only" id="answer-status" role="status"></p>
      <div class="question-actions">
        <button type="button" class="takeaway-trigger" data-action="takeaway" aria-haspopup="dialog" aria-controls="takeaway-dialog">Give Me More Deets</button>
        <div class="question-navigation ${step === 0 ? "first-question" : ""}">
          ${step > 0 ? '<button type="button" class="button back-button" data-action="previous">← Back</button>' : ""}
          <button type="button" class="button" data-action="next" ${selections[step] === null ? "disabled" : ""}>${step === quiz.questions.length - 1 ? "See my result →" : "Next question →"}</button>
        </div>
      </div>
      <p class="question-help">Select an answer to continue.</p>
    </div>`);
}

function score() {
  const counts = [0, 0, 0, 0];
  selections.forEach(index => counts[index]++);
  const maximum = Math.max(...counts);
  // Preview tie-break: the latest answer among the tied archetypes.
  return selections.slice().reverse().find(index => counts[index] === maximum);
}

function miniCard(index) {
  const name = quiz.results[index].name;
  return `<figure class="mini-card ${assets.archetypes[index] ? "has-image" : ""}" style="--card:${cardColours[index]}">
    ${assets.archetypes[index]
      ? `<img class="mini-art" src="${escapeHtml(assets.archetypes[index])}" alt="">`
      : symbol(index)}
    <figcaption>${escapeHtml(name)}</figcaption>
  </figure>`;
}

function result() {
  const data = quiz.results[winner];
  show("result-layout", `<div class="visual-column">${artwork(quiz.results[winner].name + " result card", assets.resultCards[winner], "result-poster", winner)}</div>
    <div class="content-column">
      <p class="eyebrow">YOUR WORKRIGHT PERSONALITY</p>
      <h1 class="result-title">${escapeHtml(data.name)}<img class="result-heading-thumb" src="assets/decor/thumbs-up.svg" alt="" aria-hidden="true"></h1>
      <div class="profile">${paragraphs(data.body)}</div>
      <section class="duo" aria-labelledby="duo-title">
        <p class="eyebrow orange">YOUR WORKPLACE DUO</p>
        <div class="pair">${miniCard(winner)}<strong aria-hidden="true">+</strong>${miniCard(data.partner)}</div>
        <h2 class="duo-title" id="duo-title">${escapeHtml(data.duoHeading)}</h2>
        <div class="duo-copy">${paragraphs(data.duo)}</div>
      </section>
      <section class="result-cta" aria-labelledby="result-cta-title">
        <h2 id="result-cta-title">Discover your work style. Understand your rights.</h2>
        <p>Whatever your work style, understanding your employment rights and responsibilities helps you make more informed moves.</p>
        <a class="text-link resources-link" href="${resourcesUrl}" target="_blank" rel="noopener noreferrer">Click here to explore MOM’s resources on employment terms, pay, leave and more!</a>
        <p>Psst! Want to break the ice with your new colleagues? Share this quiz with them (and your friends), compare results and get the conversation going. You might even find your workplace duo!</p>
        ${button("Share my result", "share")}
      </section>
    </div>`);
}

function shareCard() {
  return `<div class="result-card-preview"><img class="share-result-poster" src="${escapeHtml(assets.resultCards[winner])}" alt="${escapeHtml(quiz.results[winner].name)} personality result card"></div>`;
}

function sharePage() {
  show("share-layout", `<div class="visual-column">${shareCard()}</div>
    <div class="content-column">
      <div class="share-heading"><h1 class="share-title">Share your result${actionRays()}</h1>
        <p class="share-intro">Send your personality card to friends or share the quiz link.</p></div>
      <div class="share-actions">
        ${button("Share result image", "share-image")}
        ${button("Share quiz link", "share-quiz", "secondary")}
        <div class="share-status" id="share-status" role="status"></div>
        <button type="button" class="text-link" data-action="retake">Retake the quiz</button>
      </div>
    </div>`);
  shareImagePromise = prepareShareImage(winner).catch(() => null);
}

function drawSymbol(ctx, index, x, y, size) {
  ctx.beginPath();
  if (index === 0) {
    for (let i = 0; i < 10; i++) {
      const radius = size * (i % 2 ? 0.23 : 0.5);
      const angle = -Math.PI / 2 + i * Math.PI / 5;
      const px = x + size / 2 + Math.cos(angle) * radius;
      const py = y + size / 2 + Math.sin(angle) * radius;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
  } else if (index === 1) {
    ctx.moveTo(x + size / 2, y);
    ctx.lineTo(x + size, y + size);
    ctx.lineTo(x, y + size);
    ctx.closePath();
  } else if (index === 2) {
    ctx.roundRect(x, y, size, size, 6);
  } else {
    ctx.arc(x + size / 2, y + size / 2, size / 2, 0, Math.PI * 2);
  }
  ctx.fillStyle = "#202020";
  ctx.fill();
}

async function prepareShareImage(index) {
  // Share the supplied complete PNG, byte for byte, without canvas recomposition.
  const response = await fetch(assets.resultCards[index]);
  if (!response.ok) throw new Error("Result card could not be loaded");
  const blob = await response.blob();
  return new File([blob], `workright-${quiz.results[index].name.toLowerCase().replaceAll(" ", "-")}.png`, { type: "image/png" });
}

function setShareStatus(message) {
  const status = document.querySelector("#share-status");
  if (status) status.textContent = message;
}

async function shareImage() {
  const currentWinner = winner;
  const file = await shareImagePromise;
  // An image can finish preparing after the user has left this screen.
  if (!document.querySelector(".share-actions") || currentWinner !== winner) return;
  if (!file) {
    setShareStatus("The image couldn’t be prepared. Please return to your result and try again.");
    return;
  }
  if (navigator.canShare?.({ files: [file] })) {
    try {
      await navigator.share({ files: [file] });
      return;
    } catch (error) {
      if (error.name === "AbortError") return;
    }
  }
  if (shareObjectUrl) URL.revokeObjectURL(shareObjectUrl);
  shareObjectUrl = URL.createObjectURL(file);
  document.querySelector("#attachment").src = shareObjectUrl;
  document.querySelector("#attachment-name").textContent = quiz.results[winner].name;
  const save = document.querySelector("#save-image");
  save.href = shareObjectUrl;
  save.download = file.name;
  menu.showModal();
}

async function copyLink() {
  if (!/^https?:/.test(quizUrl)) {
    setShareStatus("Open the quiz on a web server to copy a link friends can use.");
    return;
  }
  try {
    await navigator.clipboard.writeText(quizUrl);
    setShareStatus("Quiz link copied.");
  } catch {
    const status = document.querySelector("#share-status");
    if (!status) return;
    status.textContent = "Copy this quiz link:";
    const input = document.createElement("input");
    input.type = "text";
    input.value = quizUrl;
    input.readOnly = true;
    input.setAttribute("aria-label", "Quiz link");
    status.appendChild(input);
    input.focus();
    input.select();
  }
}

async function shareQuiz() {
  if (!/^https?:/.test(quizUrl)) {
    setShareStatus("Open the quiz on a web server to share the quiz link.");
    return;
  }
  if (navigator.share) {
    try {
      await navigator.share({
        title: "Workright Personality Quiz",
        text: "Discover your Workright personality.",
        url: quizUrl
      });
      return;
    } catch (error) {
      if (error.name === "AbortError") return;
    }
  }
  await copyLink();
}

app.addEventListener("change", event => {
  if (!event.target.matches('input[name="answer"]')) return;
  selections[step] = Number(event.target.value);
  app.querySelectorAll(".answer").forEach(label => {
    label.setAttribute("data-selected", label.querySelector("input").checked);
  });
  app.querySelector('[data-action="next"]').disabled = false;
  document.querySelector("#answer-status").textContent = "Answer selected. You can continue or view the takeaway.";
});

app.addEventListener("click", event => {
  const action = event.target.closest("[data-action]")?.dataset.action;
  switch (action) {
    case "start": startQuiz(); break;
    case "takeaway":
      document.querySelector("#takeaway-content").innerHTML = takeawayMarkup();
      document.querySelector("#takeaway-question").textContent = `Question ${step + 1} of ${quiz.questions.length}`;
      takeawayDialog.showModal();
      document.body.classList.add("modal-open");
      break;
    case "previous":
      if (step > 0) { step--; question(); }
      break;
    case "next":
      if (selections[step] === null) return;
      if (step === quiz.questions.length - 1) {
        winner = score();
        result();
      } else {
        step++;
        question();
      }
      break;
    case "share": sharePage(); break;
    case "share-image": void shareImage(); break;
    case "share-quiz": void shareQuiz(); break;
    case "retake": startQuiz(); break;
  }
});

document.querySelector(".wordmark").addEventListener("click", event => {
  event.preventDefault();
  landing();
});

window.addEventListener("pagehide", () => {
  if (shareObjectUrl) URL.revokeObjectURL(shareObjectUrl);
});

landing();

// Native dialog traps focus and restores it to the Takeaway button on close.
takeawayDialog.addEventListener("close", () => {
  document.body.classList.remove("modal-open");
});
takeawayDialog.addEventListener("click", event => {
  if (event.target !== takeawayDialog) return;
  const rect = takeawayDialog.getBoundingClientRect();
  if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) takeawayDialog.close();
});
