<template>
<v-container class="pa-6">
    <v-card class="mb-6">
        <v-card-title>Check Your Own Github Repo Notification Subscription Watching List <v-icon :icon="icon.eyeOutline"></v-icon> </v-card-title>
        <v-card-text>
            <p class="mb-4 d-flex gap-3 align-center flex-wrap">
                <a href="https://github.com/settings/personal-access-tokens" target="_blank" class="text-primary">
                    Go to GitHub Fine-grained personal access tokens page
                </a>
                <v-btn variant="outlined" size="small" @click="openTokenHelp = true" class="ml-4">
                    Help
                </v-btn>
            </p>

            <v-dialog v-model="openTokenHelp" :persistent="false" max-width="600">
                <v-card>
                    <v-card-title>{{ i18nTexts.title }}</v-card-title>
                    <v-card-text>
                        <p v-html="i18nTexts.content"></p>
                        <div class="mt-3">
                            <a href="https://docs.github.com/en/authentication/keeping-your-account-and-data-secure/creating-a-personal-access-token" target="_blank" rel="noopener" class="text-primary">
                                {{ i18nTexts.linkPatGuide }}
                            </a>
                        </div>
                        <div class="mt-3">
                            <a href="https://github.com/catscarlet/check-your-own-github-repo-notification-subscription-watching-list" target="_blank" rel="noopener" class="text-primary">
                                {{ i18nTexts.linkGitHub }}
                            </a>
                        </div>
                    </v-card-text>
                    <v-card-actions class="justify-end">
                        <v-btn color="primary" @click="openTokenHelp = false">
                            {{ i18nTexts.btnOk }}
                        </v-btn>
                    </v-card-actions>
                </v-card>
            </v-dialog>

            <v-text-field v-model="fatToken" label="Paste FAT / PAT Token" variant="outlined" class="mb-4" type="password" />
            <div class="d-flex align-center gap-5 mb-4 flex-wrap">
                <v-btn color="primary" @click="handleStart" :loading="loading">
                    Start
                </v-btn>

                <div v-if="AllSubscriptions.length > 0" class="align-self-center ml-6">
                    Subscriptions count: {{ AllSubscriptions.length }}
                </div>
            </div>
        </v-card-text>
    </v-card>

    <v-card class="mb-4">
        <v-card-text class="d-flex gap-3 align-center flex-wrap justify-space-between">
            <div class="d-flex gap-3 align-center">
                <v-btn color="primary" variant="outlined" @click="goFirst" :disabled="loading || !pageLinks.first">First Page</v-btn>
                <v-btn color="primary" variant="outlined" @click="goPrev" :disabled="loading || !pageLinks.prev">Prev Page</v-btn>
                <v-btn color="primary" variant="outlined" @click="goNext" :disabled="loading || !pageLinks.next">Next Page</v-btn>
                <v-btn color="primary" variant="outlined" @click="goLast" :disabled="loading || !pageLinks.last">Last Page</v-btn>

                <span v-if="repoList.length > 0" class="ml-2 text-caption">
                    Page {{ paginationInfo.currentPage }}
                    <span v-if="paginationInfo.totalPage"> / {{ paginationInfo.totalPage }}</span>
                    &nbsp;|&nbsp;
                    Items on current page: {{ displayRepoList.length }}
                </span>
            </div>

            <div class="d-flex gap-4 align-center">

                <v-tooltip text="Click here to Hide Fork">
                    <template #activator="{ props }">
                        <v-btn v-bind="props" density="compact" :color="hideForkTrue ? 'success' : undefined" :variant="hideForkTrue ? 'flat' : 'outlined'" @click="hideForkTrue = !hideForkTrue">
                            Hide Fork
                        </v-btn>
                    </template>
                </v-tooltip>

                <v-tooltip text="Click here to Hide Watching">
                    <template #activator="{ props }">
                        <v-btn v-bind="props" density="compact" :color="hideWatchingTrue ? 'success' : undefined" :variant="hideWatchingTrue ? 'flat' : 'outlined'" @click="hideWatchingTrue = !hideWatchingTrue">
                            Hide Watching
                        </v-btn>
                    </template>
                </v-tooltip>

                <v-tooltip text="Click here to Hide repositories with no issues">
                    <template #activator="{ props }">
                        <v-btn v-bind="props" density="compact" :color="hideNoIssueTrue ? 'success' : undefined" :variant="hideNoIssueTrue ? 'flat' : 'outlined'" @click="hideNoIssueTrue = !hideNoIssueTrue">
                            Has Issues
                        </v-btn>
                    </template>
                </v-tooltip>
            </div>
        </v-card-text>
    </v-card>

    <v-card>
        <v-data-table :items-per-page="-1" :headers="tableHeaders" :items="displayRepoList" class="elevation-1" disable-sort hide-default-footer :loading="loading" loading-text="Loading repository data…">

            <template #item.fork="{ item }">
                <v-icon :icon="item.fork ? icon.sourceFork : icon.sourceRepository"></v-icon>
            </template>

            <template #item.created_at_localstring="{ item }">
                <span class="mono-time-cell">{{ item.created_at_localstring }}</span>
            </template>

            <template #item.full_name="{ item }">
                <a :href="item.html_url" target="_blank" rel="noopener" class="text-primary url-ellipsis-cell">
                    {{ item.full_name }}
                </a>
            </template>

            <template #item.open_issues_count="{ item }">
                <a :href="item.html_url + '/issues'" target="_blank" rel="noopener" class="text-primary">
                    {{ item.open_issues_count }}
                </a>
            </template>

            <template #item.watching="{ item }">
                <span :class="item.watching ? 'text-green' : 'text-red'">{{ item.watching }}</span>
            </template>

            <template #no-data>
                <div class="text-center py-4">No repository data</div>
            </template>

        </v-data-table>
    </v-card>
