/* ── 여수 동네 필터: 법정동 → 행정동 정리 (2026-12-11) ───────────────────────
 *
 * 문제: 데이터(o.town)는 지번 기준 법정동(학동·신기동·선원동·웅천동·안산동·소호동·화장동 …)인데,
 *       화면의 동네 칩은 행정동(쌍봉동·시전동·여천동 …)이라 눌러도 0건으로 빠졌습니다.
 *
 * 해결: 여수시 공식 행정동–법정동 관할(1읍 6면 20행정동)에 맞춰 필터 값을 행정동으로 맞추고,
 *       원래 법정동은 o.ldong 에 남깁니다. 카드 주소 표시(o.jibun)는 법정동 그대로 두어
 *       "학동"처럼 읍면동보다 좁은 지번 동네 이름을 계속 볼 수 있게 했습니다.
 *
 * 근거(2026-12-11 확인):
 *   · 여수시 읍면동 누리집 일반현황 — 쌍봉동=학동·학용동·안산동·소호동, 서강동=서교동·봉강동
 *   · 여수시의회·국회의원 선거구(중앙선거관리위원회) 행정동 목록 — 20행정동 + 1읍 6면
 *   · 행정안전부 도로명주소 DB(114-service·findby) 표본 대조
 *       학동→쌍봉동, 서교동→서강동, 신기동→시전동, 교동→중앙동, 선원동→여천동,
 *       수정동→한려동, 오림동→광림동, 주삼동→주삼동
 *
 * index.html 의 기존 렌더러는 손대지 않고, 이 파일에서 필터 값과 동네 칩만 다시 세웁니다.
 * (병의원·약국 / 마트·편의 / 운동·체육 / 놀이터·키즈 네 탭이 같은 칩을 씁니다)
 */
