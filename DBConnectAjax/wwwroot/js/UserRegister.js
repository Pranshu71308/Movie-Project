$(document).ready(function () {
    $('#togglePassword').click(function () {
        var passwordInput = $('#Password');
        var passwordFieldType = passwordInput.attr('type');
        var newPasswordFieldType = (passwordFieldType === 'password') ? 'text' : 'password';
        passwordInput.attr('type', newPasswordFieldType);
    });
    $('#signupLink').click(function (e) {
        e.preventDefault(); // Prevent default link behavior

        // Open the Sign Up modal
        $('#signupModal').modal('show');
    });
    $("#loginBtnClick").click(function () {
        $("#loginModal").modal('show');
    });

    $('#loginbtn').click(function (e) {
        e.preventDefault();
        var username = $('#Username').val();
        var password = $('#Password').val();
        if (username.length < 1 && password.length < 1) {
            $('#Errormsg').text("Enter Username and password");
            return;
        }
        if (password.length < 1) {
            $('#Errormsg').text("Enter password");
            return;
        }
        if (username.length < 1) {
            $('#Errormsg').text("Enter Username");
            return;
        }

        // Perform basic client-side validation
        if (!username.trim() || !password.trim()) {
            $('#Username').next('.text-danger').text('Please enter a username.');
            $('#Password').next('.text-danger').text('Please enter a Password.');
            return;
        }

        // Send AJAX request
        $.ajax({
            url: '/Home/UserRegister',
            type: 'POST',
            data: {
                username: username,
                password: password,
            },
            success: function (response) {
                console.log(response); // Check the entire response object
                console.log(response.role);
                console.log(response.username);
                // Check if the response object exists and contains the role property
                if (response && response.role) {
                    var role = response.role;

                    // Check if the role is "User"
                    if (role === "User") {
                        // If the role is "User", redirect to UserView
                        window.location.href = '/Home/UserView';
                    }
                    // Check if the role is "Admin"
                    else if (role === "Admin") {
                        // If the role is "Admin", redirect to AdminView
                        window.location.href = '/Home/AdminView';
                    }
                    // If the role is neither "User" nor "Admin", handle it as unexpected
                    else {
                        $('#Errormsg').text("Invalid role received from server.");
                    }
                }
                // If the response object or role property is missing, handle it as invalid response
                else {
                    $('#Errormsg').text("Invalid response from server.");
                    console.error("Invalid response:", response);
                }
            },
            error: function (xhr, status, error) {
                console.error("AJAX error:", xhr.responseText);
                $('#Errormsg').text("AJAX error occurred. Please try again.");
            }
        });
    });
});