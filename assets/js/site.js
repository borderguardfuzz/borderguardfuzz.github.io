$(document).ready(function () {

    $("#infoToggleButton").click(function () {

        $("#websiteInfoDropdown").toggleClass("open");

        $(this).toggleClass("active");

        const expanded =
            $(this).attr("aria-expanded") === "true";

        $(this).attr(
            "aria-expanded",
            !expanded
        );
    });

    $(document).click(function (event) {

        if (
            !$(event.target).closest(
                ".site-notice-button, .site-notice-dropdown"
            ).length
        ) {
            $("#websiteInfoDropdown").removeClass("open");

            $("#infoToggleButton")
                .removeClass("active")
                .attr("aria-expanded", "false");
        }
    });

});

$(document).ready(function(){

    $(".menu-toggle").click(function(){

        $(this).toggleClass("active");

        $(".menu").toggleClass("active");

    });

});