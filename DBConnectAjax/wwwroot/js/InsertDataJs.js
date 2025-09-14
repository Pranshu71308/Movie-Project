$(function () {
    function readURL(input) {
        if (input.files && input.files[0]) {
            var reader = new FileReader();
            reader.onload = function (e) {
                $('#uploadedImage').attr('src', e.target.result);
                $('#uploadedImage').show();
            }
            reader.readAsDataURL(input.files[0]);
        }
    }

    // Event listener for file input change
    $("#moviePhoto").change(function () {
        readURL(this);
    });
        $("#InsertDatabtn").on("click", function (event) {
            event.preventDefault();

            var formData = new FormData();
            formData.append('moviePhoto', $('#moviePhoto')[0].files[0]);
            formData.append('Id', $("#mid").val());
            formData.append('Name', $("#mname").val());
            formData.append('Genre', $("#mgenre").val());
            formData.append('imdb', $("#mimdb").val());
            formData.append('price', $("#mprice").val());
            formData.append('availabletickets', $('#mtickets').val());
            // AJAX call
            $.ajax({
                url: "/Home/InsertData",
                type: 'POST',
                processData: false,
                contentType: false,
                data: formData,
                success: function (data) {
                    location.href = "/Home/AdminView";
                },
                error: function (xhr, status, error) {
                    console.error('Error:', error);
                }
            });
        });

    });