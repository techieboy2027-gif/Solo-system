// arena-sync.js — Optional Firebase Realtime Database bridge for Arena scores/reveals.
// Keep Vault PINs, private rosters, and secret squad-pinning strictly local in index.html.

window.ArenaSync = (function () {
  let dbRef = null;

  function init(config, roomId = "nitk-default") {
    if (!config || !config.databaseURL || !window.firebase) {
      return { enabled: false, reason: "local-only" };
    }
    if (!firebase.apps.length) {
      firebase.initializeApp(config);
    }
    dbRef = firebase.database().ref(`duels/${roomId}`);
    return { enabled: true, roomId };
  }

  function pushPublicPack(pack) {
    if (!dbRef || !pack) return Promise.resolve(false);
    // Only push finalized public display payload (never PIN maps or pinned flags).
    const safePack = {
      title: pack.title,
      mode: pack.mode,
      durationDays: pack.durationDays,
      startDate: pack.startDate,
      checkpoint: pack.checkpoint,
      stakes: pack.stakes || [],
      rivalries: pack.rivalries || [],
      factions: pack.factions || null,
      squads: pack.squads || [],
      leaderboard: pack.leaderboard || [],
      updatedAt: Date.now()
    };
    return dbRef.set(safePack).then(() => true).catch(() => false);
  }

  function subscribe(onUpdate) {
    if (!dbRef) return () => {};
    const handler = (snap) => {
      if (snap.exists()) onUpdate(snap.val());
    };
    dbRef.on("value", handler);
    return () => dbRef.off("value", handler);
  }

  return { init, pushPublicPack, subscribe };
})();
