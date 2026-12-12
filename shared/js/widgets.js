/* Reusable widgets. Currently: the multiple-choice self-check shown at the end of a chapter. */
(function(){
  const {esc} = LAB;
  /* makeQuiz(container, getQuestions) -> {render}
     getQuestions() returns [{q, o:[options], a:indexOfCorrect, x:explanation}] in the current language. */
  LAB.makeQuiz = (box, getQuestions) => {
    const picks = {};
    box.addEventListener("click", e => {
      const b = e.target.closest("button[data-q]");
      if(!b) return;
      picks[b.dataset.q] = +b.dataset.o;
      render();
    });
    function render(){
      box.innerHTML = "";
      getQuestions().forEach((q, i) => {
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
    }
    return {render};
  };
})();
