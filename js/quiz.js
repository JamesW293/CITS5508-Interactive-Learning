/**
 * quiz.js
 * Knowledge check — 5 conceptual questions based on CITS5508 lecture notes
 * (Weeks 1–4: Intro to ML, ML Projects, Regression Models, Regularisation).
 */

const Quiz = (() => {

  const QUESTIONS = [
    {
      topic: 'Gradient Descent',
      text: 'What happens when the learning rate η is set too large in Gradient Descent?',
      options: [
        'The algorithm converges slowly but always reaches the minimum.',
        'The algorithm may overshoot the minimum and diverge.',
        'The algorithm ignores the gradient entirely.',
        'Training MSE becomes zero immediately.',
      ],
      correct: 1,
      feedback: {
        correct: 'Correct! A learning rate that is too large causes the update step to overshoot the minimum. The cost function can bounce back and forth, growing larger each step — i.e., divergence. For the simple function J(θ) = (θ−2)², convergence is only guaranteed for η < 1.',
        incorrect: 'Incorrect. A large η causes the gradient descent update θ ← θ − η·∇J to overshoot the minimum. The step is so large that the algorithm ends up further from the optimum than it started. This is called divergence. You can observe this in the Gradient Descent module by setting η > 1.',
      }
    },
    {
      topic: 'Polynomial Regression',
      text: 'A degree-10 polynomial fitted to 15 training points achieves near-zero training MSE but performs poorly on unseen data. What problem does this describe?',
      options: [
        'Underfitting — the model is too simple.',
        'Overfitting — the model memorises noise in training data.',
        'Data leakage — test data was included in training.',
        'Feature scaling — inputs were not normalised.',
      ],
      correct: 1,
      feedback: {
        correct: 'Correct! Near-zero training error combined with high validation/test error is the hallmark of overfitting (high variance). The polynomial has enough parameters to perfectly interpolate the training points — including their noise — but this learned pattern does not generalise.',
        incorrect: 'Incorrect. This is overfitting. A high-degree polynomial has enough flexibility to pass through (or near) every training point, but the curve it learns is dominated by the random noise rather than the true underlying pattern. As a result, it generalises poorly to new data. You can see this in the Polynomial Regression module at degree 8+.',
      }
    },
    {
      topic: 'Regularisation',
      text: 'Which regularisation method can reduce a model\'s coefficients to exactly zero, thereby performing automatic feature selection?',
      options: [
        'Ridge Regression (ℓ₂ penalty)',
        'Lasso Regression (ℓ₁ penalty)',
        'Batch Gradient Descent',
        'The Normal Equation',
      ],
      correct: 1,
      feedback: {
        correct: 'Correct! Lasso applies an ℓ₁ penalty (sum of |θⱼ|). Due to the geometry of the ℓ₁ constraint region (a diamond/hypercube), the optimal solution often lies at a corner where some coefficients are exactly zero. Ridge (ℓ₂) only shrinks coefficients toward zero — it never sets them exactly to zero.',
        incorrect: 'Incorrect. Lasso Regression uses an ℓ₁ (absolute value) penalty. Unlike Ridge\'s ℓ₂ (squared) penalty, the ℓ₁ constraint region has sharp corners — and the cost function\'s optimum tends to land at a corner where some coefficients equal exactly zero. This is why Lasso performs automatic feature selection.',
      }
    },
    {
      topic: 'Bias–Variance Trade-off',
      text: 'On a learning curve, both the training error and validation error plateau at a high value (they are close to each other but not close to zero). What does this diagnose?',
      options: [
        'High variance — the model is overfitting.',
        'High bias — the model is underfitting.',
        'The dataset is too large.',
        'The learning rate is too small.',
      ],
      correct: 1,
      feedback: {
        correct: 'Correct! When both curves converge to a high error value, the model is underfitting (high bias). Adding more training data will not help — the model is too simple to capture the underlying pattern. The solution is to use a more complex model, add better features, or reduce regularisation.',
        incorrect: 'Incorrect. When both training and validation error plateau at a high value with a small gap between them, this is the signature of high bias (underfitting). The model\'s capacity is too low to represent the true pattern. In contrast, overfitting (high variance) would show a large gap: low training error but high validation error.',
      }
    },
    {
      topic: 'Model Selection',
      text: 'You have finished training a model and want to estimate how well it generalises. You notice you have been tuning hyperparameters against the test set. What is the problem, and what is the standard solution?',
      options: [
        'No problem — the test set is designed for hyperparameter tuning.',
        'The test set estimate is now optimistically biased; use a separate validation set (holdout) for tuning.',
        'You should re-train the model from scratch on the full dataset.',
        'Switch from batch to stochastic gradient descent.',
      ],
      correct: 1,
      feedback: {
        correct: 'Correct! If you repeatedly evaluate on the test set to guide hyperparameter choices, you are effectively "fitting" those choices to the test set. Your reported test error becomes an optimistic (over-confident) estimate of true generalisation error. The fix is holdout validation: split off a validation set from training data, use it for all tuning decisions, and reserve the test set for a single final evaluation.',
        incorrect: 'Incorrect. Evaluating against the test set while tuning hyperparameters causes test-set leakage — the test set is no longer an unbiased proxy for unseen data. As per the lecture notes on "Testing and Validating": hold out a validation set from the training data for all model selection and hyperparameter tuning, and keep the test set sealed until final evaluation.',
      }
    }
  ];

  let score = 0;
  let answered = 0;

  function build() {
    score = 0;
    answered = 0;
    const container = document.getElementById('quizContainer');
    const scorePanel = document.getElementById('quizScorePanel');
    scorePanel.style.display = 'none';
    container.innerHTML = '';

    QUESTIONS.forEach((q, qi) => {
      const div = document.createElement('div');
      div.className = 'quiz-question';
      div.id = `qq-${qi}`;

      div.innerHTML = `
        <div class="question-meta">
          <span class="q-number">${qi + 1}</span>
          <span class="q-topic">${q.topic}</span>
        </div>
        <p class="question-text">${q.text}</p>
        <div class="options-list" id="opts-${qi}">
          ${q.options.map((opt, oi) => `
            <button class="option-btn" data-qi="${qi}" data-oi="${oi}">
              <span class="option-letter">${String.fromCharCode(65 + oi)}</span>
              <span>${opt}</span>
            </button>
          `).join('')}
        </div>
        <div class="quiz-feedback" id="fb-${qi}"></div>
      `;

      container.appendChild(div);
    });

    // Attach click handlers
    container.querySelectorAll('.option-btn').forEach(btn => {
      btn.addEventListener('click', handleAnswer);
    });
  }

  function handleAnswer(e) {
    const btn = e.currentTarget;
    const qi  = parseInt(btn.dataset.qi);
    const oi  = parseInt(btn.dataset.oi);
    const q   = QUESTIONS[qi];

    // Disable all buttons for this question
    const optsBtns = document.querySelectorAll(`#opts-${qi} .option-btn`);
    optsBtns.forEach(b => { b.disabled = true; });

    const isCorrect = oi === q.correct;

    // Style the chosen button
    btn.classList.add(isCorrect ? 'correct' : 'incorrect');

    // Also highlight the correct answer if wrong
    if (!isCorrect) {
      optsBtns[q.correct].classList.add('correct');
    }

    // Show feedback
    const fb = document.getElementById(`fb-${qi}`);
    fb.className = `quiz-feedback show ${isCorrect ? 'correct-fb' : 'incorrect-fb'}`;
    fb.innerHTML = `<strong>${isCorrect ? '✓ Correct' : '✗ Incorrect'}</strong>${isCorrect ? q.feedback.correct : q.feedback.incorrect}`;

    if (isCorrect) score++;
    answered++;

    if (answered === QUESTIONS.length) {
      setTimeout(showScore, 600);
    }
  }

  function showScore() {
    const panel = document.getElementById('quizScorePanel');
    const title = document.getElementById('quizScoreTitle');
    const msg   = document.getElementById('quizScoreMsg');

    const pct = Math.round((score / QUESTIONS.length) * 100);
    let emoji, feedback;

    if (pct === 100) {
      emoji = '🎯'; feedback = 'Perfect! You have a strong grasp of all four concepts covered so far.';
    } else if (pct >= 80) {
      emoji = '✓'; feedback = `${score}/${QUESTIONS.length} — Great work! Review the questions you missed using the visualisers above.`;
    } else if (pct >= 60) {
      emoji = '~'; feedback = `${score}/${QUESTIONS.length} — Getting there. Spend more time with the interactive modules for the topics you missed.`;
    } else {
      emoji = '↺'; feedback = `${score}/${QUESTIONS.length} — Revisit the visualisers and lecture notes, then retry.`;
    }

    title.textContent = `${emoji}  ${pct}%`;
    msg.textContent = feedback;
    panel.style.display = 'block';
    panel.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }

  function init() {
    build();
    document.getElementById('quizRetry').addEventListener('click', build);
  }

  return { init };
})();
