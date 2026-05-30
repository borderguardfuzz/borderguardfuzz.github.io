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

    $(".mobile-toggle").click(function(){
        $(".right-side").slideToggle(250);
    });

    $(window).resize(function(){

        if($(window).width() > 900){
            $(".right-side").removeAttr("style");
        }

    });

});