'use strict';
const $=s=>document.querySelector(s);
const all=s=>[...document.querySelectorAll(s)];
let language=localStorage.getItem('uiLanguage')||'ru',settings={},page='overview',authState={enabled:false,configured:false};
const ru={};all('[data-i18n]').forEach(n=>ru[n.dataset.i18n]=n.textContent);Object.assign(ru,{authModeEnabled:'Защита паролем включена. Настройки доступны только после входа администратора.',authBadgeOn:'Нужен пароль',authBadgeOff:'Доступ открыт'});
const en={overview:'Overview',sources:'Sources',settings:'Metadata',preview:'Search preview',connect:'Connect Plex',logs:'Logs',logsHelp:'Recent Plex requests and administrative operations. Request bodies, query parameters, headers and keys are never recorded.',requestLog:'Service requests',sourceLog:'External source events',tlsHelp:'Paste the PEM certificate (including its chain) and matching private key. Restart the container after saving.',tlsWarning:'The private key is stored on the server and is not shown again. Over HTTP it crosses the network unencrypted: use HTTPS or a trusted isolated network only.',tlsCertificate:'PEM certificate / chain',tlsPrivateKey:'PEM private key',tlsSave:'Save certificate',tlsClear:'Remove saved certificate',tlsRestart:'Saved. Restart the container, then open the HTTPS address and update the provider URLs in Plex.',tlsStorage:'Certificate and key are stored in the application data directory with owner-only permissions. They are never returned by the API or written to logs.',ipAllowlistTitle:'Plex API access restriction',ipAllowlistHelp:'Limit movie and show provider endpoints to the listed IP addresses or subnets. The admin panel and health check remain available.',ipAllowlistLabel:'Allowed IP addresses or subnets',ipAllowlistNote:'One IP or CIDR subnet per line; commas also work. Empty means unrestricted. The app checks the connecting peer; behind a reverse proxy, allow the proxy address.',ipAllowlistSave:'Save access restriction',authModeOpen:'Password protection is off. Anyone who can reach this address can change settings. Do not expose this port to the internet.',authModeEnabled:'Password protection is on. Only a signed-in administrator can change settings.',authBadgeOn:'Password required',authBadgeOff:'Open access',authTitle:'Panel access',authToggle:'Require a password to open the panel',authUsername:'Username',authPassword:'Password',authCurrentPassword:'Current password',authNewPassword:'New password',authPasswordConfirm:'Confirm password',authCredentialsHelp:'For first-time setup, choose a username and a password of at least 12 characters. Use HTTPS before saving a password. To change credentials, enter the current password and provide both the username and new password. Leave both new fields empty to keep the account.',authSave:'Save access setting',logout:'Sign out',kpConnection:'Kinopoisk',cache:'Cache',activity:'Recent events',refresh:'Refresh',sourcesText:'Kinopoisk provides the core metadata. Other sources add more detail.',proxy_url:'HTTP/HTTPS proxy',proxyHelp:'Optional. An empty field keeps the current setting. SOCKS is not supported yet.',clearProxy:'Remove proxy',save:'Save changes',preferences:'PREFERENCES',settingsText:'Choose what goes into each card. Changes take effect on the next metadata refresh in Plex.',beforePlex:'BEFORE CONNECTING PLEX',previewText:'Look up a movie or TV show by title, or enter a kp-ID.',movies:'Movies',shows:'TV shows',search:'Search',manualMapping:'Exact match override',mappingText:'Map an exact title or external ID (imdb://…) to a Kinopoisk ID. Use Fix Match in Plex for an already matched item.',step1:'Add your providers',step1Text:'Open Metadata Agents in Plex settings and add each address as a separate provider.',copy:'Copy',step3:'Try a test library',maintenance:'Maintenance',clearCacheHelp:'Clearing the cache does not change Plex cards, but the next requests will use your API quota.',clearCache:'Clear cache',footer:'· Independent integration. Not affiliated with Plex or Yandex.'};
const words={configured:['Ключ сохранён','Key saved'],configuredLabel:['Настроено','Configured'],needed:['Нужен ключ','Key required'],empty:['Пока нет событий','No events yet'],saved:['Настройки сохранены','Settings saved'],check:['Проверить','Verify'],remove:['Удалить','Remove'],optional:['Необязательно','Optional'],required:['Обязательно','Required'],keyHint:['Пустое поле оставляет сохранённый ключ','An empty field keeps the saved key'],loading:['Загрузка…','Loading…'],success:['Соединение работает','Connection successful'],noMatches:['Совпадений не найдено','No matches found'],copied:['Адрес скопирован','Address copied'],raw:['Ответ провайдера','Provider response'],reviews:['Рецензии','Reviews'],videos:['Видеоматериалы — внешние ссылки','Videos — external links'],tlsOn:['HTTPS включён','HTTPS enabled'],tlsOff:['HTTP','HTTP'],ipLimitOn:['Ограничение включено','Restricted'],ipLimitOff:['Все IP разрешены','Unrestricted'],tlsRestartNotice:['Сертификат сохранён. Перезапустите контейнер, затем откройте адрес с https:// и замените http:// на https:// в адресах провайдеров Plex.','Certificate saved. Restart the container, open the address with https://, and change the Plex provider URLs from http:// to https://.'],tlsClearedNotice:['Сертификат удалён из хранилища. Перезапустите контейнер, чтобы применить изменение.','Certificate removed from storage. Restart the container to apply the change.'],tlsHttpConfirm:['Сейчас страница открыта по HTTP. Приватный ключ будет передан без шифрования. Продолжить только в доверенной изолированной сети?','This page is using HTTP. The private key will be sent unencrypted. Continue only on a trusted isolated network?'],deleteConfirm:['Удалить сохранённое значение?','Remove the saved value?'],cacheConfirm:['Очистить кэш? Следующие запросы будут обращаться к API.','Clear cache? The next requests will use the API.']};
const labels={language:['Язык метаданных по умолчанию','Default metadata language'],rating_source:['Основной рейтинг','Preferred rating'],review_source:['Рецензии в предпросмотре','Preview reviews'],trailer_source:['Видео в предпросмотре','Preview videos'],actors_eng:['Имена участников на английском','English cast and crew names'],poster_priority:['Приоритет дополнительных постеров','Supplementary poster priority'],poster_limit:['Изображений на тип и источник','Images per type and source'],trailer_limit:['Лимит видеоссылок','Video link limit'],extra_all:['Включать интервью и другие видео TMDb','Include TMDb interviews and other videos'],lookup_by_kinopoisk_id:['Распознавать kp-ID в названии и пути','Recognize kp-ID in title and path'],desc_show_slogan:['Добавлять слоган в описание','Include tagline in summary'],desc_rating_kp:['Рейтинг КиноПоиска в описании','Kinopoisk rating in summary'],desc_rating_imdb:['Рейтинг IMDb в описании','IMDb rating in summary'],desc_rating_vote_count:['Показывать количество голосов','Include vote counts'],desc_rating_newline:['Рейтинги с новой строки','Separate ratings with newlines'],content_rating:['Возрастная маркировка','Content rating'],collections:['Коллекции TMDb','TMDb collections'],load_staff:['Актёры и съёмочная группа','Cast and crew'],load_images:['Дополнительные изображения','Additional artwork'],load_similar:['Похожие фильмы / сериалы','Similar movies / shows'],cache_hours:['Хранить ответы API, часов','Cache lifetime, hours'],requests_per_second:['Запросов в секунду','Requests per second'],search_pages:['Максимум страниц поиска','Maximum search pages'],match_threshold:['Порог автоматического совпадения','Automatic matching threshold']};
const enums={language:[['ru','Русский','Russian'],['en','Английский','English']],rating_source:[['kp','КиноПоиск','Kinopoisk'],['imdb','IMDb','IMDb'],['tmdb','TMDb','TMDb'],['rt','Rotten Tomatoes (OMDb)','Rotten Tomatoes (OMDb)']],review_source:[['kp','КиноПоиск','Kinopoisk'],['off','Отключено','Off']],trailer_source:[['kp','КиноПоиск','Kinopoisk'],['tmdb','TMDb','TMDb'],['all','Все','All'],['off','Отключено','Off']],poster_priority:[['localized','Локализованные','Localized'],['textless','Без текста','Textless'],['quality','По разрешению','Resolution']],content_rating:[['age','Возраст (RU)','Age (RU)'],['mpaa','MPAA','MPAA'],['off','Отключено','Off']]};
const limits={poster_limit:[1,30],trailer_limit:[0,30],cache_hours:[1,720],requests_per_second:[0.2,10],search_pages:[1,10],match_threshold:[50,100]};
const ix=()=>language==='en'?1:0;
const w=k=>words[k]?.[ix()]||k;
const uiText = key => (language === 'en' ? en[key] : ru[key]) || ru[key];
Object.assign(en, {
    mainNavigation: 'Panel sections',
    uiLanguage: 'Interface language',
    providerAddresses: 'Provider addresses',
    setupInPlex: 'Set up in Plex',
    connectionProtocol: 'Protocol',
    connectionNetwork: 'Network and access',
    providerAccess: 'Plex API access',
    providerTroubleshooting: 'If Plex cannot reach a provider',
    security: 'Access and security',
    securitySettings: 'Access settings',
    copyMovies: 'Copy movie provider address',
    copyShows: 'Copy show provider address',
    loginTitle: 'Sign in to the panel',
    loginButton: 'Sign in',
    step2: 'Set agent priority',
    step2Text: 'Choose Plex Movie as the primary agent for films and add Kinopoisk Movies. For series, choose Plex Series and add Kinopoisk Shows. Move Kinopoisk higher for metadata priority, or set it as primary to use it for matching.',
    step3Text: 'Assign the new agents to separate test libraries. Refresh metadata and check titles, posters, seasons and episodes.',
    addressNote: 'Make sure the Plex server can reach this address and port. If you opened the panel through an SSH tunnel, replace localhost with the VM address. If you restrict access by IP, allow the address Plex connects from.',
});
Object.assign(ru, {
    copyMovies: 'Скопировать адрес для фильмов',
    copyShows: 'Скопировать адрес для сериалов',
});
Object.assign(words, {
    running: ['Сервис работает', 'Service is running'],
    serviceUnavailable: ['Сервис недоступен', 'Service unavailable'],
    authOn: ['Включена', 'Enabled'],
    authOff: ['Выключена', 'Disabled'],
    copyFallback: ['Адрес выделен. Скопируйте его вручную.', 'Address selected. Copy it manually.'],
});
let loginFailure = null;
function node(tag,text,cls){const n=document.createElement(tag);if(text!==undefined)n.textContent=text;if(cls)n.className=cls;return n;}
let noticeTimer;
function notice(message,error=false) {
    const n=$('#notice');
    n.textContent=message;
    n.classList.toggle('error',error);
    n.hidden=false;
    clearTimeout(noticeTimer);
    noticeTimer=setTimeout(()=>n.hidden=true,error?12000:6000);
}
function errorText(e){const codes={invalid_provider_ip_allowlist:['Проверьте IP-адреса и подсети: до 64 записей, IPv4/IPv6 в формате CIDR','Check IP addresses and subnets: up to 64 IPv4/IPv6 CIDR entries'],invalid_auth_username:['Введите имя пользователя','Enter a username'],invalid_auth_password:['Пароль должен содержать от 12 до 128 символов','Password must be 12 to 128 characters'],auth_credentials_required:['Для включения входа задайте имя пользователя и пароль','Set a username and password to enable sign-in'],invalid_auth_enabled:['Некорректное значение настройки авторизации','Invalid authentication setting'],auth_busy:['Сервис занят проверкой пароля. Повторите попытку.','Password service is busy. Please retry.'],auth_password_mismatch:['Пароли не совпадают','Passwords do not match'],current_password_required:['Введите текущий пароль для смены учётных данных','Enter the current password to change credentials'],auth_disabled:['Вход с паролем выключен','Password sign-in is disabled'],unauthorized:['Имя пользователя или пароль неверны','Incorrect username or password'],rate_limited:['Слишком много попыток входа. Подождите минуту.','Too many sign-in attempts. Wait one minute.'],invalid_tls_material:['Вставьте PEM-сертификат и приватный ключ','Paste a PEM certificate and private key'],invalid_tls_certificate:['Не удалось распознать PEM-сертификат','The PEM certificate could not be recognized'],invalid_tls_private_key:['Не удалось распознать PEM-приватный ключ','The PEM private key could not be recognized'],invalid_tls_pair:['Сертификат повреждён или не соответствует приватному ключу','The certificate is invalid or does not match the private key'],tls_material_too_large:['Файл сертификата или ключа слишком большой','The certificate or key is too large'],key_required:['Сначала сохраните API-ключ в разделе «Источники»','Save an API key on the Sources page first'],'401':['API-ключ отклонён источником','API key rejected by source'],'402':['Квота API исчерпана','API quota exhausted'],'403':['Источник отказал в доступе','Source denied access'],'429':['Слишком много запросов','Too many requests'],connection_error:['Не удалось связаться с источником','Could not connect to source'],not_found:['Карточка не найдена','Item not found']};return codes[e.code||e.error]?.[ix()]||(language==='ru'?'Ошибка: ':'Error: ')+(e.code||e.error||e.message||'request_failed');}
async function api(path,data){let r;try{r=await fetch('/api/'+path,{method:data===undefined?'GET':'POST',headers:data===undefined?{}:{'Content-Type':'application/json'},body:data===undefined?undefined:JSON.stringify(data)});}catch(e){throw {error:'connection_error'};}const result=await r.json();if(!r.ok){if(r.status===401&&path!=='login'&&authState.enabled)showLogin();throw result;}return result;}
async function action(button,fn){button.disabled=true;try{await fn();}catch(e){notice(errorText(e),true);}finally{button.disabled=false;}}
function showPage(name, moveFocus = false) {
    showMenu(false);
    if (name!=='detail') {detailId++; detailData=null; $('#detail').replaceChildren();}
    $('#quickSearch').hidden = name==='preview';
    page = name;
    for (const section of all('[data-view]')) {
        section.hidden = section.dataset.view !== name;
        if (!section.hidden && moveFocus) {
            const heading = section.querySelector('h1');
            heading.tabIndex = -1;
            heading.focus({preventScroll: true});
        }
    }
    for (const button of all('[data-page]')) {
        const selected = button.dataset.page === (name==='detail'?returnPage:name);
        button.classList.toggle('active', selected);
        if (selected) button.setAttribute('aria-current', 'page');
        else button.removeAttribute('aria-current');
    }
    $('#notice').hidden = true;
    window.scrollTo(0, 0);
    if (name === 'logs') renderLogs();
}

