/* Team follower counts, live from the Frontal team leaderboard through /api/team-followers (this site, cached an hour).
   Markup: <span data-lb="team">215K+</span>      the team's combined followers, in thousands
           <span data-lb="profiles">12</span>     how many profiles the leaderboard counts
           <span data-lb="shown">9</span>         how many member cards this page shows
           <b data-lb="member" data-lb-user="alex-vacca">79,220</b>   one member, exact
           data-lb-format="hundreds" on a member: 16,300+
           data-lb-card on the element that holds one member's card: removed when that member leaves the leaderboard.
   The server sends only a complete, checked snapshot, and it is applied as a whole: when the request fails,
   every number written in the HTML stays. */
(function () {
  if (!document.querySelector('[data-lb]') || !window.fetch) return;

  function format(n, how) {
    if (how === 'thousands') return Math.floor(n / 1000) + 'K+';
    if (how === 'hundreds') return (Math.floor(n / 100) * 100).toLocaleString('en-US') + '+';
    return n.toLocaleString('en-US');
  }
  function count(n) { return typeof n === 'number' && Number.isInteger(n) && n > 0; }
  function all(sel) { return Array.prototype.slice.call(document.querySelectorAll(sel)); }

  fetch('/api/team-followers', { credentials: 'omit' })
    .then(function (r) { return r.ok ? r.json() : null; })
    .then(function (d) {
      if (!d || !d.team || !count(d.team.followers) || !count(d.team.profiles) || !d.members) return;
      var members = d.members;
      var has = function (u) { return Object.prototype.hasOwnProperty.call(members, u) && count(members[u]); };

      // Cards: a member no longer on the leaderboard leaves the page. If most cards would go at once, the usernames
      // changed rather than the team: the cards then stay as written.
      var cards = all('[data-lb-card]');
      var cardUser = function (c) { var b = c.querySelector('[data-lb="member"]'); return b && b.getAttribute('data-lb-user'); };
      var kept = cards.filter(function (c) { return has(cardUser(c)); });
      var touchCards = cards.length > 0 && kept.length * 2 >= cards.length;
      if (touchCards) cards.forEach(function (c) { if (!has(cardUser(c))) c.parentNode.removeChild(c); });

      all('[data-lb="member"]').forEach(function (el) {
        if (!touchCards && el.closest('[data-lb-card]')) return;
        var u = el.getAttribute('data-lb-user');
        if (has(u)) el.textContent = format(members[u], el.getAttribute('data-lb-format') || 'exact');
      });
      all('[data-lb="team"]').forEach(function (el) { el.textContent = format(d.team.followers, 'thousands'); });
      all('[data-lb="profiles"]').forEach(function (el) { el.textContent = String(d.team.profiles); });
      var shown = all('[data-lb-card]').length;
      all('[data-lb="shown"]').forEach(function (el) { el.textContent = String(shown); });
    })
    .catch(function () {});
})();
