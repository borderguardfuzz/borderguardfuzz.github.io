async function updateUserInterface() {

    var isAuthenticated = await auth0Client.isAuthenticated();

    var authStatus = document.getElementById("auth-status");

    if (isAuthenticated) {

        if (authStatus) {
            authStatus.innerHTML = "Signed in";
        }

        addClass(".notloggedin", "hidden");

        removeClass(".loggedin", "hidden");
        removeClass(".loggedin-topbox", "hidden");
        removeClass(".logout-btn", "hidden");

        var user = await auth0Client.getUser();

        setText(".user-name", user.name);
        setText(".user-email", user.email);
        setText(".user-picture", user.picture);
        setText(".user-id", user.sub);

        var provider = "";

        if (user.sub) {
            provider = user.sub.split("|")[0];
        }

        setText(".user-provider", provider);

        var pictures = document.querySelectorAll(".user-picture");

        for (var i = 0; i < pictures.length; i++) {
            if (pictures[i].tagName.toLowerCase() === "img") {
                pictures[i].src = user.picture || "";
            }
        }

    } else {

        if (authStatus) {
            authStatus.innerHTML = "Signed out";
        }

        removeClass(".notloggedin", "hidden");

        addClass(".loggedin", "hidden");
        addClass(".loggedin-topbox", "hidden");
        addClass(".logout-btn", "hidden");

        setText(".user-name", "");
        setText(".user-email", "");
        setText(".user-id", "");
        setText(".user-provider", "");

        var pictures = document.querySelectorAll(".user-picture");

        for (var j = 0; j < pictures.length; j++) {
            if (pictures[j].tagName.toLowerCase() === "img") {
                pictures[j].src = "";
            }
        }
    }

    var loading = document.querySelector(".loading");

    if (loading) {
        loading.style.display = "none";
    }

    var userContent = document.getElementById("user-content");

    if (userContent) {
        userContent.style.display = "block";
    }
}