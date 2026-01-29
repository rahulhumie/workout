/**
 * Calendar page: month grid, day detail with workout + saved data + GIFs.
 */
var TENOR_API_KEY = 'LIVDSRZULELA';
var currentCalendarYear, currentCalendarMonth;

function loadSavedWorkout(dateKey) {
  try {
    var raw = localStorage.getItem(STORAGE_KEY_PREFIX + dateKey);
    return raw ? JSON.parse(raw) : null;
  } catch (e) {
    return null;
  }
}

function httpGetAsync(url, callback) {
  var xhr = new XMLHttpRequest();
  xhr.onreadystatechange = function () {
    if (xhr.readyState === 4 && xhr.status === 200) {
      try {
        callback(JSON.parse(xhr.responseText));
      } catch (e) {
        callback(null);
      }
    } else if (xhr.readyState === 4) {
      callback(null);
    }
  };
  xhr.open('GET', url, true);
  xhr.send();
}

function fetchGifForExercise(searchTerm, imgElement) {
  if (!imgElement) return;
  var url = 'https://g.tenor.com/v1/search?q=' + encodeURIComponent(searchTerm) +
    '&key=' + TENOR_API_KEY + '&limit=1';
  httpGetAsync(url, function (data) {
    if (data && data.results && data.results[0] && data.results[0].media && data.results[0].media[0]) {
      var media = data.results[0].media[0];
      var gifUrl = (media.nanogif && media.nanogif.url) || (media.tinygif && media.tinygif.url) || (media.gif && media.gif.url);
      if (gifUrl) imgElement.src = gifUrl;
    }
  });
}

function dateToKey(d) {
  return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
}

function getTodayKey() {
  return dateToKey(new Date());
}

function buildCalendarGrid(year, month) {
  var first = new Date(year, month, 1);
  var last = new Date(year, month + 1, 0);
  var startDay = first.getDay();
  var daysInMonth = last.getDate();
  var todayKey = getTodayKey();
  var grid = document.getElementById('calendar-grid');
  grid.innerHTML = '';
  var dayLabels = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  dayLabels.forEach(function (l) {
    var el = document.createElement('div');
    el.className = 'day-label';
    el.textContent = l;
    grid.appendChild(el);
  });
  var totalCells = Math.ceil((startDay + daysInMonth) / 7) * 7;
  for (var i = 0; i < startDay; i++) {
    var prev = new Date(year, month, -startDay + i + 1);
    var cell = document.createElement('div');
    cell.className = 'day-cell other-month';
    cell.textContent = prev.getDate();
    cell.setAttribute('data-date', dateToKey(prev));
    grid.appendChild(cell);
  }
  for (var d = 1; d <= daysInMonth; d++) {
    var key = year + '-' + String(month + 1).padStart(2, '0') + '-' + String(d).padStart(2, '0');
    var cell = document.createElement('div');
    cell.className = 'day-cell';
    cell.textContent = d;
    cell.setAttribute('data-date', key);
    if (key === todayKey) cell.classList.add('today');
    if (loadSavedWorkout(key)) cell.classList.add('has-data');
    grid.appendChild(cell);
  }
  var remaining = totalCells - (startDay + daysInMonth);
  for (var r = 0; r < remaining; r++) {
    var cell = document.createElement('div');
    cell.className = 'day-cell other-month';
    cell.textContent = r + 1;
    var next = new Date(year, month + 1, r + 1);
    cell.setAttribute('data-date', dateToKey(next));
    grid.appendChild(cell);
  }
  grid.querySelectorAll('.day-cell').forEach(function (cell) {
    cell.addEventListener('click', function () {
      showDayDetail(cell.getAttribute('data-date'));
    });
  });
}

