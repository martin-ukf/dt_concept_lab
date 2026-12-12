/* Template chapter UI. Put data and logic in an engine.js (see chapters/next-batch) so they can be unit-tested. */
(function(){
  const {t} = LAB;
  let clicks = 0;
  const quiz = LAB.makeQuiz(document.getElementById("quiz"), () => LAB.raw("qs"));
  document.getElementById("go").onclick = () => { clicks++; render(); };
  function render(){ document.getElementById("demo").textContent = t("demo", {n: clicks}); quiz.render(); }
  LAB.start(render);
})();
