(() => {
  const endpoint = 'https://api.worldcorner.xyz/community/api/pv/public-summary?days=30';
  const summary = document.getElementById('pv-public-status');
  const retry = document.getElementById('pv-public-retry');
  const metrics = {
    total_pv: 'pv-public-total',
    today_pv: 'pv-public-today',
    audio_plays: 'pv-public-audio',
    enter_inner: 'pv-public-inner'
  };
  const fmt = new Intl.NumberFormat('zh-CN');
  async function refresh() {
    retry.hidden = true;
    summary.textContent = '正在加载汇总…';
    try {
      const result = await fetch(endpoint, { credentials: 'omit' });
      if (!result.ok) throw new Error('Unavailable');
      const payload = await result.json();
      if (payload.days !== 30 || Object.keys(metrics).some(key => !Number.isSafeInteger(payload[key]) || payload[key] < 0))
        throw new Error('Invalid totals');
      for (const [key, id] of Object.entries(metrics)) {
        document.getElementById(id).textContent = fmt.format(payload[key]);
      }
      summary.textContent = '公开汇总已加载，无需登录。';
    } catch (_) {
      summary.textContent = '暂时无法加载公开汇总，请稍后重试。';
      retry.hidden = false;
    }
  }
  retry.addEventListener('click', refresh);
  refresh();
})();
