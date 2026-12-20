// Per-guide checks for guides/relativity/index.html
// Run: node skills/visual-atlas-guide/scripts/run-checks.js --url guides/relativity/index.html --checks guides/relativity/tests.js --w 1440 --h 900
// The file is a function body evaluated inside the page after the built-in STRUCTURE suite.
// Helpers: sleep(ms), $(sel), $$(sel), txt(id), key(key, code), setRange(control, value), seg(control, value), nav(index), ok(name, cond, info)

/* ---------- scene 0 · light clock: γ = 1/√(1−β²), 1 s on the ship → γ s on the ground ---------- */
nav(0); await sleep(90);
setRange('beta0', '0.6'); await sleep(160);
ok('s0 manual hold status', txt('statusText') === '自由探索', txt('statusText'));
ok('s0 beta 0.60 readout', txt('f0Beta') === '0.60' && txt('out0') === '0.60', txt('f0Beta') + ' / ' + txt('out0'));
ok('s0 gamma(0.6) = 1.25', txt('f0Gamma') === '1.25', txt('f0Gamma'));
ok('s0 1 s on ship = 1.25 s on ground', txt('f0Time') === '1.25 s', txt('f0Time'));
setRange('beta0', '0.8'); await sleep(160);
ok('s0 gamma(0.8) = 1.67', txt('f0Gamma') === '1.67', txt('f0Gamma'));

/* ---------- scene 1 · relativity of simultaneity: Δt′ = γvL₀/c², L₀ = 300 m ---------- */
nav(1); await sleep(90);
ok('s1 starts in 自动播放', txt('statusText') === '自动播放', txt('statusText'));
setRange('beta1', '0.3'); await sleep(200);
ok('s1 manual hold status', txt('statusText') === '自由探索', txt('statusText'));
ok('s1 gamma(0.3) = 1.05', txt('f1Gamma') === '1.05', txt('f1Gamma'));
ok('s1 gap numeric μs', /^[0-9.]+ μs$/.test(txt('f1Gap')) && !/NaN/.test(txt('f1Gap')), txt('f1Gap'));
setRange('beta1', '0.6'); await sleep(200);
ok('s1 gap(0.6) = 0.75 μs', txt('f1Gap') === '0.75 μs', txt('f1Gap'));
ok('s1 gamma(0.6) = 1.25', txt('f1Gamma') === '1.25', txt('f1Gamma'));

/* ---------- scene 2 · muons: γ = 15.82 at β = 0.998, τ = 2.20 μs, H₀ = 10 km ---------- */
nav(2); await sleep(90);
ok('s2 starts in 自动播放', txt('statusText') === '自动播放', txt('statusText'));
ok('s2 μ子系 button exists', seg('frame2', 'muon')); await sleep(200);
ok('s2 μ子系 active class', $('.segmented[data-control="frame2"] button[data-val="muon"]').classList.contains('active'));
ok('s2 manual hold status', txt('statusText') === '自由探索', txt('statusText'));
ok('s2 muon-frame life 2.20 μs', txt('f2Life') === '2.20 μs', txt('f2Life'));
ok('s2 muon-frame thickness 0.63 km', txt('f2Thick') === '0.63 km', txt('f2Thick'));
ok('s2 gamma 15.82', txt('f2Gamma') === '15.82', txt('f2Gamma'));
ok('s2 survival 38%', txt('f2Surv') === '38%', txt('f2Surv'));
ok('s2 note mentions 收缩', txt('f2Note').includes('收缩'), txt('f2Note').slice(0, 40));
seg('frame2', 'earth'); await sleep(200);
ok('s2 earth-frame life 34.8 μs', txt('f2Life') === '34.8 μs', txt('f2Life'));
ok('s2 earth-frame thickness 10.0 km', txt('f2Thick') === '10.0 km', txt('f2Thick'));
ok('s2 note starts with 地球系', txt('f2Note').startsWith('地球系'), txt('f2Note').slice(0, 30));
setRange('beta2', '0.9'); await sleep(200);
ok('s2 beta 0.9 → gamma 2.29', txt('f2Gamma') === '2.29', txt('f2Gamma'));
ok('s2 beta 0.9 → earth life 5.0 μs', txt('f2Life') === '5.0 μs', txt('f2Life'));
ok('s2 beta 0.9 → earth thickness stays 10.0 km', txt('f2Thick') === '10.0 km', txt('f2Thick'));
seg('frame2', 'muon'); await sleep(200);
ok('s2 beta 0.9 → muon life stays 2.20 μs', txt('f2Life') === '2.20 μs', txt('f2Life'));
ok('s2 beta 0.9 → muon thickness 10/2.294 = 4.36 km', txt('f2Thick') === '4.36 km', txt('f2Thick'));
seg('frame2', 'earth'); await sleep(150);

