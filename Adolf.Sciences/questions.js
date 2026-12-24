(function () {
  "use strict";
  const files = ["question-seeds-1.json", "question-seeds-2.json", "question-seeds-3.json"];
  const seeds = [];
  for (const file of files) {
    const request = new XMLHttpRequest();
    request.open("GET", "./" + file, false);
    request.send(null);
    if (request.status < 200 || request.status >= 300) {
      throw new Error("بارگذاری داده‌های بانک سؤال ناموفق بود: " + file);
    }
    const part = JSON.parse(request.responseText);
    if (!Array.isArray(part)) throw new Error("ساختار داده‌های بانک سؤال معتبر نیست.");
    seeds.push(...part);
  }
  window.QUESTION_SEEDS = seeds;
})();