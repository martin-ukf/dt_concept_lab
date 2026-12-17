/* Reusable widgets. Currently: the multiple-choice self-check shown at the end of a chapter. */
(function(){
  const {esc} = LAB;
  /* makeQuiz(container, getQuestions) -> {render}
     getQuestions() returns [{q, o:[options], a:indexOfCorrect, x:explanation}] in the current language.
     Write the correct answer wherever is convenient (conventionally first): the options are shuffled when the
     quiz is created and again on Reset. The order is kept when the language changes. */
  LAB.makeQuiz = (box, getQuestions) => {
    let picks = {}, perms = {};
    const shuffle = n => {
      const a = Array.from({length: n}, (_, i) => i);
      for(let i = n - 1; i > 0; i--){ const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
      return a;
    };
    box.addEventListener("click", e => {
      if(e.target.closest("button[data-reset]")){ picks = {}; perms = {}; render(); return; }
      const b = e.target.closest("button[data-q]");
      if(!b) return;
      picks[b.dataset.q] = +b.dataset.o;
      render();
    });
    function render(){
      box.innerHTML = "";
      getQuestions().forEach((q0, i) => {
        if(!perms[i] || perms[i].length !== q0.o.length) perms[i] = shuffle(q0.o.length);
        const q = {...q0, o: perms[i].map(k => q0.o[k]), a: perms[i].indexOf(q0.a)};
        const pick = picks[i];
        const d = document.createElement("div");
        d.className = "quiz-q";
        d.innerHTML = "<p class='quiz-qt'>" + (i + 1) + ". " + esc(q.q) + "</p><div class='quiz-qo'>" +
          q.o.map((o, j) => "<button type='button' data-q='" + i + "' data-o='" + j + "'" +
            (pick !== undefined ? " disabled" : "") +
            (pick !== undefined && j === q.a ? " class='right'" : (pick === j ? " class='wrong'" : "")) + ">" + esc(o) + "</button>").join("") +
          "</div>" + (pick !== undefined ? "<p class='quiz-qx'>" + esc(pick === q.a ? "✓ " : "✗ ") + esc(q.x) + "</p>" : "");
        box.appendChild(d);
      });
      if(Object.keys(picks).length){
        const r = document.createElement("button");
        r.type = "button"; r.className = "btn quiz-reset"; r.dataset.reset = "1";
        r.textContent = LAB.t("quizReset");
        box.appendChild(r);
      }
    }
    return {render};
  };
})();
