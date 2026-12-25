const click = async (el) => {
  if (!el) return false;
  el.click();
  await sleep(90);
  return true;
};
const activeUI = () => document.querySelector('.scene-ui.active');
const currentLabTab = (i) => document.querySelector(`.scene-ui[data-scene="${location.hash ? 0 : 0}"]`);
const switchLab = async (scene, lab) => {
  nav(scene);
  await sleep(90);
  const btn = document.querySelectorAll(`.scene-ui[data-scene="${scene}"] .lab-tabs button`)[lab];
  return click(btn);
};
const stepForward = async () => {
  const btn = activeUI().querySelector('.step-next-btn');
  if (!btn || btn.disabled) return false;
  btn.click();
  await sleep(70);
  return true;
};
const stepBackward = async () => {
  const btn = activeUI().querySelector('.step-prev-btn');
  if (!btn || btn.disabled) return false;
  btn.click();
  await sleep(70);
  return true;
};

if (new URLSearchParams(location.search).has('scene')) {
  const qp = new URLSearchParams(location.search);
  ok('deep link scene', txt('nowIndex') === String(qp.get('scene')).padStart(2, '0'), txt('nowIndex'));
  ok('deep link lab selected', activeUI().querySelector('.lab-tabs button.active') && activeUI().querySelector('.lab-tabs button.active').textContent.includes('KV Cache'), activeUI().querySelector('.lab-tabs button.active')?.textContent);
  ok('deep link step restored', activeUI().querySelector('[data-step-count]').textContent.includes('5/6'), activeUI().querySelector('[data-step-count]').textContent);
  ok('deep link manual + paused state', txt('statusText') === '自由探索' && document.body.classList.contains('paused'), txt('statusText'));
  ok('deep link control values', txt('outCtx') === '1024 tok' && txt('f3c') === '512.0 MiB', txt('outCtx') + ' / ' + txt('f3c'));
  ok('deep link expert mode', document.body.classList.contains('expert'), document.body.className);
  ok('deep link speed', activeUI().querySelector('.speed-btn.active')?.textContent === '2×', activeUI().querySelector('.speed-btn.active')?.textContent);
} else {
  ok('six labs and 19 experiments', $$('#chapterNav button').length === 6 && $$('.lab-tabs button').length === 19, $$('.lab-tabs button').length);
  ok('learning progress denominator is 19', txt('learnProgress').endsWith('/19'), txt('learnProgress'));

  // Every experiment opens, has controls, and supports step forward/back/reset.
  let traversalOk = true, traversalInfo = '';
  for (let s = 0; s < 6; s++) {
    nav(s); await sleep(80);
    const tabs = $$(`.scene-ui[data-scene="${s}"] .lab-tabs button`);
    for (let l = 0; l < tabs.length; l++) {
      tabs[l].click(); await sleep(70);
      const active = activeUI().querySelector('.lab-tabs button.active');
      const hasHud = !!activeUI().querySelector('.hud .range, .hud .segmented');
      const before = activeUI().querySelector('[data-step-count]').textContent;
      const moved = await stepForward();
      const after = activeUI().querySelector('[data-step-count]').textContent;
      if (!active || !active.textContent.trim() || !hasHud || !moved || before === after) {
        traversalOk = false; traversalInfo += ` [s${s}l${l}: active=${!!active} hud=${hasHud} moved=${moved} ${before}->${after}]`;
      }
      const reset = activeUI().querySelector('.lab-reset-btn');
      if (reset) { reset.click(); await sleep(60); }
      if (!activeUI().querySelector('[data-step-count]').textContent.includes('1/')) {
        traversalOk = false; traversalInfo += ` [s${s}l${l}: reset failed]`;
      }
    }
  }
  ok('all 19 experiments are interactive and resettable', traversalOk, traversalInfo);

  // Tokenization and embedding
  await switchLab(0, 0);
  seg('tokMode', 'char'); await sleep(80);
  ok('char mode exposes 34 tokens', txt('f0a') === '34', txt('f0a'));
  seg('tokMode', 'word'); await sleep(80);
  ok('word mode exposes 6 tokens', txt('f0a') === '6', txt('f0a'));
  setRange('dim0', '10'); await sleep(80);
  ok('embedding dimension control recomputes', txt('f0c') === 'd = 10' && txt('out0') === '10', txt('f0c') + ' / ' + txt('out0'));

  // Cross-entropy: -ln(p)
  await switchLab(1, 0);
  ok('pre-training pipeline includes tokenization, initialization and checkpoint', activeUI().querySelector('[data-step-count]').textContent.includes('1/10') && $('.formula-main').textContent.includes('Checkpoint'), activeUI().querySelector('[data-step-count]').textContent + ' / ' + $('.formula-main').textContent.slice(-30));
  setRange('nextProb', '0.5'); await sleep(80);
  ok('CE at p=0.5 is 0.6931', txt('f1b') === '0.6931', txt('f1b'));
  setRange('nextProb', '0.9'); await sleep(80);
  ok('CE at p=0.9 is 0.1054', txt('f1b') === '0.1054', txt('f1b'));

  // SFT masking
  await switchLab(1, 1);
  ok('SFT facts explain that weights and prior knowledge can shift', $('.formula-main').textContent.includes('重排已有知识'), $('.formula-main').textContent.slice(-42));
  seg('maskMode', 'assistant'); await sleep(80);
  ok('assistant-only SFT loss', txt('f1c') === '0.3081' && txt('f1b') === '仅 Response', txt('f1c') + ' / ' + txt('f1b'));
  seg('maskMode', 'full'); await sleep(80);
  ok('full-sequence SFT loss differs', txt('f1c') === '0.4527' && txt('f1b') === '全序列', txt('f1c') + ' / ' + txt('f1b'));

  // LoRA parameter mathematics
  await switchLab(1, 2);
  ok('LoRA stat labels follow the active experiment', $$('#facts .stat span').map(el => el.textContent).join('|') === '微调方式|可训练参数|占全量比例', $$('#facts .stat span').map(el => el.textContent).join('|'));
  setRange('loraRank', '8'); await sleep(80);
  ok('LoRA r=8 trainable count', txt('f1b').replace(/,/g, '') === '16384', txt('f1b'));
  ok('LoRA r=8 share is 1.56%', txt('f1c') === '1.56%', txt('f1c'));
  seg('loraMode', 'full'); await sleep(80);
  ok('full tuning is 100% trainable', txt('f1c') === '100%' && txt('f1a') === 'Full FT', txt('f1a') + ' / ' + txt('f1c'));
  ok('Full FT switches the formula and path away from LoRA', $('.formula-main').textContent.includes('全量更新') && !$('.formula-main').textContent.includes('BA'), $('.formula-main').textContent.slice(0, 70));
  seg('loraMode', 'qlora'); await sleep(80);
  ok('QLoRA keeps LoRA trainable budget', txt('f1a') === 'QLoRA' && txt('f1c') === '1.56%', txt('f1a') + ' / ' + txt('f1c'));

  // RLHF / DPO / GRPO distinctions
  await switchLab(1, 3);
  seg('alignMode', 'dpo'); await sleep(80);
  ok('DPO needs reference but no explicit RM', txt('f1c') === '无显式 RM', txt('f1c'));
  seg('alignMode', 'grpo'); await sleep(80);
  ok('GRPO uses group-relative baseline', txt('f1c') === '组内相对基线', txt('f1c'));
  seg('alignMode', 'rlhf'); await sleep(80);
  ok('RLHF shows RM + PPO', txt('f1c') === 'RM + PPO', txt('f1c'));
  setRange('klBeta', '0.25'); await sleep(80);
  ok('KL beta update', txt('f1b') === 'β=0.25', txt('f1b'));

  // Training overview metadata and inspector mapping
  await switchLab(1, 4);
  ok('training overview keeps lab-specific stat labels', $$('#facts .stat span').map(el => el.textContent).join('|') === '当前阶段|参数状态|监督信号', $$('#facts .stat span').map(el => el.textContent).join('|'));
  const tabScroller = document.querySelector('.scene-ui[data-scene="1"] .lab-tabs');
  const activeTab = tabScroller.querySelector('button.active');
  ok('active lab tab scrolls into view', activeTab.getBoundingClientRect().left >= tabScroller.getBoundingClientRect().left - 1 && activeTab.getBoundingClientRect().right <= tabScroller.getBoundingClientRect().right + 1, activeTab.getBoundingClientRect().left.toFixed(1) + '..' + activeTab.getBoundingClientRect().right.toFixed(1));
  $('#detailBtn').click(); await sleep(70);
  ok('training overview opens its own inspector', txt('inspectorTitle') === '训练、评估与部署的位置', txt('inspectorTitle'));
  document.querySelector('[data-close="inspector"]').click();

  // Attention row normalization and norm variants
  await switchLab(2, 0);
  ok('default attention row sums to one', txt('f2b') === 'Σ=1.000', txt('f2b'));
  $('#detailBtn').click(); await sleep(70);
  ok('Self-Attention opens the correct inspector', txt('inspectorTitle') === 'Self-Attention', txt('inspectorTitle'));
  document.querySelector('[data-close="inspector"]').click();
  setRange('queryIdx', '0'); await sleep(80);
  ok('query 0 attention row sums to one', txt('f2a') === 'The' && txt('f2b') === 'Σ=1.000', txt('f2a') + ' / ' + txt('f2b'));
  seg('normMode', 'post'); await sleep(80);
  ok('Post-Norm can be selected', txt('f2c') === 'Post-Norm', txt('f2c'));

  // Sparse MoE
  await switchLab(2, 3);
  setRange('topK', '3'); await sleep(80);
  ok('MoE top-K=3', txt('f2b') === '3 / 4 专家', txt('f2b'));
  seg('moeMode', 'dense'); await sleep(80);
  ok('MoE dense comparison', txt('f2a') === 'Dense', txt('f2a'));
  ok('Dense removes Top-K routing and distinguishes active/total accounts', txt('f2b') === '4 / 4 专家' && txt('f2c') === '4Pₑ' && activeUI().querySelector('.range[data-control="topK"]').disabled && $$('#facts .stat span')[2].textContent === '总参数', txt('f2b') + ' / ' + txt('f2c') + ' / ' + $$('#facts .stat span')[2].textContent);

  await switchLab(2, 2);
  setRange('ffnWidth', '6'); await sleep(80);
  ok('FFN reports compression below the model dimension', txt('f2a') === 'd → 6 → d' && txt('f2b') === '降维', txt('f2a') + ' / ' + txt('f2b'));

  // Sampling controls
  await switchLab(3, 0);
  seg('sampleMode', 'topp'); await sleep(80);
  setRange('temp', '1.5'); await sleep(80);
  ok('temperature/top-p changes sampled token', txt('f3c') === '是一种', txt('f3c'));
  for (let i = 0; i < 6; i++) await stepForward();
  ok('sampled first token matches the decode continuation', txt('f3c') === '是一种', txt('f3c') + ' / ' + activeUI().querySelector('[data-step-count]').textContent);
  activeUI().querySelector('.lab-reset-btn').click(); await sleep(70);
  setRange('temp', '1.5'); await sleep(80);
  seg('sampleMode', 'greedy'); await sleep(80);
  ok('greedy chooses argmax', txt('f3c') === 'Transformer', txt('f3c'));
  setRange('promptBudget', '8'); await sleep(80);
  ok('prompt budget control echoes', txt('outBudget') === '8 tok', txt('outBudget'));

  // KV cache memory formula at the exact published example size
  await switchLab(3, 1);
  ok('KV Cache stat labels follow the active experiment', $$('#facts .stat span').map(el => el.textContent).join('|') === '缓存状态|KV Heads|缓存占用', $$('#facts .stat span').map(el => el.textContent).join('|'));
  setRange('ctxLen', '1024'); await sleep(100);
  seg('kvArch', 'mha'); await sleep(80);
  ok('MHA KV cache at T=1024 is 512 MiB', txt('f3c') === '512.0 MiB', txt('f3c'));
  seg('kvArch', 'gqa'); await sleep(80);
  ok('GQA KV cache at T=1024 is 128 MiB', txt('f3c') === '128.0 MiB', txt('f3c'));
  seg('kvArch', 'mqa'); await sleep(80);
  ok('MQA KV cache at T=1024 is 16 MiB', txt('f3c') === '16.00 MiB', txt('f3c'));
  await stepForward();
  seg('cacheMode', 'off'); await sleep(80);
  ok('cache can be disabled for comparison and allocates zero memory', txt('f3a') === 'Cache Off' && txt('f3c') === '0 MiB', txt('f3a') + ' / ' + txt('f3c'));

  // Tool call ownership and confirmation gate
  await switchLab(4, 0);
  seg('toolRoute', 'pause'); await sleep(70);
  await stepForward(); await stepForward(); await stepForward();
  ok('tool confirmation gate appears at step 4', !activeUI().querySelector('.confirm-btn').hidden && activeUI().querySelector('[data-step-count]').textContent.includes('4/9'), activeUI().querySelector('[data-step-count]').textContent);
  const gateBtn = activeUI().querySelector('.confirm-btn');
  await click(gateBtn);
  ok('confirming lets runtime continue', activeUI().querySelector('[data-step-count]').textContent.includes('5/9'), activeUI().querySelector('[data-step-count]').textContent);
  const logButton = document.getElementById('logBtn');
  logButton.click(); await sleep(80);
  ok('event log records confirmation', !document.getElementById('logPanel').hidden && document.getElementById('logList').textContent.includes('用户确认'), document.getElementById('logList').textContent.slice(0, 90));
  document.querySelector('[data-close="logPanel"]').click();

  // Agent failure branches
  await switchLab(4, 1);
  seg('agentCase', 'limit'); await sleep(80);
  ok('max-loop branch is explicit', txt('f4b') === '达到最大循环次数', txt('f4b'));
  seg('agentCase', 'badargs'); await sleep(80);
  ok('bad arguments branch is explicit', txt('f4b') === '参数错误并修正', txt('f4b'));
  seg('agentCase', 'confirm'); await sleep(80);
  await stepForward(); await stepForward(); await stepForward();
  ok('high-risk action waits for confirmation', !activeUI().querySelector('.confirm-btn').hidden, activeUI().querySelector('[data-step-count]').textContent);

  // RAG keeps weights unchanged but changes evidence/context
  await switchLab(4, 2);
  ok('RAG retrieval stats wait for vector search', txt('f4b') === '待检索' && txt('f4c') === '待检索', txt('f4b') + ' / ' + txt('f4c'));
  setRange('ragTopK', '1'); await sleep(80);
  ok('RAG Top-K stays pending before retrieval', txt('f4b') === '待检索' && txt('f4c') === '待检索', txt('f4b') + ' / ' + txt('f4c'));
  await stepForward(); await stepForward();
  ok('RAG Top-K control reveals one retrieved evidence', txt('f4b') === 'Top-1' && txt('f4c') === '1 篇证据', txt('f4b') + ' / ' + txt('f4c'));
  seg('ragMode', 'off'); await sleep(80);
  ok('RAG off uses parameter memory only', txt('f4b') === '参数记忆' && txt('f4c') === '无检索证据', txt('f4b') + ' / ' + txt('f4c'));

  // MCP capability method names
  await switchLab(4, 3);
  ok('MCP starts from tools/list', txt('f4c') === 'tools/list', txt('f4c'));
  await stepForward(); await stepForward(); await stepForward();
  ok('MCP advances to tools/call', txt('f4c') === 'tools/call', txt('f4c'));
  seg('mcpKind', 'resource'); await sleep(80);
  ok('MCP resource method switches', txt('f4c') === 'resources/read', txt('f4c'));

  // Timeline metadata and filters
  await switchLab(5, 0);
  setRange('techIdx', '17'); await sleep(80);
  ok('timeline reaches Agentic AI', txt('f5a') === '2022–' && txt('f5b') === 'Agentic AI', txt('f5a') + ' ' + txt('f5b'));
  seg('techFilter', 'main'); await sleep(80);
  ok('mainstream filter jumps to first matching node', txt('f5a') === '2017' && txt('f5b') === 'Transformer', txt('f5a') + ' ' + txt('f5b'));
  seg('techFilter', 'research'); await sleep(80);
  ok('research filter selects active research route', txt('f5b') === 'Mamba', txt('f5b'));

  // Terms, inspector, mode, speed, reset controls
  await switchLab(0, 0);
  const term = $('.term[data-term="Tokenizer"]');
  await click(term);
  ok('term opens inspector with definition', !document.getElementById('inspector').hidden && document.getElementById('inspectorBody').textContent.includes('词表'), document.getElementById('inspectorBody').textContent.slice(0, 80));
  document.querySelector('[data-close="inspector"]').click();
  document.querySelector('#modeSwitch button[data-level="expert"]').click(); await sleep(80);
  ok('expert mode updates copy', document.body.classList.contains('expert') && getComputedStyle($('.expert-supplement')).display !== 'none', getComputedStyle($('.expert-supplement')).display);
  ok('control labels remain visible on compact layouts', getComputedStyle($('.ctrl-label')).display !== 'none', getComputedStyle($('.ctrl-label')).display);
  ok('mode buttons expose pressed state', $('#modeSwitch button[data-level="expert"]').getAttribute('aria-pressed') === 'true', $('#modeSwitch button[data-level="expert"]').getAttribute('aria-pressed'));
  activeUI().querySelector('.speed-btn[data-speed="2"]').click(); await sleep(80);
  ok('speed control updates active state', activeUI().querySelector('.speed-btn.active')?.textContent === '2×', activeUI().querySelector('.speed-btn.active')?.textContent);
  await stepForward();
  ok('manual single-step enters freedom and pauses', txt('statusText') === '自由探索' && document.body.classList.contains('paused') && activeUI().querySelector('[data-step-count]').textContent.includes('2/'), txt('statusText'));
  await stepBackward();
  ok('step backward returns to first step', activeUI().querySelector('[data-step-count]').textContent.includes('1/'), activeUI().querySelector('[data-step-count]').textContent);

  // Keyboard access to canvas nodes and long-form Memory term.
  await switchLab(2, 0);
  setRange('queryIdx', '0'); await sleep(70);
  const stageCanvas = document.getElementById('stage');
  stageCanvas.focus();
  stageCanvas.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true, cancelable: true }));
  await sleep(90);
  ok('canvas arrow keys switch the active node', txt('f2a') === 'cat', txt('f2a'));
  stageCanvas.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true }));
  await sleep(70);
  ok('canvas Enter opens the current inspector', !document.getElementById('inspector').hidden && txt('inspectorTitle') === 'Self-Attention', txt('inspectorTitle'));
  document.querySelector('[data-close="inspector"]').click();

  await switchLab(4, 0);
  const memoryTerm = $('.term[data-term="Memory"]');
  await click(memoryTerm);
  ok('Memory term is a keyboard-focusable button with scope explanation', memoryTerm && memoryTerm.tagName === 'BUTTON' && !document.getElementById('inspector').hidden && document.getElementById('inspectorBody').textContent.includes('短期'), document.getElementById('inspectorBody').textContent.slice(0, 90));
}
