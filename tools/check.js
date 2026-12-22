// Проверяет, что все комнаты проходимы: node tools/check.js
require('../solver.js');
let bad = 0;
ZOO.ROOMS.forEach((room, i) => {
  const r = solveRoom(room);
  if (!r.ok) bad++;
  console.log(`${i + 1}. ${room.name}: ${r.ok ? 'зовов ' + r.calls.length : 'НЕ ПРОХОДИТСЯ'}`);
});
process.exit(bad ? 1 : 0);
