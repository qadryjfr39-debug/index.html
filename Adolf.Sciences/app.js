(() => {
  "use strict";

  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
  const fa = (value) => Number(value || 0).toLocaleString("fa-IR");
  const escapeHtml = (value) => String(value ?? "").replace(/[&<>"']/g, (char) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  }[char]));
  const STORAGE = {
    theme: "adolf-sciences-theme-v1",
    history: "adolf-sciences-history-v1",
    favorites: "adolf-sciences-favorites-v1"
  };
  const labels = ["الف", "ب", "ج", "د"];
  const levels = ["آسان", "متوسط", "دشوار"];

  let questionBank = [];
  let activeExam = null;
  let latestResult = null;
  let latestSettings = { subject: "همه", chapter: "همه", level: "همه", count: 10, duration: 10, order: "random" };
  let bankPage = 1;
  let showFavoritesOnly = false;
  let toastTimer = null;

  const directTemplates = [
    "کدام مفهوم با توضیح زیر مطابقت دارد؟ «{definition}»",
    "توصیف علمی زیر به کدام گزینه اشاره می‌کند؟ «{definition}»",
    "اصطلاح درست برای تعریف زیر کدام است؟ «{definition}»",
    "در علوم هشتم، کدام واژه تعریف زیر را بیان می‌کند؟ «{definition}»",
    "اگر ویژگی موردنظر این باشد: «{definition}»، پاسخ کدام گزینه است؟",
    "کدام گزینه نام این پدیده یا ساختار را مشخص می‌کند؟ «{definition}»",
    "از میان گزینه‌ها، مفهوم دقیق این توضیح کدام است؟ «{definition}»",
    "یک دانش‌آموز با این تعریف روبه‌رو شده است: «{definition}». چه اصطلاحی را باید بنویسد؟",
    "در برگهٔ مرور، تعریف «{definition}» آمده است. عنوان مناسب چیست؟",
    "کدام اصطلاح با این ویژگی شناخته می‌شود: «{definition}»",
    "مقصود از توصیف علمی زیر چیست؟ «{definition}»",
    "تعریف زیر بیش از همه به کدام مفهوم مربوط است؟ «{definition}»",
    "در مبحث {chapterTitle}، این توصیف به چه چیزی مربوط می‌شود؟ «{definition}»",
    "کدام واژه، توضیح زیر را به‌درستی نام‌گذاری می‌کند؟ «{definition}»",
    "این جمله در حال معرفی کدام مفهوم علمی است؟ «{definition}»",
    "کدام گزینه بهترین عنوان برای این توضیح علمی است؟ «{definition}»",
    "برای شناسایی مفهوم توصیف‌شده، کدام گزینه را انتخاب می‌کنید؟ «{definition}»",
    "اگر بخواهیم این توضیح را با یک اصطلاح علمی بیان کنیم، چه می‌گوییم؟ «{definition}»",
    "کدام اصطلاح، معنی دقیق عبارت زیر را می‌رساند؟ «{definition}»",
    "مفهوم محوری این توصیف علمی کدام است؟ «{definition}»"
  ];
  const scenarioTemplates = [
    "در موقعیت زیر، کدام مفهوم نقش اصلی دارد؟ {scenario} پاسخ را از میان گزینه‌ها انتخاب کنید.",
    "در یک فعالیت کلاسی چنین وضعیتی پیش آمده است: {scenario} این وضعیت به کدام مفهوم مربوط است؟",
    "دانش‌آموزی در آزمایشگاه یا محیط اطراف خود این مورد را مشاهده می‌کند: {scenario} نام علمی آن چیست؟",
    "در زندگی روزمره نمونه‌ای از این موضوع دیده می‌شود: {scenario} کدام گزینه آن را بهتر نام‌گذاری می‌کند؟",
    "اگر این وضعیت را در درس علوم بررسی کنید: {scenario} باید به کدام مفهوم فکر کنید؟",
    "کدام مفهوم، وضعیت زیر را بهتر توصیف می‌کند؟ {scenario}",
    "برای نام‌گذاری علمی موقعیت زیر کدام گزینه مناسب‌تر است؟ {scenario}",
    "شرح زیر چه مفهوم علمی را نشان می‌دهد؟ {scenario}",
    "در این مثال با چه پدیده یا ساختاری روبه‌رو هستیم؟ {scenario}",
    "برای تحلیل علمی این موقعیت از کدام اصطلاح استفاده می‌شود؟ {scenario}",
    "یک نمونه از موضوع درسی چنین است: {scenario} کدام اصطلاح با آن سازگار است؟",
    "در پرسش زیر، مفهوم مورد اشاره را پیدا کنید: {scenario}"
  ];
  const reverseTemplates = [
    "کدام گزینه تعریف درست «{term}» را بیان می‌کند؟",
    "ویژگی اصلی «{term}» در کدام عبارت آمده است؟",
    "اگر منظور «{term}» باشد، کدام توصیف علمی درست است؟",
    "کدام جمله مفهوم «{term}» را به‌درستی توضیح می‌دهد؟",
    "برای تکمیل کارت آموزشی «{term}»، کدام توضیح مناسب است؟",
    "تعریف علمی «{term}» را از میان گزینه‌ها پیدا کنید.",
    "کدام عبارت با مفهوم «{term}» سازگار است؟",
    "در برگهٔ مرور فصل، تعریف دقیق «{term}» کدام است؟",
    "کدام گزینه، مشخصهٔ علمی «{term}» را درست بیان می‌کند؟",
    "برای معرفی «{term}» در یک جملهٔ علمی، کدام گزینه مناسب‌تر است؟",
    "کدام توضیح، معنای «{term}» را کامل و دقیق می‌رساند؟",
    "در یک آزمون مفهومی، کدام تعریف برای «{term}» باید انتخاب شود؟"
  ];


  const extraDirectTemplates = [
    "در کدام گزینه، تعریف علمی زیر به‌درستی نام‌گذاری شده است؟ «{definition}»",
    "این تعریف در کدام کارت مفهومی قرار می‌گیرد؟ «{definition}»"
  ];
  const extraScenarioTemplates = [
    "در یک گزارش علمی آمده است: {scenario} کدام مفهوم را باید در عنوان گزارش نوشت؟",
    "کدام اصطلاح، موقعیت مشاهده‌شده را توضیح می‌دهد؟ {scenario}",
    "برای پاسخ به پرسش «چه اتفاقی افتاده است؟» در این نمونه، کدام گزینه دقیق‌تر است؟ {scenario}",
    "در تصویر یا شرح یک آزمایش، این وضعیت دیده می‌شود: {scenario} نام علمی آن چیست؟",
    "یک گروه پژوهشی این پدیده را ثبت کرده است: {scenario} کدام مفهوم در مرکز بررسی آن قرار دارد؟",
    "کدام گزینه، ارتباط این مثال با درس علوم را درست مشخص می‌کند؟ {scenario}",
    "در یک مسئلهٔ کاربردی، چنین وضعیتی رخ می‌دهد: {scenario} کدام اصطلاح با آن ارتباط مستقیم دارد؟",
    "برای طبقه‌بندی این مشاهده در دفتر علوم، کدام عنوان مناسب است؟ {scenario}",
    "اگر قرار باشد این مشاهده را در یک واژهٔ علمی خلاصه کنیم، چه گزینه‌ای درست است؟ {scenario}",
    "کدام مفهوم در پسِ این نمونهٔ روزمره قرار دارد؟ {scenario}"
  ];
  const extraReverseTemplates = [
    "کدام گزینه برای نوشتن در واژه‌نامهٔ درس، تعریف درست «{term}» است؟",
    "در یک آزمون مفهومی، توضیح دقیق «{term}» کدام است؟",
    "کدام عبارت، مرز مفهومی «{term}» را درست نشان می‌دهد؟",
    "برای تشخیص «{term}» از مفاهیم نزدیک، کدام تعریف را انتخاب می‌کنید؟",
    "کدام جمله را می‌توان به‌عنوان توضیح کتابی «{term}» ثبت کرد؟",
    "در میان عبارت‌های زیر، کدام مورد تعریف «{term}» است؟",
    "اگر دانش‌آموزی دربارهٔ «{term}» یادداشت بردارد، کدام جمله دقیق‌تر است؟",
    "کدام توصیف، ویژگی کلیدی «{term}» را بدون اشتباه بیان می‌کند؟",
    "برای معرفی مفهوم «{term}» به هم‌کلاسی، کدام تعریف درست است؟",
    "کدام عبارت علمی با عنوان «{term}» تطابق دارد؟"
  ];

  function seededShuffle(input, seed) {
    const arr = [...input];
    let state = 2166136261;
    for (const char of String(seed)) state = Math.imul(state ^ char.charCodeAt(0), 16777619) >>> 0;
    for (let i = arr.length - 1; i > 0; i--) {
      state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
      const j = state % (i + 1);
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
  }

  function buildQuestionBank() {
    const seeds = Array.isArray(window.QUESTION_SEEDS) ? window.QUESTION_SEEDS : [];
    if (!seeds.length) throw new Error("فهرست مفاهیم علمی بارگذاری نشد.");
    const subjectPools = new Map();
    seeds.forEach((seed) => {
      const key = `${seed.subject}|${seed.chapter}`;
      if (!subjectPools.has(key)) subjectPools.set(key, []);
      subjectPools.get(key).push(seed);
    });

    const allBySubject = { "شیمی": [], "زیست‌شناسی": [] };
    const factsBySubject = {
      "شیمی": seeds.filter((item) => item.subject === "شیمی"),
      "زیست‌شناسی": seeds.filter((item) => item.subject === "زیست‌شناسی")
    };

    for (const subject of Object.keys(allBySubject)) {
      const facts = factsBySubject[subject];
      const groups = [];
      facts.forEach((fact, factIndex) => {
        const pool = subjectPools.get(`${fact.subject}|${fact.chapter}`) || facts;
        const pos = pool.indexOf(fact);
        const distractors = [3, 7, 11].map((shift) => pool[(pos + shift) % pool.length]);
        const legacyTemplateCount = directTemplates.length + scenarioTemplates.length + reverseTemplates.length;
        const extraReverseStart = legacyTemplateCount + extraDirectTemplates.length + extraScenarioTemplates.length;
        const templates = [...directTemplates, ...scenarioTemplates, ...reverseTemplates, ...extraDirectTemplates, ...extraScenarioTemplates, ...extraReverseTemplates];
        const group = templates.map((template, variantIndex) => {
          const reverse = (variantIndex >= directTemplates.length + scenarioTemplates.length && variantIndex < legacyTemplateCount) || variantIndex >= extraReverseStart;
          const prompt = template
            .replaceAll("{definition}", fact.definition)
            .replaceAll("{chapterTitle}", fact.chapterTitle)
            .replaceAll("{term}", fact.term)
            .replaceAll("{scenario}", fact.scenario);
          const rawOptions = reverse
            ? [fact, ...distractors].map((item) => item.definition)
            : [fact, ...distractors].map((item) => item.term);
          const optionList = seededShuffle(rawOptions, `${subject}-${factIndex}-${variantIndex}`);
          const correctIndex = optionList.indexOf(reverse ? fact.definition : fact.term);
          const levelStep = (factIndex + variantIndex) % 10;
          const level = levelStep < 4 ? "آسان" : levelStep < 8 ? "متوسط" : "دشوار";
          return {
            id: `${subject === "شیمی" ? "CH" : "BI"}-${String(factIndex + 1).padStart(3, "0")}-${String(variantIndex + 1).padStart(2, "0")}`,
            subject: fact.subject,
            chapter: fact.chapter,
            chapterTitle: fact.chapterTitle,
            level,
            question: prompt,
            options: optionList,
            correctIndex,
            explanation: `${fact.definition} نمونهٔ کاربردی: ${fact.scenario}`,
            concept: fact.term
          };
        });
        groups.push(group);
      });
      // Distribute exactly 4,125 question records across the subject concepts.
      const basePerConcept = Math.floor(4125 / groups.length);
      const extraConcepts = 4125 % groups.length;
      const balanced = groups.flatMap((group) => group.slice(0, basePerConcept));
      for (let i = 0; i < extraConcepts; i++) {
        if (!groups[i][basePerConcept]) throw new Error("قالب کافی برای تکمیل بانک سؤال وجود ندارد.");
        balanced.push(groups[i][basePerConcept]);
      }
      if (balanced.length !== 4125) throw new Error("تعداد سؤالات هر حوزه با مقدار هدف برابر نیست.");
      allBySubject[subject] = balanced;
    }
    const combined = [...allBySubject["شیمی"], ...allBySubject["زیست‌شناسی"]];
    if (combined.length !== 8250) throw new Error("بانک باید دقیقاً ۸۲۵۰ سؤال داشته باشد.");
    if (new Set(combined.map((question) => question.id)).size !== combined.length) throw new Error("شناسهٔ تکراری در بانک سؤال پیدا شد.");
    return seededShuffle(combined, `Adolf.Sciences|8250|${new Date().getFullYear()}`);
  }

  function showToast(message) {
    const toast = $("#toast");
    toast.textContent = message;
    toast.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove("show"), 2600);
  }

  function showView(name) {
    const target = $(`#view-${name}`);
    if (!target) return;
    $$(".view").forEach((view) => view.classList.toggle("active", view === target));
    $$(".nav-link").forEach((link) => link.classList.toggle("active", link.dataset.view === name));    const pageNames = {
      dashboard: "داشبورد", builder: "ساخت آزمون", exam: "آزمون زنده",
      results: "کارنامه", bank: "بانک سؤالات", history: "سوابق آزمون"
    };
    $("#pageLabel").textContent = pageNames[name] || "آزمایشگاه";
    $("#sidebar").classList.remove("open");
    window.scrollTo({ top: 0, behavior: "smooth" });
    if (name === "history") renderHistory();
    if (name === "bank") renderBank();
  }

  function readFavorites() {
    try { const value = JSON.parse(localStorage.getItem(STORAGE.favorites) || "[]"); return new Set(Array.isArray(value) ? value : []); }
    catch { return new Set(); }
  }
  function saveFavorites(favorites) {
    try { localStorage.setItem(STORAGE.favorites, JSON.stringify([...favorites])); }
    catch { showToast("ذخیرهٔ نشان‌شده‌ها ناموفق بود."); }
  }
  function toggleFavorite(id) {
    const favorites = readFavorites();
    if (favorites.has(id)) { favorites.delete(id); saveFavorites(favorites); return false; }
    favorites.add(id); saveFavorites(favorites); return true;
  }

  function readHistory() {
    try {
      const parsed = JSON.parse(localStorage.getItem(STORAGE.history) || "[]");
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }

  function writeHistory(items) {
    try {
      localStorage.setItem(STORAGE.history, JSON.stringify(items.slice(0, 30)));
    } catch {
      showToast("فضای ذخیره‌سازی مرورگر کافی نیست؛ برخی سوابق ذخیره نشدند.");
    }
  }

  function updateDashboardMetrics() {
    const history = readHistory();
    $("#examMetric").textContent = fa(history.length);
    const best = history.length ? Math.max(...history.map((item) => item.score || 0)) : null;
    $("#bestMetric").textContent = best === null ? "—" : `${fa(best)}٪`;
    $("#totalMetric").textContent = fa(questionBank.length);
    $("#bankCountTop").textContent = fa(questionBank.length);
    const badges = [];
    if (history.length >= 1) badges.push("◈ اولین آزمون");
    if (history.length >= 5) badges.push("⌁ پنج آزمون");
    if (history.some((item) => item.score >= 90)) badges.push("✦ دقت ۹۰٪+");
    if (history.some((item) => item.correct >= 20)) badges.push("⬡ دانشمند پرتلاش");
    if (readFavorites().size >= 10) badges.push("★ کلکسیونر سؤال");
    const badgeHost = $("#achievementBadges");
    if (badgeHost) badgeHost.innerHTML = badges.length ? badges.map((label) => `<span>${label}</span>`).join("") : "<span>هنوز دستاوردی باز نشده؛ اولین آزمون را شروع کن.</span>";
    const today = new Date();
    const chapterNames = ["فصل ۱", "فصل ۲", "فصل ۳", "فصل ۴", "فصل ۵", "فصل ۶", "فصل ۷", "فصل ۸"];
    const dayIndex = (today.getFullYear() * 366 + Math.floor((today - new Date(today.getFullYear(), 0, 0)) / 86400000)) % chapterNames.length;
    const focus = chapterNames[dayIndex];
    const focusSubject = dayIndex < 3 ? "شیمی" : "زیست‌شناسی";
    if ($("#todayMissionTitle")) $("#todayMissionTitle").textContent = `ماموریت امروز: ${focusSubject} · ${focus}`;
    if ($("#todayMissionCopy")) $("#todayMissionCopy").textContent = "۱۵ سؤال از یک فصل مشخص؛ با زمان ۱۵ دقیقه و کارنامهٔ تحلیلی.";
  }

  function randomItems(items, count) {
    const arr = [...items];
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr.slice(0, count);
  }

  function startExam(settings = {}) {
    const merged = { ...latestSettings, ...settings };
    let available = questionBank.filter((question) => {
      return (merged.subject === "همه" || question.subject === merged.subject) &&
        (merged.chapter === "همه" || question.chapter === merged.chapter) &&
        (merged.level === "همه" || question.level === merged.level);
    });
    if (available.length < 1) {
      showToast("برای این ترکیب فیلتر، سؤالی پیدا نشد.");
      return;
    }
    const count = Math.min(Number(merged.count) || 10, available.length);
    if (merged.order === "chapter") {
      available.sort((a, b) => a.chapter.localeCompare(b.chapter, "fa") || a.id.localeCompare(b.id));
      available = randomItemsByChapter(available, count);
    } else if (merged.order === "easy") {
      const rank = { "آسان": 0, "متوسط": 1, "دشوار": 2 };
      available.sort((a, b) => rank[a.level] - rank[b.level]);
      available = randomItems(available.slice(0, Math.min(available.length, Math.max(count * 3, count))), count);
    } else {
      available = randomItems(available, count);
    }
    available = available.map((question) => {
      const order = randomItems([0, 1, 2, 3], 4);
      return { ...question, options: order.map((index) => question.options[index]), correctIndex: order.indexOf(question.correctIndex) };
    });
    latestSettings = { ...merged, count, duration: Number(merged.duration) || 10 };
    activeExam = {
      questions: available,
      answers: Array(count).fill(null),
      marked: Array(count).fill(false),
      current: 0,
      totalSeconds: latestSettings.duration * 60,
      remaining: latestSettings.duration * 60,
      paused: false,
      practiceMode: merged.practiceMode === true,
      startedAt: Date.now(),
      timerId: null,
      allowMark: merged.allowMark !== false,
      showNavigator: merged.showNavigator !== false
    };
    $("#examNavigator").style.display = activeExam.showNavigator ? "" : "none";
    const subjectLabel = merged.subject === "همه" ? "ترکیبی" : merged.subject;
    $("#examName").textContent = merged.chapter === "همه" ? `آزمون ${subjectLabel} علوم` : `آزمون ${merged.chapter}`;
    $("#examMeta").textContent = `${subjectLabel} · ${fa(count)} پرسش · ${fa(latestSettings.duration)} دقیقه${activeExam.practiceMode ? " · تمرین آموزشی" : ""}`;
    renderQuestion();
    showView("exam");
    startTimer();
  }

  function randomItemsByChapter(items, count) {
    const buckets = new Map();
    items.forEach((item) => {
      if (!buckets.has(item.chapter)) buckets.set(item.chapter, []);
      buckets.get(item.chapter).push(item);
    });
    const output = [];
    const chapterKeys = [...buckets.keys()];
    while (output.length < count) {
      let tookOne = false;
      for (const key of chapterKeys) {
        const bucket = buckets.get(key);
        if (bucket.length && output.length < count) {
          output.push(bucket.splice(Math.floor(Math.random() * bucket.length), 1)[0]);
          tookOne = true;
        }
      }
      if (!tookOne) break;
    }
    return output;
  }

  function startTimer() {
    clearInterval(activeExam.timerId);
    updateTimer();
    activeExam.timerId = setInterval(() => {
      if (!activeExam || activeExam.paused) return;
      activeExam.remaining -= 1;
      updateTimer();
      if (activeExam.remaining <= 0) finishExam(true);
    }, 1000);
  }

  function updateTimer() {
    if (!activeExam) return;
    const time = Math.max(0, activeExam.remaining);
    const minutes = Math.floor(time / 60);
    const seconds = time % 60;
    $("#timerValue").textContent = `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
    $("#timerValue").classList.toggle("timer-warning", time <= 60);
  }

  function renderQuestion() {
    if (!activeExam) return;
    const index = activeExam.current;
    const question = activeExam.questions[index];
    const total = activeExam.questions.length;
    $("#questionNumber").textContent = `QUESTION ${String(index + 1).padStart(2, "0")}`;
    $("#questionSubject").textContent = question.subject;
    $("#questionChapter").textContent = question.chapter;
    $("#questionLevel").textContent = question.level;
    $("#questionText").textContent = question.question;
    $("#progressText").textContent = `سؤال ${fa(index + 1)} از ${fa(total)}`;
    $("#examProgressBar").style.width = `${((index + 1) / total) * 100}%`;
    const feedback = $("#practiceFeedback");
    if (activeExam.practiceMode && activeExam.answers[index] !== null) {
      const picked = activeExam.answers[index];
      const correct = picked === question.correctIndex;
      feedback.className = `practice-feedback visible ${correct ? "is-correct" : "is-wrong"}`;
      feedback.innerHTML = `<b>${correct ? "✓ پاسخ درست است" : "✕ این پاسخ درست نیست"}</b><span>پاسخ صحیح: ${escapeHtml(question.options[question.correctIndex])}</span><p>${escapeHtml(question.explanation)}</p>`;
    } else { feedback.className = "practice-feedback"; feedback.innerHTML = ""; }
    $("#optionsList").innerHTML = question.options.map((option, optionIndex) => `
      <button class="option-item ${activeExam.answers[index] === optionIndex ? "selected" : ""}" data-option="${optionIndex}" aria-pressed="${activeExam.answers[index] === optionIndex}">
        <span class="option-letter">${labels[optionIndex]}</span>
        <span class="option-label">${escapeHtml(option)}</span>
      </button>`).join("");
    $$("#optionsList [data-option]").forEach((button) => {
      button.addEventListener("click", () => {
        activeExam.answers[index] = Number(button.dataset.option);
        renderQuestion();
      });
    });
    $("#prevQuestion").disabled = index === 0;
    $("#nextQuestion").innerHTML = index === total - 1 ? "آخرین سؤال <span>✓</span>" : "بعدی <span>←</span>";
    $("#markQuestion").classList.toggle("marked", activeExam.marked[index]);
    $("#markQuestion").innerHTML = activeExam.marked[index] ? "⚑ <span>علامت‌دار شد</span>" : "⚑ <span>علامت‌گذاری</span>";
    $("#markQuestion").style.display = activeExam.allowMark ? "" : "none";
    updateNavigator();
  }

  function updateNavigator() {
    if (!activeExam) return;
    const total = activeExam.questions.length;
    const answered = activeExam.answers.filter((answer) => answer !== null).length;
    $("#answeredCount").textContent = `${fa(answered)}/${fa(total)}`;
    $("#completionText").textContent = `${fa(Math.round(answered / total * 100))}٪`;
    $("#completionBar").style.width = `${answered / total * 100}%`;
    $("#navigatorGrid").innerHTML = activeExam.questions.map((_, index) => {
      const classes = [
        "navigator-number",
        activeExam.answers[index] !== null ? "answered" : "",
        activeExam.marked[index] ? "marked" : "",
        activeExam.current === index ? "current" : ""
      ].filter(Boolean).join(" ");
      return `<button class="${classes}" data-jump="${index}">${fa(index + 1)}</button>`;
    }).join("");
    $$("#navigatorGrid [data-jump]").forEach((button) => {
      button.addEventListener("click", () => {
        activeExam.current = Number(button.dataset.jump);
        renderQuestion();
      });
    });
  }

  function finishExam(timeout = false) {
    if (!activeExam) return;
    const answered = activeExam.answers.filter((answer) => answer !== null).length;
    if (!timeout && !window.confirm(`آزمون را با ${fa(answered)} پاسخ از ${fa(activeExam.questions.length)} سؤال ثبت می‌کنی؟`)) return;    clearInterval(activeExam.timerId);
    const correct = activeExam.questions.reduce((sum, question, index) => sum + (activeExam.answers[index] === question.correctIndex ? 1 : 0), 0);
    const wrong = activeExam.answers.reduce((sum, answer, index) => sum + (answer !== null && answer !== activeExam.questions[index].correctIndex ? 1 : 0), 0);
    const blank = activeExam.questions.length - answered;
    const score = Math.round(correct / activeExam.questions.length * 100);
    const elapsed = activeExam.totalSeconds - activeExam.remaining;
    const record = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      title: $("#examName").textContent,
      subject: latestSettings.subject,
      date: new Date().toISOString(),
      count: activeExam.questions.length,
      correct, wrong, blank, score,
      elapsed,
      duration: latestSettings.duration,
      items: activeExam.questions.map((question, index) => ({ id: question.id, selected: activeExam.answers[index], options: question.options, correctIndex: question.correctIndex }))
    };
    latestResult = { record, questions: activeExam.questions, answers: [...activeExam.answers] };
    const history = readHistory();
    history.unshift(record);
    writeHistory(history);
    activeExam = null;
    updateDashboardMetrics();
    renderResults(latestResult, timeout);
    showView("results");
  }

  function renderResults(result, timeout = false) {
    if (!result) return;
    const { record, questions, answers } = result;
    $("#scorePercent").textContent = `${fa(record.score)}٪`;
    $(".result-orb").style.setProperty("--score-angle", `${record.score * 3.6}deg`);
    $("#resultHeadline").textContent = timeout ? "زمان آزمون به پایان رسید" : record.score >= 90 ? "عملکرد درخشان!" : record.score >= 70 ? "نتیجهٔ خوبی گرفتی!" : record.score >= 50 ? "مسیرت رو به پیشرفت است" : "وقت مرور دوبارهٔ مفاهیم است";
    $("#resultMessage").textContent = `${record.title} · ${fa(record.count)} سؤال · ${fa(record.correct)} پاسخ صحیح`;
    $("#resultDate").textContent = new Date(record.date).toLocaleString("fa-IR");
    $("#resultCorrect").textContent = fa(record.correct);
    $("#resultWrong").textContent = fa(record.wrong);
    $("#resultBlank").textContent = fa(record.blank);
    $("#resultTime").textContent = formatDuration(record.elapsed);
    $("#reviewList").innerHTML = questions.map((question, index) => {
      const selected = answers[index];
      const isCorrect = selected === question.correctIndex;
      const isBlank = selected === null;
      const status = isBlank ? "blank" : isCorrect ? "ok" : "no";
      const symbol = isBlank ? "–" : isCorrect ? "✓" : "×";
      const selectedText = isBlank ? "بدون پاسخ" : question.options[selected];
      const correctText = question.options[question.correctIndex];
      return `<article class="review-item">
        <div class="review-head"><span class="review-status ${status}">${symbol}</span><strong>${fa(index + 1)}. ${escapeHtml(question.question)}</strong><small>${escapeHtml(question.chapter)}</small></div>
        <div class="review-detail">پاسخ شما: ${escapeHtml(selectedText)}<br><b>پاسخ صحیح: ${escapeHtml(correctText)}</b><p>${escapeHtml(question.explanation)}</p></div>
      </article>`;
    }).join("");
    $$(".review-head", $("#reviewList")).forEach((head) => head.addEventListener("click", () => head.parentElement.classList.toggle("open")));
  }

  function formatDuration(seconds) {
    const minutes = Math.floor((seconds || 0) / 60);
    const remainder = (seconds || 0) % 60;
    return `${fa(minutes)}:${String(remainder).padStart(2, "0").replace(/\d/g, (digit) => "۰۱۲۳۴۵۶۷۸۹"[Number(digit)])}`;
  }

  function currentBankFilters() {
    return {
      search: $("#bankSearch").value.trim().toLocaleLowerCase("fa"),
      subject: $("#bankSubject").value,
      chapter: $("#bankChapter").value,
      level: $("#bankLevel").value
    };
  }

  function getFilteredBank() {
    const filters = currentBankFilters();
    const favorites = showFavoritesOnly ? readFavorites() : null;
    return questionBank.filter((question) => {
      const matchesSearch = !filters.search ||
        question.question.toLocaleLowerCase("fa").includes(filters.search) ||
        question.concept.toLocaleLowerCase("fa").includes(filters.search) ||
        question.chapterTitle.toLocaleLowerCase("fa").includes(filters.search);
      return matchesSearch &&
        (!favorites || favorites.has(question.id)) &&
        (filters.subject === "همه" || question.subject === filters.subject) &&
        (filters.chapter === "همه" || question.chapter === filters.chapter) &&
        (filters.level === "همه" || question.level === filters.level);
    });
  }

  function renderBank() {
    if (!questionBank.length) return;
    const filtered = getFilteredBank();
    const pageSize = 20;
    const pageCount = Math.max(1, Math.ceil(filtered.length / pageSize));
    bankPage = Math.min(bankPage, pageCount);
    const visible = filtered.slice((bankPage - 1) * pageSize, bankPage * pageSize);
    const favoriteIds = readFavorites();
    $("#bankResultCount").textContent = `${fa(filtered.length)} سؤال ${showFavoritesOnly ? "نشان‌شده" : "پیدا شد"}`;
    const favoritesToggle = $("#bankFavoritesToggle");
    if (favoritesToggle) { favoritesToggle.classList.toggle("active", showFavoritesOnly); favoritesToggle.textContent = showFavoritesOnly ? "★ نمایش همهٔ سؤالات" : `☆ نشان‌شده‌ها (${fa(readFavorites().size)})`; }
    $("#bankList").innerHTML = visible.length ? visible.map((question) => `
      <article class="bank-item" data-id="${question.id}">
        <div class="bank-item-top"><span class="bank-badge ${question.subject === "زیست‌شناسی" ? "bio" : ""}">${question.subject}</span><span class="bank-badge">${question.chapter}</span><span class="bank-badge level">${question.level}</span></div>
        <h3>${escapeHtml(question.question)}</h3>
        <div class="bank-item-actions"><small>${escapeHtml(question.concept)}</small><div class="bank-action-buttons"><button class="reveal-answer" data-reveal="${question.id}">نمایش پاسخ و توضیح +</button><button class="favorite-button ${favoriteIds.has(question.id) ? "saved" : ""}" data-favorite="${question.id}">${favoriteIds.has(question.id) ? "★ ذخیره‌شده" : "☆ ذخیره"}</button></div></div>
        <div class="bank-answer"><b>پاسخ صحیح: ${escapeHtml(question.options[question.correctIndex])}</b><p>${escapeHtml(question.explanation)}</p></div>
      </article>`).join("") : `<div class="history-empty">سؤالی با این فیلترها پیدا نشد. فیلترها را تغییر بده.</div>`;
    $$('[data-reveal]', $("#bankList")).forEach((button) => {
      button.addEventListener("click", () => {
        const card = button.closest(".bank-item");
        card.classList.toggle("revealed");
        button.textContent = card.classList.contains("revealed") ? "بستن پاسخ −" : "نمایش پاسخ و توضیح +";
      });
    });
    $("#bankPagination").innerHTML = `<button class="page-btn" data-page="${bankPage - 1}" ${bankPage === 1 ? "disabled" : ""}>‹</button>` +
      Array.from({ length: Math.min(pageCount, 5) }, (_, index) => {
        let page = index + 1;
        if (pageCount > 5 && bankPage > 3) page = Math.min(pageCount - 4, bankPage - 2) + index;
        return `<button class="page-btn ${bankPage === page ? "active" : ""}" data-page="${page}">${fa(page)}</button>`;
      }).join("") +
      `<button class="page-btn" data-page="${bankPage + 1}" ${bankPage === pageCount ? "disabled" : ""}>›</button>`;
    $$('[data-favorite]', $("#bankList")).forEach((button) => button.addEventListener("click", () => {
      const saved = toggleFavorite(button.dataset.favorite);
      showToast(saved ? "سؤال به نشان‌شده‌ها اضافه شد." : "سؤال از نشان‌شده‌ها حذف شد.");
      renderBank();
    }));
    $$('[data-page]', $("#bankPagination")).forEach((button) => button.addEventListener("click", () => {
      bankPage = Number(button.dataset.page);
      renderBank();
    }));
  }

  function exportHistory() {
    const history = readHistory();
    if (!history.length) return showToast("هنوز سابقه‌ای برای خروجی گرفتن وجود ندارد.");
    const blob = new Blob([JSON.stringify(history, null, 2)], { type: "application/json;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a"); link.href = url; link.download = "adolf-sciences-history.json"; link.click();
    URL.revokeObjectURL(url); showToast("فایل سوابق آماده شد.");
  }

  function renderHistory() {
    const history = readHistory();
    const total = history.length;
    const average = total ? Math.round(history.reduce((sum, item) => sum + item.score, 0) / total) : 0;
    const best = total ? Math.max(...history.map((item) => item.score)) : 0;
    $("#historyMetrics").innerHTML = `
      <article class="history-metric"><small>تعداد آزمون‌ها</small><strong>${fa(total)}</strong></article>
      <article class="history-metric"><small>میانگین درصد</small><strong>${total ? `${fa(average)}٪` : "—"}</strong></article>
      <article class="history-metric"><small>بهترین نتیجه</small><strong>${total ? `${fa(best)}٪` : "—"}</strong></article>`;
    const chart = $("#historyChart");
    if (chart) {
      const recent = history.slice(0, 7).reverse();
      chart.innerHTML = recent.length ? recent.map((item) => `<div class="history-bar-wrap"><span>${fa(item.score)}٪</span><i style="height:${Math.max(4, item.score)}%"></i><small>${new Date(item.date).toLocaleDateString("fa-IR", { day: "numeric", month: "short" })}</small></div>`).join("") : `<p class="history-empty">بعد از اولین آزمون، نمودار پیشرفت اینجا نمایش داده می‌شود.</p>`;
    }
    $("#historyList").innerHTML = total ? history.map((item) => `
      <button class="history-row" data-history="${item.id}">
        <span><strong>${escapeHtml(item.title || "آزمون علوم")}</strong><small>${new Date(item.date).toLocaleString("fa-IR")}</small></span>
        <span>${fa(item.count)} سؤال</span><span>${fa(item.correct)} صحیح</span><span>${fa(item.wrong)} نادرست</span><b class="history-score">${fa(item.score)}٪</b>
      </button>`).join("") : `<div class="history-empty">هنوز آزمونی انجام نداده‌ای. اولین آزمونت را شروع کن.</div>`;
    $$('[data-history]', $("#historyList")).forEach((button) => button.addEventListener("click", () => {
      const record = history.find((item) => item.id === button.dataset.history);
      if (!record || !record.items) return;
      const questions = record.items.map((item) => {
        const original = questionBank.find((q) => q.id === item.id);
        return original ? { ...original, ...(Array.isArray(item.options) ? { options: item.options, correctIndex: item.correctIndex } : {}) } : null;
      }).filter(Boolean);
      const answers = record.items.map((item) => item.selected);
      if (!questions.length) {
        showToast("جزئیات این آزمون در دسترس نیست.");
        return;
      }
      latestResult = { record, questions, answers };
      renderResults(latestResult);
      showView("results");
    }));
  }

  function openBuilderFor(subject, chapter = "همه") {
    $("#builderSubject").value = subject || "همه";
    $("#builderChapter").value = chapter;
    $("#builderLevel").value = "همه";
    showView("builder");
  }

  function applyTheme() {
    const saved = localStorage.getItem(STORAGE.theme);
    if (saved === "light") document.body.classList.add("light");
    $("#themeToggle").textContent = document.body.classList.contains("light") ? "☾" : "☼";
  }

  function bindEvents() {
    $$('[data-view]').forEach((button) => button.addEventListener("click", () => showView(button.dataset.view)));
    document.addEventListener("keydown", (event) => {
      if (!activeExam || event.altKey || event.ctrlKey || event.metaKey || ["INPUT", "SELECT", "TEXTAREA"].includes(document.activeElement?.tagName)) return;
      if (["1", "2", "3", "4"].includes(event.key)) { activeExam.answers[activeExam.current] = Number(event.key) - 1; renderQuestion(); }
      else if (event.key === "ArrowLeft" && activeExam.current < activeExam.questions.length - 1) { activeExam.current++; renderQuestion(); }
      else if (event.key === "ArrowRight" && activeExam.current > 0) { activeExam.current--; renderQuestion(); }
      else if (event.key.toLowerCase() === "m" && activeExam.allowMark) { activeExam.marked[activeExam.current] = !activeExam.marked[activeExam.current]; renderQuestion(); }
    });
    $("#menuToggle").addEventListener("click", () => $("#sidebar").classList.toggle("open"));
    $("#themeToggle").addEventListener("click", () => {
      document.body.classList.toggle("light");
      localStorage.setItem(STORAGE.theme, document.body.classList.contains("light") ? "light" : "dark");
      applyTheme();
    });
    $("#quickStart").addEventListener("click", () => startExam({ subject: "همه", chapter: "همه", level: "همه", count: 10, duration: 10, order: "random" }));
    $("#challengeStart").addEventListener("click", () => {
      const day = new Date();
      const chapters = ["فصل ۱", "فصل ۲", "فصل ۳", "فصل ۴", "فصل ۵", "فصل ۶", "فصل ۷", "فصل ۸"];
      const index = (day.getFullYear() * 366 + Math.floor((day - new Date(day.getFullYear(), 0, 0)) / 86400000)) % chapters.length;
      const chapter = chapters[index];
      const subject = index < 3 ? "شیمی" : "زیست‌شناسی";
      startExam({ subject, chapter, level: "همه", count: 15, duration: 15, order: "random", practiceMode: false });
    });
    $("#recommendedStart").addEventListener("click", () => startExam({ subject: "همه", chapter: "همه", level: "همه", count: 10, duration: 10, order: "random" }));
    $("#builderForm").addEventListener("submit", (event) => {
      event.preventDefault();
      startExam({
        subject: $("#builderSubject").value,
        chapter: $("#builderChapter").value,
        level: $("#builderLevel").value,
        count: Number($("#builderCount").value),
        duration: Number($("#builderDuration").value),
        order: $("#builderOrder").value,
        showNavigator: $("#showNavigator").checked,
        allowMark: $("#allowMark").checked,
        practiceMode: $("#practiceMode").checked
      });
    });
    $$('[data-subject-shortcut]').forEach((button) => button.addEventListener("click", () => openBuilderFor(button.dataset.subjectShortcut)));
    $$('[data-chapter]').forEach((button) => button.addEventListener("click", () => {
      const chapter = button.dataset.chapter;
      openBuilderFor(Number(chapter.replace(/\D/g, "")) <= 3 ? "شیمی" : "زیست‌شناسی", chapter);
    }));
    $("#prevQuestion").addEventListener("click", () => {
      if (activeExam && activeExam.current > 0) { activeExam.current--; renderQuestion(); }
    });
    $("#nextQuestion").addEventListener("click", () => {
      if (!activeExam) return;
      if (activeExam.current < activeExam.questions.length - 1) { activeExam.current++; renderQuestion(); }
      else showToast("این آخرین سؤال است؛ برای ثبت آزمون از دکمهٔ پایان استفاده کن.");
    });
    $("#markQuestion").addEventListener("click", () => {
      if (!activeExam || !activeExam.allowMark) return;
      activeExam.marked[activeExam.current] = !activeExam.marked[activeExam.current];
      renderQuestion();
    });
    $("#clearAnswer").addEventListener("click", () => {
      if (!activeExam) return;
      activeExam.answers[activeExam.current] = null;
      renderQuestion();
      showToast("پاسخ این سؤال پاک شد.");
    });
    $("#finishExam").addEventListener("click", () => finishExam(false));
    $("#pauseExam").addEventListener("click", () => {
      if (!activeExam) return;
      activeExam.paused = !activeExam.paused;
      $("#pauseExam").textContent = activeExam.paused ? "ادامهٔ آزمون" : "مکث";
      $(".timer-status").innerHTML = activeExam.paused ? "◼ زمان متوقف است" : "<i></i> آزمون در حال اجرا";
      showToast(activeExam.paused ? "زمان آزمون متوقف شد." : "زمان آزمون ادامه پیدا کرد.");
    });
    $("#exportHistory").addEventListener("click", exportHistory);
    $("#printResult").addEventListener("click", () => window.print());
    $("#bankFavoritesToggle").addEventListener("click", () => { showFavoritesOnly = !showFavoritesOnly; bankPage = 1; renderBank(); });
    $("#retryExam").addEventListener("click", () => startExam(latestSettings));
    $("#backDashboard").addEventListener("click", () => showView("dashboard"));
    ["bankSearch", "bankSubject", "bankChapter", "bankLevel"].forEach((id) => {
      const element = $(`#${id}`);
      element.addEventListener(id === "bankSearch" ? "input" : "change", () => { bankPage = 1; renderBank(); });
    });
    $("#clearHistory").addEventListener("click", () => {
      if (!readHistory().length) return showToast("سابقه‌ای برای پاک‌کردن وجود ندارد.");
      if (window.confirm("تمام سوابق آزمون روی این دستگاه پاک شود؟")) {
        localStorage.removeItem(STORAGE.history);
        updateDashboardMetrics();
        renderHistory();
        showToast("سوابق آزمون پاک شد.");
      }
    });
  }

  function init() {
    applyTheme();
    bindEvents();
    try {
      questionBank = buildQuestionBank();
      $("#loadingDetail").textContent = `${fa(questionBank.length)} پرسش آماده شد`;
      $("#totalMetric").textContent = fa(questionBank.length);
      $("#bankCountTop").textContent = fa(questionBank.length);
      updateDashboardMetrics();
      $("#loadingScreen").classList.add("hidden");
      renderBank();
    } catch (error) {
      $("#loadingDetail").textContent = "بارگذاری بانک سؤال ناموفق بود.";
      showToast(error.message || "خطا در بارگذاری بانک سؤالات");
      console.error(error);
    }
  }

  document.addEventListener("DOMContentLoaded", init);
})();