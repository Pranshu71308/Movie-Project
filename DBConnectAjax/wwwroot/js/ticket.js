$(document).on("click", ".Buyticket", function () {
    var movie_name = $(this).data('movie_name');
    var movie_price = $(this).data('movie_price');
    $('#movieName').val(movie_name);
    $('#ticketPrice').val(movie_price);
    $('#numberOfTickets').val(1); 
    $('#totalPrice').val(movie_price); 
    $('#purchaseTicketModal').modal('show');
});


$(document).on("input", "#numberOfTickets", function () {
    var ticketPrice = parseFloat($('#ticketPrice').val());
    var numberOfTickets = parseInt($(this).val());
    var totalPrice = ticketPrice * numberOfTickets;
    $('#totalPrice').val(totalPrice.toFixed(2)); 
});

$(document).on("submit", "#purchaseTicketForm", function (event) {
    event.preventDefault();

    var purchaseData = {
        mname: $('#movieName').val(),
        mprice: parseFloat($('#ticketPrice').val()),
        mtickets: parseInt($('#numberOfTickets').val()),
        TotalPrice: parseFloat($('#totalPrice').val())
    };
    $.ajax({
        url: "/Home/PurchaseTicket",
        type: 'POST',
        contentType: 'application/json',
        data: JSON.stringify(purchaseData),
        success: function (data) {
            console.log("Purchase successful");
            $('#purchaseTicketModal').modal('hide');

        },
        error: function (xhr, status, error) {
            console.error('Error purchasing ticket:', error);
        }
    });
});
document.getElementById('downloadInvoiceBtn').addEventListener('click', function () {
    var movieName = document.getElementById('confirmMovieName').innerText;
    var numberOfTickets = document.getElementById('confirmNumberOfTickets').innerText;
    var totalPrice = document.getElementById('confirmTotalPrice').innerText;

    var currentDate = new Date();
    var formattedDate = currentDate.toLocaleDateString();
    var formattedTime = currentDate.toLocaleTimeString();
    var invoiceContent = `
                    <div style="font-family: Arial, sans-serif; padding: 20px; border: 1px solid #ccc; border-radius: 10px;">
                        <h2 style="text-align: center; color: #333;">Book My Seat</h2>
                        <p style="text-align: center; font-style: italic; color: #666;">Ticket Confirmation</p>
                        <div style="text-align: right; color: #666; margin-bottom: 10px;">${formattedDate} ${formattedTime}</div>
                        <table style="width: 100%; margin-top: 20px;">
                            <tr>
                                <td>
                                   <p><strong>Movie Name:</strong> ${movieName}</p>
                                </td>
                            </tr>
                            <tr>
                                   <p><strong>Number of Tickets:</strong> ${numberOfTickets}</p>
                                <td>
                                    <p><strong>Total Price:</strong> ${totalPrice}</p>
                                </td>
                            </tr>
                        </table>
                        <p style="text-align: center; margin-top: 20px;">Thank you!</p>
                    </div>
                `;

    html2pdf().from(invoiceContent).save('invoice.pdf');
});