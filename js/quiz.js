const quizForm = document.getElementById('quiz-form');
const quizSteps = Array.from(quizForm.querySelectorAll('.step'));
const enlistDate = document.getElementById('enlist-date');
const flowerName = document.getElementById('flower-name');
const courseNumber = document.getElementById('course-number');
const stageNames = ['מכין', 'בסיסי', 'ראשוני', 'מבואות', 'מסלולים', 'מתקדם'];
const housingStages = ['home-giladim', 'home-hiltons', 'home-herods-flight', 'home-herods-study'];
const mismatch = document.getElementById('mismatch');
const result = document.getElementById('result');
let currentStep = 0;
let pendingAssessment;

function showFieldError(field, errorId, message) {
    document.getElementById(errorId).textContent = message;
    field.setAttribute('aria-invalid', String(Boolean(message)));
    return !message;
}

function validateDetails() {
    const months = getElapsedMonths(enlistDate.value);
    let dateError = '';
    if (Number.isNaN(months)) {
        dateError = 'בחרו חודש ושנת גיוס.';
    } else if (months < 0) {
        dateError = 'תאריך הגיוס אינו יכול להיות בעתיד.';
    } else if (months > courseMonths) {
        dateError = 'תאריך הגיוס חייב להיות בטווח של שלוש השנים האחרונות.';
    }
    const validDate = showFieldError(enlistDate, 'date-error', dateError);
    const validName = showFieldError(
        flowerName, 'name-error', flowerName.value.trim() ? '' : 'הזינו את שם הפרח.'
    );
    const validCourse = showFieldError(
        courseNumber, 'course-error', courseNumber.validity.valid ? '' : 'הזינו מספר קורס שלם וחיובי.'
    );
    return validDate && validName && validCourse;
}

function visibleSteps() {
    const dateStage = getStageIndex(Math.max(0, getElapsedMonths(enlistDate.value) || 0));
    const housingStage = housingStages.findIndex(id => document.getElementById(id).checked);
    const latestStage = Math.max(dateStage, housingStage);
    const showAll = document.getElementById('show-all-milestones').checked;
    const steps = [0, 1, 2, 3];
    if (latestStage >= 2 || document.getElementById('event-track-check').checked || showAll) {
        steps.push(4, 5);
    }
    if (latestStage >= 2 || showAll) {
        steps.push(6);
    }
    if (latestStage >= 3 || showAll) {
        steps.push(7);
    }
    steps.push(8);
    return steps;
}

function updateSummary(steps) {
    const details = new FormData(quizForm);
    const summary = document.getElementById('summary');
    const milestones = steps.flatMap(index =>
        Array.from(quizSteps[index].querySelectorAll('input[name="events"]:checked'))
    );
    const track = steps.includes(4) ? details.get('track') : null;
    const lines = [
        'שם הפרח: ' + flowerName.value.trim(),
        'חודש הגיוס: ' + enlistDate.value,
        'מספר קורס: ' + (courseNumber.value || 'לא ידוע'),
        'מגמה: ' + (track || 'לא ידועה'),
        'אירועים שסומנו: ' + (milestones.map(event => event.value).join(', ') || 'לא סומנו')
    ];
    summary.replaceChildren();
    for (const line of lines) {
        const paragraph = document.createElement('p');
        paragraph.textContent = line;
        summary.append(paragraph);
    }
}

function showStep(index) {
    currentStep = index;
    const steps = visibleSteps();
    quizSteps.forEach((step, stepIndex) => {
        step.classList.toggle('hidden', stepIndex !== index);
        step.querySelectorAll('input').forEach(input => {
            input.disabled = !steps.includes(stepIndex);
        });
    });
    const progress = document.getElementById('quiz-progress');
    progress.max = steps.length;
    progress.value = steps.indexOf(index) + 1;
    document.getElementById('step-counter').textContent = 'שאלה ' + progress.value + ' מתוך ' + progress.max;
    if (index === 8) {
        updateSummary(steps);
    }
    const heading = quizSteps[index].querySelector('h2, legend');
    heading.tabIndex = -1;
    heading.focus();
}

function moveStep(direction) {
    if (direction > 0 && currentStep === 0 && !validateDetails()) {
        quizForm.querySelector('[aria-invalid="true"]').focus();
        return;
    }
    const steps = visibleSteps();
    showStep(steps[steps.indexOf(currentStep) + direction]);
}

function assessProgress() {
    const months = getElapsedMonths(enlistDate.value);
    const dateStage = getStageIndex(months);
    const evidence = Array.from(quizForm.querySelectorAll('[data-stage]:checked:not(:disabled)'));
    let earliestStage = 0;
    for (const milestone of evidence) {
        earliestStage = Math.max(earliestStage, Number(milestone.dataset.stage));
    }
    const home = quizForm.querySelector('input[name="home"]:checked');
    const homeStage = home ? housingStages.indexOf(home.id) : -1;
    const homeLastStage = homeStage === 3 ? 4 : homeStage;
    const conflictingHome = homeStage >= 0 &&
        (dateStage < homeStage || dateStage > homeLastStage || earliestStage > homeLastStage);
    const trackInput = quizForm.querySelector('input[name="track"]:checked:not(:disabled)');
    return {
        name: flowerName.value.trim(),
        enlistDate: enlistDate.value,
        months,
        stage: Math.max(dateStage, earliestStage, homeStage),
        track: trackInput ? trackInput.value : 'לא ידועה',
        finished: document.getElementById('event-wings').matches(':checked:not(:disabled)'),
        conflict: conflictingHome || earliestStage > dateStage
    };
}

function showResult() {
    localStorage.setItem(assessmentKey(), JSON.stringify(pendingAssessment));
    mismatch.classList.add('hidden');
    quizForm.classList.add('hidden');
    result.classList.remove('hidden');
    const { name, stage, months, track, finished } = pendingAssessment;
    document.getElementById('result-stage').textContent = finished ? 'סיום הקורס' : stageNames[stage];
    document.getElementById('result-text').textContent =
        name + ' · ' + months + ' חודשים מהגיוס · מגמה: ' + track;
    document.getElementById('result-link').href = 'stage.html?stage=' + stage;
    result.focus();
}

function submitQuiz(event) {
    event.preventDefault();
    if (currentStep < 8) {
        moveStep(1);
        return;
    }
    pendingAssessment = assessProgress();
    if (!pendingAssessment.conflict) {
        showResult();
        return;
    }
    quizForm.classList.add('hidden');
    document.getElementById('mismatch-text').textContent =
        'מועד הגיוס, המגורים או האירועים שסימנתם מצביעים על שלבים שונים. אפשר לתקן או להמשיך עם ההערכה: ' +
        stageNames[pendingAssessment.stage] + '.';
    mismatch.classList.remove('hidden');
    mismatch.focus();
}

if (!sessionStorage.getItem('flower-user')) {
    location.replace('index.html?start=1#login');
} else {
    quizForm.addEventListener('submit', submitQuiz);
    quizForm.querySelectorAll('.next-btn').forEach(button => {
        button.addEventListener('click', function () { moveStep(1); });
    });
    quizForm.querySelectorAll('.back-btn').forEach(button => {
        button.addEventListener('click', function () { moveStep(-1); });
    });
    document.getElementById('fix-btn').addEventListener('click', function () {
        mismatch.classList.add('hidden');
        quizForm.classList.remove('hidden');
        showStep(0);
    });
    document.getElementById('continue-btn').addEventListener('click', showResult);
}
