const rarityLevels = [
  { name: 'ふつう', weight: 8, fishWindow: 1040, reward: 27 },
  { name: 'めずらしい', weight: 4, fishWindow: 790, reward: 54 },
  { name: 'レア', weight: 1.4, fishWindow: 545, reward: 112 },
  { name: '激レア', weight: .35, fishWindow: 395, reward: 240 }
];

// ID | name | rarity | silhouette | body | markings | pattern | size | Level 2–4 notes
const fishCollection = `
madai-black|クロダイ|1|bream|5b6670|c4cbd3|bands|1|海岸や河口で見られる。|背びれの前に硬いとげが並ぶ。|貝や甲殻類なども食べる。
sea-bass|スズキ|1|bass|7d9da9|e2ebd8|spots|1|河口や沿岸を泳ぐ。|大きな口で小魚を捕まえる。|成長段階によって呼び名が変わる地域がある。
horse-big|ブリ|2|torpedo|288a9d|efcc5c|stripe|1|沿岸を回遊する。|体の横を黄色い線が走る。|成長につれて呼び名が変わる出世魚。
bigeye|メジナ|1|bream|676b8e|79b2b1|edge|0|岩場の多い沿岸にいる。|丸みのある暗色の体が目印。|海藻や小さな生き物を食べる。
isaki|イサキ|1|bass|9a8b63|e9d17f|longbands|0|浅い海の岩場に群れる。|若い個体には黄色っぽい縦線が目立つ。|岩陰の近くで小さな獲物を探す。
sayori|サヨリ|0|needle|6caac8|e7f5ea|stripe|0|海面の近くを泳ぐ。|下あごが針のように長い。|細い体に銀色の光沢がある。
sanma|サンマ|1|torpedo|547f9e|c6eced|stripe|0|海を群れで回遊する。|体が細長く、口先がとがる。|小さな甲殻類などを食べる。
saba|マサバ|0|torpedo|237c9b|264b61|tiger|1|表層を群れで泳ぐ。|背中に波のような模様がある。|細かいひれが尾びれの手前に並ぶ。
katsuo|カツオ|2|tuna|4886ac|294061|longbands|1|暖かい海を回遊する。|お腹側に暗い縦じまがある。|尾を強く振って泳ぐ。
maguro|クロマグロ|3|tuna|1e6590|f2b747|stripe|2|広い海を移動する。|紡錘形の体と三日月形の尾を持つ。|大きく成長するマグロの一種。
masu|サクラマス|2|salmon|849aab|de8999|pinkspots|1|川で育ち、海へ出る個体がいる。|銀色の体に小さな斑点がある。|産卵のために川を上る。
sake|シロザケ|2|salmon|899d8a|ae6267|bands|1|海から産卵のために川へ戻る。|繁殖期は体の色模様が変わる。|稚魚は川から海へ下る。
yamame|ヤマメ|0|salmon|7f9d80|455d7f|spots|0|冷たくきれいな渓流にいる。|体の横に丸い模様が並ぶ。|海へ下る型はサクラマスと呼ばれる。
amago|アマゴ|1|salmon|8e9c68|db675c|pinkspots|0|山間の川の流れにすむ。|体の横に赤い小さな点がある。|水面に落ちた虫を食べることがある。
iwana|イワナ|1|salmon|5c7776|e8d29c|spots|0|川の上流の冷たい水を好む。|体に淡い斑点が散らばる。|大きな石の陰に隠れることがある。
ayu|アユ|0|slender|8caa83|e4bd55|cheek|0|澄んだ川を泳ぐ。|えらの近くに黄色い斑がある。|成魚は石についた藻を削って食べる。
ugui|ウグイ|0|slender|9ba6b0|db8757|longbands|0|川のさまざまな場所にすむ。|繁殖期には赤みのある線が目立つ。|流れの緩やかなところにも現れる。
oikawa|オイカワ|0|slender|86b0a6|d0828d|bands|0|川の中流などに見られる。|繁殖期のオスは色が鮮やかになる。|小さな群れで泳ぐことがある。
medaka|ミナミメダカ|0|slender|c6b083|ebd894|plain|-1|田んぼや浅い水路にすむ。|口がやや上向き。|水面近くで小さな餌を探す。
goby|マハゼ|0|goby|b39467|654e4b|spots|0|河口の砂や泥の底で見られる。|体に暗い斑点が並ぶ。|胸びれを使って底にとどまる。
tobihaze|トビハゼ|2|goby|7f8d76|b5d8cc|spots|0|干潟で見かける。|目が頭の上に出ている。|胸びれで泥の上を移動する。
koi|コイ|0|carp|a88764|d3b759|scales|1|池や流れの緩やかな川にいる。|口のそばにひげがある。|底の餌を探して食べる。
funa|ギンブナ|0|carp|a5aa9d|dce2ca|scales|0|池や水路に見られる。|コイに似るが口ひげがない。|水草の多い場所を利用する。
wakasagi|ワカサギ|0|needle|aabfc8|eef0df|stripe|-1|湖や汽水域で見られる。|細い半透明の体を持つ。|群れをつくって泳ぐことがある。
namazu|ナマズ|1|catfish|756d82|c0a699|plain|1|川や池の底にすむ。|口のそばに長いひげがある。|ひげで周囲や餌を探る。
dojou|ドジョウ|0|eel|ac8969|627854|spots|0|田んぼや泥底の水路にすむ。|口に小さなひげがある。|体をくねらせて泳ぐ。
unagi|ニホンウナギ|2|eel|4d6d59|e2ce8d|plain|1|川や河口でも成長する。|体は細長く、背びれが尾まで続く。|産卵するために海を移動する。
anago|マアナゴ|1|eel|a5835a|f4e0b3|spots|1|海の砂泥底にすむ。|体の横に白っぽい点が並ぶ。|穴や物陰に隠れることがある。
utsubo|ウツボ|2|eel|6f856a|e8bf62|tiger|1|海の岩穴に潜む。|大きく開く口と鋭い歯を持つ。|胸びれがない。
kasago|カサゴ|1|spiny|c6664d|f1a07f|spots|0|海の岩場で見られる。|背びれにとげが並ぶ。|背景に溶け込む模様を持つ。
onikasago|オニカサゴ|2|spiny|b94245|ebaa83|tiger|1|岩礁や砂地の底にすむ。|頭の輪郭に小さな突起がある。|じっとして獲物を待つ。
kijihata|キジハタ|2|bass|a86243|ed996e|spots|1|海の岩陰に隠れる。|体に赤褐色の点が散る。|小魚や甲殻類を捕まえる。
nodoguro|アカムツ|3|spiny|e85d60|ffd39a|cheek|1|やや深い海にすむ。|のどの内側が黒い。|ノドグロという呼び名でも知られる。
kinmedai|キンメダイ|3|bream|df5f53|f1c458|gold|1|深い海で見られる。|大きな金色の目が目印。|背びれと尾びれが鮮やか。
karei|マコガレイ|1|flat|8d7b4f|c1bb73|spots|1|海の砂泥底に横たわる。|両目は体の同じ側にある。|砂にまぎれて過ごす。
hirame|ヒラメ|2|flat|65786c|c7bc89|spots|1|砂地の海底に身を隠す。|口が大きく、小魚などを捕まえる。|成長に伴って目の位置が変わる。
fugu|クサフグ|0|puffer|859759|ecf0a6|spots|0|浅い海や河口で見られる。|背に白っぽい小さな点がある。|危険を感じると体をふくらませる。
harisenbon|ハリセンボン|2|puffer|d5a465|895d48|spikes|1|暖かい海の沿岸で見られる。|体には長いとげがある。|水を吸って体をふくらませる。
hako|ハコフグ|2|box|ebba49|554850|spots|0|暖かい海の岩場にすむ。|箱のような四角い体が目印。|小さなひれを細かく動かして泳ぐ。
manbo|マンボウ|3|mola|76a9c5|c3e5e7|plain|2|外洋で見られる。|丸く大きな平たい体が特徴。|背びれと尻びれを振って泳ぐ。
tatsu|タツノオトシゴ|2|seahorse|d89957|e8bd73|rings|0|海藻のある浅場などにすむ。|尾を海藻に巻きつけられる。|オスが袋の中で卵を育てる。
akaza|アカザ|1|catfish|ad634c|d89c83|spots|0|川の石の隙間に隠れる。|顔にひげを持つ小型のナマズの仲間。|赤みを帯びた体をしている。
kanpachi|カンパチ|2|torpedo|6e9aa6|d9b950|cheek|1|暖かい海を回遊する。|頭を上から見ると八の字状の線がある。|細長い体で力強く泳ぐ。
tachiuo|タチウオ|2|ribbon|89bfd1|e9f6f5|stripe|1|沿岸の海にも現れる。|銀色の帯のような体を持つ。|体を立てたような姿勢で泳ぐことがある。
shishamo|シシャモ|1|slender|a7a774|d6d4a0|scales|0|北海道の太平洋側に分布する。|海で育ち、産卵のために川へ上る。|細く銀色がかった体を持つ。
nishin|ニシン|0|torpedo|688b9a|d1dedc|scales|0|冷たい海でよく見られる。|銀色の体を持つ回遊魚。|群れで移動する。
kanagashira|カナガシラ|1|gurnard|d18055|7eaabd|edge|0|砂地の海底で見られる。|頭に硬い骨板がある。|胸びれの一部で海底の餌を探る。
kujira-fish|ジンベエザメ|3|shark|42758a|c1dfc9|spots|2|暖かな海をゆっくり泳ぐ。|背には白い点や線の模様がある。|小さなプランクトンなどをこし取る。
same|ネコザメ|2|shark|a18d71|695c4e|bands|1|海底近くで見られる。|背びれの前にとげがある。|硬い貝などを砕く歯を持つ。
ei|アカエイ|2|ray|a17e61|f0bf84|edge|1|沿岸の砂泥底にいる。|ひし形に広がる胸びれを持つ。|砂に潜って体を隠すことがある。
`.trim();

