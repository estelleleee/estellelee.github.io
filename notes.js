// Notes page: each log entry opens as a postcard of its own.

(function () {
  var dialog = document.getElementById("noteDialog");
  if (!dialog || typeof dialog.showModal !== "function") return;

  var entries = document.querySelectorAll(".entry");
  if (!entries.length) return;

  var kicker = document.getElementById("noteKicker");
  var thought = document.getElementById("noteThought");
  var body = document.getElementById("noteBody");
  var date = document.getElementById("noteDate");

  Array.prototype.forEach.call(entries, function (entry) {
    entry.addEventListener("click", function () {
      var data = entry.dataset;
      kicker.textContent = "note " + data.num + " / " + data.kicker;
      thought.textContent = data.thought;
      body.textContent = data.body;
      date.textContent = data.date;
      dialog.showModal();
    });
  });

  dialog.addEventListener("click", function (event) {
    if (event.target === dialog) dialog.close();
  });
})();
