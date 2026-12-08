const stageSelect = document.getElementById('stage-select');
const infoSection = document.getElementById('info-section');
const tipsSection = document.getElementById('tips-section');
const infoTab = document.getElementById('tab-info');
const tipsTab = document.getElementById('tab-tips');
const tipList = document.getElementById('tips-list');
const tipForm = document.getElementById('tip-form');
const tipMessage = document.getElementById('tip-message');
const savedTips = readLocalData('flower-tips', []);

function appendTip(tip) {
    const card = document.createElement('article');
    card.className = 'card tip stage-' + tip.stage;
    const content = document.createElement('p');
    content.textContent = tip.text;
    const author = document.createElement('p');
    author.className = 'tip-author';
    author.textContent = tip.name;
    card.append(content, author);
    tipList.append(card);
}

function updateStage() {
    const stage = stageSelect.value;
    infoSection.querySelectorAll('.stage-info').forEach(article => {
        article.classList.toggle('hidden', article.id !== 'info-' + stage);
    });
    let hasTips = false;
    tipList.querySelectorAll('.tip').forEach(card => {
        const matchesStage = card.classList.contains('stage-' + stage);
        card.classList.toggle('hidden', !matchesStage);
        hasTips = hasTips || matchesStage;
    });
    document.getElementById('no-tips').classList.toggle('hidden', hasTips);
}

function showTips(visible) {
    infoSection.classList.toggle('hidden', visible);
    tipsSection.classList.toggle('hidden', !visible);
    infoTab.classList.toggle('active', !visible);
    tipsTab.classList.toggle('active', visible);
    infoTab.setAttribute('aria-pressed', String(!visible));
    tipsTab.setAttribute('aria-pressed', String(visible));
}

function validateTipField(id, error) {
    const field = document.getElementById(id);
    const value = field.value.trim();
    document.getElementById(id + '-error').textContent = value ? '' : error;
    field.setAttribute('aria-invalid', String(!value));
    return value;
}

function submitTip(event) {
    event.preventDefault();
    const name = validateTipField('tip-name', 'הזינו שם משפחה.');
    const text = validateTipField('tip-text', 'כתבו טיפ לפני השליחה.');
    tipMessage.textContent = '';
    if (!name || !text) {
        tipForm.querySelector('[aria-invalid="true"]').focus();
        return;
    }
    const tip = { stage: stageSelect.value, name, text };
    savedTips.push(tip);
    localStorage.setItem('flower-tips', JSON.stringify(savedTips));
    appendTip(tip);
    tipForm.reset();
    updateStage();
    tipMessage.textContent = 'הטיפ נוסף לשלב ונשמר בדפדפן הזה.';
}

const requestedStage = new URLSearchParams(location.search).get('stage');
if (/^[0-5]$/.test(requestedStage)) {
    stageSelect.value = requestedStage;
}
savedTips.forEach(appendTip);
stageSelect.addEventListener('change', function () {
    history.replaceState(null, '', '?stage=' + stageSelect.value);
    tipMessage.textContent = '';
    updateStage();
});
infoTab.addEventListener('click', function () { showTips(false); });
tipsTab.addEventListener('click', function () { showTips(true); });
tipForm.addEventListener('submit', submitTip);
updateStage();
showTips(false);