(function () {
  'use strict';

  /* ① 법정동 → 행정동 */
  var MAP = {
    /* 동문동 */ 동산동: '동문동', 관문동: '동문동', 종화동: '동문동',
    /* 한려동 */ 수정동: '한려동', 공화동: '한려동',
    /* 중앙동 */ 중앙동: '중앙동', 고소동: '중앙동', 교동: '중앙동',
    /* 충무동 */ 충무동: '충무동', 연등동: '충무동', 군자동: '충무동',
    /* 광림동 */ 광무동: '광림동', 오림동: '광림동',
    /* 서강동 */ 서교동: '서강동', 봉강동: '서강동',
    /* 대교동 */ 남산동: '대교동', 봉산동: '대교동',
    /* 국동   */ 국동: '국동',
    /* 월호동 */ 신월동: '월호동', 경호동: '월호동',
    /* 여서동 */ 여서동: '여서동',
    /* 문수동 */ 문수동: '문수동',
    /* 미평동 */ 미평동: '미평동',
    /* 둔덕동 */ 둔덕동: '둔덕동',
    /* 만덕동 */ 만흥동: '만덕동', 덕충동: '만덕동', 오천동: '만덕동',
    /* 쌍봉동 */ 학동: '쌍봉동', 학용동: '쌍봉동', 안산동: '쌍봉동', 소호동: '쌍봉동',
    /* 시전동 */ 시전동: '시전동', 신기동: '시전동', 웅천동: '시전동',
    /* 여천동 */ 여천동: '여천동', 선원동: '여천동', 화장동: '여천동',
    /* 주삼동 */ 주삼동: '주삼동', 봉계동: '주삼동', 해산동: '주삼동',
    /* 삼일동 */ 화치동: '삼일동', 월하동: '삼일동', 평여동: '삼일동', 중흥동: '삼일동',
                 적량동: '삼일동', 월내동: '삼일동', 낙포동: '삼일동', 신덕동: '삼일동',
                 상암동: '삼일동', 호명동: '삼일동',
    /* 묘도동 */ 묘도동: '묘도동',
    /* 읍·면 */
    돌산읍: '돌산읍', 소라면: '소라면', 율촌면: '율촌면', 화양면: '화양면',
    남면: '남면', 화정면: '화정면', 삼산면: '삼산면',

    /* 도로명에서 잘못 잘린 값 — 행안부 도로명주소 DB로 지번동을 확인해 바로잡음
       (오동도로 → 수정동 · 시청동N길 → 학동 · 삼동로 → 주삼동 · 내동1길 → 오림동) */
    오동: '한려동', 시청동: '쌍봉동', 삼동: '주삼동', 내동: '광림동'
  };

  /* 위 값이 잘못 붙은 레코드의 카드 주소(지번동) 표기도 함께 바로잡는다 */
  var JIBUN_FIX = { 오동: '수정동', 시청동: '학동', 삼동: '주삼동', 내동: '오림동' };

  /* ② 칩 순서 — 여수시 행정동 공식 순서 + 읍·면 */
  var ORDER = [
    '동문동', '한려동', '중앙동', '충무동', '광림동', '서강동', '대교동', '국동', '월호동',
    '여서동', '문수동', '미평동', '둔덕동', '만덕동', '쌍봉동', '시전동', '여천동',
    '주삼동', '삼일동', '묘도동',
    '돌산읍', '소라면', '율촌면', '화양면', '남면', '화정면', '삼산면'
  ];

  /* 동네 칩을 쓰는 탭 (나들이·축제·할인·버스·오늘특가 탭은 동네와 무관) */
  var PLACE_TIERS = ['clinic', 'mart', 'fitness', 'park'];

  function str(v) { return v == null ? '' : String(v); }

  /* ③ 데이터 값 맞추기 */
  function normalizeTowns() {
    var list = (typeof PLACES !== 'undefined' && PLACES) || [];
    for (var i = 0; i < list.length; i++) {
      var o = list[i], t = str(o.town);
      if (!t) continue;
      if (!o.ldong) o.ldong = t;
      if (JIBUN_FIX[t] && str(o.jibun) === t) o.jibun = JIBUN_FIX[t];
      o.town = MAP[t] || t;
    }
  }

  /* ④ 탭별 동네 건수 */
  function tierOf(o) {
    if (typeof isKid === 'function' && isKid(o)) return 'kids';
    if (typeof isPark === 'function' && isPark(o)) return 'park';
    var g = str(o.g).split('_')[0];
    if (g === 'clinic' || g === 'pharm') return 'clinic';
    if (g === 'mart') return 'mart';
    if (g === 'fit') return 'fitness';
    return '';
  }

  function countsFor(tier) {
    var m = {}, total = 0;
    var list = (typeof PLACES !== 'undefined' && PLACES) || [];
    for (var i = 0; i < list.length; i++) {
      var o = list[i];
      if (tierOf(o) !== tier) continue;
      var t = str(o.town);
      if (!t) continue;
      m[t] = (m[t] || 0) + 1;
      total++;
    }
    return { m: m, total: total };
  }

  /* ⑤ 칩 다시 그리기 — 이 탭에 자료가 없는 동네는 칩을 만들지 않는다(0건 칩 방지) */
  function buildChips(tier) {
    var row = document.getElementById('townrow');
    if (!row) return;
    var c = countsFor(tier);
    if (state.town !== 'all' && !(c.m[state.town] > 0)) state.town = 'all';
    var html = '<button type="button" data-town="all" aria-pressed="' + (state.town === 'all') + '">전체<span class="n">' + c.total + '</span></button>';
    for (var i = 0; i < ORDER.length; i++) {
      var t = ORDER[i], n = c.m[t] || 0;
      if (!n) continue;
      html += '<button type="button" data-town="' + t + '" aria-pressed="' + (state.town === t) + '">'
        + t + '<span class="n">' + n + '</span></button>';
    }
    var sl = row.scrollLeft;          /* 가로 스크롤 위치가 왼쪽으로 튀지 않게 */
    row.innerHTML = html;
    row.scrollLeft = sl;
    row.style.display = PLACE_TIERS.indexOf(tier) >= 0 ? '' : 'none';
  }

  /* ⑥ 칩 한 줄 가로 스크롤(모바일) · 넓은 화면에서는 줄바꿈 */
  var css = ''
    + '.townrow{display:flex;flex-wrap:nowrap;gap:6px;margin:10px 0 2px;padding:1px 2px 4px;'
    + 'overflow-x:auto;overflow-y:hidden;scrollbar-width:none;-webkit-overflow-scrolling:touch}'
    + '.townrow::-webkit-scrollbar{display:none}'
    + '.townrow button{display:inline-flex;align-items:center;gap:4px;flex:0 0 auto;width:auto}'
    + '.townrow button .n{font-size:11px;font-weight:600;color:var(--muted);font-variant-numeric:tabular-nums}'
    + '.townrow button[aria-pressed="true"] .n{color:rgba(255,255,255,.82)}'
    + '@media(min-width:861px){.townrow{flex-wrap:wrap;overflow:visible;padding:0}}';
  var st = document.createElement('style');
  st.setAttribute('data-jeongri', 'town-filter');
  st.textContent = css;
  document.head.appendChild(st);

  /* ⑦ 첫 실행 + 탭이 바뀔 때만 칩을 다시 만든다(같은 탭에서 소분류만 바꿀 때 스크롤 유지) */
  normalizeTowns();
  var lastTier = null;
  var _renderSubs = renderSubs;
  renderSubs = function () {
    _renderSubs.apply(this, arguments);
    var t = state.tier;
    if (t === lastTier) return;
    lastTier = t;
    if (PLACE_TIERS.indexOf(t) < 0) {
      var row = document.getElementById('townrow');
      if (row) row.style.display = 'none';
      return;
    }
    buildChips(t);
  };
  renderAll();
})();
