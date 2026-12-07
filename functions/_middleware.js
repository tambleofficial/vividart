// 관리자에서 바꾼 내용(content/*.json)을 페이지에 넣어주는 클라우드플레어 미들웨어.
// window.__CMS = { text, media } 로 넣고, /assets/sj-cms.js 가 화면에 반영합니다.
// 바꾼 문구는 서버에서도 미리 바꿔서 보내 검색엔진이 새 문구를 읽을 수 있게 합니다(글자 하나로 된 단순 문구만).
const FILES = ['text', 'media'];
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

export async function loadCms(ctx, url) {
  const data = {};
  await Promise.all(FILES.map(async (name) => {
    try {
      const r = await ctx.env.ASSETS.fetch(new URL('/content/' + name + '.json', url));
      if (r.ok) data[name] = await r.json();
    } catch (e) { /* 파일이 없으면 건너뜀 */ }
  }));
  return data;
}

export function inject(html, data, extraHead = '', serverText = true) {
  const T = serverText ? ((data.text && data.text.t) || {}) : {};
  for (const [from, to] of Object.entries(T)) {
    if (!from || from.includes('\n') || to.includes('\n') || from.length < 2) continue;
    html = html.split('>' + esc(from) + '<').join('>' + esc(to) + '<');
  }
  const json = JSON.stringify(data).replace(/</g, '\\u003c');
  return html.replace(/<head>/i, (m) => m + extraHead + '<script>window.__CMS=' + json + ';</script>');
}

