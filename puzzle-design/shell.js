const main = $("main"),
  sheet = $("#sheet"),
  page = $("#page");
function icon(name) {
  const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  svg.setAttribute("class", "glyph");
  svg.setAttribute("aria-hidden", "true");
  svg.innerHTML = '<use href="icons.svg#' + name + '"/>';
  return svg;
}
function btn(parent, label, fn, name, caption = false) {
  const el = add(parent, "button", !name || caption ? label : "", "choice");
  if (name) el.prepend(icon(name));
  el.ariaLabel = el.title = label;
  el.onclick = fn;
  return el;
}
function panel(title, style = "") {
  $("#heading").textContent = title;
  page.replaceChildren();
  page.className = style;
  if (!sheet.open) sheet.showModal();
  page.scrollTop = 0;
  $("#sheet .close").focus();
}
$("#sheet .close").ariaLabel = tr("إغلاق", "Close");
$("#sheet .close").onclick = () => sheet.close();
function enter(n) {
  sheet.close();
  show(n);
}
function waitForArt() {
  $("#splash")?.remove();
}
const art = new Image();
art.src = "attic.webp";
art.decode().then(waitForArt, waitForArt);
setTimeout(waitForArt, 3500);
const home = add(main, "nav", "", "dock");
const tools = add(main, "nav", "", "tools");
const bag = add(main, "div", "", "bag");
const toast = add(main, "div", "", "toast");
toast.setAttribute("role", "status");
let toastTime;
function notify(text) {
  toast.textContent = text;
  clearTimeout(toastTime);
  toastTime = setTimeout(() => (toast.textContent = ""), 2300);
}
const mapTitle = tr("الخريطة", "Map"),
  albumTitle = tr("دفتر الرحلات", "Journal"),
  decorTitle = tr("الزينة", "Decor"),
  shopTitle = tr("المتجر", "Shop");
