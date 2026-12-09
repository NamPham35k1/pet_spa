/* ==========================================================================
   THƯƠNG PET SPA — GOOGLE AUTH & CLOUD SAVE SYNC (SUPABASE)
   ========================================================================== */

window.CloudSync = (() => {
  let client = null;
  let currentUser = null;
  let syncTimer = null;
  let statusText = 'Chưa đăng nhập';
  let onAuthChangeCb = null;

  function isConfigured() {
    const cfg = window.SUPABASE_CONFIG || {};
    return Boolean(
      window.supabase &&
      typeof cfg.url === 'string' && cfg.url.startsWith('https://') &&
      typeof cfg.anonKey === 'string' && cfg.anonKey.length > 20
    );
  }

  function init(onAuthChange) {
    onAuthChangeCb = onAuthChange || null;
    if (!isConfigured()) {
      statusText = 'Chưa cấu hình Supabase';
      return Promise.resolve(null);
    }

    const cfg = window.SUPABASE_CONFIG;
    client = window.supabase.createClient(cfg.url, cfg.anonKey, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true
      }
    });

    client.auth.onAuthStateChange(async (event, session) => {
      currentUser = session ? session.user : null;
      if (currentUser) {
        statusText = '✓ Đang đồng bộ...';
        if (onAuthChangeCb) onAuthChangeCb(currentUser, event);
      } else {
        statusText = 'Chưa đăng nhập';
        if (onAuthChangeCb) onAuthChangeCb(null, event);
      }
    });

    return client.auth.getSession().then(({ data }) => {
      currentUser = data && data.session ? data.session.user : null;
      if (currentUser) statusText = '✓ Đã kết nối Google';
      return currentUser;
    }).catch(() => null);
  }

  async function signInWithGoogle() {
    if (!isConfigured() || !client) {
      return {
        ok: false,
        reason: 'not_configured',
        message: 'Bạn cần điền URL & Anon Key Supabase trong file js/supabase-config.js để bật Đăng nhập Google!'
      };
    }
    const redirectTo = window.location.origin + window.location.pathname;
    const { error } = await client.auth.signInWithOAuth({
      provider: 'google',
      options: { redirectTo }
    });
    if (error) {
      return { ok: false, reason: 'auth_error', message: error.message };
    }
    return { ok: true };
  }

  async function signOut() {
    if (!client) return;
    await client.auth.signOut();
    currentUser = null;
    statusText = 'Chưa đăng nhập';
  }

  async function pullSave() {
    if (!client || !currentUser) return null;
    try {
      const { data, error } = await client
        .from('player_saves')
        .select('save_data, updated_at')
        .eq('user_id', currentUser.id)
        .maybeSingle();

      if (error || !data || !data.save_data) return null;
      statusText = '✓ Đã tải bản lưu đám mây';
      return {
        saveData: data.save_data,
        updatedAt: new Date(data.updated_at).getTime()
      };
    } catch (e) {
      console.warn('Cloud pull failed:', e);
      return null;
    }
  }

  async function pushSaveNow(stateObj) {
    if (!client || !currentUser || !stateObj || !stateObj.shopName) return false;
    try {
      statusText = '☁️ Đang lưu lên đám mây...';
      const payload = {
        user_id: currentUser.id,
        shop_name: stateObj.shopName,
        day: stateObj.day || 1,
        money: Math.round(stateObj.money || 0),
        fame: Math.round(stateObj.fame || 0),
        save_data: stateObj,
        updated_at: new Date().toISOString()
      };
      const { error } = await client
        .from('player_saves')
        .upsert(payload, { onConflict: 'user_id' });

      if (error) {
        statusText = '⚠️ Lỗi đồng bộ đám mây';
        console.warn('Cloud push error:', error);
        return false;
      }
      const timeStr = new Date().toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' });
      statusText = `✓ Đã lưu đám mây lúc ${timeStr}`;
      return true;
    } catch (e) {
      statusText = '⚠️ Mất kết nối đồng bộ';
      return false;
    }
  }

  function schedulePush(stateObj) {
    if (!client || !currentUser || !stateObj || !stateObj.shopName) return;
    clearTimeout(syncTimer);
    syncTimer = setTimeout(() => {
      pushSaveNow(stateObj);
    }, 1200);
  }

  async function clearCloudSave() {
    if (!client || !currentUser) return;
    try {
      await client.from('player_saves').delete().eq('user_id', currentUser.id);
    } catch (e) {
      console.warn('Cloud delete failed:', e);
    }
  }

  async function fetchLeaderboard(sortBy = 'fame') {
    if (!client) return null;
    try {
      const { data, error } = await client.rpc('get_leaderboard', { sort_by: sortBy });
      if (error || !Array.isArray(data)) return null;
      return data;
    } catch (e) {
      return null;
    }
  }

  return {
    init,
    isConfigured,
    getUser: () => currentUser,
    getStatus: () => statusText,
    signInWithGoogle,
    signOut,
    pullSave,
    pushSaveNow,
    schedulePush,
    clearCloudSave,
    fetchLeaderboard
  };
})();