// ===== 검색 노출(SEO) — 탬블 2026-12-07 =====
// 1) 임시 주소(pages.dev)·www 는 대표 도메인으로 301  2) 네이버·구글 소유확인 파일은 .html 그대로 200
// 3) 검색로봇에게는 방문자 화면을 미리 그려 둔 seo/*.html 을 보냄(내용 동일)  4) 페이지별 제목·설명·대표 주소
const MAIN_HOST = 'vividart.kr';
const SEO_BOT = /Yeti|NaverBot|Googlebot|Google-InspectionTool|GoogleOther|AdsBot-Google|Storebot-Google|bingbot|DuckDuckBot|Daumoa|Daum|kakaotalk-scrap|Applebot|YandexBot|Baiduspider|Slurp|facebookexternalhit|Twitterbot/i;
const SEO_META = {
 "home": {
  "t": "창원 눈썹문신·두피문신 비비드아트 | 상남동 헤어라인 반영구",
  "d": "창원 눈썹문신 비비드아트는 눈썹, 헤어라인, 두피를 얼굴 전체의 균형에 맞춰 디자인합니다. 상담부터 진행까지 대표원장이 1:1로 맡으며, 상남동 스타타워즈 3층에 있습니다.",
  "h": "창원 눈썹문신·두피문신 디자인 스튜디오, 비비드아트",
  "alt": "창원 눈썹문신 비비드아트 디자인 사진"
 },
 "program": {
  "t": "창원 두피문신 SMP·헤어라인·눈썹 반영구 프로그램 | 비비드아트",
  "d": "창원 두피문신(SMP)과 헤어라인, 눈썹 반영구 프로그램을 안내합니다. 부위마다 모발 흐름과 밀도, 얼굴선을 먼저 확인한 뒤 자연스럽게 이어지는 방향으로 진행합니다.",
  "h": "창원 두피문신과 헤어라인·눈썹 프로그램",
  "alt": "창원 두피문신 SMP 프로그램 사진"
 },
 "brand": {
  "t": "창원 반영구 대표원장 소개 | 비비드아트 10년의 디자인 기준",
  "d": "창원 반영구 스튜디오 비비드아트의 대표원장과 디자인 기준을 소개합니다. 10년 동안 쌓은 경험으로, 같은 디자인도 얼굴에 따라 다르게 설계합니다.",
  "h": "창원 반영구 대표원장과 디자인 기준",
  "alt": "창원 반영구 스튜디오 비비드아트 사진"
 },
 "work": {
  "t": "창원 헤어라인 문신·눈썹 디자인 사례 | 비비드아트 디자인 노트",
  "d": "창원 헤어라인 문신과 눈썹 디자인 작업 사례를 디자인 노트와 함께 모았습니다. 시작 상태와 디자인 방향, 실제 고객 후기를 함께 확인해 보세요.",
  "h": "창원 헤어라인 문신과 눈썹 디자인 사례",
  "alt": "창원 헤어라인 문신 작업 사례 사진"
 },
 "journal": {
  "t": "두피 SMP·눈썹 디자인·시술 후 관리 안내 | 비비드아트 저널",
  "d": "두피 SMP를 상담하시는 분들, 눈썹 디자인 전 알려주면 좋은 정보, 시술 후 관리 방법까지 비비드아트 대표원장이 정리한 안내 글을 모았습니다.",
  "h": "두피 SMP와 눈썹 디자인 안내 글",
  "alt": "두피 SMP 안내 글 사진"
 },
 "contact": {
  "t": "상남동 눈썹문신 예약·오시는 길 | 창원 비비드아트",
  "d": "상남동 눈썹문신 비비드아트 예약과 오시는 길 안내. 창원시 성산구 중앙대로100번길 14 스타타워즈 309호로, 롯데백화점에서 걸어서 3분이며 카카오톡으로 상담할 수 있습니다.",
  "h": "상남동 눈썹문신 예약과 오시는 길",
  "alt": "상남동 눈썹문신 비비드아트 오시는 길 사진"
 }
};
const SEO_LD = {"home":"{\"@context\":\"https://schema.org\",\"@graph\":[{\"@type\":\"WebSite\",\"@id\":\"https://vividart.kr/#website\",\"url\":\"https://vividart.kr/\",\"name\":\"비비드아트 VIVID ART\",\"inLanguage\":\"ko-KR\"},{\"@type\":\"BeautySalon\",\"@id\":\"https://vividart.kr/#business\",\"name\":\"비비드아트 VIVID ART\",\"alternateName\":[\"비비드아트\",\"비비드아트 창원눈썹문신&두피\"],\"url\":\"https://vividart.kr/\",\"image\":\"https://vividart.kr/apple-touch-icon.png\",\"telephone\":\"+82-10-4546-9454\",\"address\":{\"@type\":\"PostalAddress\",\"streetAddress\":\"중앙대로100번길 14, 309호 (상남동, 스타타워즈오피스텔)\",\"addressLocality\":\"성산구\",\"addressRegion\":\"경상남도 창원시\",\"addressCountry\":\"KR\"},\"areaServed\":\"창원\",\"description\":\"창원 눈썹문신·헤어라인·두피문신(SMP) 퍼스널 디자인 스튜디오. 상담부터 진행까지 대표원장 1:1.\",\"sameAs\":[\"https://m.place.naver.com/place/2013356953/home\",\"https://www.instagram.com/vivid.art__\",\"http://pf.kakao.com/_bRsxaxj\"]},{\"@type\":\"WebPage\",\"@id\":\"https://vividart.kr/#webpage\",\"url\":\"https://vividart.kr/\",\"name\":\"창원 눈썹문신·두피문신 비비드아트 | 상남동 헤어라인 반영구\",\"description\":\"창원 눈썹문신 비비드아트는 눈썹, 헤어라인, 두피를 얼굴 전체의 균형에 맞춰 디자인합니다. 상담부터 진행까지 대표원장이 1:1로 맡으며, 상남동 스타타워즈 3층에 있습니다.\",\"inLanguage\":\"ko-KR\",\"isPartOf\":{\"@id\":\"https://vividart.kr/#website\"},\"about\":{\"@id\":\"https://vividart.kr/#business\"}}]}","program":"{\"@context\":\"https://schema.org\",\"@graph\":[{\"@type\":\"WebSite\",\"@id\":\"https://vividart.kr/#website\",\"url\":\"https://vividart.kr/\",\"name\":\"비비드아트 VIVID ART\",\"inLanguage\":\"ko-KR\"},{\"@type\":\"BeautySalon\",\"@id\":\"https://vividart.kr/#business\",\"name\":\"비비드아트 VIVID ART\",\"alternateName\":[\"비비드아트\",\"비비드아트 창원눈썹문신&두피\"],\"url\":\"https://vividart.kr/\",\"image\":\"https://vividart.kr/apple-touch-icon.png\",\"telephone\":\"+82-10-4546-9454\",\"address\":{\"@type\":\"PostalAddress\",\"streetAddress\":\"중앙대로100번길 14, 309호 (상남동, 스타타워즈오피스텔)\",\"addressLocality\":\"성산구\",\"addressRegion\":\"경상남도 창원시\",\"addressCountry\":\"KR\"},\"areaServed\":\"창원\",\"description\":\"창원 눈썹문신·헤어라인·두피문신(SMP) 퍼스널 디자인 스튜디오. 상담부터 진행까지 대표원장 1:1.\",\"sameAs\":[\"https://m.place.naver.com/place/2013356953/home\",\"https://www.instagram.com/vivid.art__\",\"http://pf.kakao.com/_bRsxaxj\"]},{\"@type\":\"WebPage\",\"@id\":\"https://vividart.kr/program/#webpage\",\"url\":\"https://vividart.kr/program/\",\"name\":\"창원 두피문신 SMP·헤어라인·눈썹 반영구 프로그램 | 비비드아트\",\"description\":\"창원 두피문신(SMP)과 헤어라인, 눈썹 반영구 프로그램을 안내합니다. 부위마다 모발 흐름과 밀도, 얼굴선을 먼저 확인한 뒤 자연스럽게 이어지는 방향으로 진행합니다.\",\"inLanguage\":\"ko-KR\",\"isPartOf\":{\"@id\":\"https://vividart.kr/#website\"},\"about\":{\"@id\":\"https://vividart.kr/#business\"}},{\"@type\":\"BreadcrumbList\",\"itemListElement\":[{\"@type\":\"ListItem\",\"position\":1,\"name\":\"홈\",\"item\":\"https://vividart.kr/\"},{\"@type\":\"ListItem\",\"position\":2,\"name\":\"프로그램\",\"item\":\"https://vividart.kr/program/\"}]}]}","brand":"{\"@context\":\"https://schema.org\",\"@graph\":[{\"@type\":\"WebSite\",\"@id\":\"https://vividart.kr/#website\",\"url\":\"https://vividart.kr/\",\"name\":\"비비드아트 VIVID ART\",\"inLanguage\":\"ko-KR\"},{\"@type\":\"BeautySalon\",\"@id\":\"https://vividart.kr/#business\",\"name\":\"비비드아트 VIVID ART\",\"alternateName\":[\"비비드아트\",\"비비드아트 창원눈썹문신&두피\"],\"url\":\"https://vividart.kr/\",\"image\":\"https://vividart.kr/apple-touch-icon.png\",\"telephone\":\"+82-10-4546-9454\",\"address\":{\"@type\":\"PostalAddress\",\"streetAddress\":\"중앙대로100번길 14, 309호 (상남동, 스타타워즈오피스텔)\",\"addressLocality\":\"성산구\",\"addressRegion\":\"경상남도 창원시\",\"addressCountry\":\"KR\"},\"areaServed\":\"창원\",\"description\":\"창원 눈썹문신·헤어라인·두피문신(SMP) 퍼스널 디자인 스튜디오. 상담부터 진행까지 대표원장 1:1.\",\"sameAs\":[\"https://m.place.naver.com/place/2013356953/home\",\"https://www.instagram.com/vivid.art__\",\"http://pf.kakao.com/_bRsxaxj\"]},{\"@type\":\"WebPage\",\"@id\":\"https://vividart.kr/brand/#webpage\",\"url\":\"https://vividart.kr/brand/\",\"name\":\"창원 반영구 대표원장 소개 | 비비드아트 10년의 디자인 기준\",\"description\":\"창원 반영구 스튜디오 비비드아트의 대표원장과 디자인 기준을 소개합니다. 10년 동안 쌓은 경험으로, 같은 디자인도 얼굴에 따라 다르게 설계합니다.\",\"inLanguage\":\"ko-KR\",\"isPartOf\":{\"@id\":\"https://vividart.kr/#website\"},\"about\":{\"@id\":\"https://vividart.kr/#business\"}},{\"@type\":\"BreadcrumbList\",\"itemListElement\":[{\"@type\":\"ListItem\",\"position\":1,\"name\":\"홈\",\"item\":\"https://vividart.kr/\"},{\"@type\":\"ListItem\",\"position\":2,\"name\":\"브랜드\",\"item\":\"https://vividart.kr/brand/\"}]}]}","work":"{\"@context\":\"https://schema.org\",\"@graph\":[{\"@type\":\"WebSite\",\"@id\":\"https://vividart.kr/#website\",\"url\":\"https://vividart.kr/\",\"name\":\"비비드아트 VIVID ART\",\"inLanguage\":\"ko-KR\"},{\"@type\":\"BeautySalon\",\"@id\":\"https://vividart.kr/#business\",\"name\":\"비비드아트 VIVID ART\",\"alternateName\":[\"비비드아트\",\"비비드아트 창원눈썹문신&두피\"],\"url\":\"https://vividart.kr/\",\"image\":\"https://vividart.kr/apple-touch-icon.png\",\"telephone\":\"+82-10-4546-9454\",\"address\":{\"@type\":\"PostalAddress\",\"streetAddress\":\"중앙대로100번길 14, 309호 (상남동, 스타타워즈오피스텔)\",\"addressLocality\":\"성산구\",\"addressRegion\":\"경상남도 창원시\",\"addressCountry\":\"KR\"},\"areaServed\":\"창원\",\"description\":\"창원 눈썹문신·헤어라인·두피문신(SMP) 퍼스널 디자인 스튜디오. 상담부터 진행까지 대표원장 1:1.\",\"sameAs\":[\"https://m.place.naver.com/place/2013356953/home\",\"https://www.instagram.com/vivid.art__\",\"http://pf.kakao.com/_bRsxaxj\"]},{\"@type\":\"WebPage\",\"@id\":\"https://vividart.kr/work/#webpage\",\"url\":\"https://vividart.kr/work/\",\"name\":\"창원 헤어라인 문신·눈썹 디자인 사례 | 비비드아트 디자인 노트\",\"description\":\"창원 헤어라인 문신과 눈썹 디자인 작업 사례를 디자인 노트와 함께 모았습니다. 시작 상태와 디자인 방향, 실제 고객 후기를 함께 확인해 보세요.\",\"inLanguage\":\"ko-KR\",\"isPartOf\":{\"@id\":\"https://vividart.kr/#website\"},\"about\":{\"@id\":\"https://vividart.kr/#business\"}},{\"@type\":\"BreadcrumbList\",\"itemListElement\":[{\"@type\":\"ListItem\",\"position\":1,\"name\":\"홈\",\"item\":\"https://vividart.kr/\"},{\"@type\":\"ListItem\",\"position\":2,\"name\":\"작업 사례\",\"item\":\"https://vividart.kr/work/\"}]}]}","journal":"{\"@context\":\"https://schema.org\",\"@graph\":[{\"@type\":\"WebSite\",\"@id\":\"https://vividart.kr/#website\",\"url\":\"https://vividart.kr/\",\"name\":\"비비드아트 VIVID ART\",\"inLanguage\":\"ko-KR\"},{\"@type\":\"BeautySalon\",\"@id\":\"https://vividart.kr/#business\",\"name\":\"비비드아트 VIVID ART\",\"alternateName\":[\"비비드아트\",\"비비드아트 창원눈썹문신&두피\"],\"url\":\"https://vividart.kr/\",\"image\":\"https://vividart.kr/apple-touch-icon.png\",\"telephone\":\"+82-10-4546-9454\",\"address\":{\"@type\":\"PostalAddress\",\"streetAddress\":\"중앙대로100번길 14, 309호 (상남동, 스타타워즈오피스텔)\",\"addressLocality\":\"성산구\",\"addressRegion\":\"경상남도 창원시\",\"addressCountry\":\"KR\"},\"areaServed\":\"창원\",\"description\":\"창원 눈썹문신·헤어라인·두피문신(SMP) 퍼스널 디자인 스튜디오. 상담부터 진행까지 대표원장 1:1.\",\"sameAs\":[\"https://m.place.naver.com/place/2013356953/home\",\"https://www.instagram.com/vivid.art__\",\"http://pf.kakao.com/_bRsxaxj\"]},{\"@type\":\"WebPage\",\"@id\":\"https://vividart.kr/journal/#webpage\",\"url\":\"https://vividart.kr/journal/\",\"name\":\"두피 SMP·눈썹 디자인·시술 후 관리 안내 | 비비드아트 저널\",\"description\":\"두피 SMP를 상담하시는 분들, 눈썹 디자인 전 알려주면 좋은 정보, 시술 후 관리 방법까지 비비드아트 대표원장이 정리한 안내 글을 모았습니다.\",\"inLanguage\":\"ko-KR\",\"isPartOf\":{\"@id\":\"https://vividart.kr/#website\"},\"about\":{\"@id\":\"https://vividart.kr/#business\"}},{\"@type\":\"BreadcrumbList\",\"itemListElement\":[{\"@type\":\"ListItem\",\"position\":1,\"name\":\"홈\",\"item\":\"https://vividart.kr/\"},{\"@type\":\"ListItem\",\"position\":2,\"name\":\"저널\",\"item\":\"https://vividart.kr/journal/\"}]}]}","contact":"{\"@context\":\"https://schema.org\",\"@graph\":[{\"@type\":\"WebSite\",\"@id\":\"https://vividart.kr/#website\",\"url\":\"https://vividart.kr/\",\"name\":\"비비드아트 VIVID ART\",\"inLanguage\":\"ko-KR\"},{\"@type\":\"BeautySalon\",\"@id\":\"https://vividart.kr/#business\",\"name\":\"비비드아트 VIVID ART\",\"alternateName\":[\"비비드아트\",\"비비드아트 창원눈썹문신&두피\"],\"url\":\"https://vividart.kr/\",\"image\":\"https://vividart.kr/apple-touch-icon.png\",\"telephone\":\"+82-10-4546-9454\",\"address\":{\"@type\":\"PostalAddress\",\"streetAddress\":\"중앙대로100번길 14, 309호 (상남동, 스타타워즈오피스텔)\",\"addressLocality\":\"성산구\",\"addressRegion\":\"경상남도 창원시\",\"addressCountry\":\"KR\"},\"areaServed\":\"창원\",\"description\":\"창원 눈썹문신·헤어라인·두피문신(SMP) 퍼스널 디자인 스튜디오. 상담부터 진행까지 대표원장 1:1.\",\"sameAs\":[\"https://m.place.naver.com/place/2013356953/home\",\"https://www.instagram.com/vivid.art__\",\"http://pf.kakao.com/_bRsxaxj\"]},{\"@type\":\"WebPage\",\"@id\":\"https://vividart.kr/contact/#webpage\",\"url\":\"https://vividart.kr/contact/\",\"name\":\"상남동 눈썹문신 예약·오시는 길 | 창원 비비드아트\",\"description\":\"상남동 눈썹문신 비비드아트 예약과 오시는 길 안내. 창원시 성산구 중앙대로100번길 14 스타타워즈 309호로, 롯데백화점에서 걸어서 3분이며 카카오톡으로 상담할 수 있습니다.\",\"inLanguage\":\"ko-KR\",\"isPartOf\":{\"@id\":\"https://vividart.kr/#website\"},\"about\":{\"@id\":\"https://vividart.kr/#business\"}},{\"@type\":\"BreadcrumbList\",\"itemListElement\":[{\"@type\":\"ListItem\",\"position\":1,\"name\":\"홈\",\"item\":\"https://vividart.kr/\"},{\"@type\":\"ListItem\",\"position\":2,\"name\":\"상담·오시는 길\",\"item\":\"https://vividart.kr/contact/\"}]}]}"};
const seoEsc = (s) => String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
function seoKey(p) { const k = p.replace(/^\/+|\/+$/g, '').replace(/\.html$/, '').replace(/^index$/, ''); return k === '' ? 'home' : (SEO_META[k] ? k : null); }
function seoUrl(k) { return 'https://' + MAIN_HOST + '/' + (k === 'home' ? '' : k + '/'); }
function seoMeta(html, attr, name, content) {
  const re = new RegExp('<meta[^>]+' + attr + '="' + name + '"[^>]*>', 'i');
  const tag = '<meta ' + attr + '="' + name + '" content="' + seoEsc(content) + '">';
  return re.test(html) ? html.replace(re, tag) : html.replace(/<\/head>/i, tag + '\n</head>');
}
function seoFix(html, k) {
  const m = SEO_META[k]; if (!m) return html;
  const url = seoUrl(k);
  html = html.replace(/<title>[\s\S]*?<\/title>/i, '<title>' + seoEsc(m.t) + '</title>');
  html = html.replace(/<link[^>]+rel="canonical"[^>]*>/i, '<link rel="canonical" href="' + url + '">');
  html = seoMeta(html, 'name', 'description', m.d);
  html = seoMeta(html, 'property', 'og:title', m.t);
  html = seoMeta(html, 'property', 'og:description', m.d);
  html = seoMeta(html, 'property', 'og:url', url);
  html = seoMeta(html, 'name', 'robots', 'index,follow,max-image-preview:large');
  if (!/application\/ld\+json/i.test(html)) html = html.replace(/<\/head>/i, '<script type="application/ld+json">' + SEO_LD[k] + '</script>\n</head>');
  return html;
}