function translate() {
    document.documentElement.lang = language;
    for (const node of all('[data-i18n]')) node.textContent = uiText(node.dataset.i18n);
    for (const node of all('[data-i18n-label]')) node.setAttribute('aria-label', uiText(node.dataset.i18nLabel));
    for (const select of all('[data-language-select]')) select.value = language;
    renderLoginError();
    if ($('#appShell').hidden) return;
    if (page==='detail' && detailData) renderDetail(detailData);
    renderSources();
    renderSettings();
    renderProviderIpAllowlist();
    renderAuthSettings();
    refresh();
    renderMappings();
    syncProxyState();
    if (page === 'logs') renderLogs();
}
Object.assign(en, {
    menu:'Menu', library:'Library', options:'Settings', system:'Service', find:'Search',
    safe:'Security', recent:'Recent Plex cards', toLogs:'Logs ↗', allSources:'All ↗',
    allLogs:'All events', errors:'Errors only', filter:'Filter events', back:'← Back',
    filmTitle:'Title or Kinopoisk ID', yearLabel:'Year', kind:'Media type', plexCard:'Plex card',
});
Object.assign(ru, {
    filter:'Фильтр событий', filmTitle:'Название или ID Кинопоиска', yearLabel:'Год', kind:'Тип медиа',
});
const tr = (ruText, enText) => language === 'en' ? enText : ruText;
const sources = [
    ['kp','Кинопоиск','Kinopoisk','К','Фильмы, сериалы, рейтинги, актёры и изображения.','Movies, shows, ratings, cast and artwork.'],
    ['tmdb','TMDB','TMDB','TMDB','Коллекции, студии, дополнительные изображения и видео.','Collections, studios, additional artwork and videos.'],
    ['fanart','Fanart.tv','Fanart.tv','ƒ','Постеры, фоны и логотипы. Для сопоставления нужен TMDB.','Posters, backgrounds and logos. Matching requires TMDB.'],
    ['omdb','OMDb','OMDb','OMDb','Рейтинг Rotten Tomatoes, если он доступен в OMDb.','Rotten Tomatoes ratings when supplied by OMDb.']
];
let lastChecks = {}, recent = [], returnPage = 'overview', lastButton, detailData;
let logEntries = [], sourceEvents = [], refreshId = 0, detailId = 0;
const sourceName = id => sources.find(s => s[0] === id)?.[1+ix()] || id;

