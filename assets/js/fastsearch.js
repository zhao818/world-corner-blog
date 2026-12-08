import * as params from '@params';

let fuse;
let resList = document.getElementById('searchResults');
let sInput = document.getElementById('searchInput');
let first, last, current_elem = null;
let resultsAvailable = false;

const isEn = (document.documentElement.getAttribute('lang') || '').slice(0, 2) === 'en';

function decodeHtml(str) {
    if (!str) return '';
    const txt = document.createElement('textarea');
    txt.innerHTML = String(str).replace(/<[^>]+>/g, ' ');
    return txt.value.replace(/\s+/g, ' ').trim();
}

function escapeHtml(str) {
    return String(str || '')
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;');
}

function highlightText(text, query) {
    const clean = decodeHtml(text);
    const safe = escapeHtml(clean);
    const q = (query || '').trim();
    if (!q) return safe;
    try {
        const escapedQ = q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
        const re = new RegExp('(' + escapedQ + ')', 'gi');
        return safe.replace(re, '<mark style="background:rgba(201,165,92,0.32);color:inherit;padding:0 2px;border-radius:3px;">$1</mark>');
    } catch (_) {
        return safe;
    }
}

function runSearch(rawQuery) {
    if (!fuse || !resList) return;
    const query = (rawQuery || '').trim();
    if (!query) {
        resultsAvailable = false;
        resList.innerHTML = '';
        return;
    }

    const results = fuse.search(query);
    if (results.length !== 0) {
        let resultSet = '';
        for (let i = 0; i < results.length; i++) {
            const item = results[i].item;
            const titleHtml = highlightText(item.title, query);
            const summaryHtml = item.summary ? highlightText(item.summary, query) : '';
            const metaParts = [];
            if (item.date) metaParts.push(escapeHtml(item.date));
            if (item.section) metaParts.push(escapeHtml(item.section));
            const metaHtml = metaParts.length
                ? `<div class="entry-footer" style="margin-top:6px;font-size:0.8em;color:var(--secondary);">${metaParts.join(' · ')}</div>`
                : '';

            resultSet +=
                `<li class="post-entry">` +
                `<header class="entry-header">${titleHtml}&nbsp;»</header>` +
                (summaryHtml ? `<div class="entry-content" style="margin-top:6px;font-size:0.9em;line-height:1.55;color:var(--secondary);">${summaryHtml}</div>` : '') +
                metaHtml +
                `<a href="${escapeHtml(item.permalink)}" aria-label="${escapeHtml(decodeHtml(item.title))}"></a>` +
                `</li>`;
        }
        resList.innerHTML = resultSet;
        resultsAvailable = true;
        first = resList.firstChild;
        last = resList.lastChild;
    } else {
        resultsAvailable = false;
        const msg = isEn
            ? `No results found for “${escapeHtml(query)}”. Try another keyword or explore the <a href="/en/graph/" style="text-decoration:underline;">Knowledge Graph</a>.`
            : `没有找到与“${escapeHtml(query)}”相关的内容，可以换个关键词，或去 <a href="/graph/" style="text-decoration:underline;">知识星图</a> 逛逛。`;
        resList.innerHTML = `<li class="post-entry" style="text-align:center;padding:28px 16px;color:var(--secondary);cursor:default;">${msg}</li>`;
    }
}

window.onload = function () {
    let xhr = new XMLHttpRequest();
    xhr.onreadystatechange = function () {
        if (xhr.readyState === 4) {
            if (xhr.status === 200) {
                let data = JSON.parse(xhr.responseText);
                if (data) {
                    let options = {
                        distance: 100,
                        threshold: 0.4,
                        ignoreLocation: true,
                        keys: ['title', 'permalink', 'summary', 'content']
                    };
                    if (params.fuseOpts) {
                        options = {
                            isCaseSensitive: params.fuseOpts.iscasesensitive ?? false,
                            includeScore: params.fuseOpts.includescore ?? false,
                            includeMatches: params.fuseOpts.includematches ?? false,
                            minMatchCharLength: params.fuseOpts.minmatchcharlength ?? 1,
                            shouldSort: params.fuseOpts.shouldsort ?? true,
                            findAllMatches: params.fuseOpts.findallmatches ?? false,
                            keys: params.fuseOpts.keys ?? ['title', 'permalink', 'summary', 'content'],
                            location: params.fuseOpts.location ?? 0,
                            threshold: params.fuseOpts.threshold ?? 0.4,
                            distance: params.fuseOpts.distance ?? 100,
                            ignoreLocation: params.fuseOpts.ignorelocation ?? true
                        };
                    }
                    fuse = new Fuse(data, options);
                    const urlQ = new URLSearchParams(window.location.search).get('q');
                    if (urlQ && sInput) {
                        sInput.value = urlQ;
                        runSearch(urlQ);
                    } else if (sInput && sInput.value.trim()) {
                        runSearch(sInput.value);
                    }
                }
            } else {
                console.log(xhr.responseText);
            }
        }
    };
    xhr.open('GET', '../index.json');
    xhr.send();
};

function activeToggle(ae) {
    document.querySelectorAll('.focus').forEach(function (element) {
        element.classList.remove('focus');
    });
    if (ae) {
        ae.focus();
        document.activeElement = current_elem = ae;
        ae.parentElement.classList.add('focus');
    } else if (document.activeElement && document.activeElement.parentElement) {
        document.activeElement.parentElement.classList.add('focus');
    }
}

function reset() {
    resultsAvailable = false;
    resList.innerHTML = sInput.value = '';
    sInput.focus();
}

if (sInput) {
    sInput.onkeyup = function () {
        runSearch(this.value);
    };
    sInput.addEventListener('search', function () {
        if (!this.value) reset();
    });
}

document.onkeydown = function (e) {
    let key = e.key;
    let ae = document.activeElement;
    let searchbox = document.getElementById('searchbox');
    let inbox = searchbox ? searchbox.contains(ae) : false;

    if (ae === sInput) {
        let elements = document.getElementsByClassName('focus');
        while (elements.length > 0) {
            elements[0].classList.remove('focus');
        }
    } else if (current_elem) {
        ae = current_elem;
    }

    if (key === 'Escape') {
        reset();
    } else if (!resultsAvailable || !inbox) {
        return;
    } else if (key === 'ArrowDown') {
        e.preventDefault();
        if (ae == sInput && resList.firstChild) {
            activeToggle(resList.firstChild.lastChild);
        } else if (ae.parentElement != last && ae.parentElement.nextSibling) {
            activeToggle(ae.parentElement.nextSibling.lastChild);
        }
    } else if (key === 'ArrowUp') {
        e.preventDefault();
        if (ae.parentElement == first) {
            activeToggle(sInput);
        } else if (ae != sInput && ae.parentElement.previousSibling) {
            activeToggle(ae.parentElement.previousSibling.lastChild);
        }
    } else if (key === 'ArrowRight') {
        ae.click();
    }
};