const insectCollection = `
morpho|モルフォチョウ|3|butterfly|2489d8|234a72|edge|1|中南米の森に多い仲間。|羽の表は青く輝く。|見る角度で光り方が変わる。
swallowtail|ナミアゲハ|0|swallow|ecd774|333d54|stripes|0|庭や草地でも見かける。|黄色い羽に黒い線が走る。|幼虫はミカン類の葉を食べる。
black-swallow|クロアゲハ|1|swallow|45445d|e96979|edge|1|林の近くを飛ぶ。|黒っぽい大きな羽を持つ。|後ろ羽に赤みのある模様が見える。
blue-swallow|アオスジアゲハ|2|swallow|345263|54d8c7|bars|1|暖かい地域の木の周りで見られる。|黒い羽を青緑の帯が横切る。|速い羽ばたきで飛ぶ。
giant-purple|オオムラサキ|3|butterfly|394270|9b82ce|bars|1|木々の多い環境にすむ。|オスの羽に紫の光沢がある。|幼虫はエノキの葉を食べる。
yellow-butterfly|モンキチョウ|0|butterfly|f5d859|786d63|eyes|0|日当たりのよい草地を飛ぶ。|羽に淡い丸模様がある。|個体によって羽の黄色の濃さが異なる。
leaf-butterfly|コノハチョウ|2|butterfly|a67a3d|e5b755|veins|0|暖かい地域の林にすむ。|閉じた羽が枯れ葉に似る。|羽には葉脈に見える線がある。
small-copper|ベニシジミ|0|butterfly|eb8150|4d4a61|dots|-1|草地や土手で見かける。|前羽はオレンジ色で黒い点がある。|低く飛んで花にとまる。
yamato-blue|ヤマトシジミ|0|butterfly|99afd1|c8d5e1|dots|-1|身近な草むらにすむ。|小さく丸みのある羽を持つ。|幼虫はカタバミを食べる。
painted-lady|ヒメアカタテハ|1|butterfly|e58c57|453c46|patches|0|開けた草地を飛ぶ。|橙色の羽に黒と白の模様がある。|長い距離を移動する個体もいる。
peacock|クジャクチョウ|2|butterfly|ca5d52|7c84b5|eyes|1|涼しい地域の花に集まる。|羽に目のような大きな模様がある。|羽を閉じると暗い色が見える。
asagimadara|アサギマダラ|2|butterfly|78c4c2|835349|veins|1|山地の花などを訪れる。|羽に淡い青色の部分がある。|海を渡るほど長く移動することがある。
luna-moth|オオミズアオ|2|moth|8ed5ad|c78b9b|eyes|1|林にすむ大型のガ。|淡い青緑の羽を持つ。|後ろ羽に細く伸びる部分がある。
silk-moth|ヤママユ|2|moth|e7a85f|8a6255|eyes|1|広葉樹の森に見られる。|羽に目玉のような模様がある。|幼虫は繭を作ってさなぎになる。
hawk-moth|ホシホウジャク|1|moth|957c60|ecaf56|bands|0|花の近くをすばやく飛ぶ。|羽ばたいたまま花の蜜を吸う。|後ろ羽の黄橙色が飛ぶときに見える。
red-dragon|アキアカネ|0|dragon|d8654e|f5bdac|bands|0|水辺の近くで見かける。|成熟したオスは赤みが強い。|季節に応じて生息場所を移す。
giant-dragon|オニヤンマ|3|dragon|3f544d|f0c34f|bands|1|流れのある水辺の近くを飛ぶ。|黒と黄色の模様が目立つ。|大きく力強い羽で飛ぶ。
damselfly|アオイトトンボ|1|damselfly|5fbea2|a7e3c8|stripe|0|池や草の多い水辺にいる。|腹が糸のように細い。|成熟したオスには青みを帯びる部分がある。
stream-dragon|ハグロトンボ|1|damselfly|286e68|4c485e|edge|0|緩やかな川のそばを飛ぶ。|暗い色の羽が目印。|とまっているときに羽を開閉する。
yellow-dragon|ウスバキトンボ|0|dragon|d9a263|f5ddae|stripe|0|開けた場所をよく飛ぶ。|黄褐色っぽい腹を持つ。|群れで飛ぶことがある。
two-lady|ナミテントウ|0|ladybug|e97159|444956|dots|0|草木にいるアブラムシを探す。|背中の点の数や色に変化が多い。|丸い体を持つテントウムシの仲間。
yellow-lady|キイロテントウ|1|ladybug|f2c84d|f9f1cd|plain|-1|植物の葉の上で見られる。|黄色く小さな体が目印。|葉に付く菌を食べる。
rhinobeetle|カブトムシ|1|rhinobeetle|9b594c|d59772|stripe|1|樹液が出る木に集まる。|オスには大きな角がある。|幼虫は腐葉土などで育つ。
giant-stag|オオクワガタ|3|stag|57464e|93736e|stripe|1|広葉樹のある森にすむ。|オスには太く大きなあごがある。|朽ち木の中で幼虫が育つ。
small-stag|コクワガタ|0|stag|704b43|b37a64|stripe|0|雑木林などで見られる。|小ぶりな体と短めのあごを持つ。|樹液を吸う。
flat-stag|ヒラタクワガタ|2|stag|484550|896861|stripe|1|暖かい地域の林に多い。|体が平たく、オスのあごが強い。|朽ち木で幼虫の時期を過ごす。
jewel-beetle|ヤマトタマムシ|3|beetle|36a17d|bd6074|stripes|1|木のある明るい場所で見られる。|緑色の体に赤紫の筋が入る。|金属のような光沢がある。
bronze-beetle|カナブン|0|beetle|799b52|d6a96d|edge|0|雑木林で樹液に集まる。|緑や銅色の光沢を持つ。|飛ぶときも硬い前羽を大きく開かない。
flower-beetle|シロテンハナムグリ|1|beetle|7c8063|ebe3cf|dots|0|木の樹液や熟した果実に集まる。|体に白っぽい点が入る。|丸みのある硬い前羽を持つ。
japanese-beetle|マメコガネ|0|beetle|65956b|b27a4e|edge|-1|草木の葉で見かける。|頭は緑、前羽は銅色がかる。|小さいコガネムシの仲間。
tiger-beetle|ハンミョウ|2|beetle|417f79|f3cd87|patches|0|日当たりのよい道に現れる。|背に鮮やかな色と斑紋がある。|走ったり短く飛んだりして移動する。
longhorn|ゴマダラカミキリ|1|longhorn|50566b|e5e8e2|dots|1|広葉樹の近くで見られる。|黒い体に白い点が並ぶ。|触角が長く、節が目立つ。
red-longhorn|ベニカミキリ|1|longhorn|c85657|566070|bands|0|竹林の近くでも見られる。|赤い前羽が目印。|幼虫は竹などの中で育つ。
weevil|シロコブゾウムシ|0|weevil|b9b4a4|7b756d|dots|0|生け垣の葉などで見られる。|口先が伸び、背にふくらみがある。|ゆっくりと葉の上を歩く。
firefly|ゲンジボタル|2|beetle|454e61|f7e18a|glow|0|きれいな流れのそばにすむ。|腹の先から光を出す。|幼虫は水の中で育つ。
clickbeetle|ウバタマコメツキ|1|beetle|74605e|a79280|dots|0|林の木や倒木で見かける。|細長い体に落ち着いた模様がある。|仰向けから跳ね起きられる。
giant-cicada|クマゼミ|1|cicada|4d5259|9accb3|veins|1|暖かい地域の木にとまる。|大きな体と透明がかった羽を持つ。|オスは大きな音で鳴く。
oil-cicada|アブラゼミ|0|cicada|996947|d6a878|veins|1|公園や庭の木で見かける。|茶色の羽に模様が走る。|羽化したあとは木に抜け殻が残る。
evening-cicada|ヒグラシ|1|cicada|819477|bdd2aa|veins|0|林の木にとまる。|細身で半透明の羽を持つ。|オスの鳴き声にははっきりした節がある。
grasshopper|トノサマバッタ|0|grasshopper|82a957|c6ab6a|stripe|1|広い草地で跳ねる。|長い後ろ脚は跳躍に向く。|緑色や褐色の個体がいる。
pointed-grasshopper|ショウリョウバッタ|0|grasshopper|a7be69|758e51|stripe|1|細長い草のある場所にいる。|頭がとがり、体も細長い。|草の葉に似た姿をしている。
bell-cricket|スズムシ|1|cricket|51485c|b69f81|stripe|0|草むらや落ち葉の近くにいる。|長い触角を動かす。|オスは羽をこすって鳴く。
tree-cricket|カンタン|1|cricket|9dc688|dbc99e|stripe|-1|草の茂る場所で見られる。|淡い緑色の小さなコオロギの仲間。|繰り返す鳴き声が特徴。
flower-mantis|ハナカマキリ|3|mantis|f391ae|f6e7d5|patches|0|東南アジアなどにすむ。|幼虫は白や桃色で花びらに似る。|花に集まる小さな虫を捕まえる。
small-mantis|コカマキリ|0|mantis|b99a66|6d544c|patches|0|草地や低い木で見られる。|細い体に鎌のような前脚がある。|前脚の内側に黒い模様を持つ。
bee|セイヨウミツバチ|0|bee|efb952|564e4f|bands|0|さまざまな花を訪れる。|腹に黄色と暗い色のしまがある。|花の蜜や花粉を集める。
bumblebee|クロマルハナバチ|1|bee|504954|e2aa55|bands|0|花の多い場所で見られる。|丸い体に毛が多い。|花粉を運ぶ昆虫の一つ。
paper-wasp|キアシナガバチ|1|wasp|edba55|5d4e4c|bands|1|木や建物の周りを飛ぶ。|脚が長く黄色みがある。|植物の繊維を使って巣を作る。
ant|クロオオアリ|0|ant|514b60|847381|plain|0|地面や木の根元を歩く。|ひじのように曲がる触角を持つ。|仲間と集団で生活する。
green-shield|アオクサカメムシ|0|shield|7ca855|adc878|stripe|0|草木の葉にとまる。|明るい緑色で盾のような形。|口を植物に差して汁を吸う。
`.trim();

