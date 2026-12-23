from ed2 import ed
ed('85-scale.css',[(".mx-d-ui-scale .tag{ position",".mx-d-ui-scale .lg{ margin-top:6px; padding-top:5px; border-top:1px solid #8fb09c; font-size:13px; font-weight:700; }\n.mx-d-ui-scale .tag{ position"),("height:672px","height:702px"),("height:696px","height:726px")])
ed('20-seat.js',[
("wide:true, h:510, init:seat","wide:true, h:556, init:seat"),
("const st = { i:35, k:0, k2:1 },","""// 役者5人の頭から足もとまでが画面に入る画角（縦）。遠い席は44度のまま、近い席だけ広げる
  const need = (e, ay) => { const f = new T.Vector3(-e.x, ay - e.y, AZ - e.z).normalize(), r = new T.Vector3(-f.z, 0, f.x).normalize(), u = new T.Vector3().crossVectors(r, f), d = new T.Vector3(); let k = 0; for (const x of [AX[0] - .62, AX[4] + .62]) for (const y of [SY, SY + 1.75]){ d.set(x - e.x, y - e.y, AZ - e.z); const w = d.dot(f); k = max(k, abs(d.dot(r)) / w / S.v.asp, abs(d.dot(u)) / w); } return 2 * atan(k * 1.04) / D2R; }, fv0 = R.fov;
  look.flat().forEach(o => { const a = AX.map(x => atan2(x - o.e[0], o.e[2] - AZ) / D2R); o.span = a[4] - a[0]; });   // 左はしの役者から右はしの役者までの角度
  const st = { i:35, k:0, k2:1 },"""),
("!v ? '5人とも、足もとまで見えます。'","!v ? '5人とも、頭から足もとまで見えます。'"),
("const a = `役者の${p}%が見えて、距離は${o.dist.toFixed(1)}m。`; html(msg, lines(a, why));","const a = `役者の体の${p}%が見え、距離は${o.dist.toFixed(1)}m。`, tn = o.span > 60 ? '両はしを見るには、顔を左右に向けます。' : ''; html(msg, lines(a, why, tn));"),
("+ '。' + a + why; };","+ '。' + a + why + tn; };"),
("  S.draw = () => {};","  S.draw = () => { R.fov = min(88, max(fv0, need(cam, R.tgt.y))); R.look(); };"),
("PlaneGeometry(17, 9.4)","PlaneGeometry(34, 15)"),("(u - vec2(.5, .47)) * vec2(17., 9.4)","(u - vec2(.5, .3)) * vec2(34., 15.)"),("sky.position.set(0, 4.9, -7.6)","sky.position.set(0, 7.62, -7.6)"),
("const p = [[-9, y0]]; for (let i = 0; i <= 120; i++){ const x = -9 + i * .15;","const p = [[-16.5, y0]]; for (let i = 0; i <= 165; i++){ const x = -16.5 + i * .2;"),("p.push([9, y0]);","p.push([16.5, y0]);"),
("「役者の何%が見えるか」は、","「役者の体の何%が見えるか」は、"),
("前のほうの真ん中より、段のある後ろの席のほうがよく見える、という事が選ぶ前に分かります。","床が平らなB〜D列より、段のあるF〜H列のほうがよく見える、という事が選ぶ前に分かります。いちばん前のA列は全身が見えますが、両はしの役者は顔を左右に向けないと見えません。"),
("目の高さ1.22m・画角44度'","目の高さ1.22m・画角44度。5人が入らない近い席だけ、入るまで画角を広げる'"),
("画角は44度で固定。","画角は44度。5人の全身が画面に入らない近い席だけ、入るまで広げます。"),
("「役者の93%が見えて、距離は9.2m。前の人の頭が、役者に重なります。」と出します。","「役者の体の93%が見え、距離は9.2m。前の人の頭が、役者に重なります。」と出します。左はしから右はしの役者までが60度をこえる席では、「両はしを見るには、顔を左右に向けます。」も足します。"),
])
ed('20-seat.css',[("height:42px; }",'height:62px; }'),("align-items:center; height:22px; } .mx-d-ui-seat .row b","align-items:center; height:25px; } .mx-d-ui-seat .row b"),("height:27px; box-sizing","height:30px; box-sizing"),("justify-content:center; height:22px; cursor","justify-content:center; height:25px; cursor"),("width:19px; height:16px;","width:22px; height:18px;"),("height:786px","height:836px"),("min-height:40px","min-height:60px"),("height:832px","height:862px")])
