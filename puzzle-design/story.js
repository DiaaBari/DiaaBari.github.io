function character(name) {
  const img = new Image();
  img.alt = "";
  img.className = "actor " + name;
  img.src = "art/" + name + ".webp";
  return img;
}
solveButton.querySelector("svg").replaceWith(character("guide"));
const tale = add(document.body, "dialog", "", "tale");
tale.setAttribute("aria-labelledby", "storyTitle");
const opening = btn(
  $("section"),
  tr("شاهد المقدّمة", "Watch prologue"),
  () => openStory(),
  "book-open",
  true,
);
opening.id = "prologue";
const frames = [
  [
    "harbor",
    "traveler",
    tr("ضوء في آخر الميناء", "The last light in the harbor"),
    tr(
      "بعد غياب طويل، عرف الرحّال بيت جدّته من ضوء النافذة. كانت تترك المصباح مشتعلًا كلّما تأخّر.",
      "After years away, the traveler recognized Grandma’s window. She always left the lamp on when he was late.",
    ),
  ],
  [
    "attic",
    "guide",
    tr("ضيف على الخريطة", "A visitor on the map"),
    tr(
      "حطّ هدهد على طرف الخريطة. كان يلبس وشاحًا من القماش نفسه الذي خاطت منه جدّته حقيبته.",
      "A hoopoe landed on the map. Its scarf was cut from the same cloth Grandma had used to make his satchel.",
    ),
  ],
  [
    "ritual",
    "portrait",
    tr("فنجانان كلّ مساء", "Two cups every evening"),
    tr(
      "تذكّر صوتها وهي تصبّ القهوة. «حتى لو سافرت آخر الدّنيا، فنجانك هون».",
      "He remembered her voice as she poured the coffee. “Even if you travel to the ends of the earth, your cup will be here.”",
    ),
  ],
  [
    "attic",
    "flight",
    tr("أين المفتاح؟", "Where is the key?"),
    tr(
      "نقر الهدهد الخريطة بمنقاره. لمع شيء تحت البوصلة…",
      "The hoopoe tapped the map with its beak. Something glinted under the compass…",
    ),
  ],
];
let frameIndex = 0;
function renderFrame(i) {
  frameIndex = i;
  const [bg, who, title, line] = frames[i];
  tale.replaceChildren();
  const scene = add(tale, "div", "", "illustration");
  scene.style.backgroundImage =
    "url(" + (bg === "attic" ? "" : "art/") + bg + ".webp)";
  scene.append(character(who));
  if (i === 0) motion.play(scene, "walk", 2);
  if (i === 1) motion.play(scene, "wave");
  if (i === 3) motion.play(scene, "fly", 3);
  const content = add(tale, "div", "", "story-copy");
  content.setAttribute("aria-live", "polite");
  add(
    content,
    "div",
    tr("قبل الرحلة", "Prologue") +
      "   ✦   " +
      String.fromCharCode(8294) +
      (i + 1) +
      " / " +
      frames.length +
      String.fromCharCode(8297),
    "eyebrow",
  );
  add(content, "h2", title).id = "storyTitle";
  add(content, "p", line);
  const controls = add(content, "div", "", "story-actions");
  if (i)
    btn(
      controls,
      tr("السابق", "Previous"),
      () => renderFrame(i - 1),
      english ? "chevron-left" : "chevron-right",
    );
  const next = btn(
    controls,
    i === 3
      ? saved
        ? tr("تابع الرحلة", "Continue")
        : tr("ابدأ الرحلة", "Begin")
      : tr("التالي", "Next"),
    () => {
      if (i < 3) return renderFrame(i + 1);
      tale.close();
      show(saved || 1);
    },
  );
  next.classList.add("next");
  btn(tale, tr("تخطّي", "Skip"), () => tale.close()).classList.add("skip");
  if (tale.open) next.focus({ preventScroll: true });
}
function openStory() {
  renderFrame(0);
  if (!tale.open) tale.showModal();
}
tale.onclose = () => {
  if (location.hash === "#story")
    history.replaceState(null, "", location.pathname + location.search);
};
tale.onkeydown = (e) => {
  if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
    const delta = (e.key === "ArrowLeft") !== english ? 1 : -1;
    if (frames[frameIndex + delta]) renderFrame(frameIndex + delta);
  }
};
if (location.hash === "#story") openStory();
window.addEventListener("hashchange", () => {
  if (location.hash === "#story") openStory();
});
let waveEnd,
  reminderTimer,
  reminded = false;
function resetReminder(n) {
  reminded = false;
  scheduleReminder(n);
}
function scheduleReminder(n) {
  clearTimeout(reminderTimer);
  clearTimeout(waveEnd);
  hintBtn.querySelector("img")?.remove();
  hintBtn.querySelector(".motion")?.remove();
  if (!wave.checked || reminded || n < 1 || n > 6 || hintBtn.disabled) return;
  reminderTimer = setTimeout(() => {
    if (
      step !== n ||
      saved > n ||
      document.hidden ||
      $("dialog[open]") ||
      !wave.checked
    )
      return;
    reminded = true;
    hintBtn.append(character("flight"));
    motion.play(hintBtn, "wave");
    waveEnd = setTimeout(() => hintBtn.querySelector("img")?.remove(), 1300);
  }, 90000);
}
for (const event of ["pointerdown", "keydown", "visibilitychange"]) {
  document.addEventListener(event, () => scheduleReminder(step));
}
wave.addEventListener("change", () => scheduleReminder(step));
