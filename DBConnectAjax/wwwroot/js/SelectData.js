// This function is executed when the document is ready
$(function () {
    // Log "id" to the console
    console.log("id");
    $(document).on("click", ".delData", function (event) {
        event.preventDefault();

        var $row = $(this).closest('tr');

        var id = $(this).data("movie_id");

        console.log(id);    

        $.ajax({
            url: "/Home/DeleteData", 
            type: 'DELETE', 
            data: { id: id },
            success: function (data) { 
                $row.remove(); 
            },
            error: function (xhr, status, error) { 
                console.error('Error fetching employees:', error);
            }
        });
    });
   


    $(document).on("click", ".EdData", function () {
        var movie_id = $(this).data('movie_id');
        var movie_name = $(this).data('movie_name');
        var movie_genre = $(this).data('movie_genre');
        var movie_imdb = $(this).data('movie_imdb');
        var movie_price = $(this).data('movie_price');
        var movie_availabletickets = $(this).data('movie_availabletickets');

        $('#EditDataForm input[name="Id"').val(movie_id);
        $('#EditDataForm input[name="Name"]').val(movie_name);
        $('#EditDataForm input[name="Genre"]').val(movie_genre);
        $('#EditDataForm input[name="imdb"]').val(movie_imdb);
        $('#EditDataForm input[name="price"]').val(movie_price);
        $('#EditDataForm input[name="availabletickets"]').val(movie_availabletickets);


        $("#modalclassdiv").modal('show');
    });

    $(".btn-close").click(function () {
        $("#modalclassdiv").modal('hide');
    });


    $('#updateDataUserIdButton').on("click", function (event) {
        event.preventDefault();
        console.log($('#Editid').val());
        var movieId = $('#Editid').val();
        var movieName = $("#Editname").val();
        var movieGenre = $("#Editgenre").val();
        var movieImdb = $("#Editimdb").val();
        var moviePrice = $("#Editprice").val();
        var availabletickets = $('#editavailabletickets').val();
        var EditData = {
            Id: movieId,
            Name: movieName,
            Genre: movieGenre,
            imdb: movieImdb,
            price: moviePrice,
            availabletickets: availabletickets
        }

        $.ajax({
            url: "/Home/EditData",
            type: 'PUT',
            data: EditData,
            success: function (data) {
                console.log(data);
                showData();
                $("#modalclassdiv").modal('hide');
            },
            error: function (xhr, status, error) {
                console.error('Error fetching employees:', error);
            }
        });
    });
});

function showData() {

    $(document).ready(function () {

        $.ajax({
            url: '/Home/GetEmployees',
            type: 'GET',
            contentType: "application/json",
            success: function (data) {
                displayEmployees(data.employees, data.role);
            },
            error: function (xhr, status, error) {
                console.error('Error fetching employees:', error);
            }
        });

        function displayEmployees(employees, role) {
           
            var html = '<table border="1" colspan=2 class="table table-striped">';
            html += '<tr><th> ID </th><th> Name </th><th> Genre </th><th> IMDB </th><th>Price</th><th>Available tickets</th><th> Image </th><th> &nbsp&nbsp&nbsp&nbsp&nbsp&nbsp Actions </th></tr>';

            if (role === "User") {
                $.each(employees, function (index, employee) {
                    html += '<tr>';
                    html += '<td> ' + employee.id + '</td>';
                    html += '<td> ' + employee.name + '</td>';
                    html += '<td> ' + employee.genre + '</td>';
                    html += '<td> ' + employee.imdb + '</td>';
                    html += '<td>' + employee.price + '</td>';
                    html += '<td>' + employee.availabletickets + '</td>';

                    html += '<td><img src="data:image;base64,' + employee.image + '" style="max-width:100px; max-height:100px;" /></td>';
                    html += '<td> <button class="Buyticket btn btn-primary " style="background-color: #F2613F; border:none"  data-movie_name="' + employee.name + '" data-movie_price="' + employee.price + '">Buy Ticket</button></td>';
                    html += '</tr>';
                });
                html += '</table>';
            }
            else {
                $.each(employees, function (index, employee) {
                    html += '<tr>';
                    html += '<td> ' + employee.id + '</td>';
                    html += '<td> ' + employee.name + '</td>';
                    html += '<td> ' + employee.genre + '</td>';
                    html += '<td> ' + employee.imdb + '</td>';
                    html += '<td>' + employee.price + '</td>';
                    html += '<td>' + employee.availabletickets + '</td>';

                    html += '<td><img src="data:image;base64,' + employee.image + '" style="max-width:100px; max-height:100px;" /></td>';

                    html += '<td> <button class="EdData btn btn-primary" style="background-color: #9B3922; border-color: #9B3922;"   data-movie_id=' + employee.id + ' data-movie_name=' + employee.name + ' data-movie_genre=' + employee.genre + ' data-movie_imdb=' + employee.imdb + ' data-movie_price=' + employee.price + ' data-movie_availabletickets=' + employee.availabletickets + ' >Edit</button> <button class="delData btn btn-danger"style="background-color: #0C0C0C; border-color: #0C0C0C;"  data-movie_id=' + employee.id + '>Delete</button></td>';
                    html += '</tr>';
                });
                html += '</table>';
            }


            $('#employeeList').html(html);
        }
    });
}
function generatePDF() {
    // Create a new jsPDF instance
    var doc = new jsPDF();

    // Add ticket confirmation details to the PDF document
    var movieName = $('#confirmMovieName').text();
    var numberOfTickets = $('#confirmNumberOfTickets').text();
    var totalPrice = $('#confirmTotalPrice').text();

    // Set font size and add text to the PDF document
    doc.setFontSize(16);
    doc.text(20, 20, 'Ticket Confirmation Details:');
    doc.setFontSize(12);
    doc.text(20, 30, 'Movie Name: ' + movieName);
    doc.text(20, 40, 'Number of Tickets: ' + numberOfTickets);
    doc.text(20, 50, 'Total Price: ' + totalPrice);

    // Save the PDF document with a specific filename
    doc.save('ticket_invoice.pdf');
}

$(document).ready(function () {
    // Purchase Ticket Form Submission
    $('#purchaseTicketForm').submit(function (e) {
        e.preventDefault();
        var movieName = $('#movieName').val();
        var ticketPrice = $('#ticketPrice').val();
        var numberOfTickets = $('#numberOfTickets').val();
        var totalPrice = ticketPrice * numberOfTickets;

        $('#totalPrice').val(totalPrice);

        // Open Ticket Confirmation Modal
        $('#ticketConfirmationModal').modal('show');
        $('#confirmMovieName').text(movieName);
        $('#confirmNumberOfTickets').text(numberOfTickets);
        $('#confirmTotalPrice').text(totalPrice);
    });

    // Download Invoice Button Click
    $('#downloadInvoiceBtn').click(function () {
        // Call the function to generate the PDF invoice
        generatePDF();
    });
});
showData();