function mark(id, text) {
    const n = node('span',text,'mark '+id);
    n.setAttribute('aria-hidden','true');
    return n;
}
function sourceState(id) {
    if (!settings[id+'_key_configured']) return tr('Без ключа','No key');
    const check = lastChecks[id];
    const label = check ? (check.ok ? tr('Доступен','Available') : tr('Ошибка','Failed')) +
        ' · ' + check.time.toLocaleTimeString(language,{hour:'2-digit',minute:'2-digit'}) :
        tr('Не проверен','Unchecked');
    return w('configured')+' · '+label;
}
function sourceSummary() {
    const list = $('#sourceSummary');
    list.replaceChildren();
    for (const [id,ruName,enName,logo] of sources) {
        const saved = settings[id+'_key_configured'];
        const row = node('button',undefined,'item source-summary'+(saved?' configured':''));
        const info = node('span',undefined,'item-copy');
        info.append(node('b',tr(ruName,enName)),node('small',sourceState(id),lastChecks[id]?.ok===false?'error':''));
        row.append(mark(id,logo),info,node('span',saved?'›':'+','arrow'));
        row.onclick = () => {
            showPage('sources',true);
            $('#'+id+'_key').focus();
        };
        list.append(row);
    }
}
function renderSources() {
    const root = $('#sourceCards');
    const drafts = new FormData($('#sourcesForm'));
    root.replaceChildren();
    for (const [id,ruName,enName,logo,descRu,descEn] of sources) {
        const title = tr(ruName,enName), key = id+'_key', saved = settings[key+'_configured'];
        const card = node('article',undefined,'card source-card');
        const head = node('div',undefined,'sourcehead');
        head.append(mark(id,logo),node('h2',title),node('span',w(id==='kp'?'required':'optional'),'badge'));
        const state = node('small',sourceState(id),'source-state');
        state.setAttribute('aria-live','polite');
        const label = node('label',(id==='kp'?'Kinopoisk Unofficial':title)+' API key');
        label.htmlFor = key;
        const input = node('input');
        Object.assign(input,{id:key,name:key,type:'password',autocomplete:'off',
            value:drafts.get(key)||'',placeholder:w(saved?'keyHint':'needed')});
        const buttons = node('div',undefined,'sourcebuttons');
        const check = node('button',w('check'),'quiet'), clear = node('button',w('remove'),'quiet');
        check.type = clear.type = 'button';
        clear.hidden = !saved;
        function sync() {
            const dirty = Boolean(input.value);
            card.classList.toggle('configured',saved || dirty);
            check.disabled = !saved || dirty || Boolean($('#proxy_url').value);
            state.textContent = dirty ? tr('Сохраните новый ключ для проверки','Save the new key to verify it') :
                $('#proxy_url').value ? tr('Сначала сохраните прокси','Save the proxy first') : sourceState(id);
            state.classList.toggle('error',!dirty && lastChecks[id]?.ok===false);
        }
        input.oninput = sync;
        check.onclick = async () => {
            const checks = lastChecks;
            check.disabled = true;
            state.textContent = w('loading');
            try {
                await api('check',{source:id});
                checks[id] = {ok:true,time:new Date()};
                if (checks===lastChecks) notice(title+' · '+w('success'));
            } catch (e) {
                checks[id] = {ok:false,time:new Date()};
                if (checks===lastChecks) notice(title+' · '+errorText(e),true);
            } finally {sync(); sourceSummary();}
        };
        clear.onclick = () => clearSecret(key,clear);
        buttons.append(check,clear);
        card.append(head,node('p',tr(descRu,descEn)),label,input,state,buttons);
        root.append(card);
        sync();
    }
    sourceSummary();
}
$('#proxy_url').addEventListener('input',()=>{
    for (const input of all('#sourceCards input')) input.oninput();
});

