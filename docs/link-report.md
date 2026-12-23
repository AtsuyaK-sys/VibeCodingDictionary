# 外部リンクの点検結果

2026-12-23 に `node tools/check-links.js` で確かめた結果。1138 件中、切れている 11 件、確かめられなかった 55 件。

## 切れている（404・410・名前が引けない）

- 404 https://developer.apple.com/documentation/swiftui/animation/spring(duration:bounce:blendduration （data/mm-a.js）
- 404 https://developer.apple.com/documentation/swiftui/animation/bouncy(duration:extrabounce （data/mm-a.js）
- 404 https://developer.apple.com/documentation/swiftui/animation/snappy(duration:extrabounce （data/mm-a.js）
- 404 https://developer.apple.com/documentation/swiftui/animation/smooth(duration:extrabounce （data/mm-a.js）
- 404 https://en.wikipedia.org/wiki/Keystone_(architecture （data/mx-d-particle.js）
- 404 https://en.wikipedia.org/wiki/Sightline_(architecture （data/mx-d-ui.js）
- 404 https://en.wikipedia.org/wiki/Ratchet_(device （data/mx-m-ui.js）
- 404 https://en.wikipedia.org/wiki/Caustic_(optics （data/mx-s-wave.js）
- 404 https://en.wikipedia.org/wiki/Dispersion_(water_waves （data/mx-s-wave.js）
- 404 https://worldathletics.org/news/news/bolt-again-958-world-record-in-berlin-updat （data/mx-u-data.js）
- 404 https://en.wikipedia.org/wiki/Quad_(typography （data/mx-u-type.js）

## 確かめられなかった（403・429・時間切れなど。ブラウザで開いて確かめる）

- 401 https://mcp.notion.com/mcp （data/ag-a.js）
- 403 https://lovable.dev/ （data/ai.js）
- 403 https://claude.ai/ （data/ai.js）
- 403 https://www.midjourney.com/ （data/ai.js）
- UND_ERR_HEADERS_OVERFLOW https://gemini.google.com/ （data/ai.js）
- 403 https://www.make.com/en/pricing （data/au-a.js）
- 400 https://fonts.googleapis.com/css2? （data/color.js）
- ERR_INVALID_URL https:// （data/errors.js）
- ERR_INVALID_URL http:// （data/errors.js）
- 401 https://console.mistral.ai/ （data/free-api-a.js）
- 400 https://api.open-meteo.com/v1/forecast （data/free-api-a.js）
- 403 https://msearch.gsi.go.jp/ （data/free-api-a.js）
- 403 https://ipapi.co/json/ （data/free-api-a.js）
- 503 https://webservice.rakuten.co.jp/ （data/free-api-a.js）
- 429 https://www.googleapis.com/books/v1/volumes?q=isbn:9784101010014 （data/free-api-b.js、data/free-api-d.js）
- 403 https://api-free.deepl.com/v2/translate （data/free-api-b.js）
- 429 https://api.crossref.org/ （data/free-api-b.js）
- 400 https://quickchart.io/chart?w=400&h=220&c=%7Btype%3A （data/free-api-b.js）
- 403 https://www.pexels.com/api/ （data/free-api-b.js）
- 403 https://www.thesportsdb.com/api/v1/json/3/searchteams.php?t=Arsenal （data/free-api-b.js、data/free-api-d.js）
- 503 https://api.nasa.gov/planetary/apod?api_key=DEMO_KEY （data/free-api-a.js）
- 500 https://httpbin.org/status/500 （data/free-api-b.js）
- 403 https://support.discord.com/hc/ja/articles/228383668 （data/free-api-c.js）
- 403 https://phaser.io/ （data/game.js）
- 403 https://www.unrealengine.com/ （data/game.js）
- UND_ERR_CONNECT_TIMEOUT https://api.jikan.moe/v4/anime?q=frieren&limit=1 （data/free-api-b.js、data/free-api-d.js）
- 403 https://codepen.io/jh3y （data/motion-c.js）
- 403 https://doaj.org/article/292e8a546a19468495e29c962548dcf8 （data/mx-c-swim.js）
- 403 https://experts.umn.edu/en/publications/passive-energy-recapture-in-jellyfish-contributes-to-propulsive-a/ （data/mx-c-swim.js）
- 406 https://elifesciences.org/articles/51760 （data/mx-c-swim.js）
- 401 https://eprints.soton.ac.uk/395555/ （data/mx-c-swim.js）
- 406 https://elifesciences.org/for-the-press/4ffacae7/kangaroos-fix-their-posture-to-save-energy-at-high-hopping-speeds （data/mx-c-walk.js）
- 403 https://research.aston.ac.uk/en/publications/the-effect-of-stereotomy-on-the-shape-of-the-thrust-line-and-the- （data/mx-d-particle.js）
- UND_ERR_CONNECT_TIMEOUT https://content.ces.ncsu.edu/honey-bee-dance-language （data/mx-c-small.js）
- UND_ERR_CONNECT_TIMEOUT https://conservation.unibas.ch/team/zschokke/pdf/zschokke1996rsz.pdf （data/mx-c-small.js）
- 403 https://history.siggraph.org/?p=123134 （data/mx-d-space.js）
- 503 https://patents.google.com/patent/ （data/mx-m-everyday.js）
- TimeoutError https://www.cambridge.org/core/product/EA1176C1DB539BBAB00F3EDA2FF151B9/core-reader （data/mx-c-weather.js）
- 403 https://dccwiki.com/Quartering （data/mx-m-vehicle.js）
- 403 https://ceramics.org/ceramic-tech-today/video-friday-physics-fun-with-pendulums/ （data/mx-s-string.js）
- TimeoutError https://www.cambridge.org/core/product/0963736A0B2738179735FFDE4E7D1EFB/core-reader （data/mx-m-factory.js）
- UND_ERR_CONNECT_TIMEOUT https://www.fhwa.dot.gov/policy/otps/truck/wusr/chap06.cfm （data/mx-m-vehicle.js）
- 400 https://fonts.googleapis.com/css2?family= （data/mx-x-data.js、data/mx-x-read.js）
- 403 https://www.fontsquirrel.com/ （data/resources-b.js）
- 503 https://video-ac.com/ （data/resources-b.js）
- 403 https://www.pexels.com/ （data/resources.js）
- 403 https://pixabay.com/ （data/resources.js）
- 403 https://www.pexels.com/videos/ （data/resources.js）
- 503 https://www.photo-ac.com/ （data/resources.js）
- 403 https://pixabay.com/videos/ （data/resources.js）
- 401 https://unsplash.com/ （data/resources.js）
- 403 https://pixabay.com/music/ （data/resources.js）
- 401 https://api.openai.com/v1/responses （data/security-a.js）
- 403 https://www.blender.org/ （data/video-c.js）
- 403 https://codepen.io/ （data/web-design-c.js）
