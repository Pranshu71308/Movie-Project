$('#profile').click(function () {
    $.ajax({
        type: 'POST',
        url: '/Home/Profile',
        success: function (response) {
            console.log(response)
            $('#firstName').text(response.FirstName);
            $('#lastName').text(response.LastName);
            $('#email').text(response.Email);
            window.location.href = '/Home/Profile';
        },
        error: function () {
            alert("Unable to logout...");
        }
    });
});
$('#logout').click(function () {
    $.ajax({
        type: 'POST',
        url: '/Home/Logout',
        success: function () {
            if (window.history && window.history.pushState) {
                window.history.pushState(null, null, window.location.href);
            } else {
                window.location.hash = '';
            }

            window.location.href = '/Home/UserRegister';
        },
        error: function () {
            alert("Unable to logout...");
        }
    });
});