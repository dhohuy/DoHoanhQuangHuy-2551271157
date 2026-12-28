// Chạy bằng Node khi cần đối chiếu dữ liệu. Giao diện không nạp tệp này.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const root = path.resolve(__dirname, '..');
global.window = {};
require('../assets/data/seed-data.js');
require('../assets/data/sgk-curriculum-pack.js');
const db = window.VANFLOW_SEED_DB;
const pack = window.VANFLOW_SGK_PACK;
assert.deepEqual(db, JSON.parse(fs.readFileSync(path.join(root, 'db.json'), 'utf8')), 'Bản nạp từ đĩa khác db.json');

function combine(key, extension) {
  const rows = db[key].concat(pack[extension]);
  assert.equal(new Set(rows.map(x => x.id)).size, rows.length, 'Trùng mã trong ' + key);
  return rows;
}
const works = combine('works', 'WORKS');
const nodes = combine('workNodes', 'WORK_NODES');
const outlines = combine('outlines', 'EXTRA_OUTLINES');
const quizzes = combine('quizQuestions', 'EXTRA_QUIZ_QUESTIONS');
const tasks = combine('writingTasks', 'EXTRA_WRITING_TASKS');
const characters = combine('characters', 'CHARACTERS');
const workIds = new Set(works.map(w => w.id));
for (const list of [nodes, outlines, quizzes, tasks, characters, db.studentOutlines]) {
  for (const row of list) assert(workIds.has(row.workId), 'Thiếu tác phẩm #' + row.workId);
}
for (const row of [...tasks, ...db.studentOutlines]) {
  if (row.outlineId != null) {
    const template = outlines.find(o => o.id === row.outlineId);
    assert.equal(template?.workId, row.workId, 'Sai khung dàn ý cho tác phẩm #' + row.workId);
  }
}
const classes = db.settings.find(s => s.key === 'classes').value.split(',').map(c => c.trim());
for (const task of tasks) {
  assert(task.class === 'Luyện chung' || classes.includes(task.class), 'Kiểm tra lớp của đề #' + task.id);
  assert.equal(task.rubric.reduce((sum, r) => sum + r.max, 0), 10, 'Kiểm tra thang điểm đề #' + task.id);
}
for (const row of db.essaySubmissions) {
  const task = tasks.find(t => t.id === row.taskId);
  assert.equal(row.wordCount, row.content.trim().split(/\s+/).filter(Boolean).length, 'Lệch số từ bài #' + row.id);
  if (row.status !== 'draft') assert(row.wordCount >= task.minWords, 'Bài mẫu quá ngắn #' + row.id);
  assert(tasks.some(t => t.id === row.taskId), 'Thiếu đề #' + row.taskId);
  assert(db.users.some(u => u.id === row.studentId && u.role === 'student'), 'Thiếu học sinh #' + row.studentId);
}
for (const node of nodes) {
  for (const id of [node.fromNodeId, node.toNodeId]) {
    if (id != null) assert(nodes.some(n => n.id === id && n.workId === node.workId), 'Sai liên kết bản đồ #' + node.id);
  }
}
require('../assets/data/sgk-full-texts.js');
assert.equal(works.length, 50);
assert.equal(quizzes.length, 150);
assert.equal(nodes.length, 154);
assert.equal(new Set(tasks.filter(t => t.status === 'open').map(t => t.workId)).size, 10);
assert.equal(Object.keys(pack.OLD_OPTIONS_320).length, 35);
assert.equal(Object.keys(pack.LEVELS_321).length, 36);
for (const id of [5, 6]) {
  const pathNodes = nodes.filter(n => n.workId === id).sort((a,b) => a.order - b.order);
  assert.equal(pathNodes.length, 3);
  assert.equal(pathNodes[1].fromNodeId, pathNodes[0].id);
  assert.equal(pathNodes[2].fromNodeId, pathNodes[1].id);
}
for (const work of works) {
  assert(window.VANFLOW_FULL_TEXTS[work.id]?.trim(), 'Thiếu văn bản #' + work.id);
  const active = quizzes.filter(q => q.workId === work.id && q.status === 'active');
  assert.equal(new Set(active.map(q => q.question.trim())).size, 3, 'Câu hỏi trùng hoặc thiếu #' + work.id);
  assert(active.every(q => q.explanation?.trim() && q.hint?.trim()), 'Thiếu lời giải hoặc gợi ý #' + work.id);
}
for (const question of quizzes) {
  assert.equal(question.options.length, 4);
  assert.equal(new Set(question.options.map(s => s.trim().toLowerCase())).size, 4);
  const i = question.correctIndex;
  const level = question.level || pack.LEVELS_321[question.id];
  assert(['Nhận biết', 'Phân tích', 'Vận dụng'].includes(level), 'Thiếu mức độ #' + question.id);
  const previous = pack.OLD_OPTIONS_320[question.id];
  if (previous) assert.equal(question.options[i], previous[i], 'Sai đáp án sau cập nhật #' + question.id);
  assert(Number.isInteger(i) && i >= 0 && i < question.options.length, 'Kiểm tra đáp án #' + question.id);
}
const applied = quizzes.filter(q => q.level === 'Vận dụng');
const longest = applied.filter(q => q.options.every((s,i) => i === q.correctIndex || s.length < q.options[q.correctIndex].length));
console.log('Đáp án đúng dài nhất, không tính đồng hạng · ' + longest.length + '/' + applied.length + ' câu vận dụng.');
console.log('Đã đối chiếu dữ liệu mẫu · ' + works.length + ' tác phẩm · ' + nodes.length + ' mắt xích · ' +
  quizzes.length + ' câu hỏi · ' + tasks.length + ' đề viết · ' + outlines.length + ' khung dàn ý.');
