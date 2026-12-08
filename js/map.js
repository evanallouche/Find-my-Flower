const slider = document.getElementById('pazam-slider');
const stageButtons = Array.from(document.querySelectorAll('.stage-btn'));
const stageSlides = Array.from(document.querySelectorAll('.stage-slide'));
const assessment = savedAssessment();

function updateMap() {
    const month = Number(slider.value);
    const selectedStage = getStageIndex(month - 1);
    const currentStage = assessment ? assessment.stage : selectedStage;
    document.getElementById('pazam-output').textContent = 'חודש ' + month;
    stageButtons.forEach((button, index) => {
        const completed = index < currentStage || Boolean(assessment && assessment.finished);
        const current = index === currentStage && !completed;
        button.classList.toggle('completed', completed);
        button.classList.toggle('current', current);
        button.classList.toggle('selected', index === selectedStage);
        button.setAttribute('aria-pressed', String(index === selectedStage));
        button.setAttribute('aria-label', button.textContent + (completed ? ', הושלם' : current ? ', שלב נוכחי' : ''));
        stageSlides[index].classList.toggle('hidden', index !== selectedStage);
    });
}

if (assessment) {
    document.getElementById('map-summary').textContent =
        assessment.name + ' · ' + assessment.months + ' חודשים מהגיוס · מגמה: ' + assessment.track +
        (assessment.finished ? ' · הקורס הושלם' : ' · שלב משוער: ' + stageButtons[assessment.stage].textContent);
    slider.value = Math.max(assessment.months + 1, assessment.stage * monthsPerStage + 1);
}

slider.addEventListener('input', updateMap);
stageButtons.forEach((button, index) => {
    button.addEventListener('click', function () {
        slider.value = index * monthsPerStage + 1;
        updateMap();
    });
});
updateMap();