function poster(src) {
    const frame = node('span',undefined,'poster');
    frame.setAttribute('aria-hidden','true');
    if (src) {
        const img = node('img');
        img.alt = '';
        img.loading = 'lazy';
        img.onerror = () => img.remove();
        img.src = src;
        frame.append(img);
    }
    return frame;
}
function mediaType(kind) {
    return kind==='movies' ? tr('Фильм','Movie') : tr('Сериал','TV show');
}
function mediaRow(m,kind,score=false) {
    const button = node('button',undefined,'item media-row');
    const text = node('span',undefined,'item-copy');
    text.append(node('b',m.title),node('small',[mediaType(kind),m.year].filter(Boolean).join(' · ')));
    button.append(poster(m.thumb),text,node('span',score?String(m.score)+'%':'›',score?'score':'arrow'));
    button.onclick = () => detail(m.ratingKey,kind,button);
    return button;
}
function renderOverview() {
    const film = recent[0], hasKey = settings.kp_key_configured;
    const image = $('#heroImage'), cta = $('#heroAction');
    const artwork = film?.art || film?.thumb;
    if (artwork && image.getAttribute('src')!==artwork) {
        image.hidden = true;
        image.onload = () => image.hidden = false;
        image.onerror = () => image.hidden = true;
        image.src = artwork;
    } else if (!artwork) {
        image.hidden = true;
        image.removeAttribute('src');
    }
    image.classList.toggle('vertical',Boolean(film && !film.art));
    $('#heroLabel').textContent = film ? tr('Последний запрос Plex','Latest Plex request') : 'Plex · Kinopoisk';
    $('#heroTitle').textContent = film?.title || (hasKey ? tr('Найдите фильм или сериал','Find a movie or show') :
        tr('Подключите Кинопоиск','Connect Kinopoisk'));
    $('#heroMeta').textContent = film ?
        [film.year,film.genre || mediaType(film.kind),film.rating && tr('КП ','KP ')+film.rating.toLocaleString(language)].filter(Boolean).join('  ·  ') :
        hasKey ? tr('Посмотрите, какие данные получит Plex.','Preview the metadata Plex will receive.') :
            tr('Добавьте ключ, чтобы получать описания, рейтинги и постеры.','Add your API key for summaries, ratings and posters.');
    cta.hidden = false;
    cta.textContent = (film ? uiText('plexCard') : uiText(hasKey?'find':'sources'))+' ↗';
    cta.onclick = () => film ? detail(film.ratingKey,film.kind,cta) : showPage(hasKey?'preview':'sources',true);
    const list = $('#recentCards');
    list.replaceChildren();
    for (const item of recent.slice(1)) list.append(mediaRow(item,item.kind));
    if (recent.length<2) {
        const hint = node('p',tr('Здесь появятся другие фильмы и сериалы, когда Plex запросит их метаданные.',
            'More titles will appear when Plex requests their metadata.'),'muted');
        const connect = node('button',uiText('connect')+' ↗','link');
        connect.onclick = () => showPage('connect',true);
        list.append(hint,connect);
    }
    sourceSummary();
}

