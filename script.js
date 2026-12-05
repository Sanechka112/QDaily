function updateCounter() {
  const total = $('#taskList li').length;
  const complete = $('#taskList li .complete').length;
  
  $('#total-tasks').text(total);
  $('#completed-tasks').text(complete);
  $('#remaining-tasks').text(total - complete);
}

$(document).ready(function() {
    $('#taskForm').submit(function(e) {
      e.preventDefault();
      const taskText = $('#taskInput').val().trim();
      if (taskText) {
        $('#taskList').append(`
          <li class="list-group-item d-flex justify-content-between align-items-center">
            <span>${taskText}</span>
            <div>
              <button class="btn btn-sm btn-outline-success complete-btn me-1">
                <i class="bi bi-check-lg"></i>
              </button>
              <button class="btn btn-sm btn-outline-danger delete-btn">
                <i class="bi bi-trash"></i>
              </button>
            </div>
          </li>
        `);
        updateCounter();
        $('#taskInput').val('');
      }
    });
  
    $('#taskList').on('click', '.complete-btn', function() {
      $(this).closest('li').find('span').toggleClass('complete');
      updateCounter();
    });
  
    $('#taskList').on('click', '.delete-btn', function() {
      $(this).closest('li').fadeOut(450, function() {
        $(this).remove();
        updateCounter();
      });
    });
  });