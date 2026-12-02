"use strict";

var STORAGE_KEY = "notes-app-notes-v1";

function createNote(title, body, now) {
  var ts = typeof now === "number" ? now : Date.now();
  return {
    id: "n" + ts.toString(36) + Math.random().toString(36).slice(2, 8),
    title: title.trim(),
    body: body.trim(),
    created: ts
  };
}

function validateNote(title, body) {
  if (!title || !title.trim()) return "Title cannot be empty.";
  if (!body || !body.trim()) return "Note text cannot be empty.";
  if (title.length > 80) return "Title must be 80 characters or fewer.";
  if (body.length > 2000) return "Note must be 2000 characters or fewer.";
  return null;
}

function filterNotes(notes, query) {
  if (!query) return notes.slice();
  var q = query.trim().toLowerCase();
  if (!q) return notes.slice();
  return notes.filter(function (n) {
    return n.title.toLowerCase().indexOf(q) !== -1 ||
           n.body.toLowerCase().indexOf(q) !== -1;
  });
}

function sortNotes(notes) {
  return notes.slice().sort(function (a, b) { return b.created - a.created; });
}

function serializeNotes(notes) {
  return JSON.stringify(notes);
}

function parseNotes(text) {
  if (!text) return [];
  try {
    var data = JSON.parse(text);
    if (!Array.isArray(data)) return [];
    return data.filter(function (n) {
      return n && typeof n.title === "string" && typeof n.body === "string" &&
             typeof n.created === "number";
    });
  } catch (e) {
    return [];
  }
}

function formatTime(ts) {
  var d = new Date(ts);
  var months = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];
  var h = d.getHours();
  var m = d.getMinutes();
  var ampm = h >= 12 ? "PM" : "AM";
  h = h % 12; if (h === 0) h = 12;
  return months[d.getMonth()] + " " + d.getDate() + ", " + d.getFullYear() +
         " · " + h + ":" + (m < 10 ? "0" + m : m) + " " + ampm;
}

function isBrowser() {
  return typeof document !== "undefined" && typeof window !== "undefined";
}

if (isBrowser()) {
  document.addEventListener("DOMContentLoaded", function () {
    var notes = parseNotes(window.localStorage.getItem(STORAGE_KEY));
    var editingId = null;

    var form = document.getElementById("note-form");
    var titleInput = document.getElementById("note-title");
    var bodyInput = document.getElementById("note-body");
    var charCount = document.getElementById("char-count");
    var formError = document.getElementById("form-error");
    var searchInput = document.getElementById("search");
    var countEl = document.getElementById("note-count");
    var listEl = document.getElementById("notes-list");
    var emptyEl = document.getElementById("empty-state");
    var dialog = document.getElementById("edit-dialog");
    var editForm = document.getElementById("edit-form");
    var editTitle = document.getElementById("edit-title");
    var editBody = document.getElementById("edit-body");
    var editError = document.getElementById("edit-error");
    var editCancel = document.getElementById("edit-cancel");

    function save() {
      window.localStorage.setItem(STORAGE_KEY, serializeNotes(notes));
    }

    function render() {
      var query = searchInput.value;
      var visible = sortNotes(filterNotes(notes, query));
      listEl.innerHTML = "";

      visible.forEach(function (n) {
        var card = document.createElement("article");
        card.className = "note-card";
        card.dataset.id = n.id;

        var head = document.createElement("div");
        head.className = "note-head";

        var headText = document.createElement("div");
        var title = document.createElement("div");
        title.className = "note-title";
        title.textContent = n.title;
        var time = document.createElement("div");
        time.className = "note-time";
        time.textContent = formatTime(n.created);
        headText.appendChild(title);
        headText.appendChild(time);

        var actions = document.createElement("div");
        actions.className = "note-actions";
        var editBtn = document.createElement("button");
        editBtn.type = "button";
        editBtn.className = "btn-edit";
        editBtn.textContent = "Edit";
        var delBtn = document.createElement("button");
        delBtn.type = "button";
        delBtn.className = "btn-delete";
        delBtn.textContent = "Delete";
        actions.appendChild(editBtn);
        actions.appendChild(delBtn);

        head.appendChild(headText);
        head.appendChild(actions);

        var body = document.createElement("div");
        body.className = "note-body";
        body.textContent = n.body;

        card.appendChild(head);
        card.appendChild(body);
        listEl.appendChild(card);
      });

      var total = notes.length;
      countEl.textContent = total === 1 ? "1 note" : total + " notes";
      if (visible.length === 0) {
        emptyEl.hidden = false;
        emptyEl.textContent = total === 0
          ? "No notes yet. Add your first one above."
          : "No notes match your search.";
      } else {
        emptyEl.hidden = true;
      }
    }

    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var err = validateNote(titleInput.value, bodyInput.value);
      if (err) {
        formError.textContent = err;
        formError.hidden = false;
        return;
      }
      formError.hidden = true;
      notes.push(createNote(titleInput.value, bodyInput.value));
      save();
      titleInput.value = "";
      bodyInput.value = "";
      charCount.textContent = "0 / 2000";
      render();
      titleInput.focus();
    });

    bodyInput.addEventListener("input", function () {
      charCount.textContent = bodyInput.value.length + " / 2000";
    });

    searchInput.addEventListener("input", render);

    listEl.addEventListener("click", function (e) {
      var card = e.target.closest(".note-card");
      if (!card) return;
      var id = card.dataset.id;
      var note = notes.find(function (n) { return n.id === id; });
      if (!note) return;

      if (e.target.classList.contains("btn-delete")) {
        notes = notes.filter(function (n) { return n.id !== id; });
        save();
        render();
      } else if (e.target.classList.contains("btn-edit")) {
        editingId = id;
        editTitle.value = note.title;
        editBody.value = note.body;
        editError.hidden = true;
        dialog.showModal();
      }
    });

    editCancel.addEventListener("click", function () {
      editingId = null;
      dialog.close();
    });

    editForm.addEventListener("submit", function (e) {
      e.preventDefault();
      var err = validateNote(editTitle.value, editBody.value);
      if (err) {
        editError.textContent = err;
        editError.hidden = false;
        return;
      }
      var note = notes.find(function (n) { return n.id === editingId; });
      if (note) {
        note.title = editTitle.value.trim();
        note.body = editBody.value.trim();
        save();
      }
      editingId = null;
      dialog.close();
      render();
    });

    render();
  });
}
