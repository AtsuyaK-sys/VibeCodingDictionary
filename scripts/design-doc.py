import re,subprocess,json
def load(p): return open(p,encoding='utf-8').read()
def save(p,s): open(p,'w',encoding='utf-8',newline='\n').write(s)
def rep(s,a,b,n=1):
    assert s.count(a)==n,(s.count(a),a[:80]); return s.replace(a,b)
# 点検：表紙の色
s=load('tools/check-contrast.js')
s=rep(s,"const LIGHT = ['#ffffff', '#f6f5f1', '#f7f8fa'], DARK = ['#16171b', '#0e0f12', '#121417'];","const LIGHT = ['#ffffff', '#f3f5f7', '#f6f5f1', '#f7f8fa'], DARK = ['#15181c', '#1b1f24', '#20252b', '#16171b', '#0e0f12', '#121417'];\nvm.runInNewContext(fs.readFileSync(path.join(root, 'assets/covers.js'), 'utf8'), sb);")
s=rep(s,"VD.PARTS.forEach(p => need('区分の印","""// 表紙（covers.js）：地の色の上の題名と、その色から作るリンク・選択中の色
VD.DICTS.forEach(d => {
  const c = VD.coverOf(d.file); if (!c){ bad++; console.log(`  ✗ ${d.file}: assets/covers.js に表紙が無い`); return; }
  need(d.file + ' 表紙の題名', c.i, c.g); need(d.file + ' 表紙の色の文字（紙の上）', c.a, '#ffffff');
  const t = VD.tone(c.a);
  LIGHT.forEach(b => need(d.file + ' 表紙の色の文字（明）', t.l, b)); DARK.forEach(b => need(d.file + ' 表紙の色の文字（暗）', t.d, b));
  need(d.file + ' 表紙の色の上の文字（明）', t.inkL, t.l); need(d.file + ' 表紙の色の上の文字（暗）', t.inkD, t.d);
});
VD.PARTS.forEach(p => need('区分の印""")
save('tools/check-contrast.js',s)
s=load('README.md'); s=rep(s,"assets/dict.css     全ページ共通の見た目\n","assets/dict.css     全ページ共通の見た目\nassets/covers.js    1冊ごとの表紙（色と絵。一覧・各ページの一番上・関連する辞典で使う）\nassets/before.css   前の見た目（学習コースの「直す前」〜「完成の1つ前」を見る時だけ使う）\n"); save('README.md',s)
s=load('CONTRIBUTING.md')
i=s.index("- これに加えて、全辞典に共通の「大きな変化」"); j=s.index("\n",i)
line=s[i:j]
line=line.replace("5 表紙の色（地の色を辞典の色に）","5 仕上げ（今の公開版のデザイン）")
s=s[:i]+"- 来た人には、はじめから完成（今の公開版のデザイン＝`assets/dict.css` と `assets/covers.js`）を見せます。「直す前」〜「完成の1つ前」は、前の見た目（`assets/before.css`）に、学習の段階の変化を重ねて見せます。「学習に合わせて見た目を育てる」を選んだ人だけ、段階を終えるたびに変わります。\n"+line+s[j:]
s=rep(s,"## 学習コースを作るとき\n","""## 見た目の決まり（表紙と紙面）

サイト全体を「65冊が並ぶ本棚」と考えています。1冊に1つの表紙があり、一覧・各ページの一番上・関連する辞典・検索の結果で同じ表紙を使います。

- **表紙**は `assets/covers.js` に1つずつ書きます。色はそこにある15色から3〜5色（多くても8色）。平らな面だけで描き、ぼかし・影・細い線は使いません。その辞典の中身が分かる「物」を1つ、大きく、はしで切れるように置きます。
- **紙面**は、白い紙・墨の文字・表紙の色の3つだけで組みます。枠で囲んだ角丸のカード、虹色やぼかしの背景、英大文字の小見出し、丸い札、飾りの絵文字、左だけ色の付いた囲みは使いません。まとまりは、余白と文字の大きさで分けます。
- 書体は Zen Kaku Gothic New（コードは JetBrains Mono）。本文 15〜16px・行の高さ 1.8、1行は42字くらいまで。
- 見本の上に、道具や文字を重ねません（道具は見本の下の帯に置きます）。
- 文字は背景との差を 4.5:1 以上にします（`node tools/check-contrast.js` が、表紙の色も確かめます）。

## 学習コースを作るとき
"""); save('CONTRIBUTING.md',s)
p='docs/design/practical-ui.md'; s=load(p)
src=load('assets/dict.js'); i=src.index('const DICTS'); rows=[]
for m in re.finditer(r"file:'([\w-]+)\.html'[^\n]*?title:'([^']+)'",src[i:src.index('const EXTRA')]): rows.append(m.groups())
note={}
cv=load('assets/covers.js')
for m in re.finditer(r"/\* ([^*\n]+) \*/\n  '?([\w-]+)'?:\{ t:",cv): note[m.group(2)]=m.group(1)
assert len(rows)==65,len(rows)
s=s[:s.index("## 作業二：デザインの直し")]+"""## 作業二：デザインの直し

### どこが「AIらしく」見えていたか

クリーム色の地、`✦` と英大文字の小見出し、虹色の題名、ぼかした円、丸い札の羅列、左だけ色の付いた角丸カードの入れ子、絵文字のアイコン。どの辞典も同じ骨組みで、開いた瞬間に「何の辞典か」が見た目から分からないことが、いちばんの原因でした。

### 方針：「65冊が並ぶ本棚」

- **1冊に1つの表紙**を描く（`assets/covers.js`）。色は15色の中から、絵は平らな面だけで、その辞典の中身が分かる物を1つ。一覧・各ページの一番上・関連する辞典・検索の結果で同じ表紙を使う。
- **紙面は静かに**。白い紙・墨の文字・表紙の色だけ。枠と角丸のカードをやめ、余白と文字の大きさで分ける。広い画面では左に目次。言葉だけの項目は「見出し語 | 説明」の辞書の形、見本のある項目は見本を大きく、その下に説明と指示例を左右に並べる。
- **道具は見本の上に重ねない**（もう一度・速さは、見本の下の帯へ）。
- **はじめから完成した見た目を見せる**。前の見た目は `assets/before.css` に残し、学習コースの「直す前」で見比べられる。
- 書体は Zen Kaku Gothic New。

くわしい決まりは [CONTRIBUTING.md](../../CONTRIBUTING.md) の「見た目の決まり」。

### 進み具合（1冊ずつ）

1冊ごとに、PC（1280px）・タブレット（768px）・スマホ（375px・320px）・暗い画面で、全部のタブを写真で見る → 直す → 撮り直す。最後に、直していない別のAIが見る。

| # | 辞典 | 表紙の絵 | 1冊ずつの検証・直し | 別のAIの確認 |
|---:|---|---|---|---|
"""+"\n".join(f"| {k+1} | {t}（`{f}`） | {note.get(f,'')} | | |" for k,(f,t) in enumerate(rows))+"\n"
save(p,s)