function showMenu(open) {
    $('#menuToggle').setAttribute('aria-expanded', String(open));
    $('#nav').classList.toggle('open',open);
}
$('#menuToggle').onclick = () => showMenu(!$('#nav').classList.contains('open'));
document.addEventListener('keydown',e=>{
    if (e.key==='Escape' && $('#nav').classList.contains('open')) {
        showMenu(false);
        $('#menuToggle').focus();
    }
});

function syncProxyState(){const card=$('#proxyCard'),input=$('#proxy_url'),badge=$('#proxyBadge');if(!card||!input||!badge)return;const configured=settings.proxy_url_configured;card.classList.toggle('configured',configured||Boolean(input.value));badge.textContent=configured?w('configuredLabel'):w('optional');badge.classList.toggle('saved',configured);input.placeholder=configured?w('keyHint'):'http://proxy:port';input.oninput=()=>card.classList.toggle('configured',configured||Boolean(input.value));}
function renderAuthSettings() {
    const enabled = Boolean(settings.auth_enabled);
    $('#overviewAuth').textContent = uiText(enabled ? 'authBadgeOn' : 'authBadgeOff');
    const toggle = $('#authEnabled');
    if (document.activeElement !== toggle) toggle.checked = enabled;
    $('#authCredentials').hidden = !toggle.checked;
    $('#authCard').classList.toggle('configured', enabled);
    const badge = $('#authBadge');
    badge.textContent = uiText(enabled ? 'authBadgeOn' : 'authBadgeOff');
    badge.classList.toggle('saved', enabled);
    const help = $('#authModeHelp');
    help.dataset.i18n = enabled ? 'authModeEnabled' : 'authModeOpen';
    help.textContent = uiText(help.dataset.i18n);
    const username = $('#authUsername');
    if (authState.username && document.activeElement !== username && !username.value) {
        username.value = authState.username;
    }
    $('#authCurrentPassword').hidden = !authState.enabled;
    $('label[for="authCurrentPassword"]').hidden = !authState.enabled;
    const needsSetup = toggle.checked && !authState.configured;
    username.required = needsSetup;
    $('#authPassword').required = needsSetup;
    $('#authPasswordConfirm').required = needsSetup;
}
function renderProviderIpAllowlist(){const card=$('#providerIpAllowlistCard'),input=$('#providerIpAllowlist'),badge=$('#providerIpAllowlistBadge');if(!card||!input||!badge)return;const value=settings.provider_ip_allowlist||'',configured=Boolean(value.trim());$('#connectionIpState').textContent=w(configured?'ipLimitOn':'ipLimitOff');if(document.activeElement!==input)input.value=value;card.classList.toggle('configured',configured||Boolean(input.value.trim()));badge.textContent=w(configured?'ipLimitOn':'ipLimitOff');badge.classList.toggle('saved',configured);input.oninput=()=>card.classList.toggle('configured',configured||Boolean(input.value.trim()));}
function renderSettings(){const root=$('#settingsFields');root.replaceChildren();for(const [title,keys] of [[['Карточка','Card'],['language','load_staff','actors_eng','content_rating','collections','load_similar']],[['Изображения и материалы','Artwork and materials'],['load_images','poster_priority','poster_limit','review_source','trailer_source','trailer_limit','extra_all']],[['Рейтинги и описание','Ratings and summary'],['rating_source','desc_show_slogan','desc_rating_kp','desc_rating_imdb','desc_rating_vote_count','desc_rating_newline']],[['Поиск и запросы','Matching and requests'],['lookup_by_kinopoisk_id','match_threshold','search_pages','cache_hours','requests_per_second']]]){const card=node('article',undefined,'card');card.append(node('h2',title[ix()]));for(const key of keys){const field=node('div',undefined,'field'),label=node('label',labels[key][ix()]);label.htmlFor='setting_'+key;let input;if(enums[key]){input=node('select');enums[key].forEach(([value,r,e])=>{const o=node('option',language==='en'?e:r);o.value=value;input.append(o);});input.value=settings[key];}else{input=node('input');input.type=typeof settings[key]==='boolean'?'checkbox':'number';if(input.type==='checkbox')input.checked=settings[key];else{input.value=settings[key];[input.min,input.max]=limits[key];input.step=key==='requests_per_second'?'0.1':'1';}}input.id='setting_'+key;input.name=key;field.append(label,input);card.append(field);}root.append(card);}}
async function refresh() {
    const service = $('#serviceState');
    const id = ++refreshId;
    try {
        const [status, cards] = await Promise.all([api('status'),api('recent')]);
        if (id!==refreshId) return;
        recent = cards.items;
        renderOverview();
        service.textContent = w('running');
        service.dataset.state = 'up';

        $('#cacheCount').textContent = status.cache_entries;
        $('#appVersion').textContent = 'v' + status.version;
        const tls = $('#tlsBadge');
        tls.textContent = w(status.tls ? 'tlsOn' : 'tlsOff');
        tls.classList.toggle('saved', status.tls);
        $('#tlsCard').classList.toggle('configured', status.tls_configured);
        $('#tlsClear').hidden = !status.tls_stored;
        $('#tlsRestartInfo').hidden = !status.tls_restart_required;
        const events = $('#events');
        events.replaceChildren();
        if (!status.events.length) events.append(node('p', w('empty'), 'muted'));
        for (const event of status.events) {
            const time = new Date(event.time * 1000).toLocaleTimeString(language);
            events.append(node('div', time + ' · ' + event.source + ' · ' + event.code, 'event'));
        }
        sourceEvents = status.events;
        if (page==='logs') displayLogs();
    } catch (error) {
        if (id!==refreshId) return;
        service.textContent = w('serviceUnavailable');
        service.dataset.state = 'down';
        notice(errorText(error), true);
    }
}
function logLabel(path) {
    const labels = {
        'auth':uiText('authTitle'), 'auth-state':tr('Режим входа','Access mode'),
        'login':uiText('loginButton'), 'logout':uiText('logout'), 'settings':uiText('options'),
        'check':tr('Проверка источника','Verify source'), 'mappings':uiText('manualMapping'),
        'preview':uiText('preview'), 'tls':uiText('tlsSave'), 'clear-tls':uiText('tlsClear'),
        'cache-clear':uiText('clearCache'), 'clear-secret':tr('Удаление ключа или прокси','Remove key or proxy'),
        matches:tr('Поиск совпадений','Match titles'), images:tr('Изображения','Artwork'),
        children:tr('Сезоны или серии','Seasons or episodes'), grandchildren:tr('Серии','Episodes'),
        extras:tr('Дополнительные материалы','Extras'), movies:uiText('movies'), shows:uiText('shows')
    };
    const key = path.match(/\/(kp-\d+)/)?.[1];
    const title = recent.find(m=>m.ratingKey===key)?.title;
    return [title,labels[path.split('/').pop()] || tr('Карточка Plex','Plex metadata')].filter(Boolean).join(' · ');
}
function logRow(event,source) {
    const error = source ? !['tls_config_saved','tls_config_cleared'].includes(event.code) : event.status>=400;
    if ($('#logFilter').value==='errors' && !error) return;
    const row = node('div',undefined,'logrow'+(error?' error':''));
    const info = node('div',undefined,'item-copy');
    const label = source ? (event.source==='service'?uiText('system'):sourceName(event.source)) : logLabel(event.path);
    const description = source ? event.code : event.method+' '+event.path;
    info.append(node('b',label),node('code',description));
    row.append(node('time',new Date(event.time*1000).toLocaleString(language)),info,
        node('span',source?(error?tr('Ошибка','Error'):'OK'):String(event.status),'status'));
    $(source?'#sourceLogs':'#requestLogs').append(row);
}
function displayLogs() {
    for (const id of ['#requestLogs','#sourceLogs']) $(id).replaceChildren();
    for (const e of logEntries) logRow(e,false);
    for (const e of sourceEvents) logRow(e,true);
    for (const id of ['#requestLogs','#sourceLogs']) {
        if (!$(id).childElementCount) $(id).append(node('p',w('empty'),'muted'));
    }
}
$('#logFilter').onchange = displayLogs;
async function renderLogs() {
    try {
        const [result,status] = await Promise.all([api('logs?limit=100'),api('status')]);
        logEntries = result.entries;
        sourceEvents = status.events;
        displayLogs();
    } catch (e) {notice(errorText(e),true);}
}
function renderDetail({metadata:m,supplements}) {
    const article = node('article',undefined,'card detail-card');
    const head = node('div',undefined,'detail-head'), info = node('div');
    const tags = field => (m[field]||[]).slice(0,8).map(x=>x.tag).join(', ');
    info.append(node('h2',m.title),node('small',[m.originalTitle,m.year,tags('Genre'),m.contentRating].filter(Boolean).join(' · ')));
    if (m.rating!=null) info.append(node('div','★ '+m.rating.toLocaleString(language)+' / 10','score'));
    if (m.summary) info.append(node('p',m.summary,'summary'));
    for (const [field,label] of [['Director',tr('Режиссёр','Director')],['Role',tr('В ролях','Cast')]]) {
        if (tags(field)) info.append(node('h3',label),node('p',tags(field)));
    }
    head.append(poster(m.thumb),info);
    article.append(head);
    if (supplements.videos.length) {
        article.append(node('h3',w('videos')));
        for (const video of supplements.videos) {
            const link = node('a',video.name || video.source);
            link.href = video.url;
            link.target = '_blank';
            link.rel = 'noopener noreferrer';
            const p = node('p');
            p.append(link);
            article.append(p);
        }
    }
    if (supplements.reviews.length) {
        const reviews = node('details');
        reviews.append(node('summary',w('reviews')));
        for (const r of supplements.reviews) reviews.append(node('h3',r.title||r.author),node('p',r.text));
        article.append(reviews);
    }
    const raw = node('details');
    raw.append(node('summary',w('raw')),node('pre',JSON.stringify(m,null,2),'metadata'));
    article.append(raw);
    $('#detail').replaceChildren(article);
}
async function detail(key,kind,button) {
    const id = ++detailId;
    returnPage = page;
    lastButton = button;
    detailData = null;
    $('#detail').replaceChildren(node('p',w('loading')));
    showPage('detail',true);
    try {
        const result = await api('preview',{key,kind});
        if (id!==detailId || page!=='detail') return;
        detailData = result;
        renderDetail(result);
    } catch (e) {
        if (id===detailId) $('#detail').replaceChildren(node('p',errorText(e),'error'));
    }
}
$('#backDetail').onclick = () => {
    showPage(returnPage,true);
    if (lastButton?.isConnected) lastButton.focus();
};