export async function onRequest(ctx) {
  const url = new URL(ctx.request.url);
  const p = url.pathname;
  if ((url.hostname === 'vividart.pages.dev' || url.hostname === 'www.' + MAIN_HOST) && !p.startsWith('/api/')) {
    return Response.redirect('https://' + MAIN_HOST + p + url.search, 301);
  }
  if (/^\/(naver|google)[0-9a-f]+\.html$/.test(p)) {
    const r = await ctx.env.ASSETS.fetch(new URL(p.replace(/\.html$/, ''), url));
    if (r.ok) return new Response(await r.text(), { status: 200, headers: { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-cache' } });
  }
  if (p.startsWith('/edit') || p.startsWith('/api/') || p.startsWith('/assets/') || p.startsWith('/content/')) return ctx.next();
  const key = seoKey(p);
  if (key && SEO_BOT.test(ctx.request.headers.get('user-agent') || '')) {
    const r = await ctx.env.ASSETS.fetch(new URL('/seo/' + key, url));
    if (r.ok) {
      const data = await loadCms(ctx, url);
      return new Response(inject(await r.text(), data), { status: 200, headers: { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'public, max-age=300' } });
    }
  }
  const res = await ctx.next();
  const type = res.headers.get('content-type') || '';
  if (!type.includes('text/html') || p.endsWith('.dc.html') || res.status !== 200) return res;
  const data = await loadCms(ctx, url);
  let html = inject(await res.text(), data);
  if (key) html = seoFix(html, key);
  const headers = new Headers(res.headers);
  headers.delete('content-length');
  headers.delete('etag');
  return new Response(html, { status: res.status, headers });
}
