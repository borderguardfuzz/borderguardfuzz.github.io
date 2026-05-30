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

$(document).ready(function () {

    $('.menu-toggle').click(function () {
        $('.nav-wrapper').stop(true, true).slideToggle(300);
        $(this).toggleClass('active');
    });

    $(window).resize(function () {

        if ($(window).width() > 900) {
            $('.nav-wrapper').show();
        } else {
            $('.nav-wrapper').hide();
            $('.menu-toggle').removeClass('active');
        }

    });

});