</v-container>
</template>

<script setup>
import { ref, computed } from 'vue';

import { mdiEyeOutline, mdiSourceFork, mdiSourceRepository } from '@mdi/js';

const icon = {
    eyeOutline: mdiEyeOutline,
    sourceFork: mdiSourceFork,
    sourceRepository: mdiSourceRepository,
};

const i18nTexts = Object.freeze({
    title: 'Don\'t you hate it when no Notification by default?',
    content: '<p>On May 18, 2025, GitHub deprecated automatic repository watching (<a href="https://github.com/orgs/community/discussions/157470" target="_blank" class="text-primary">link</a>).</p><p>Watching for newly created repositories is set to <strong>[Participating and @mentions]</strong>.</p><p>You will not receive any email or in-site notifications unless someone mentions you in an issue or pull request.</p><p><strong>EVEN FOR YOUR OWN REPOSITORIES</strong>.</p><p>This is a poor default setting. Worse still, you can only <strong>[Unwatch]</strong> under <strong>[Settings-Notifications-Subscriptions]</strong>. What a Microslop joke.</p><p>This project helps you check the notification subscriptions for all your own repositories.</p><p>To use this tool, a fine-grained personal access token is required. Go to <a href="https://github.com/settings/personal-access-tokens" target="_blank" class="text-primary">GitHub fine-grained personal access tokens page</a> and generate a token.</p><p>Set repository access to <strong>All repositories</strong>. You need the <strong>"Metadata" permission under Repositories</strong> and the <strong>"Watching" permission under Account</strong>. Read-only permissions are sufficient. GitHub does not allow us to modify these settings outside; you still need to change them on GitHub.</p>',
    linkPatGuide: 'Go to GitHub Personal Access Token guide page',
    linkGitHub: 'For more information, please visit the project\'s GitHub repository',
    btnOk: 'OK',
});

