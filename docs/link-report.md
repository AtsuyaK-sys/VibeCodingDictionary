# 外部リンクの点検結果

2026-12-15 に `node tools/check-links.js` で確かめた結果。717 件中、切れている 0 件、確かめられなかった 43 件。

## 切れている（404・410・名前が引けない）

なし

## 確かめられなかった（403・429・時間切れなど。ブラウザで開いて確かめる）

- 401 https://mcp.notion.com/mcp （data/ag-a.js）
- 403 https://claude.ai/ （data/ai.js）
- UND_ERR_HEADERS_OVERFLOW https://gemini.google.com/ （data/ai.js）
- 403 https://www.midjourney.com/ （data/ai.js）
- 403 https://lovable.dev/ （data/ai.js）
- 400 https://fonts.googleapis.com/css2? （data/color.js）
- ERR_INVALID_URL https:// （data/errors.js）
- ERR_INVALID_URL http:// （data/errors.js）
- 400 https://api.open-meteo.com/v1/forecast （data/free-api-a.js）
- 401 https://console.mistral.ai/ （data/free-api-a.js）
- 403 https://msearch.gsi.go.jp/ （data/free-api-a.js）
- 403 https://ipapi.co/json/ （data/free-api-a.js）
- TimeoutError https://api.nasa.gov/planetary/apod?api_key=DEMO_KEY （data/free-api-a.js）
- 503 https://webservice.rakuten.co.jp/ （data/free-api-a.js）
- 403 https://api-free.deepl.com/v2/translate （data/free-api-b.js）
- 429 https://www.googleapis.com/books/v1/volumes?q=isbn:9784101010014 （data/free-api-b.js、data/free-api-d.js）
- 429 https://api.crossref.org/works?query=large+language+model&rows=2&select=title,author,DOI,published （data/free-api-b.js）
- 502 https://robohash.org/ （data/free-api-b.js）
- 502 https://robohash.org/vibecoding?set=set4&size=200x200 （data/free-api-b.js）
- 400 https://quickchart.io/chart?w=400&h=220&c=%7Btype%3A （data/free-api-b.js）
- 403 https://www.pexels.com/api/ （data/free-api-b.js）
- 403 https://api.chess.com/pub/player/hikaru/stats （data/free-api-b.js）
- ECONNRESET https://api.artic.edu/api/v1/artworks?limit=2&fields=id,title,artist_display,image_id （data/free-api-b.js）
- 403 https://www.thesportsdb.com/api/v1/json/3/searchteams.php?t=Arsenal （data/free-api-b.js、data/free-api-d.js）
- ECONNRESET https://api.jikan.moe/v4/anime?q=frieren&limit=1 （data/free-api-b.js、data/free-api-d.js）
- 500 https://httpbin.org/status/500 （data/free-api-b.js）
- 403 https://phaser.io/ （data/game.js）
- 403 https://www.unrealengine.com/ （data/game.js）
- 503 https://video-ac.com/ （data/resources-b.js）
- 403 https://codepen.io/jh3y （data/motion-c.js）
- 403 https://www.fontsquirrel.com/ （data/resources-b.js）
- 403 https://www.pexels.com/ （data/resources.js）
- 502 https://storyset.com/ （data/resources.js）
- 403 https://www.pexels.com/videos/ （data/resources.js）
- 403 https://pixabay.com/videos/ （data/resources.js）
- 503 https://www.photo-ac.com/ （data/resources.js）
- 403 https://pixabay.com/ （data/resources.js）
- 403 https://pixabay.com/music/ （data/resources.js）
- 401 https://unsplash.com/ （data/resources.js）
- 401 https://api.openai.com/v1/responses （data/security-a.js）
- ECONNRESET https://pipoya.net/ （data/resources.js）
- 403 https://www.blender.org/ （data/video-c.js）
- 403 https://codepen.io/ （data/web-design-c.js）
