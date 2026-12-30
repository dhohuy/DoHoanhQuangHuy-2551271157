// Kiểm tra dữ liệu mẫu bằng Node.js, không dùng mạng hay kho thật của trình duyệt.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const root = path.resolve(__dirname, '..');
const seed = require('../db.json');
assert.deepEqual(require('../assets/data/seed-db.json'), seed, 'Bản dự phòng khác db.json');
global.window = { location: { protocol: 'file:', search: '', pathname: '/index.html' } };
const store = new Map();
global.localStorage = { getItem: k => store.get(k), setItem: (k, v) => store.set(k, v) };
require('../assets/data/seed-data.js');
require('../assets/data/sgk-curriculum-pack.js');
require('../assets/data/sgk-full-texts.js');
require('../js/api.js');
assert.deepEqual(window.VANFLOW_SEED_DB, seed, 'Bản ngoại tuyến khác db.json');

function check(db, expanded) {
  let count = 0;
  const refs = {
    workId: 'works', genreId: 'genres', topicId: 'topics', characterId: 'characters',
    fromNodeId: 'workNodes', toNodeId: 'workNodes', taskId: 'writingTasks', outlineId: 'outlines',
    studentId: 'users', teacherId: 'users', gradedBy: 'users', createdBy: 'users',
  };
  const find = (group, id) => db[group].find(row => row.id === id);
  for (const group of Object.keys(seed)) {
    const rows = db[group];
    assert.equal(new Set(rows.map(r => Number(r.id))).size, rows.length, group + ' trùng mã');
    count += rows.length;
    for (const row of rows) {
      const label = group + ' #' + row.id;
      assert(row.id > 0 && Date.parse(row.createdAt) <= Date.parse(row.updatedAt), label + ' thiếu mã hoặc sai ngày');
      for (const [field, target] of Object.entries(refs)) {
        if (row[field] == null) continue;
        const ref = find(target, row[field]);
        assert(ref, label + ' thiếu liên kết ' + field);
        if (['characters', 'workNodes', 'outlines'].includes(target)) {
          assert.equal(ref.workId, row.workId, label + ' liên kết khác tác phẩm');
        }
        if (target === 'users') {
          assert(field === 'studentId' ? ref.role === 'student' : ['teacher', 'admin'].includes(ref.role), label + ' sai vai trò');
        }
      }
    }
  }
  for (const w of db.works) {
    const t = find('topics', w.topicId);
    assert.equal(t.genreId, w.genreId, w.title);
    assert.equal(t.status, 'visible', w.title);
    assert.equal(find('genres', w.genreId).status, 'visible', w.title);
    assert(fs.existsSync(path.join(root, w.coverImage)), w.title);
    if (expanded) {
      assert(window.VANFLOW_FULL_TEXTS[w.id]?.trim(), w.title);
      assert(db.workNodes.some(n => n.workId === w.id && n.status === 'active'), w.title);
      const active = db.quizQuestions.filter(q => q.workId === w.id && q.status === 'active');
      assert.equal(active.length, 3, w.title);
      assert.equal(new Set(active.map(q => q.question.trim())).size, 3, w.title);
    }
  }
  for (const g of db.galleryItems) assert(fs.existsSync(path.join(root, g.image)), g.title);
  for (const q of db.quizQuestions) {
    assert.equal(q.options.length, 4);
    assert.equal(new Set(q.options.map(s => s.trim().toLowerCase())).size, 4);
    assert(Number.isInteger(q.correctIndex) && q.correctIndex >= 0 && q.correctIndex < 4);
    const pack = window.VANFLOW_SGK_PACK;
    const previous = pack.OLD_OPTIONS_320[q.id];
    if (previous) assert.equal(q.options[q.correctIndex], previous[q.correctIndex], 'Sai đáp án #' + q.id);
    assert(['Nhận biết', 'Phân tích', 'Vận dụng'].includes(q.level || pack.LEVELS_321[q.id]), 'Thiếu mức độ #' + q.id);
    assert(q.options[q.correctIndex]?.trim() && q.hint?.trim() && q.explanation?.trim(), 'Câu ' + q.id);
  }
  for (const q of db.quizResults) {
    assert.equal(q.answers.length, q.total);
    assert.equal(q.answers.filter(a => a.isCorrect).length, q.score);
    for (const a of q.answers) {
      const original = find('quizQuestions', a.questionId);
      assert.equal(original.workId, q.workId);
      assert.equal(a.selectedIndex === original.correctIndex, a.isCorrect);
    }
  }
  const classes = db.settings.find(s => s.key === 'classes').value.split(',').map(c => c.trim());
  for (const t of db.writingTasks) {
    assert(t.class === 'Luyện chung' || classes.includes(t.class), t.title);
    assert.equal(t.rubric.reduce((s, r) => s + r.max, 0), 10, t.title);
    assert(t.class && Number.isFinite(Date.parse(t.dueDate)), t.title);
  }
  for (const s of db.essaySubmissions) {
    const task = find('writingTasks', s.taskId);
    assert(['Luyện chung', find('users', s.studentId).class].includes(task.class), 'Lớp bài nộp ' + s.id);
    assert.equal(s.wordCount, s.content.trim().split(/\s+/).length);
    if (s.status !== 'draft') assert(s.wordCount >= task.minWords, 'Bài mẫu quá ngắn #' + s.id);
    if (s.score == null) continue;
    assert.equal(s.rubricScores.reduce((sum, r) => sum + r.score, 0), s.score);
    assert(s.rubricScores.every(r => r.score >= 0 && r.score <= r.max));
  }
  // Mẫu chỉ chứa một lượt không phải nháp cho mỗi học sinh và đề.
  for (const u of db.users.filter(u => u.role === 'student')) {
    const rows = db.essaySubmissions.filter(s => s.studentId === u.id && !['draft', 'archived'].includes(s.status));
    assert.equal(new Set(rows.map(r => r.taskId)).size, rows.length);
    const graded = rows.filter(s => Number.isFinite(s.score));
    const avg = graded.length ? Math.round(100 * graded.reduce((sum, s) => sum + s.score, 0) / graded.length) / 100 : 0;
    assert.equal(u.essayAvg, avg, 'Điểm trung bình mẫu #' + u.id);
  }
  console.log(expanded ? 'Kho SGK' : 'Kho gốc', count, 'bản ghi,', db.works.length, 'tác phẩm,', db.topics.length, 'chủ đề');
}