const openTokenHelp = ref(false);
const fatToken = ref('');
const loading = ref(false);
const AllSubscriptions = ref([]);
const repoList = ref([]);
const simpleWatchingList = ref([]);
const hideForkTrue = ref(false);
const hideWatchingTrue = ref(false);
const hideNoIssueTrue = ref(false);

const paginationInfo = ref({
    currentPage: 1,
    totalPage: null,
});
let _currentRepoFetchUrl = '';

const tableHeaders = [
    {
        key: 'created_at_localstring',
        title: 'Create Time',
        width: '20em',
    },
    {
        key: 'fork',
        title: 'Is Fork',
    },
    {
        key: 'full_name',
        title: 'Repo Full Name',
    },
    {
        key: 'open_issues_count',
        title: 'Issues Count',
    },
    {
        key: 'watching',
        title: 'Watching',
    },
];

const pageLinks = ref({
    first: null,
    prev: null,
    next: null,
    last: null,
});

const displayRepoList = computed(() => {
    return repoList.value.filter(item => {
        if (hideForkTrue.value && item.fork) {
            return false;
        }
        if (hideWatchingTrue.value && item.watching) {
            return false;
        }
        if (hideNoIssueTrue.value && item.open_issues_count === 0) {
            return false;
        }
        return true;
    });
});

/*
function getRowProps({ item }) {
    const classes = [];
    if (dimForkTrue.value && item.fork) {
        classes.push('row-dim');
    }
    if (dimWatchingTrue.value && item.watching) {
        classes.push('row-dim');
    }
    return {
        class: classes.join(' ')
    };
}
*/

function parseLinkHeader(linkStr) {
    const links = {
        first: null,
        prev: null,
        next: null,
        last: null,
    };
    if (!linkStr) {
        return links;
    }
    const chunks = linkStr.split(',');
    for (const chunk of chunks) {
        const m = chunk.match(/<([^>]+)>;\s*rel="([^"]+)"/);
        if (m) {
            const url = m[1];
            const rel = m[2];
            if (Object.prototype.hasOwnProperty.call(links, rel)) {
                links[rel] = url;
            }
        }
    }
    return links;
}


function getPageFromUrl(url) {
    if (!url) {
        return null;
    }
    try {
        const u = new URL(url);
        const pageStr = u.searchParams.get('page');
        return pageStr ? Number(pageStr) : null;
    } catch (e) {
        return null;
    }
}

function calcPaginationInfo(links, currentFetchUrl) {
    let currentPage = getPageFromUrl(currentFetchUrl);
    let totalPage = getPageFromUrl(links.last);
    if (currentPage === null) {
        currentPage = 1;
    }
    if (!totalPage) {
        totalPage = null;
    }
    return {
        currentPage,
        totalPage,
    };
}

async function fetchGithub(url) {
    const headers = {
        Accept: 'application/vnd.github.v3+json',
    };
    const token = fatToken.value.trim();
    if (token) {
        headers.Authorization = `Bearer ${token}`;
    }
    const res = await fetch(url, {
        headers,
    });
    if (!res.ok) {
        throw new Error(`Request failed ${res.status}`);
    }
    return res;
}

async function fetchAllSubscriptions() {
    let result = [];
    let nextUrl = 'https://api.github.com/user/subscriptions?per_page=100';

    while (nextUrl) {
        const res = await fetchGithub(nextUrl);
        const batch = await res.json();
        result = [...result, ...batch];

        const links = parseLinkHeader(res.headers.get('link'));
        nextUrl = links.next;

        if (nextUrl) {
            await new Promise(resolve => setTimeout(resolve, 500));
        }
    }
    return result;
}

async function fetchRepos(url) {
    _currentRepoFetchUrl = url;
    const res = await fetchGithub(url);
    pageLinks.value = parseLinkHeader(res.headers.get('link'));
    paginationInfo.value = calcPaginationInfo(pageLinks.value, _currentRepoFetchUrl);
    return res.json();
}