btn(home, mapTitle, route, "map", true);
btn(home, albumTitle, () => album(0), "book-open", true);
btn(home, decorTitle, decorate, "palette", true);
btn(home, shopTitle, shop, "shopping-bag");
btn(home, tr("مكافأة اليوم", "Daily reward"), reward, "gift");
btn(home, tr("طريقة اللعب", "How to play"), tutorial, "circle-help");
const hintBtn = btn(tools, tr("تلميح", "Hint"), hint, "lightbulb");
const journal = btn(
  tools,
  tr("الدفتر", "Notes"),
  () => notes(step - 1),
  "notebook-pen",
);
const reset = btn(
  tools,
  tr("إعادة اللغز", "Restart puzzle"),
  () => show(step),
  "rotate-ccw",
);
const undo = btn(tools, tr("تراجع", "Undo"), undoMove, "undo-2");
btn(tools, $("#settings").ariaLabel, () => prefs.showModal(), "settings");
btn(tools, back.textContent, () => show(0), "arrow-right");
const moves = [];
function recordMove() {
  clearHand();
  lastHand = null;
  moves.push([
    index,
    copy.textContent,
    Array.from(digits.children, (b) => Number(b.textContent)),
  ]);
  undo.disabled = false;
}
function undoMove() {
  if (!moves.length) return;
  clearHand();
  lastHand = null;
  const [position, text, nums] = moves.pop();
  index = position;
  copy.textContent = text;
  if (step === 4) digits.restore(nums);
  if ($(".hint")) highlight();
  undo.disabled = !moves.length;
}
const finds = [
  "key-round",
  "clock",
  "book-text",
  "compass",
  "sailboat",
  "mail",
];
const names = [
  targets.key[0],
  targets.clock[0],
  tr("قصاصة", "Note"),
  tr("الشفرة", "Code"),
  targets.boat[0],
  tr("رسالة", "Letter"),
];
function inventory(count) {
  bag.replaceChildren();
  add(bag, "span", tr("الحقيبة", "Bag"));
  const strip = add(bag, "div", "", "strip");
  finds.slice(0, count).forEach((name, i) => {
    const item = btn(
      strip,
      names[i],
      () => {
        item.setAttribute("aria-pressed", "true");
        panel(names[i]);
        page.append(icon(name));
        add(page, "p", puzzles[i + 1][3]);
        sheet.addEventListener(
          "close",
          () => item.removeAttribute("aria-pressed"),
          { once: true },
        );
      },
      name,
    );
  });
  if (!count) add(strip, "span", tr("ابحث عن أول دليل", "Find the first clue"));
}
const solveButton = btn(
  main,
  tr("دع الطائر يحلّه", "Let the bird solve it"),
  solved,
  "feather",
  true,
);
solveButton.classList.add("solve");
let cooldown, handTimer, lastHand;
function chapterFrame(n) {
  const play = n > 0 && n < 7;
  main.classList.toggle("playing", play);
  home.hidden = !!n;
  tools.hidden = bag.hidden = !play;
  $("#settings").hidden = play;
  moves.length = 0;
  undo.disabled = true;
  reset.disabled = hintBtn.disabled = false;
  window.resetReminder?.(n);
  clearHand();
  lastHand = null;
  solveButton.hidden = !play || Number(read("hint" + n, 0)) < 5;
  journal.classList.toggle("fresh", Number(read("seen", 0)) < n);
  toast.textContent = "";
  if (play) inventory(n - 1);
  if (n === 7) rewardEnd();
}
function chapterSolved() {
  clearHand();
  solveButton.hidden = true;
  inventory(step);
  reset.disabled = hintBtn.disabled = undo.disabled = true;
  clearTimeout(cooldown);
  notify(
    [
      tr("عنصر جديد", "New item"),
      tr("ملاحظة جديدة", "New note"),
      tr("تذكار", "Keepsake"),
    ][step === 6 ? 2 : step === 3 ? 1 : 0] +
      " · " +
      names[step - 1],
  );
  if (!document.body.classList.contains("still")) {
    const flash = add(picture, "span", "✦", "flare");
    flash.onanimationend = () => flash.remove();
    motion.play(picture,"cheer");
  }
}
function clearHand() {
  clearTimeout(cooldown);
  clearTimeout(handTimer);
  hintBtn.classList.remove("waiting");
  hintBtn.disabled = false;
  $(".hand")?.remove();
}
function hint() {
  const level = Number(read("hint" + step, 0));
  save("hint" + step, level + 1);
  if (level < 2) {
    panel(tr("تلميح", "Hint"), "bubble");
    page.append(character(level ? "flight" : "guide"));
    motion.play(page,level?"point":"wave");
    add(page, "p", puzzles[step][level ? 3 : 1]);
    btn(page, tr("فهمت", "Got it"), () => sheet.close());
    if (level) highlight();
    return;
  }
  const target =
    step === 4
      ? [...digits.children].find((b, i) => b.textContent !== "231"[i]) ||
        action
      : $("#" + puzzles[step][2][index]);
  if (!target) return;
  clearHand();
  const hand = icon("pointer");
  hand.classList.add("hand");
  target.append(hand);
  target.scrollIntoView({ block: "nearest" });
  const state = [
    step,
    index,
    ...Array.from(digits.children, (b) => b.textContent),
  ].join("/");
  const repeat = state === lastHand;
  lastHand = state;
  hintBtn.disabled = true;
  hintBtn.classList.add("waiting");
  cooldown = setTimeout(clearHand, 5000);
  handTimer = setTimeout(() => {
    hand.remove();
    if (
      repeat &&
      target.isConnected &&
      state === lastHand &&
      !$("dialog[open]")
    )
      target.click();
  }, 1500);
  solveButton.hidden = level < 4;
}
function notes(i) {
  panel(
    tr("دفتر الألغاز", "Puzzle notes") + " · " + (i + 1) + " / " + step,
    "book",
  );
  save("seen", step);
  journal.classList.remove("fresh");
  const paper = add(page, "div", "", "paper");
  add(paper, "img").src = scenes[i+1];
  const leaf = add(paper, "div");
  add(leaf, "h3", puzzles[i + 1][0]);
  add(leaf, "p", puzzles[i + 1][1]);
  if (i > 0)
    btn(
      page,
      tr("السابق", "Previous"),
      () => notes(i - 1),
      "chevron-right",
      true,
    );
  if (i + 1 < step)
    btn(page, tr("التالي", "Next"), () => notes(i + 1), "chevron-left", true);
}
function badge(container, file) {
  const img = document.createElement("img");
  img.alt = "";
  img.src = "art/" + file + ".svg";
  img.className = "badge";
  container.querySelector("svg")?.remove();
  container.prepend(img);
}
function rewardEnd() {
  panel(tr("اكتمل الفصل الأول", "Chapter complete"));
  badge(page, "reward-17");
  motion.play(page,"joy");
  add(page, "h3", tr("تذكار • رسالة الجدّة", "Keepsake • Grandma’s letter"));
  add(
    page,
    "p",
    tr(
      "احتفظتَ بالرسالة في دفتر الرحلات.",
      "The letter is now in your journal.",
    ),
  );
  btn(
    page,
    tr("اقرأ الرسالة", "Read the letter"),
    () => sheet.close(),
    "mail",
    true,
  );
  btn(page, back.textContent, () => enter(0), "house", true);
}
chapterFrame(0);
const cottage = tr("بيت الجدّة", "Grandma’s house");
function route() {
  panel(mapTitle, "atlas");
  const path = add(add(page, "div", "", "scroll-map"), "div", "", "trail");
  const done = saved === 7;
  const states = [
    tr("مفتوح", "Open"),
    tr("مكتمل", "Complete"),
    tr("مقفل", "Locked"),
    tr("قريبًا", "Coming soon"),
  ];
  const stops = [done ? 1 : 0, 2, 2, 3];
  stops.forEach((state, i) => {
    const title = i ? tr("الفصل ", "Chapter ") + (i + 1) : cottage;
    const stop = btn(
      path,
      title + " · " + states[state],
      () => card(title, state),
      ["house", "check", "lock", "hourglass"][state],
      true,
    );
    stop.style.top = [45, 12, 40, 15][i] + "%";
    stop.style.right = i * 24 + 1 + "%";
    if (i === 0) {stop.classList.add("current");stop.querySelector("svg").replaceWith(character("portrait"));}
  });
  btn(
    page,
    tr("رحلة خاصة · قريبًا", "Special trip · Coming soon"),
    () => card(tr("رحلة خاصة", "Special trip"), 3),
    "star",
    true,
  );
  btn(
    page,
    tr("تنزيلات تجريبية", "Download preview"),
    downloadPreview,
    "download",
    true,
  );
}
function card(title, state) {
  panel(title, "chapter");
  if (state < 2) {
    add(page, "img").src = "art/harbor.webp";
    add(
      page,
      "p",
      tr("المراحل المكتملة", "Stages completed") +
        " · " +
        Math.max(0, saved - 1) +
        " / 6",
    );
    btn(page, action.textContent, () => enter(saved || 1), "house", true);
  } else {
    page.append(icon(state === 2 ? "lock" : "hourglass"));
    add(
      page,
      "p",
      state === 2
        ? tr(
            "أكمل الفصل السابق. هذا الفصل غير متاح في المعاينة.",
            "Finish the previous chapter. Unavailable in this preview.",
          )
        : tr("تُفتح الرحلة في إصدار لاحق.", "Available in a future release."),
    );
  }
  btn(page, mapTitle, route, "map", true);
}
function downloadPreview() {
  panel(tr("محاكاة التنزيل", "Download simulation"));
  add(page, "p", tr("حجم تجريبي · 12 م.ب", "Sample size · 12 MB"));
  const meter = add(page, "progress");
  meter.max = 100;
  meter.value = 0;
  const label = add(page, "p");
  const cancel = btn(page, tr("إلغاء", "Cancel"), () => finish(false));
  const timer = setInterval(() => {
    if (!sheet.open || !page.contains(meter)) return clearInterval(timer);
    meter.value += 4;
    label.textContent = meter.value + "%";
    if (meter.value === 100) finish(true);
  }, 160);
  function finish(ok) {
    clearInterval(timer);
    cancel.remove();
    label.textContent = ok
      ? tr("اكتملت المعاينة", "Preview complete")
      : tr("أُلغي التنزيل", "Download canceled");
    btn(
      page,
      tr("إعادة المحاولة", "Retry"),
      downloadPreview,
      "refresh-cw",
      true,
    );
  }
}
function album(n) {
  panel(albumTitle, "chapter");
  if (!n) {
    const cover = btn(
      page,
      tr("افتح الدفتر", "Open journal"),
      () => album(1),
      "book-open",
      true,
    );
    cover.classList.add("cover");
    return;
  }
  add(page, "img").src = "art/harbor.webp";
  add(page, "h3", cottage);
  add(
    page,
    "p",
    saved === 7
      ? tr("رسالة الجدّة • اكتمل الفصل", "Grandma’s letter • Complete")
      : tr(
          "ما زالت الرسالة داخل الصندوق.",
          "The letter is still in the chest.",
        ),
  );
  const shelf = add(page, "div", "", "shelf");
  for (let i = 0; i < 20; i++) {
    const place = add(shelf, "span");
    if (!i && saved === 7) place.append(icon("mail"));
  }
  btn(page, tr("الغلاف", "Cover"), () => album(0), "book-open", true);
  if (saved === 7)
    btn(page, tr("اقرأ الرسالة", "Read letter"), () => enter(7), "mail", true);
}
const pieces = [
  [11, "carpet", "سجادة صوف", "Wool rug"],
  [9, "lamp-ceiling", "مصباح نحاسي", "Brass lamp"],
  [8, "sprout", "نبتة", "Plant"],
  [1, "map", "خريطة قديمة", "Antique map"],
  [7, "compass", "بوصلة", "Compass"],
  [4, "lamp", "فانوس", "Lantern"],
  [3, "telescope", "منظار", "Telescope"],
  [10, "briefcase", "صندوق سفر", "Trunk"],
  [5, "pillow", "وسادة", "Cushion"],
  [6, "curtains", "ستارة", "Curtain"],
  [2, "umbrella", "مظلة", "Umbrella"],
  [12, "armchair", "كرسي قش", "Wicker chair"],
  [9, "flag", "أعلام ورقية", "Bunting"],
  [4, "coffee", "إبريق الشاي", "Teapot"],
  [11, "carpet", "سجادة منسوجة", "Woven rug"],
  [12, "sofa", "مقعد أرضي", "Floor seat"],
  [7, "globe", "كرة أرضية", "Globe"],
];
const placed = new Set(
  read("decor", "").split(",").filter(Boolean).map(Number),
);
function decorate() {
  panel(decorTitle, "decor");
  const room = add(page, "div", "", "slots");
  for (let slot = 1; slot <= 12; slot++) {
    const pos = add(room, "span", String(slot).padStart(2, "0"));
    const i = pieces.findIndex(([s], i) => s === slot && placed.has(i));
    if (i >= 0) pos.replaceChildren(icon(pieces[i][1]));
  }
  const grid = add(page, "div", "", "tiles");
  pieces.forEach(([slot, img, ar, en], i) => {
    const source =
      i < 3
        ? placed.has(i)
          ? tr("موضوعة", "Placed")
          : tr("مملوكة", "Owned")
        : i < 13
          ? tr("إعلان", "Ad")
          : i < 16
            ? tr("ركن الشاي", "Tea corner")
            : tr("الداعم", "Supporter");
    const item = btn(
      grid,
      tr(ar, en),
      () => {
        if (i >= 3)
          return message(
            tr(ar, en),
            tr("مصدر القطعة • ", "Unlock via • ") + source,
          );
        if (placed.has(i)) placed.delete(i);
        else placed.add(i);
        save("decor", [...placed].join(","));
        furnish();
        decorate();
        gridPosition(i);
      },
      img,
      true,
    );
    badge(item, "reward-" + i);
    add(item, "span", (i >= 3 ? "🔒 " : "") + source + " · " + slot);
    if (placed.has(i)) item.setAttribute("aria-pressed", "true");
  });
}
function gridPosition(i) {
  $(".tiles").children[i].scrollIntoView({ block: "nearest" });
}
const layer = add(main, "div", "", "furniture");
function furnish() {
  layer.replaceChildren();
  for (const i of placed) {
    if (!pieces[i]) continue;
    const glyph = icon(pieces[i][1]);
    glyph.classList.add("piece" + i);
    layer.append(glyph);
  }
}
furnish();
function reward() {
  const id = 3 + (Math.floor(Date.now() / 86400000) % 10);
  const [, , ar, en] = pieces[id];
  panel(tr("مكافأة اليوم", "Daily reward"));
  badge(page, "reward-" + id);
  add(page, "h3", tr(ar, en));
  add(
    page,
    "p",
    tr("معاينة فقط • الإعلانات غير متصلة.", "Preview only • Ads are offline."),
  );
  btn(page, decorTitle, decorate, "palette", true);
}
function shop() {
  panel(shopTitle, "shop");
  const grid = add(page, "div", "", "tiles");
  for (const [img, ar, en] of [
    ["map", "الموسم الأول", "Season one"],
    ["shield-check", "إزالة الإعلانات", "Remove ads"],
    ["coffee", "ركن الشاي", "Tea corner"],
    ["globe", "حزمة الداعم", "Supporter pack"],
  ]) {
    const title = tr(ar, en);
    const product = btn(
      grid,
      title,
      () =>
        message(
          title,
          tr(
            "معاينة فقط. لا يمكن الشراء هنا.",
            "Demo only. Purchases are unavailable.",
          ),
        ),
      img,
      true,
    );
    badge(product, "product-" + (grid.children.length - 1));
  }
  btn(
    page,
    tr("استعادة المشتريات", "Restore purchases"),
    () => message(shopTitle, tr("المتجر غير متصل.", "Store offline.")),
    "refresh-cw",
    true,
  );
}
function tutorial() {
  panel(tr("طريقة اللعب", "How to play"));
  const hand = icon("pointer");
  page.append(hand);
  add(
    page,
    "p",
    tr(
      "ابدأ من الخريطة أو اضغط على زر الفصل. المس الأشياء التي تصفها الألغاز. افتح الدفتر لتراجع الأدلة.",
      "Choose a chapter on the map or use the chapter button. Tap objects matching each riddle. Review clues in your notebook.",
    ),
  );
  btn(page, mapTitle, route, "map", true);
}
