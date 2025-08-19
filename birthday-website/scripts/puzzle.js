/**
 * Birthday Riddle / Mini Game
 * Unlocks hidden content when correct answer provided.
 */
(function(){
  const form = document.getElementById('riddle-form');
  if(!form) return;
  const answerInput = document.getElementById('riddle-answer');
  const feedback = document.getElementById('riddle-feedback');
  const secret = document.getElementById('riddle-secret');
  const ACCEPTED = ['hair','her hair','my hair','your hair'];
  const attemptsKey = 'sara-riddle-attempts';
  let attempts = parseInt(localStorage.getItem(attemptsKey)||'0',10);

  function normalize(str){
    return (str||'').toLowerCase().trim();
  }

  function success(){
    secret.classList.add('show');
    secret.setAttribute('aria-hidden','false');
  feedback.textContent = '✨ Correct! Hair supremacy acknowledged.';
    feedback.classList.add('success');
    if(window.AppUtils){
      window.AppUtils.showToast('🔓 Secret unlocked!');
      window.AppUtils.createConfettiBurst();
    }
  }

  if(localStorage.getItem('sara-riddle-solved')==='true'){
    success();
  }

  form.addEventListener('submit', (e)=>{
    e.preventDefault();
    const val = normalize(answerInput.value);
    attempts++;
    localStorage.setItem(attemptsKey,String(attempts));

    if(ACCEPTED.includes(val)){
      localStorage.setItem('sara-riddle-solved','true');
      success();
    } else {
  feedback.textContent = attempts < 3 ? 'Hint: You fix it right after shower EVERY time.' : 'Hint: Slight curls. Daily routine. I love it.';
      feedback.classList.remove('success');
      feedback.classList.add('error');
      if(window.AppUtils){ window.AppUtils.playClickSound(); }
    }
  });
})();