/* ---------- scene 3 · E = mc²: 1 kg → 9.0×10¹⁶ J, 0.1 g → 9.0×10¹² J ---------- */
nav(3); await sleep(90);
setRange('logM3', '3'); await sleep(200);
ok('s3 manual hold status', txt('statusText') === '自由探索', txt('statusText'));
ok('s3 mass 1.00 kg', txt('f3Mass') === '1.00 kg', txt('f3Mass'));
ok('s3 energy 9.0×10¹⁶ J', txt('f3Energy') === '9.0×10¹⁶ J', txt('f3Energy'));
ok('s3 TNT numeric with unit', !/NaN/.test(txt('f3Tnt')) && /万|亿|吨/.test(txt('f3Tnt')), txt('f3Tnt'));
ok('s3 kWh/GWh numeric', !/NaN/.test(txt('f3Kwh')), txt('f3Kwh'));
ok('s3 slider output 1.00 kg', txt('out3') === '1.00 kg', txt('out3'));
setRange('logM3', '-1'); await sleep(200);
ok('s3 0.1 g → 9.0×10¹² J', txt('f3Energy') === '9.0×10¹² J', txt('f3Energy'));

/* ---------- scene 5 · curvature: rₛ = 2.953 km/M☉, deflection 1.75″ at the Sun ---------- */
nav(5); await sleep(90);
setRange('mass5', '4'); await sleep(200);
ok('s5 manual hold status', txt('statusText') === '自由探索', txt('statusText'));
ok('s5 rₛ(4 M☉) = 11.81 km', txt('f5Rs') === '11.81 km', txt('f5Rs'));
ok('s5 mass 4.0 M☉', txt('f5Mass') === '4.0 M☉', txt('f5Mass'));
ok('s5 deflection numeric arcsec', /^[0-9.]+″$/.test(txt('f5Alpha')) && !/NaN/.test(txt('f5Alpha')), txt('f5Alpha'));
ok('s5 slider output 4.0 M☉', txt('out5') === '4.0 M☉', txt('out5'));

/* ---------- scene 6 · black holes: dτ/dt = √(1 − rₛ/r); r = 2 rₛ → 70.7%, r = 1.05 rₛ → 21.8% ---------- */
nav(6); await sleep(90);
ok('s6 starts in 自动播放', txt('statusText') === '自动播放', txt('statusText'));
ok('s6 M87* button exists', seg('preset6', 'm87')); await sleep(200);
ok('s6 M87* active class', $('.segmented[data-control="preset6"] button[data-val="m87"]').classList.contains('active'));
ok('s6 manual hold status', txt('statusText') === '自由探索', txt('statusText'));
ok('s6 M87* label', txt('f6RsLabel').includes('M87'), txt('f6RsLabel'));
ok('s6 M87* rₛ numeric', txt('f6Rs').length > 2 && !/NaN/.test(txt('f6Rs')), txt('f6Rs'));
setRange('r6', '2'); await sleep(200);
ok('s6 r = 2 rₛ → clock rate 70.7%', txt('f6Rate') === '70.7%', txt('f6Rate'));
ok('s6 r = 2 rₛ → 1 h far = 1.41 h hover', txt('f6Hour') === '1.41 h', txt('f6Hour'));
ok('s6 slider output 2.00 rₛ', txt('out6') === '2.00 rs', txt('out6'));
setRange('r6', '1.05'); await sleep(200);
ok('s6 r = 1.05 rₛ → clock rate 21.8%', txt('f6Rate') === '21.8%', txt('f6Rate'));
seg('preset6', 'earth'); await sleep(200);
ok('s6 Earth label', txt('f6RsLabel').includes('地球'), txt('f6RsLabel'));
ok('s6 Earth rₛ in mm', /mm$/.test(txt('f6Rs')), txt('f6Rs'));

/* ---------- replay resets everything ---------- */
$('#replayBtn').click(); await sleep(120);
ok('replay → scene 0 in 自动播放', txt('nowIndex') === '00' && txt('statusText') === '自动播放', txt('nowIndex') + ' ' + txt('statusText'));