async function enter(moveFocus = false) {
    settings = await api('settings');
    authState = await api('auth-state');
    $('#loginPanel').hidden = true;
    $('#bootError').hidden = true;
    $('#appShell').hidden = false;
    $('#logout').hidden = !settings.auth_enabled;
    for (const address of all('[data-provider-url]')) {
        address.textContent = location.origin + '/providers/' + address.dataset.providerUrl;
    }
    for (const protocol of all('[data-connection-protocol]')) {
        protocol.textContent = location.protocol === 'https:' ? 'HTTPS' : 'HTTP';
    }
    translate();
    showPage(page, moveFocus);
}

function renderLoginError() {
    $('#loginError').textContent = loginFailure ? errorText(loginFailure) : '';
    const password = $('#authLoginPassword');
    if (loginFailure?.error === 'unauthorized') password.setAttribute('aria-invalid', 'true');
    else password.removeAttribute('aria-invalid');
}

function showLogin() {
    $('#appShell').hidden = true;
    $('#bootError').hidden = true;
    $('#loginPanel').hidden = false;
    $('#authLoginUsername').focus();
    lastChecks={};
    $('#sourcesForm').reset();
    $('#tlsForm').reset();
    $('#authForm').reset();
    $('#detail').replaceChildren();
    detailId++;
    detailData=null;
    page='overview';
}

