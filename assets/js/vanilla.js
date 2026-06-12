// Loading shit
(function () {

    function createLoader() {
        var box = document.querySelector('.loginbox');
        if (!box) return null;

        box.classList.add('auth0-loading');

        var loader = document.createElement('img');
        loader.src = '/assets/i/squareloading.gif';
        loader.id = 'auth0-loader';
        loader.className = 'auth0-loader';

        box.appendChild(loader);

        return loader;
    }

    function hideLoader(loader) {
        if (loader && loader.parentNode) {
            loader.parentNode.removeChild(loader);
        }
        var box = document.querySelector('.loginbox');
        if (box) box.classList.remove('auth0-loading');
    }

    var loader = createLoader();

    var checkInterval = setInterval(function () {
        if (window.auth0Client && typeof window.auth0Client === 'object') {
            clearInterval(checkInterval);
            hideLoader(loader);
        }
    }, 100);

    setTimeout(function () {
        clearInterval(checkInterval);
        hideLoader(loader);
    }, 15000);

})();

// Get commit info
async function loadLatestCommit() {
    const username = "bacsmegyeilakos";
    const repo = "bacsmegyeilakos.github.io";

    const url = `https://api.github.com/repos/${username}/${repo}/commits`;

    try {
        const response = await fetch(url);

        if (!response.ok) {
            throw new Error("Failed to fetch commits");
        }

        const commits = await response.json();
        const latest = commits[0];

        const message = latest.commit.message;
        const author = latest.commit.author.name;
        const date = new Date(latest.commit.author.date).toLocaleString();

        document.getElementById("commit-info").textContent =
            `Page revision: "${message}" on ${date}`;

    } catch (error) {
        document.getElementById("commit-info").textContent =
            "Could not load commit information.";
        console.error(error);
    }
}

loadLatestCommit();