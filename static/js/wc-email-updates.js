document.addEventListener('DOMContentLoaded', () => {
  const root = document.getElementById('wc-email-updates');
  if (!root) return;
  const get = id => root.querySelector('#wc-email-' + id);
  const status = get('status'), login = get('login'), change = get('change'), retry = get('retry');
  const auth = window.WorldCornerAuth;
  let seq = 0, subscribed = null;
  async function update(next) {
    const rid = ++seq, writing = typeof next === 'boolean';
    subscribed = null;
    login.hidden = change.hidden = retry.hidden = true;
    status.textContent = writing ? '正在保存…' : '正在读取订阅状态…';
    try {
      const result = await auth.emailUpdates(next);
      if (rid !== seq) return;
      if (result.status === 401) { status.textContent = '登录后可管理邮件订阅。'; login.hidden = false; return; }
      if (!result.ok || typeof result.data?.subscribed !== 'boolean') throw new Error();
      subscribed = result.data.subscribed;
      status.textContent = subscribed ? '已订阅最新动态。' : '未订阅最新动态。';
      change.textContent = subscribed ? '取消订阅' : '订阅最新动态';
      change.hidden = false;
    } catch {
      if (rid !== seq) return;
      status.textContent = writing ? '未能确认更改，请重新读取状态。' : '暂时无法读取订阅，请稍后重试。';
      retry.hidden = false;
    }
  }
  login.onclick = () => auth.openModal({app:'worldcorner',onSuccess:() => update()});
  change.onclick = () => { if (subscribed !== null) update(!subscribed); };
  retry.onclick = () => update();
  window.addEventListener('wc-auth-change', () => { if (!auth?.getCurrentUser()) update(); });
  update();
});
