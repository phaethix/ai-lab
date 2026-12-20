// Example per-guide checks for run-checks.js --checks <file>.
// The file is a plain JS function body evaluated inside the guide page, after the STRUCTURE suite.
// Helpers provided by run-checks.js: sleep(ms), $(sel), $$(sel), txt(id), key(key, code),
// setRange(control, value), seg(control, value), nav(index), ok(name, condition, info)
// One ok() call per asserted number or behaviour. Assert exact strings the HUD shows.

// --- scene 0: slider -> readouts (template control: rate0) ---
nav(0); await sleep(120);
setRange('rate0', '0.5'); await sleep(200);
ok('scene 0 enters 自由探索', txt('statusText') === '自由探索', txt('statusText'));
ok('scene 0 slider echoes 0.50', txt('out0') === '0.50', txt('out0'));
ok('scene 0 f0Rate = 0.50', txt('f0Rate') === '0.50', txt('f0Rate'));
ok('scene 0 omega = 2π·0.5 = 3.14', txt('f0Speed') === '3.14', txt('f0Speed'));
ok('scene 0 period = 1/0.5 = 2.00 s', txt('f0Turn') === '2.00 s', txt('f0Turn'));
setRange('rate0', '0.25'); await sleep(200);
ok('scene 0 period at 0.25 = 4.00 s', txt('f0Turn') === '4.00 s', txt('f0Turn'));
ok('scene 0 omega at 0.25 = 1.57', txt('f0Speed') === '1.57', txt('f0Speed'));

// --- scene 1: segmented control (template control: mode1) ---
nav(1); await sleep(120);
ok('scene 1 starts in 自动播放', txt('statusText') === '自动播放', txt('statusText'));
seg('mode1', 'b'); await sleep(200);
ok('scene 1 segmented click -> 模式 B', txt('f1Mode') === '模式 B', txt('f1Mode'));
ok('scene 1 segmented click -> 自由探索', txt('statusText') === '自由探索', txt('statusText'));
ok('scene 1 active button moved to b', $('.segmented[data-control="mode1"] button[data-val="b"]').classList.contains('active'));

// --- navigation resets the manual hold ---
nav(0); await sleep(120);
ok('navigating away resets to 自动播放', txt('statusText') === '自动播放', txt('statusText'));