async function boot() {
    try {
        authState = await api('auth-state');
        await enter();
    } catch (error) {
        if (authState.enabled && error.error === 'unauthorized') {
            showLogin();
            return;
        }
        const alert = $('#bootError');
        alert.textContent = errorText(error);
        alert.hidden = false;
    }
}
async function clearSecret(name,button) {
    if (!confirm(w('deleteConfirm'))) return;
    await action(button,async()=>{
        settings=await api('clear-secret',{name});
        $('#'+name).value='';
        lastChecks={};
        renderSources();
        syncProxyState();
        notice(w('saved'));
        refresh();
    });
}
async function renderMappings(){const root=$('#mappings');root.replaceChildren();try{const mappings=await api('mappings');Object.entries(mappings).forEach(([hint,kp])=>{const row=node('div',undefined,'endpoint');row.append(node('code',hint+' → kp-'+kp));const b=node('button',w('remove'),'quiet');b.onclick=()=>action(b,async()=>{await api('mappings',{hint,kp:null});renderMappings();});row.append(b);root.append(row);});}catch(e){notice(errorText(e),true);}}

for (const select of all('[data-language-select]')) {
    select.onchange = () => {
        language = select.value;
        localStorage.setItem('uiLanguage', language);
        translate();
    };
}
for (const button of all('[data-page], [data-go]')) {
    button.onclick = () => {
        const view = button.dataset.page || button.dataset.go;
        showPage(view, true);
        if (view === 'overview') refresh();
        if (view === 'preview') $('#searchTitle').focus();
    };
}
$('#loginForm').oninput = () => {
    loginFailure = null;
    renderLoginError();
};
$('#loginForm').onsubmit = async event => {
    event.preventDefault();
    const button = $('#loginButton');
    const password = $('#authLoginPassword');
    button.disabled = true;
    loginFailure = null;
    renderLoginError();
    try {
        await api('login', {username: $('#authLoginUsername').value, password: password.value});
        password.value = '';
        await enter(true);
    } catch (error) {
        loginFailure = error;
        renderLoginError();
        password.focus();
    } finally {
        button.disabled = false;
    }
};
$('#authEnabled').onchange=renderAuthSettings;
$('#authForm').onsubmit=e=>{e.preventDefault();action(e.submitter,async()=>{const enabled=$('#authEnabled').checked,enteredUsername=$('#authUsername').value.trim(),password=$('#authPassword').value,confirmPassword=$('#authPasswordConfirm').value,usernameChanged=Boolean(enteredUsername&&enteredUsername!==authState.username),credentials=Boolean(password||usernameChanged),data={enabled};if(enabled&&credentials){data.username=enteredUsername||authState.username;data.password=password;data.password_confirm=confirmPassword;if(settings.auth_enabled)data.current_password=$('#authCurrentPassword').value;}authState=await api('auth',data);settings.auth_enabled=authState.enabled;$('#authPassword').value='';$('#authPasswordConfirm').value='';$('#authCurrentPassword').value='';$('#logout').hidden=!authState.enabled;if(authState.enabled&&authState.username)$('#authUsername').value=authState.username;renderAuthSettings();notice(w('saved'));});};
$('#logout').onclick=()=>action($('#logout'),async()=>{await api('logout',{});location.reload();});
$('#sourcesForm').onsubmit=e=>{e.preventDefault();action(e.submitter,async()=>{const data=Object.fromEntries(new FormData(e.target));settings=await api('settings',data);e.target.reset();lastChecks={};renderSources();syncProxyState();notice(w('saved'));refresh();});};
$('#settingsForm').onsubmit=e=>{e.preventDefault();action(e.submitter,async()=>{const data={};all('#settingsForm [name]').forEach(n=>data[n.name]=n.type==='checkbox'?n.checked:n.type==='number'?Number(n.value):n.value);settings=await api('settings',data);notice(w('saved'));refresh();});};
$('#providerIpAllowlistForm').onsubmit=e=>{e.preventDefault();action(e.submitter,async()=>{settings=await api('settings',{provider_ip_allowlist:$('#providerIpAllowlist').value});renderProviderIpAllowlist();notice(w('saved'));});};
$('#tlsForm').onsubmit=e=>{e.preventDefault();if(location.protocol!=='https:'&&!confirm(w('tlsHttpConfirm')))return;action(e.submitter,async()=>{await api('tls',{certificate:$('#tlsCertificate').value,private_key:$('#tlsPrivateKey').value});e.target.reset();notice(w('tlsRestartNotice'));refresh();});};
$('#tlsClear').onclick=()=>{if(!confirm(w('deleteConfirm')))return;action($('#tlsClear'),async()=>{await api('clear-tls',{});notice(w('tlsClearedNotice'));refresh();});};
$('#searchForm').onsubmit = e => {
    e.preventDefault();
    action(e.submitter,async()=>{
        const root = $('#searchResults'), kind = $('#searchKind').value;
        root.replaceChildren(node('p',w('loading')));
        try {
            const result = await api('preview',{kind,title:$('#searchTitle').value,year:$('#searchYear').value||null});
            root.replaceChildren(...result.matches.map(m=>mediaRow(m,kind,true)));
            if (!result.matches.length) root.append(node('p',w('noMatches')));
        } catch (e) {root.replaceChildren(); throw e;}
    });
};
$('#mappingForm').onsubmit=e=>{e.preventDefault();action(e.submitter,async()=>{await api('mappings',{hint:$('#mappingHint').value,kp:Number($('#mappingId').value)});await renderMappings();notice(w('saved'));});};
$('#refresh').onclick=()=>action($('#refresh'),refresh);
$('#refreshLogs').onclick=()=>action($('#refreshLogs'),renderLogs);
$('#clearCache').onclick=()=>{if(confirm(w('cacheConfirm')))action($('#clearCache'),async()=>{await api('cache-clear',{});refresh();notice(w('saved'));});};
all('[data-clear]').forEach(b=>b.onclick=()=>clearSecret(b.dataset.clear,b));
async function copyAddress(address) {
    if (navigator.clipboard) {
        try {
            await navigator.clipboard.writeText(address.textContent);
            return true;
        } catch {
            // Fall back to the same selection used on HTTP installations.
        }
    }
    const selection = window.getSelection();
    const range = document.createRange();
    range.selectNodeContents(address);
    selection.removeAllRanges();
    selection.addRange(range);
    try {
        if (document.execCommand?.('copy')) {
            selection.removeAllRanges();
            return true;
        }
    } catch {
        // Keep the address selected for manual copying.
    }
    return false;
}

for (const button of all('[data-copy]')) {
    button.onclick = async () => {
        const address = document.getElementById(button.dataset.copy);
        notice(w(await copyAddress(address) ? 'copied' : 'copyFallback'));
    };
}
translate();boot();
