// The drawer: visitors answer a question, leave a postcard, and read the others.
// Cards are kept in this browser (localStorage) so the page works without a
// server, which also means each visitor can rewrite or remove only their own.

(function () {
  var form = document.getElementById("guestForm");
  var cardsBox = document.getElementById("cards");
  var wallCount = document.getElementById("wallCount");
  var promptEl = document.getElementById("askPrompt");
  var swapBtn = document.getElementById("askSwap");
  var nameInput = document.getElementById("guestName");
  var filedMsg = document.getElementById("filedMsg");
  var answerInput = document.getElementById("answer");
  var songInput = document.getElementById("song");
  var submitBtn = form ? form.querySelector('button[type="submit"]') : null;

  if (!form || !cardsBox) return;

  var STORE = "estelle.drawer.v1";
  var editingId = null;

  var PROMPTS = [
    "what is a small decision you made today without noticing that you made it?",
    "which memory do you replay most, and what do you think keeps it there?",
    "what do you notice first when you walk into a room?",
    "what were you taught about studying that turned out to be wrong?",
    "when you are bored, where does your attention actually go?"
  ];

  // Sample postcards so the drawer is not empty. Replace or delete these.
  var SEEDS = [
    {
      prompt: "which memory do you replay most, and what do you think keeps it there?",
      answer:
        "the last five minutes of a bus ride home in july. no idea why that is the one that stayed.",
      name: "",
      song: "Pink + White, Frank Ocean",
      date: "03 dec 2026"
    },
    {
      prompt: "what is a small decision you made today without noticing that you made it?",
      answer: "i joined the longer queue because the shorter one felt too easy to trust.",
      name: "minh",
      song: "Ru Nguoi, My Anh",
      date: "02 dec 2026"
    },
    {
      prompt: "what do you notice first when you walk into a room?",
      answer: "the exits. i count them before i count the people.",
      name: "",
      song: "Motion Picture Soundtrack, Radiohead",
      date: "29 nov 2026"
    },
    {
      prompt: "what were you taught about studying that turned out to be wrong?",
      answer: "that highlighting counted as studying. it counted as decorating.",
      name: "ha",
      song: "Tadow, Masego",
      date: "27 nov 2026"
    }
  ];

  var promptIndex = 0;

  function loadSaved() {
    try {
      var raw = window.localStorage.getItem(STORE);
      var list = raw ? JSON.parse(raw) : [];
      return Array.isArray(list) ? list : [];
    } catch (error) {
      return [];
    }
  }

  function save(list) {
    try {
      window.localStorage.setItem(STORE, JSON.stringify(list));
    } catch (error) {
      /* storage full or blocked; the card still shows for this visit */
    }
  }

  function buildCard(card) {
    var article = document.createElement("article");
    article.className = "card-paper";

    var top = document.createElement("p");
    top.className = "card-top";
    var label = document.createElement("span");
    label.textContent = "postcard";
    var date = document.createElement("span");
    date.textContent = card.date;
    top.appendChild(label);
    top.appendChild(date);

    var prompt = document.createElement("p");
    prompt.className = "card-prompt";
    prompt.textContent = card.prompt;

    var answer = document.createElement("p");
    answer.className = "card-answer";
    answer.textContent = card.answer;

    var meta = document.createElement("div");
    meta.className = "card-meta";

    var name = document.createElement("span");
    name.textContent = card.name ? card.name : "anonymous";
    meta.appendChild(name);

    if (card.song) {
      var song = document.createElement("span");
      song.className = "card-song";
      song.textContent = "\u266a " + card.song;
      meta.appendChild(song);
    }

    article.appendChild(top);
    article.appendChild(prompt);
    article.appendChild(answer);
    article.appendChild(meta);

    if (card.id) {
      var actions = document.createElement("div");
      actions.className = "card-actions";

      var edit = document.createElement("button");
      edit.type = "button";
      edit.className = "card-link";
      edit.dataset.edit = card.id;
      edit.textContent = "rewrite";

      var remove = document.createElement("button");
      remove.type = "button";
      remove.className = "card-link";
      remove.dataset.delete = card.id;
      remove.textContent = "remove";

      actions.appendChild(edit);
      actions.appendChild(remove);
      article.appendChild(actions);
    }

    return article;
  }

  function render() {
    var saved = loadSaved();
    var list = saved.concat(SEEDS);
    cardsBox.textContent = "";

    list.forEach(function (card) {
      cardsBox.appendChild(buildCard(card));
    });

    wallCount.textContent =
      list.length + (list.length === 1 ? " postcard" : " postcards");
  }

  function resetForm() {
    editingId = null;
    form.reset();
    nameInput.disabled = true;
    promptIndex = 0;
    promptEl.textContent = PROMPTS[0];
    if (submitBtn) submitBtn.textContent = "file this card";
  }

  function startEdit(id) {
    var card = loadSaved().filter(function (item) {
      return item.id === id;
    })[0];
    if (!card) return;

    editingId = id;
    if (PROMPTS.indexOf(card.prompt) !== -1) promptIndex = PROMPTS.indexOf(card.prompt);
    promptEl.textContent = card.prompt;

    answerInput.value = card.answer;
    songInput.value = card.song || "";

    var named = !!card.name;
    form.querySelector('input[name="who"][value="named"]').checked = named;
    form.querySelector('input[name="who"][value="anon"]').checked = !named;
    nameInput.disabled = !named;
    nameInput.value = card.name || "";

    if (submitBtn) submitBtn.textContent = "save changes";
    filedMsg.classList.remove("is-error");
    filedMsg.textContent = "editing your card. save it when you are done.";

    form.scrollIntoView({ behavior: "smooth", block: "center" });
    answerInput.focus();
  }

  function removeCard(id) {
    var remaining = loadSaved().filter(function (item) {
      return item.id !== id;
    });
    save(remaining);

    if (editingId === id) resetForm();
    render();

    filedMsg.classList.remove("is-error");
    filedMsg.textContent = "removed. it is out of the drawer.";
  }

  swapBtn.addEventListener("click", function () {
    promptIndex = (promptIndex + 1) % PROMPTS.length;
    promptEl.textContent = PROMPTS[promptIndex];
  });

  Array.prototype.forEach.call(
    form.querySelectorAll('input[name="who"]'),
    function (radio) {
      radio.addEventListener("change", function () {
        var named = form.querySelector('input[name="who"]:checked').value === "named";
        nameInput.disabled = !named;
        if (!named) nameInput.value = "";
      });
    }
  );

  cardsBox.addEventListener("click", function (event) {
    var editBtn = event.target.closest("[data-edit]");
    if (editBtn) {
      startEdit(editBtn.dataset.edit);
      return;
    }

    var deleteBtn = event.target.closest("[data-delete]");
    if (deleteBtn) removeCard(deleteBtn.dataset.delete);
  });

  form.addEventListener("submit", function (event) {
    event.preventDefault();

    var answer = answerInput.value.trim();
    var named = form.querySelector('input[name="who"]:checked').value === "named";
    var name = named ? nameInput.value.trim() : "";

    filedMsg.classList.remove("is-error");

    if (!answer) {
      filedMsg.textContent = "write something first, even one line.";
      filedMsg.classList.add("is-error");
      answerInput.focus();
      return;
    }

    if (named && !name) {
      filedMsg.textContent = "add a name, or switch to anonymous.";
      filedMsg.classList.add("is-error");
      nameInput.focus();
      return;
    }

    var today = new Date()
      .toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" })
      .toLowerCase();

    var saved = loadSaved();

    if (editingId) {
      saved = saved.map(function (item) {
        if (item.id !== editingId) return item;
        return {
          id: item.id,
          prompt: promptEl.textContent.trim(),
          answer: answer,
          name: name,
          song: songInput.value.trim(),
          date: item.date
        };
      });
      save(saved);
      editingId = null;
      form.reset();
      nameInput.disabled = true;
      promptIndex = 0;
      promptEl.textContent = PROMPTS[0];
      if (submitBtn) submitBtn.textContent = "file this card";
      render();
      filedMsg.textContent = "saved. your card is updated.";
      return;
    }

    saved.unshift({
      id: String(Date.now()),
      prompt: promptEl.textContent.trim(),
      answer: answer,
      name: name,
      song: songInput.value.trim(),
      date: today
    });
    save(saved);

    form.reset();
    nameInput.disabled = true;
    promptIndex = 0;
    promptEl.textContent = PROMPTS[0];
    filedMsg.textContent = "filed. it is in the drawer, and it is yours to rewrite or remove.";
    render();
  });

  render();
})();
