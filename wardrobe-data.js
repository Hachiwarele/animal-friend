// Each cut is available in five palettes. Prices are in island coins.
const wardrobePalettes = [
  ['ミント','#6bb08f','#e8f5d5'],
  ['さくら','#dea1af','#fff2de'],
  ['あおぞら','#6c9bc2','#dceff5'],
  ['こむぎ','#d4ab63','#fff4d4'],
  ['すみれ','#8a78ac','#efdcf4']
];
const topStyles = [
  ['plain-tee','無地のTシャツ',65], ['stripe-tee','ボーダーTシャツ',85],
  ['pocket-tee','ポケットTシャツ',90], ['raglan','ラグランTシャツ',95],
  ['polo','ポロシャツ',110], ['collar','えり付きシャツ',130],
  ['gingham','ギンガムシャツ',135], ['cardigan','カーディガン',155],
  ['knit','ケーブルニット',170], ['hoodie','ひも付きパーカー',180],
  ['jacket','ジップジャケット',200], ['flower','花柄ブラウス',220]
];
const pantsStyles = [
  ['denim','ステッチデニム',90], ['chinos','チノパン',105],
  ['shorts','ショートパンツ',100], ['cuffed','ロールアップパンツ',120],
  ['cargo','カーゴパンツ',135], ['jogger','ジョガーパンツ',125],
  ['check','チェックパンツ',155], ['patchwork','パッチワークパンツ',175]
];

const newClothing = [
  ...topStyles.flatMap(([cut, name, price]) => wardrobePalettes.map(([colorName, color, accent], index) =>
    ({ id: `top-${cut}-${index + 1}`, name: `${colorName}の${name}`, color, accent, price, cut, slot: 'top' }))),
  ...pantsStyles.flatMap(([cut, name, price]) => wardrobePalettes.map(([colorName, color, accent], index) =>
    ({ id: `pants-${cut}-${index + 1}`, name: `${colorName}の${name}`, color, accent, price, cut, slot: 'pants' })))
];
const defaultPants = 'classic-pants';
