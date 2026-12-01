export function mount(root) {
  const machines = ['Press 04', 'CNC 02', 'Conveyor 07', 'Pump 03'];
  const initial = () => machines.map((_, i) => ({ temperature: 68 + i * 3, vibration: 1.2 + i * .3, current: 12 + i }));
  let role = 'Operator';
  let selected = 0;
  let fault = false;
  let dropout = false;
  let tick = 0;
  let timer = null;
  let data = initial();

  const draw = () => {
    const previous = root.contains(document.activeElement) ? document.activeElement : null;
    const previousId = previous?.id || '';
    const existingMachineButtons = [...root.querySelectorAll('[data-machine]')];
    const previousMachineIndex = previous?.hasAttribute('data-machine') ? existingMachineButtons.indexOf(previous) : -1;
    const row = data[selected];
    const anomaly = fault && selected === 0;
    const sensors = [
      { name: 'Temperature', value: row.temperature, unit: '°C', limit: 80 },
      { name: 'Vibration', value: row.vibration, unit: 'mm/s', limit: 4 },
      { name: 'Current', value: dropout && selected === 0 ? null : row.current, unit: 'A', limit: 28 }
    ];
    const sensorCards = sensors.map((sensor) => {
      const missing = sensor.value === null;
      const out = !missing && sensor.value > sensor.limit;
      const flagged = missing || out;
      const line = Array.from({ length: 15 }, (_, i) => `${i * 10},${18 + Math.sin(i * .6 + tick) * 8}`).join(' ');
      return `<article class="sensor-card"><header><b>${sensor.name}</b><span class="health ${flagged ? 'bad' : ''}">${missing ? 'Missing · Attention' : out ? 'Out of range' : 'Validated · Healthy'}</span></header><strong>${missing ? 'No reading' : sensor.value.toFixed(1) + ' <small>' + sensor.unit + '</small>'}</strong><svg viewBox="0 0 150 36" class="sparkline" role="img" aria-label="Simulated ${sensor.name.toLowerCase()} trend"><polyline points="${line}" fill="none" stroke="var(--accent)" stroke-width="2"/></svg><small>Validation ${flagged ? 'attention' : 'passed'} · Sensor ${flagged ? 'attention' : 'healthy'}</small></article>`;
    }).join('');

    const machineButtons = machines.map((name, i) => `<button type="button" data-machine="${i}" class="machine-choice ${i === selected ? 'selected' : ''}" aria-pressed="${i === selected}"><b>${name}</b><span>${fault && i === 0 ? 'Anomaly' : 'Normal'}</span></button>`).join('');
    const fleet = role === 'Admin' ? `<section class="fleet-panel"><h3>Fleet overview</h3><div class="fleet-list">${machines.map((name, i) => `<button type="button" data-machine="${i}" class="machine-choice ${i === selected ? 'selected' : ''}"><b>${name}</b><span>${fault && i === 0 ? 'Review alert' : 'Healthy sample'}</span></button>`).join('')}</div></section>` : '';
    const engineer = role === 'Engineer' ? `<div class="explain-grid"><section><h3>${anomaly ? 'Anomaly alert' : 'Explainable AI · sample'}</h3><p>${anomaly ? 'Vibration drift crossed the simplified demo threshold.' : 'Signal contribution preview for the selected sample machine.'}</p>${[['Vibration', anomaly ? 88 : 24], ['Temperature', anomaly ? 56 : 20], ['Current', anomaly ? 32 : 15]].map(([name, amount]) => `<div class="contribution"><span>${name}</span><i style="--bar:${amount}%"></i></div>`).join('')}</section><section><h3>Risk assessment</h3><div class="risk-gauge ${anomaly ? 'high' : ''}"><b>${anomaly ? 'High' : 'Low'}</b></div><h3>Recommendation</h3><p>${anomaly ? 'Inspect the vibration source and schedule a maintenance review.' : 'Continue routine monitoring.'}</p></section></div>` : '';
    const operator = role === 'Operator' ? `<section class="role-panel" aria-live="polite"><h3>${anomaly ? 'Alert · review needed' : 'Machine status'}</h3><p>${anomaly ? 'Vibration drift detected in the sample stream. Inspect the machine and notify maintenance.' : 'The selected sample machine is within its simulated operating range.'}</p><p><b>Recommendation:</b> ${anomaly ? 'Pause for inspection and request an engineer review.' : 'Continue routine monitoring.'}</p></section>` : '';
    const history = `<section class="history-panel"><h3>Maintenance history</h3><ul class="maintenance-history">${anomaly ? '<li>Simulated alert · review recommended</li>' : ''}<li>Sample machine state initialized</li></ul></section>`;

    root.innerHTML = `<p class="eyebrow">Simulated system workflow</p><h2 id="manufacturing-title">Smart manufacturing monitor</h2><p class="prototype-label">Interactive prototype with sample data</p><p class="demo-disclaimer">Simulated data and simplified detection logic that illustrate the workflow, not the trained model.</p><div class="device-frame"><div class="demo-toolbar"><label>Role <select id="m-role"><option>Operator</option><option>Engineer</option><option>Admin</option></select></label><label>Machine <select id="m-machine">${machines.map((name, i) => `<option value="${i}" ${i === selected ? 'selected' : ''}>${name}</option>`).join('')}</select></label><button class="button button-secondary" id="m-fault" type="button">Inject fault</button><button class="button button-secondary" id="m-dropout" type="button">${dropout ? 'Restore sensor' : 'Simulate missing reading'}</button><button class="button button-secondary" id="m-reset" type="button">Reset</button></div><p class="role-description">${role} view · ${role === 'Operator' ? 'status and next actions' : role === 'Engineer' ? 'sensor trends and explainability' : 'fleet status and maintenance history'}</p>${fleet}<div class="machine-grid">${machineButtons}</div><div class="sensor-grid">${sensorCards}</div>${operator}${engineer}${role === 'Admin' ? history : ''}</div>`;

    root.querySelector('#m-role').value = role;
    root.querySelector('#m-role').onchange = (event) => { role = event.target.value; draw(); };
    root.querySelector('#m-machine').onchange = (event) => { selected = Number(event.target.value); draw(); };
    root.querySelector('#m-fault').onclick = () => { fault = true; data[0].vibration = Math.max(data[0].vibration, 4.2); draw(); };
    root.querySelector('#m-dropout').onclick = () => { dropout = !dropout; draw(); };
    root.querySelector('#m-reset').onclick = () => { fault = false; dropout = false; selected = 0; tick = 0; data = initial(); draw(); };
    root.querySelectorAll('[data-machine]').forEach((button) => button.addEventListener('click', () => { selected = Number(button.dataset.machine); draw(); }));
    const restore = previousId ? root.querySelector('#' + previousId) : previousMachineIndex >= 0 ? root.querySelectorAll('[data-machine]')[previousMachineIndex] : null;
    restore?.focus({ preventScroll: true });
  };

  const open = () => {
    if (timer) return;
    timer = setInterval(() => {
      tick += 1;
      data.forEach((row, i) => {
        row.temperature += Math.sin(tick * .3 + i) * .2;
        row.vibration += Math.cos(tick * .2 + i) * .02;
        row.current += Math.sin(tick * .25 + i) * .1;
      });
      draw();
    }, 1800);
  };
  const close = () => { clearInterval(timer); timer = null; };
  root.closest('dialog').addEventListener('close', close);
  draw();
  return { open, close };
}