async function run() {
  check(seed, false);
  const api = window.VanFlowAPI;
  await api.init();
  const db = JSON.parse(store.get(api.STORAGE_KEY));
  const pack = window.VANFLOW_SGK_PACK;
  // Phát hiện trùng mã ngay cả khi hàm nạp dữ liệu đã bỏ qua mã đó.
  for (const [key, list] of Object.entries({
    topics: pack.EXTRA_TOPICS, works: pack.WORKS, characters: pack.CHARACTERS,
    workNodes: pack.WORK_NODES, outlines: pack.EXTRA_OUTLINES,
    quizQuestions: pack.EXTRA_QUIZ_QUESTIONS, writingTasks: pack.EXTRA_WRITING_TASKS,
  })) assert.equal(db[key].length, seed[key].length + list.length, key + ' bị thiếu sau khi nạp');
  assert.equal(db.works.length, 50);
  assert.equal(db.quizQuestions.length, 150);
  assert.equal(db.workNodes.length, 154);
  assert.equal(new Set(db.writingTasks.filter(t => t.status === 'open').map(t => t.workId)).size, 10);
  assert.equal(Object.keys(pack.OLD_OPTIONS_320).length, 35);
  assert.equal(Object.keys(pack.LEVELS_321).length, 36);
  for (const id of [5, 6]) {
    const nodes = db.workNodes.filter(n => n.workId === id).sort((a,b) => a.order - b.order);
    assert.equal(nodes.length, 3);
    assert.equal(nodes[1].fromNodeId, nodes[0].id);
    assert.equal(nodes[2].fromNodeId, nodes[1].id);
  }
  const applied = db.quizQuestions.filter(q => q.level === 'Vận dụng');
  const longest = applied.filter(q => q.options.every((s,i) => i === q.correctIndex || s.length < q.options[q.correctIndex].length));
  console.log('Đáp án đúng dài nhất, không tính đồng hạng · ' + longest.length + '/' + applied.length + ' câu vận dụng.');
  check(db, true);
}
run().catch(err => { console.error(err); process.exitCode = 1; });
