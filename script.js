async function analyze() {
  const input = document.getElementById('numInput').value.trim();
  const errEl = document.getElementById('errMsg');
  errEl.style.display = 'none';

  if (!input) {
    errEl.textContent = '⚠ Please enter a sequence of numbers.';
    errEl.style.display = 'block';
    return;
  }

  document.getElementById('results').style.display = 'none';
  document.getElementById('loader').style.display  = 'block';

  try {
    const res = await fetch('/sort', {
      method:  'POST',
      headers: { 'Content-Type': 'application/json' },
      body:    JSON.stringify({ numbers: input })
    });

    const data = await res.json();
    document.getElementById('loader').style.display = 'none';

    if (!res.ok) {
      errEl.textContent   = '⚠ ' + data.error;
      errEl.style.display = 'block';
      return;
    }

    populate(data);

  } catch (e) {
    document.getElementById('loader').style.display = 'none';
    errEl.textContent   = '⚠ Server error. Is Flask running?';
    errEl.style.display = 'block';
  }
}

function populate(d) {
  document.getElementById('nBadge').textContent   = `n = ${d.n}`;
  document.getElementById('nVal').textContent      = d.n;
  document.getElementById('sortedOut').textContent = d.sorted.join(' → ');

  document.getElementById('bComp').textContent = d.bubble.comparisons.toLocaleString();
  document.getElementById('bSwap').textContent = d.bubble.swaps.toLocaleString();
  document.getElementById('bTime').textContent = d.bubble.time_ms + ' ms';

  document.getElementById('mComp').textContent  = d.merge.comparisons.toLocaleString();
  document.getElementById('mMerge').textContent = d.merge.merges.toLocaleString();
  document.getElementById('mTime').textContent  = d.merge.time_ms + ' ms';

  document.getElementById('bbest').textContent  = d.bubble.complexity.best;
  document.getElementById('bavg').textContent   = d.bubble.complexity.average;
  document.getElementById('bworst').textContent = d.bubble.complexity.worst;
  document.getElementById('mbest').textContent  = d.merge.complexity.best;
  document.getElementById('mavg').textContent   = d.merge.complexity.average;
  document.getElementById('mworst').textContent = d.merge.complexity.worst;

  const maxC = Math.max(d.bubble.comparisons, d.merge.comparisons);
  const bPct  = maxC ? (d.bubble.comparisons / maxC * 100).toFixed(1) : 50;
  const mPct  = maxC ? (d.merge.comparisons  / maxC * 100).toFixed(1) : 50;

  setTimeout(() => {
    const bb = document.getElementById('barBubble');
    const bm = document.getElementById('barMerge');
    bb.style.width  = bPct + '%';
    bb.textContent  = d.bubble.comparisons.toLocaleString();
    bm.style.width  = Math.max(mPct, 4) + '%';
    bm.textContent  = d.merge.comparisons.toLocaleString();
  }, 100);

  const wTitle = document.getElementById('winnerTitle');
  const wDesc  = document.getElementById('winnerDesc');

  if (d.bubble.comparisons > d.merge.comparisons) {
    wTitle.textContent = 'Merge Sort wins!';
    wDesc.textContent  = `Merge Sort used ${(d.bubble.comparisons - d.merge.comparisons).toLocaleString()} fewer comparisons. For n=${d.n}, O(n log n) dominates O(n²).`;
  } else if (d.merge.comparisons > d.bubble.comparisons) {
    wTitle.textContent = 'Bubble Sort wins (small n)!';
    wDesc.textContent  = `For very small inputs, Bubble Sort's low overhead can beat Merge Sort's recursive splitting.`;
  } else {
    wTitle.textContent = "It's a tie!";
    wDesc.textContent  = 'Both algorithms performed the same number of comparisons on this input.';
  }

  document.getElementById('results').style.display = 'block';
}

document.addEventListener('DOMContentLoaded', function () {
  document.getElementById('numInput').addEventListener('keydown', function (e) {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      analyze();
    }
  });
});