async function handleStart() {
    loading.value = true;
    try {
        pageLinks.value = {
            first: null,
            prev: null,
            next: null,
            last: null,
        };
        paginationInfo.value = {
            currentPage: 1,
            totalPage: null,
        };

        const subs = await fetchAllSubscriptions();
        AllSubscriptions.value = subs;

        simpleWatchingList.value = subs.map(item => item.full_name);

        console.log('AllSubscriptions:', [...AllSubscriptions.value]);
        console.log('simpleWatchingList:', simpleWatchingList.value);

        const startUrl = 'https://api.github.com/user/repos?sort=created&direction=desc&per_page=100&page=1';
        const repos = await fetchRepos(startUrl);
        assignRepoList(repos);
    } catch (err) {
        console.error(err);
        alert(err.message);
    } finally {
        loading.value = false;
    }
}

function expandRepoInfo(repos) {
    for (const i in repos) {
        const created_at = repos[i].created_at;
        repos[i].created_at_localstring = ISO8601toLocaleString(created_at).readableTime;

        const full_name = repos[i].full_name;
        if (simpleWatchingList.value.includes(full_name)) {
            repos[i].watching = true;
        } else {
            repos[i].watching = false;
        }
    }
    return repos;
}

function assignRepoList(rawRepos) {
    const processed = expandRepoInfo(rawRepos);
    repoList.value = processed;
}

async function goFirst() {
    if (!pageLinks.value.first) {
        return;
    }
    loading.value = true;
    try {
        const raw = await fetchRepos(pageLinks.value.first);
        assignRepoList(raw);
    } catch (err) {
        console.error(err);
        alert(err.message);
    } finally {
        loading.value = false;
    }
}
async function goPrev() {
    if (!pageLinks.value.prev) {
        return;
    }
    loading.value = true;
    try {
        const raw = await fetchRepos(pageLinks.value.prev);
        assignRepoList(raw);
    } catch (err) {
        console.error(err);
        alert(err.message);
    } finally {
        loading.value = false;
    }
}
async function goNext() {
    if (!pageLinks.value.next) {
        return;
    }
    loading.value = true;
    try {
        const raw = await fetchRepos(pageLinks.value.next);
        assignRepoList(raw);
    } catch (err) {
        console.error(err);
        alert(err.message);
    } finally {
        loading.value = false;
    }
}

async function goLast() {
    if (!pageLinks.value.last) {
        return;
    }
    loading.value = true;
    try {
        const raw = await fetchRepos(pageLinks.value.last);
        assignRepoList(raw);
    } catch (err) {
        console.error(err);
        alert(err.message);
    } finally {
        loading.value = false;
    }
}

function ISO8601toLocaleString(isoStr) {
    const date = new Date(isoStr);
    if (isNaN(date.getTime())) {
        throw new Error('Invalid time string');
    }

    const unixMs = date.getTime();
    const unixSec = Math.floor(unixMs / 1000);

    let formatted;
    try {
        formatted = date.toLocaleString(undefined, {
            year: 'numeric',
            month: '2-digit',
            day: '2-digit',
            hour: '2-digit',
            minute: '2-digit',
            second: '2-digit',
            timeZoneName: 'short',
        });
    } catch (err) {
        formatted = date.toLocaleString('en-US', {
            year: 'numeric',
            month: '2-digit',
            day: '2-digit',
            hour: '2-digit',
            minute: '2-digit',
            second: '2-digit',
            timeZone: 'UTC',
            timeZoneName: 'short',
        });
    }

    return {
        unixMs,
        unixSec,
        readableTime: formatted,
    };
}
</script>

<style scoped>
.mono-time-cell {
    font-family: Consolas, Menlo, "Ubuntu Mono", Monaco, "Liberation Mono", monospace;
}

.url-ellipsis-cell {
    display: block;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
}
</style>
