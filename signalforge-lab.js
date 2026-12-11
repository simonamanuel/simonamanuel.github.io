/* SignalForge portfolio-only interactive acquisition demonstration.
   Source-grounded browser adaptation of integration/software/signalforge_host.py
   and rtl/fir_filter.v. This does not execute FPGA RTL or read hardware. */
(() => {
  'use strict';
  const root = document.getElementById('sf-interactive-lab');
  if (!root) return;
  const one = (selector) => root.querySelector(selector);
  const ns = 'http://www.w3.org/2000/svg';
  const channel = one('#sf-demo-channel');
  const filter = one('#sf-demo-filter');
  const frequency = one('#sf-demo-frequency');
  const threshold = one('#sf-demo-threshold');
  const edge = one('#sf-demo-edge');
  const thresholdValue = one('#sf-demo-threshold-value');
  const svg = one('#sf-demo-wave');
  const grid = one('#sf-demo-grid');
  const rawPath = one('#sf-demo-raw');
  const filteredPath = one('#sf-demo-processed');
  const thresholdLine = one('#sf-demo-threshold-line');
  const triggerMarker = one('#sf-demo-trigger-marker');
  const triggerResult = one('#sf-demo-trigger-status');
  const rawSpan = one('#sf-demo-raw-span');
  const filteredSpan = one('#sf-demo-filtered-span');
  const status = one('#sf-demo-live-status');
  if ([channel,filter,frequency,threshold,edge,thresholdValue,svg,grid,rawPath,filteredPath,thresholdLine,triggerMarker,triggerResult,rawSpan,filteredSpan,status].some(x => !x)) return;

  const RATE = 250000; // Host software's simulated_frames design rate.
  const LENGTH = 256;  // Illustrative on-screen window, not a verified hardware capture.
  const LEFT = 62, RIGHT = 854, TOP = 18, BOTTOM = 284;
  const chartWidth = RIGHT - LEFT, chartHeight = BOTTOM - TOP;
  const x = i => LEFT + (i / (LENGTH - 1)) * chartWidth;
  const y = value => TOP + ((2048 - value) / 4096) * chartHeight;
  const createSvg = (tag, attrs, parent = grid) => {
    const element = document.createElementNS(ns, tag);
    for (const [key,value] of Object.entries(attrs)) element.setAttribute(key, String(value));
    parent.appendChild(element);
    return element;
  };
  function drawAxes() {
    for (const value of [-2048,-1024,0,1024,2048]) {
      createSvg('line',{x1:LEFT,y1:y(value),x2:RIGHT,y2:y(value),class:'sf-demo-gridline'});
      const label = createSvg('text',{x:LEFT - 11,y:y(value)+4,'text-anchor':'end',class:'sf-demo-label'});
      label.textContent = String(value);
    }
    for (const i of [0,64,128,192,255]) {
      const px=x(i);
      createSvg('line',{x1:px,y1:TOP,x2:px,y2:BOTTOM,class:'sf-demo-gridline sf-demo-gridline-vertical'});
      const label=createSvg('text',{x:px,y:BOTTOM + 22,'text-anchor':'middle',class:'sf-demo-label'});
      label.textContent = (i * 1000 / RATE).toFixed(2);
    }
    const xl = createSvg('text',{x:(LEFT+RIGHT)/2,y:BOTTOM + 44,'text-anchor':'middle',class:'sf-demo-axis-label'});
    xl.textContent='Time (ms)';
    const yl = createSvg('text',{x:LEFT,y:9,class:'sf-demo-axis-label'});
    yl.textContent='Signed sample counts';
  }
  function movingAverage(values, taps) {
    if (taps === 1) return values.slice();
    // The RTL delay registers are reset to zero; arithmetic right shifts
    // round negative signed integers toward minus infinity.
    let sum = 0;
    const output = [];
    for (let i=0; i<values.length; i++) {
      sum += values[i];
      if (i>=taps) sum -= values[i-taps];
      output.push(Math.floor(sum / taps));
    }
    return output;
  }
  function sourceSamples(hz, selectedChannel) {
    const values = [];
    for (let i=0; i<LENGTH; i++) {
      const a = Math.max(0,Math.min(4095,Math.round(2048 + 1200 * Math.sin(2 * Math.PI * hz * i / RATE))));
      const b = 4095 - a;
      // Equivalent to the 12-bit offset-binary to signed mapping in dsp_top.v.
      values.push((selectedChannel === 'A' ? a : b) - 2048);
    }
    return values;
  }
  function path(values) {
    return values.map((value,i) => `${i ? 'L':'M'}${x(i).toFixed(2)} ${y(value).toFixed(2)}`).join(' ');
  }
  function span(values) {
    return String(Math.max(...values)-Math.min(...values));
  }
  function triggerIndex(values, signedThreshold, direction) {
    for (let i=1; i<values.length; i++) {
      if (direction === 'rising' && values[i-1] < signedThreshold && values[i] >= signedThreshold) return i;
      if (direction === 'falling' && values[i-1] > signedThreshold && values[i] <= signedThreshold) return i;
    }
    return -1;
  }
  function render() {
    const hz=Number(frequency.value);
    const taps=Number(filter.value);
    const ch=channel.value;
    const level=Number(threshold.value);
    const samples=sourceSamples(hz,ch);
    const processed=movingAverage(samples,taps);
    rawPath.setAttribute('d',path(samples));
    filteredPath.setAttribute('d',path(processed));
    thresholdLine.setAttribute('y1',y(level-2048));
    thresholdLine.setAttribute('y2',y(level-2048));
    thresholdValue.textContent=String(level);
    rawSpan.textContent=span(samples) + ' counts';
    filteredSpan.textContent=span(processed) + ' counts';
    const i=triggerIndex(samples,level-2048,edge.value);
    triggerMarker.hidden=i<0;
    if(i>=0) {
      triggerMarker.setAttribute('cx',x(i));
      triggerMarker.setAttribute('cy',y(samples[i]));
      triggerResult.textContent=`Illustrative ${edge.value} threshold crossing at sample ${i} (${(i*1000/RATE).toFixed(3)} ms).`;
    } else {
      triggerResult.textContent='No threshold crossing in the displayed window.';
    }
    const mode=taps===1?'bypass':`MA${taps}`;
    status.textContent=`Showing channel ${ch}, ${hz.toLocaleString('en-CA')} Hz input, ${mode} filter and a ${level}-count ${edge.value} threshold. Browser simulation only.`;
  }
  drawAxes();
  svg.setAttribute('data-ready','true');
  for (const input of [channel,filter,frequency,edge]) input.addEventListener('change',render);
  threshold.addEventListener('input',render);
  render();
})();
