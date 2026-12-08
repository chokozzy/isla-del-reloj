"use strict";

const byId = (id) => document.getElementById(id);
const shuffled = (items) => {
  const result = [...items];
  for (let index = result.length - 1; index > 0; index--) {
    const other = Math.floor(Math.random() * (index + 1));
    [result[index], result[other]] = [result[other], result[index]];
  }
  return result;
};

const hours = ["", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve"];
const minutes = { 5: "five", 10: "ten", 15: "quarter", 20: "twenty", 25: "twenty-five", 30: "half" };
const nextHour = (hour) => hour % 12 + 1;
const digits = (hour, minute) => `${hour}:${String(minute).padStart(2, "0")}`;
const words = (hour, minute) => {
  if (minute === 0) return `${hours[hour]} o'clock`;
  if (minute <= 30) return `${minutes[minute]} past ${hours[hour]}`;
  return `${minutes[60 - minute]} to ${hours[nextHour(hour)]}`;
};
const timeHint = (minute) => {
  if (minute === 0) return "Para una hora en punto, pon o’clock después del número.";
  if (minute === 30) return "Para y media, usa half past y la hora que ya pasó.";
  if (minute < 30) return "Usa past para contar los minutos desde la hora que pasó. Quince minutos son a quarter.";
  return "Cuenta cuántos minutos faltan y usa to con la hora siguiente. Quince minutos son a quarter.";
};

const subjects = [
  ["I", "am", "read the map"],
  ["She", "is", "visit the lighthouse"],
  ["They", "are", "find a cave"],
  ["He", "is", "study English"],
  ["We", "are", "sail to the island"],
  ["You", "are", "open the chest"],
  ["It", "is", "rain tonight"],
  ["We", "are", "play football"],
  ["She", "is", "draw a map"],
  ["He", "is", "look for shells"],
  ["They", "are", "cook dinner"],
  ["I", "am", "buy a compass"]
];
const beHint = "I lleva am. He, she e it llevan is. You, we y they llevan are.";
const verbs = [
  ["I am going to ___ for my English exam.", "study", ["visit", "buy"], "Cuando te preparas para un examen, estudias."],
  ["They are going to ___ to another island.", "travel", ["buy", "play"], "Piensa en viajar de un lugar a otro."],
  ["She is going to ___ a new compass at the market.", "buy", ["travel", "study"], "En el mercado, te toca comprar la brújula."],
  ["We are going to ___ basketball on the beach.", "play", ["buy", "visit"], "En inglés usamos play con los deportes de equipo."],
  ["He is going to ___ his cousins at their house.", "visit", ["travel", "play"], "Piensa en ir a ver a sus primos."],
  ["I am going to ___ a sandwich for lunch.", "eat", ["travel", "visit"], "El sándwich es algo que puedes comer."]
];
const choiceQuestion = (title, prompt, answer, distractors, hint) =>
  ({ title, prompt, answer, options: [answer, ...distractors], hint });
const writtenQuestion = (title, prompt, answer, hint, extra = {}) =>
  ({ title, prompt, answer, hint, ...extra });

const clockTimes = [[7, 0], [9, 15], [2, 30], [5, 45], [11, 10], [4, 0], [8, 30],
  [6, 15], [9, 45], [3, 20], [12, 45], [6, 50], [1, 20], [12, 15]];
const timeWords = clockTimes.map(([hour, minute]) => writtenQuestion(
  "Escribe la hora en inglés",
  "What time is it?",
  `It's ${words(hour, minute)}.`,
  timeHint(minute),
  { timeWords: true, clock: [hour, minute] }
));
const timeNumbers = clockTimes.map(([hour, minute]) => writtenQuestion(
  "Escribe la hora con números",
  `It's ${words(hour, minute)}.`, digits(hour, minute),
  `${timeHint(minute)} Escribe tu respuesta como 3:05.`, { number: true }
));
const timeChoices = clockTimes.map(([hour, minute]) => {
  const otherPhrases = [words(hour, 0), words(hour, 15), words(hour, 30), words(hour, 45),
    words(nextHour(hour), minute)].filter((phrase) => phrase !== words(hour, minute));
  return choiceQuestion("Elige cómo se dice la hora", digits(hour, minute),
    words(hour, minute), otherPhrases.slice(0, 2), timeHint(minute));
});
const timeBlanks = [
  [5, 0, "It's five ___.", "o'clock"],
  [7, 15, "It's ___ past seven.", "quarter"],
  [9, 30, "It's half ___ nine.", "past"],
  [10, 45, "It's quarter ___ eleven.", "to"],
  [4, 20, "It's twenty ___ four.", "past"],
  [2, 30, "It's ___ past two.", "half"],
  [12, 45, "It's ___ to one.", "quarter"],
  [8, 50, "It's ten ___ nine.", "to"]
].map(([hour, minute, prompt, answer]) => choiceQuestion(
  "Completa la expresión de la hora",
  `${prompt}   (${digits(hour, minute)})`, answer,
  ["past", "to", "o'clock", "quarter", "half"].filter((word) => word !== answer), timeHint(minute)
));

const planQuestions = subjects.map(([subject, be, action]) => {
  const lowercaseSubject = subject === "I" ? "I" : subject.toLowerCase();
  const wordsToOrder = shuffled([lowercaseSubject, be, "going", "to", ...action.split(" ")]);
  return writtenQuestion("Ordena las palabras y escribe la pregunta",
    `${wordsToOrder.join(" / ")} / ?`, `${be} ${lowercaseSubject} going to ${action}?`,
    "Empieza con am, is o are. Después pon la persona, going to y la acción.");
});

const stages = [
  {
    topic: "Planes y predicciones", place: "Bahía de los Planes",
    banks: [
      subjects.map(([subject, be, action]) => choiceQuestion("Completa con am, is o are",
        `${subject} ___ going to ${action}.`, be, ["am", "is", "are"].filter((word) => word !== be), beHint)),
      verbs.map(([prompt, answer, other, hint]) => choiceQuestion("Elige el verbo que completa la frase",
        prompt, answer, other, hint)),
      subjects.map(([subject, be, action]) => writtenQuestion("Escribe la frase en negativo",
        `${subject} ${be} going to ${action}.`, `${subject} ${be} not going to ${action}.`,
        "Coloca not entre am, is o are y going to.")),
      planQuestions
    ]
  },
  { topic: "La hora", place: "Faro de las Mareas", banks: [timeWords, timeNumbers, timeChoices, timeBlanks] },
  {
    topic: "Reto final", place: "Cueva del Tesoro",
    banks: [
      subjects.map(([subject, be, action], index) => {
        const [hour, minute] = clockTimes[index];
        return writtenQuestion("Escribe el plan completo con la hora en palabras",
          `${subject} / ${action} / ${digits(hour, minute)}`,
          `${subject} ${be} going to ${action} at ${words(hour, minute)}.`,
          `Arma el plan con ${be} going to y agrega at antes de la hora. ${timeHint(minute)}`);
      })
    ]
  }
];
const treasures = [
  ["🧭", "La brújula de coral"],
  ["🐚", "La caracola de las mil mareas"],
  ["💎", "La esmeralda del faro"],
  ["🪙", "El doblón de la luna"],
  ["🗝️", "La llave del arrecife"],
  ["🔮", "La perla de la tormenta"]
];

function normalize(value) {
  return value.toLowerCase().replace(/[’‘`]/g, "'")
    .replace(/\b(i|you|he|she|it|we|they|that)'(m|re|s)\b/g, (_, subject, ending) =>
      `${subject} ${{ m: "am", re: "are", s: "is" }[ending]}`)
    .replace(/\b(is|are)n't\b/g, "$1 not")
    .replace(/\bo\s*'?\s*clock\b/g, "oclock")
    .replace(/\ba\s+quarter\b/g, "quarter")
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/[-\s]+/g, " ").trim();
}

function matches(question, answer) {
  if (question.number) {
    const match = /^(\d{1,2})\s*[:.]\s*(\d{2})$/.exec(answer.trim());
    return !!match && digits(Number(match[1]), Number(match[2])) === question.answer;
  }
  const actual = normalize(answer);
  const expected = normalize(question.answer);
  if (question.timeWords) return actual.replace(/^it is /, "") === expected.replace(/^it is /, "");
  return actual === expected;
}

let expedition = [];
let treasure;
let previousTreasure;
let previousAnswers = [];
let position = 0;
let wrongTries = 0;
let hintUsed = false;
let resolved = false;
let log = [];

function startExpedition() {
  const banks = stages.flatMap((area) => area.banks.map((bank) => ({ area, bank })));
  expedition = banks.map(({ area, bank }, index) => {
    const alternatives = bank.filter((question) => question !== previousAnswers[index]);
    const pool = alternatives.length ? alternatives : bank;
    return { area, question: shuffled(pool)[0] };
  });
  previousAnswers = expedition.map(({ question }) => question);
  treasure = shuffled(treasures.filter((item) => item !== previousTreasure))[0];
  previousTreasure = treasure;
  position = 0;
  log = [];
  byId("welcome").hidden = true;
  byId("finish").hidden = true;
  byId("game").hidden = false;
  renderQuestion();
}

function renderQuestion() {
  const { area, question } = expedition[position];
  wrongTries = 0;
  hintUsed = false;
  resolved = false;
  byId("stage").textContent = area.topic;
  byId("place").textContent = area.place;
  byId("count").textContent = `Pista ${position + 1} de ${expedition.length}`;
  byId("route").replaceChildren(...expedition.map((_, index) => {
    const step = document.createElement("li");
    step.setAttribute("aria-label", `Pista ${index + 1}`);
    if (index < position) step.className = "done";
    if (index === position) step.setAttribute("aria-current", "step");
    return step;
  }));
  byId("question-title").textContent = question.title;
  byId("challenge").textContent = question.prompt;
  byId("clock").hidden = !question.clock;
  if (question.clock) renderClock(question.clock);

  byId("answer-form").reset();
  byId("answer").readOnly = false;
  byId("answer").removeAttribute("aria-invalid");
  byId("check").disabled = false;
  byId("entry").hidden = !!question.options;
  byId("choices").replaceChildren(...shuffled(question.options || []).map((option) => {
    const button = document.createElement("button");
    button.type = "button";
    button.lang = "en";
    button.className = "choice";
    button.textContent = option;
    button.addEventListener("click", () => submit(option, button));
    return button;
  }));
  byId("hint").hidden = true;
  byId("hint").textContent = question.hint;
  byId("hint-button").hidden = false;
  byId("hint-button").textContent = "Ver ayuda";
  byId("hint-button").setAttribute("aria-expanded", "false");
  byId("show-answer").hidden = true;
  byId("next").hidden = true;
  byId("feedback").replaceChildren();
  byId("question-title").focus();
}

function renderClock([hour, minute]) {
  byId("clock").setAttribute("aria-label",
    `Reloj de agujas. La larga apunta al ${minute === 0 ? 12 : minute / 5}. La corta ${minute === 0 ? "apunta al " + hour : `está entre el ${hour} y el ${nextHour(hour)}`}.`);
  byId("hour-hand").style.transform = `translateX(-50%) rotate(${hour * 30 + minute / 2}deg)`;
  byId("minute-hand").style.transform = `translateX(-50%) rotate(${minute * 6}deg)`;
}

function setFeedback(message, style, example) {
  const paragraph = document.createElement("p");
  paragraph.className = style;
  paragraph.textContent = message;
  if (example) {
    const answer = document.createElement("strong");
    answer.lang = "en";
    answer.textContent = example;
    paragraph.append(" ", answer);
  }
  byId("feedback").replaceChildren(paragraph);
}

function submit(value, button) {
  if (resolved) return;
  const { question } = expedition[position];
  if (!value.trim()) {
    setFeedback("Escribe una respuesta para comprobarla.", "retry");
    byId("answer").focus();
    return;
  }
  if (matches(question, value)) {
    complete(false);
    return;
  }
  wrongTries++;
  if (button) {
    button.classList.add("wrong");
    button.disabled = true;
  } else {
    byId("answer").setAttribute("aria-invalid", "true");
    byId("answer").focus();
    byId("answer").select();
  }
  byId("show-answer").hidden = false;
  setFeedback("Todavía no. Puedes volver a intentar o pedir ayuda.", "retry");
  if (button) byId("hint-button").focus();
}

function complete(revealed) {
  if (resolved) return;
  resolved = true;
  const { question } = expedition[position];
  const firstTry = !revealed && !hintUsed && wrongTries === 0;
  log.push({ question, revealed, firstTry });
  for (const button of byId("choices").children) {
    button.disabled = true;
    if (button.textContent === question.answer) button.classList.add("correct");
  }
  byId("answer").readOnly = true;
  byId("answer").removeAttribute("aria-invalid");
  byId("check").disabled = true;
  byId("hint-button").hidden = true;
  byId("show-answer").hidden = true;
  byId("next").hidden = false;
  byId("next").textContent = position === expedition.length - 1 ? "Abrir el cofre" : "Siguiente pista →";
  setFeedback(revealed ? "Así se resuelve." : "¡Pista resuelta!", "success", question.answer);
  byId("next").focus();
}

function finish() {
  const solved = log.filter(({ revealed }) => !revealed).length;
  const first = log.filter(({ firstTry }) => firstTry).length;
  byId("game").hidden = true;
  byId("finish").hidden = false;
  byId("treasure-icon").textContent = treasure[0];
  byId("finish-title").textContent = treasure[1];
  byId("score").textContent = `Resolviste ${solved} de ${expedition.length} pistas. ${first} al primer intento sin abrir la ayuda de la pista.`;
  byId("review").open = false;
  byId("review-list").replaceChildren(...log.map(({ question, revealed, firstTry }) => {
    const entry = document.createElement("li");
    const prompt = document.createElement("span");
    prompt.lang = "en";
    prompt.textContent = question.prompt;
    const answer = document.createElement("strong");
    answer.lang = "en";
    answer.textContent = question.answer;
    const result = revealed ? "Respuesta revelada" : firstTry ? "Al primer intento" : "Resuelta";
    entry.append(result, " · ", prompt, document.createElement("br"), answer);
    return entry;
  }));
  byId("finish-title").focus();
}

byId("start").addEventListener("click", startExpedition);
byId("replay").addEventListener("click", startExpedition);
byId("guide-open").addEventListener("click", () => byId("guide").showModal());
byId("answer-form").addEventListener("submit", (event) => {
  event.preventDefault();
  if (!byId("entry").hidden) submit(byId("answer").value);
});
byId("answer").addEventListener("input", () => byId("answer").removeAttribute("aria-invalid"));
byId("hint-button").addEventListener("click", () => {
  const hint = byId("hint");
  hint.hidden = !hint.hidden;
  hintUsed ||= !hint.hidden;
  byId("hint-button").textContent = hint.hidden ? "Ver ayuda" : "Ocultar ayuda";
  byId("hint-button").setAttribute("aria-expanded", String(!hint.hidden));
});
byId("show-answer").addEventListener("click", () => complete(true));
byId("next").addEventListener("click", () => {
  if (!resolved) return;
  position++;
  if (position === expedition.length) finish();
  else renderQuestion();
});