function showDayDetail(dateKey) {
  var panel = document.getElementById('day-detail');
  var titleEl = document.getElementById('day-detail-title');
  var dateEl = document.getElementById('day-detail-date');
  var contentEl = document.getElementById('day-detail-content');
  panel.style.display = 'block';
  var dayName = getDayNameForDate(dateKey);
  var plan = WORKOUT_PLANS[dayName];
  var saved = loadSavedWorkout(dateKey);
  var d = new Date(dateKey + 'T12:00:00');
  dateEl.textContent = d.toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });
  if (dayName === 'Sunday' || !plan) {
    titleEl.textContent = dayName === 'Sunday' ? 'Rest day' : dayName;
    contentEl.innerHTML = '<p class="loading">No workout planned for this day.</p>';
    return;
  }
  titleEl.textContent = plan.title;
  var html = '';

  // Warm-up (each item with its own GIF by name)
  html += '<div class="workout-section">';
  html += '<h3>' + plan.warmup.heading + '</h3>';
  html += '<ul class="checklist checklist-with-gifs">';
  var warmupChecks = (saved && saved.warmupChecks) ? saved.warmupChecks : [];
  plan.warmup.items.forEach(function (item, i) {
    var checked = warmupChecks[i] ? ' checked' : '';
    var cls = warmupChecks[i] ? ' checked' : '';
    var searchName = item.split('–')[0].split('(')[0].trim();
    html += '<li class="checklist-row ' + cls + '"><img class="checklist-item-gif" data-search="' + searchName.replace(/"/g, '&quot;') + '" src="" alt=""><input type="checkbox" disabled' + checked + '><label>' + item + '</label></li>';
  });
  html += '</ul></div>';

  // Exercises (GIF + saved weights)
  html += '<div class="workout-section"><h3>Exercises</h3>';
  var exerciseList = [];
  Object.keys(plan.exercises).forEach(function (group) {
    plan.exercises[group].forEach(function (name, idx) {
      exerciseList.push({ group: group, name: name, id: exerciseId(dayName, group, idx) });
    });
  });
  exerciseList.forEach(function (ex) {
    var savedEx = saved && saved.exercises && saved.exercises[ex.id];
    var set1 = (savedEx && savedEx.set1) || '–';
    var set2 = (savedEx && savedEx.set2) || '–';
    var set3 = (savedEx && savedEx.set3) || '–';
    html += '<div class="exercise-item">';
    html += '<img class="exercise-gif calendar-exercise-gif" data-name="' + ex.name.replace(/"/g, '&quot;') + '" src="" alt="">';
    html += '<div class="exercise-content">';
    html += '<div class="exercise-name">' + ex.name + '</div>';
    html += '<div class="saved-weights">Set 1: ' + set1 + ' kg · Set 2: ' + set2 + ' kg · Set 3: ' + set3 + ' kg</div>';
    html += '</div></div>';
  });
  html += '</div>';

  // Stretch (each item with its own GIF by name)
  html += '<div class="workout-section">';
  html += '<h3>' + plan.stretch.heading + '</h3>';
  html += '<ul class="checklist checklist-with-gifs">';
  var stretchChecks = (saved && saved.stretchChecks) ? saved.stretchChecks : [];
  plan.stretch.items.forEach(function (item, i) {
    var checked = stretchChecks[i] ? ' checked' : '';
    var cls = stretchChecks[i] ? ' checked' : '';
    var searchName = item.split('–')[0].split('(')[0].trim();
    html += '<li class="checklist-row ' + cls + '"><img class="checklist-item-gif" data-search="' + searchName.replace(/"/g, '&quot;') + '" src="" alt=""><input type="checkbox" disabled' + checked + '><label>' + item + '</label></li>';
  });
  html += '</ul></div>';

  contentEl.innerHTML = html;

  contentEl.querySelectorAll('.calendar-exercise-gif').forEach(function (img) {
    var name = img.getAttribute('data-name');
    if (name) fetchGifForExercise(name + ' exercise workout', img);
  });
  contentEl.querySelectorAll('.checklist-item-gif').forEach(function (img) {
    var search = img.getAttribute('data-search');
    if (search) fetchGifForExercise(search + ' exercise workout', img);
  });
}

function updateMonthLabel() {
  var names = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  document.getElementById('calendar-month-label').textContent = names[currentCalendarMonth] + ' ' + currentCalendarYear;
}

function init() {
  var now = new Date();
  currentCalendarYear = now.getFullYear();
  currentCalendarMonth = now.getMonth();
  updateMonthLabel();
  buildCalendarGrid(currentCalendarYear, currentCalendarMonth);
  document.getElementById('calendar-prev').onclick = function () {
    currentCalendarMonth--;
    if (currentCalendarMonth < 0) {
      currentCalendarMonth = 11;
      currentCalendarYear--;
    }
    updateMonthLabel();
    buildCalendarGrid(currentCalendarYear, currentCalendarMonth);
  };
  document.getElementById('calendar-next').onclick = function () {
    currentCalendarMonth++;
    if (currentCalendarMonth > 11) {
      currentCalendarMonth = 0;
      currentCalendarYear++;
    }
    updateMonthLabel();
    buildCalendarGrid(currentCalendarYear, currentCalendarMonth);
  };
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', init);
} else {
  init();
}
