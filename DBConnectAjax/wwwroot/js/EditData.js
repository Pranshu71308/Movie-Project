// This function is executed when the document is ready
$(function () {
    // Initially hide the form with id "EditDataForm"
    $('#EditDataForm').hide();

    // Event handler for click events on the "editUserIdButton" button
    $('#editUserIdButton').click(function (event) {
        // Get the value of the input field in the form with id "UserId"
        var inputValue = $('#UserId input[name="Id"]').val().trim();

        // AJAX request to fetch data based on the input value
        $.ajax({
            url: "/Home/EditData", // URL for the POST request
            type: 'POST', // HTTP method type
            data: { id: inputValue }, // Data to be sent with the request
            success: function (data) { // Callback function executed on successful request
                // Populate the form fields with the fetched data
                $('#EditDataForm input[name="Id"').val(data.id);
                $('#EditDataForm input[name="Name"]').val(data.name);
                $('#EditDataForm input[name="Genre"]').val(data.genre);
                $('#EditDataForm input[name="imdb"]').val(data.imdb);
            },
            error: function (xhr, status, error) { // Callback function executed on error
                // Handle errors
                console.log("error");
            }
        });

        // Check if the input field is not empty
        if (inputValue !== '') {
            // Show the form with id "EditDataForm"
            $('#EditDataForm').show();
            // Hide the form with id "UserId"
            $('#UserId').hide();
        } else {
            // Hide the form with id "EditDataForm" if the input field is empty
            $('#EditDataForm').hide();
        }
    });

    // Event handler for form submission of the form with id "EditDataForm"
    $('#EditDataForm').submit(function (event) {
        // Prevent the default form submission
        event.preventDefault();

        // Retrieve values from input fields
        var movieId = $('#Editid').val();
        var movieName = $("#Editname").val();
        var movieGenre = $("#Editgenre").val();
        var movieImdb = $("#Editimdb").val();

        // Create an object with retrieved values
        var EditData = {
            id: movieId,
            name: movieName,
            genre: movieGenre,
            imdb: movieImdb,
        };

        // Log the EditData object to the console
        console.log(EditData);

        // AJAX request to update data
        $.ajax({
            url: "/Home/EditData", // URL for the PUT request
            type: 'PUT', // HTTP method type
            data: EditData, // Data to be sent with the request
            success: function (data) { // Callback function executed on successful request
                // Redirect to the specified page
                //location.href = "/Home/Index";
                $('#modalclassdiv').modal('show');
            },
            error: function (xhr, status, error) { // Callback function executed on error
                console.error('Error fetching employees:', error); // Log the error to the console
            }
        });
    });
});
