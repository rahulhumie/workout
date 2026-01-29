/**
 * Fitness Tracker - Today's workout.
 * Uses workout-data.js for plans. Tenor API for GIFs. Saves to localStorage.
 */

var TENOR_API_KEY = 'LIVDSRZULELA';

// —— Tenor API ——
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

function fetchGifForExercise(exerciseName, imgElement) {
  var searchTerm = exerciseName.split(/[/(]/)[0].trim();
  var url = 'https://g.tenor.com/v1/search?q=' + encodeURIComponent(searchTerm + ' exercise workout') +
    '&key=' + TENOR_API_KEY + '&limit=1';
  httpGetAsync(url, function (data) {
    if (data && data.results && data.results[0] && data.results[0].media && data.results[0].media[0]) {
      var media = data.results[0].media[0];
      var gifUrl = (media.nanogif && media.nanogif.url) || (media.tinygif && media.tinygif.url) || (media.gif && media.gif.url);
      if (gifUrl) imgElement.src = gifUrl;
    }
  });
}

// —— Date helpers ——
function getTodayKey() {
  var d = new Date();
  return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
}

function getDayName() {
  return DAYS[new Date().getDay()];
}

function getWeekDates() {
  var result = [];
  var d = new Date();
  var day = d.getDay();
  var start = new Date(d);
  start.setDate(d.getDate() - day);
  for (var i = 0; i < 7; i++) {
    var x = new Date(start);
    x.setDate(start.getDate() + i);
    result.push(x.getFullYear() + '-' + String(x.getMonth() + 1).padStart(2, '0') + '-' + String(x.getDate()).padStart(2, '0'));
  }
  return result;
}

// —— Storage (replace with SQL/API later) ——
function loadSavedWorkout(dateKey) {
  try {
    var raw = localStorage.getItem(STORAGE_KEY_PREFIX + dateKey);
    return raw ? JSON.parse(raw) : null;
  } catch (e) {
    return null;
  }
}

function saveWorkoutData(dateKey, data) {
  try {
    localStorage.setItem(STORAGE_KEY_PREFIX + dateKey, JSON.stringify(data));
    return true;
  } catch (e) {
    return false;
  }
}

function getWeeklySavedData() {
  var weekKeys = getWeekDates();
  var out = [];
  weekKeys.forEach(function (key) {
    var saved = loadSavedWorkout(key);
    out.push({ date: key, data: saved });
  });
  return out;
}

// —— Build exercise ID for inputs ——
function exerciseId(day, group, index) {
  return day + '_' + (group.replace(/\s/g, '_')) + '_' + index;
}

// —— Render workout for a day ——
function renderWorkout(dayName) {
  var container = document.getElementById('workout-container');
  var plan = WORKOUT_PLANS[dayName];

  if (dayName === 'Sunday') {
    container.innerHTML = '<div class="workout-section"><h2>Rest day</h2><p>Recovery day. Check your weekly progress below.</p></div>';
    document.getElementById('progress-chart-container').style.display = 'block';
    renderProgressChart();
    return;
  }

  document.getElementById('progress-chart-container').style.display = 'none';

  if (!plan) {
    container.innerHTML = '<div class="workout-section"><p>No workout planned for today.</p></div>';
    return;
  }

  var todayKey = getTodayKey();
  var saved = loadSavedWorkout(todayKey);
  var warmupChecks = (saved && saved.warmupChecks) ? saved.warmupChecks : [];
  var stretchChecks = (saved && saved.stretchChecks) ? saved.stretchChecks : [];

  var html = '';

  // Warm-up (each item with its own GIF by name, like exercises)
  html += '<div class="workout-section">';
  html += '<h2>' + plan.warmup.heading + '</h2>';
  html += '<ul class="checklist checklist-with-gifs" id="warmup-checklist">';
  plan.warmup.items.forEach(function (item, i) {
    var checked = warmupChecks[i] ? ' checked' : '';
    var cls = warmupChecks[i] ? ' checked' : '';
    var searchName = item.split('–')[0].split('(')[0].trim();
    html += '<li class="checklist-row ' + cls + '" data-index="' + i + '">';
    html += '<img class="checklist-item-gif" data-search="' + searchName.replace(/"/g, '&quot;') + '" src="" alt="">';
    html += '<input type="checkbox" id="warmup-' + i + '"' + checked + '><label for="warmup-' + i + '">' + item + '</label>';
    html += '</li>';
  });
  html += '</ul></div>';

  // Exercises (with GIF + 3 sets weight)
  html += '<div class="workout-section"><h2>Exercises</h2>';
  var exerciseList = [];
  Object.keys(plan.exercises).forEach(function (group) {
    plan.exercises[group].forEach(function (name, idx) {
      exerciseList.push({ group: group, name: name, id: exerciseId(dayName, group, idx) });
    });
  });

  exerciseList.forEach(function (ex) {
    var savedEx = saved && saved.exercises && saved.exercises[ex.id];
    var set1 = (savedEx && savedEx.set1) || '';
    var set2 = (savedEx && savedEx.set2) || '';
    var set3 = (savedEx && savedEx.set3) || '';

    html += '<div class="exercise-item" data-exercise-id="' + ex.id + '">';
    html += '<img class="exercise-gif" data-exercise-name="' + ex.name.replace(/"/g, '&quot;') + '" src="" alt="' + ex.name + '">';
    html += '<div class="exercise-content">';
    html += '<div class="exercise-name">' + ex.name + '</div>';
    html += '<div class="sets-container">';
    html += '<div class="set-input"><label>Set 1 (weight kg)</label><input type="text" placeholder="e.g. 60" value="' + set1 + '" data-set="1"></div>';
    html += '<div class="set-input"><label>Set 2 (weight kg)</label><input type="text" placeholder="e.g. 60" value="' + set2 + '" data-set="2"></div>';
    html += '<div class="set-input"><label>Set 3 (weight kg)</label><input type="text" placeholder="e.g. 60" value="' + set3 + '" data-set="3"></div>';
    html += '</div></div></div>';
  });

  html += '</div>';

  // Stretch (each item with its own GIF by name, like exercises)
  html += '<div class="workout-section">';
  html += '<h2>' + plan.stretch.heading + '</h2>';
  html += '<ul class="checklist checklist-with-gifs" id="stretch-checklist">';
  plan.stretch.items.forEach(function (item, i) {
    var checked = stretchChecks[i] ? ' checked' : '';
    var cls = stretchChecks[i] ? ' checked' : '';
    var searchName = item.split('–')[0].split('(')[0].trim();
    html += '<li class="checklist-row ' + cls + '" data-index="' + i + '">';
    html += '<img class="checklist-item-gif" data-search="' + searchName.replace(/"/g, '&quot;') + '" src="" alt="">';
    html += '<input type="checkbox" id="stretch-' + i + '"' + checked + '><label for="stretch-' + i + '">' + item + '</label>';
    html += '</li>';
  });
  html += '</ul></div>';

  // Save button
  html += '<div class="workout-section">';
  html += '<button type="button" class="save-btn" id="save-workout-btn">Save workout for today</button>';
  html += '<span class="saved-indicator" id="saved-indicator">Saved!</span>';
  html += '</div>';

  container.innerHTML = html;

  // Load GIFs for each exercise
  container.querySelectorAll('.exercise-gif').forEach(function (img) {
    var name = img.getAttribute('data-exercise-name');
    if (name) fetchGifForExercise(name, img);
  });
  // Warm-up and stretch: one GIF per item, fetched by that item's name
  container.querySelectorAll('#warmup-checklist .checklist-item-gif, #stretch-checklist .checklist-item-gif').forEach(function (img) {
    var search = img.getAttribute('data-search');
    if (search) fetchGifForExercise(search, img);
  });

  // Checklist toggle class
  function bindChecklist(listId) {
    var list = document.getElementById(listId);
    if (!list) return;
    list.querySelectorAll('input[type="checkbox"]').forEach(function (cb) {
      cb.addEventListener('change', function () {
        var li = cb.closest('li');
        if (cb.checked) li.classList.add('checked'); else li.classList.remove('checked');
      });
    });
  }
  bindChecklist('warmup-checklist');
  bindChecklist('stretch-checklist');

  // Save button handler
  document.getElementById('save-workout-btn').onclick = function () {
    var exercises = {};
    container.querySelectorAll('.exercise-item').forEach(function (row) {
      var id = row.getAttribute('data-exercise-id');
      var inputs = row.querySelectorAll('input[data-set]');
      exercises[id] = {
        set1: inputs[0] ? inputs[0].value.trim() : '',
        set2: inputs[1] ? inputs[1].value.trim() : '',
        set3: inputs[2] ? inputs[2].value.trim() : ''
      };
    });
    var warmupChecksOut = [];
    var warmupList = document.getElementById('warmup-checklist');
    if (warmupList) warmupList.querySelectorAll('input[type="checkbox"]').forEach(function (cb) { warmupChecksOut.push(cb.checked); });
    var stretchChecksOut = [];
    var stretchList = document.getElementById('stretch-checklist');
    if (stretchList) stretchList.querySelectorAll('input[type="checkbox"]').forEach(function (cb) { stretchChecksOut.push(cb.checked); });
    var payload = { date: todayKey, dayName: dayName, exercises: exercises, warmupChecks: warmupChecksOut, stretchChecks: stretchChecksOut };
    if (saveWorkoutData(todayKey, payload)) {
      var ind = document.getElementById('saved-indicator');
      ind.classList.add('show');
      setTimeout(function () { ind.classList.remove('show'); }, 2000);
    }
  };
}

// —— Progress chart (Sunday) ——
var progressChartInstance = null;

function renderProgressChart() {
  var weekData = getWeeklySavedData();
  var labels = [];
  var totals = []; // total “volume” proxy: sum of weights entered per day

  weekData.forEach(function (day) {
    var d = day.date;
    labels.push(d.slice(5) + ' (' + DAYS[new Date(d).getDay()].slice(0, 3) + ')');
    var total = 0;
    if (day.data && day.data.exercises) {
      Object.keys(day.data.exercises).forEach(function (id) {
        var ex = day.data.exercises[id];
        [ex.set1, ex.set2, ex.set3].forEach(function (s) {
          var n = parseFloat(s);
          if (!isNaN(n)) total += n;
        });
      });
    }
    totals.push(total);
  });

  var ctx = document.getElementById('progress-chart');
  if (!ctx) return;

  if (progressChartInstance) progressChartInstance.destroy();
  progressChartInstance = new Chart(ctx, {
    type: 'bar',
    data: {
      labels: labels,
      datasets: [{
        label: 'Total weight (kg) logged',
        data: totals,
        backgroundColor: 'rgba(124, 124, 224, 0.6)',
        borderColor: 'rgba(124, 124, 224, 1)',
        borderWidth: 1
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: true,
      scales: {
        x: { ticks: { color: '#9a9aa3' } },
        y: { beginAtZero: true, ticks: { color: '#9a9aa3' } }
      },
      plugins: { legend: { labels: { color: '#e8e8e8' } } }
    }
  });
}

// —— Init ——
function init() {
  var today = new Date();
  var dateStr = today.toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });
  var dayName = getDayName();

  document.getElementById('current-date').textContent = dateStr;
  document.getElementById('workout-day').textContent = dayName === 'Sunday'
    ? 'Rest day – Weekly progress'
    : '# ' + (WORKOUT_PLANS[dayName] ? WORKOUT_PLANS[dayName].title : dayName);

  renderWorkout(dayName);
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', init);
} else {
  init();
}