function readCollection(text) {
  return text.split('\n').map(line => {
    const [id, name, rank, shape, body, accent, pattern, size, ...facts] = line.split('|');
    return { id, name, rarity: Number(rank), shape, body: '#' + body, accent: '#' + accent, pattern, size: Number(size), facts };
  });
}

const expandedFish = readCollection(fishCollection);
const expandedInsects = readCollection(insectCollection);
const legacyRarity = {
  aji: 0, iwashi: 0, kisu: 1, mebaru: 1, kawahagi: 2, tai: 2,
  lady: 0, white: 0, cricket: 1, mantis: 1, dragon: 2, beetle: 2
};
const rarityById = Object.fromEntries([
  ...Object.entries(legacyRarity), ...[...expandedFish, ...expandedInsects].map(item => [item.id, item.rarity])
]);
function expandEntries(items, isFish) {
  return items.map(({ id, name, rarity, size, facts }) => {
    const rank = rarityLevels[rarity];
    return [id, name, isFish ? '🐟' : '🦋', rank.reward + (size + 1) * 7,
      isFish ? rank.fishWindow - size * 18 : 0, rank.weight, ...facts];
  });
}

function insectBehavior(item) {
  const { shape, rarity, id } = item;
  const offset = [...id].reduce((total, character) => total + character.charCodeAt(0), 0) % 10 / 35;
  const family = ['butterfly', 'swallow', 'moth', 'bee', 'wasp'].includes(shape) ? 'white' :
    ['dragon', 'damselfly'].includes(shape) ? 'dragon' :
    ['grasshopper', 'cricket'].includes(shape) ? 'cricket' :
    ['stag', 'rhinobeetle', 'longhorn'].includes(shape) ? 'beetle' : shape === 'mantis' ? 'mantis' : 'lady';
  const base = bugBehaviors[family];
  const tips = {
    white: '花の近くにとまったら、網を振ろう。',
    dragon: '空中で止まる瞬間を狙おう。',
    cricket: '着地するまで待って、網を振ろう。',
    beetle: '警戒心が強いよ。網の枠に入ったら止まろう。',
    mantis: 'じっとしているけど、近づきすぎると逃げるよ。',
    lady: 'ゆっくり近づいて、網の枠に入ったら振ろう。'
  };
  return { tip: tips[family], flower: family === 'white', alarmDistance: Math.min(13, base.alarmDistance + rarity * .5),
    alarmLimit: Math.max(.39, base.alarmLimit - rarity * .045),
    motion(time) {
      const pose = base.motion(time * (1 + rarity * .08) + offset);
      return { ...pose, x: Math.min(92, pose.x + (offset - .13) * 16) };
    }
  };
}
