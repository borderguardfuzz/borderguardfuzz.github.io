async function updateAuthStatus(auth0Client) {
    const statusEl = document.getElementById("auth-status");

    try {
        const isAuthenticated = await auth0Client.isAuthenticated();

        if (isAuthenticated) {
            const user = await auth0Client.getUser();
            statusEl.textContent = "Signed in as " + (user?.name || user?.email || "user");
        } else {
            statusEl.textContent = "Signed out";
        }
    } catch (err) {
        console.error("Auth0 status check failed:", err);
        statusEl.textContent = "Auth status error";
    }
}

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