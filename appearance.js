const appearanceOptions = {
  hair: { label: '髪型', choices: ['ショート', 'ボブ', 'ふたつ結び', '横分け'] },
  eyes: { label: '目', choices: ['まる目', 'きらり目', 'にこにこ目'] },
  nose: { label: '鼻', choices: ['ちょこん', 'まる', '三角'] },
  mouth: { label: '口', choices: ['ほほえみ', 'にっこり', 'おちょぼ'] }
};
const appearancePresets = {
  boy: { hair: 0, eyes: 0, nose: 0, mouth: 0 },
  girl: { hair: 2, eyes: 1, nose: 1, mouth: 1 }
};

function normalizeAppearance(saved) {
  return Object.fromEntries(Object.entries(appearanceOptions).map(([key, { choices }]) => {
    const value = saved?.[key];
    return [key, Number.isInteger(value) && value >= 0 && value < choices.length ? value : 0];
  }));
}

function drawAppearance(canvas, { hair, eyes, nose, mouth }) {
  const ctx = canvas.getContext('2d');
  ctx.setTransform(2, 0, 0, 2, 0, 0);
  ctx.clearRect(0, 0, 245, 193);
  ctx.lineWidth = 2.6;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  const ink = '#572d1c';
  const skin = '#ffca99';
  const brown = '#89441f';

  function path(shape, fill, stroke = ink) {
    const outline = new Path2D(shape);
    if (fill) {
      ctx.fillStyle = fill;
      ctx.fill(outline);
    }
    if (stroke) {
      ctx.strokeStyle = stroke;
      ctx.stroke(outline);
    }
  }
  function oval(x, y, rx, ry, fill, stroke = null) {
    ctx.beginPath();
    ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
    ctx.fillStyle = fill;
    ctx.fill();
    if (stroke) {
      ctx.strokeStyle = stroke;
      ctx.stroke();
    }
  }

  // The brim sits behind the hair and the face.
  path('M38 67 Q46 4 118 3 Q175 0 198 56 L201 69Z', '#ffba5c');
  path('M40 59 L44 44 Q120 17 197 44 L201 61 Q124 39 40 59Z', '#79a04b');
  path('M20 76 Q76 34 153 45 Q219 53 237 88 Q259 120 218 138 Q181 150 123 148 Q44 151 11 128 Q-12 105 20 76Z', '#ffc36a');
  path('M24 98 Q58 64 122 64 Q191 63 221 96', null);
  path('M169 40 Q160 24 174 22 Q184 21 189 32 Q200 16 211 26 Q218 33 209 42 Q229 43 223 55 Q220 63 205 59 Q205 73 193 71 Q183 69 184 59 Q170 68 164 57 Q158 49 169 40Z', '#ea5a41');
  oval(192, 46, 5, 5, '#ffdb62');

  if (hair === 1) {
    path('M48 108 Q29 135 33 163 Q34 179 22 180 Q51 191 77 169 L168 169 Q193 191 222 180 Q210 176 214 161 Q216 131 196 106Z', brown);
  }
  if (hair === 2) {
    path('M49 117 Q24 119 18 151 Q15 170 5 176 Q24 188 42 179 Q62 169 61 136Z', brown);
    path('M195 116 Q221 119 227 151 Q230 170 240 176 Q221 188 203 179 Q183 169 184 136Z', brown);
    oval(40, 133, 10, 6, '#f3a76b', ink);
    oval(204, 133, 10, 6, '#f3a76b', ink);
  }

  oval(48, 149, 15, 17, skin, ink);
  oval(197, 149, 15, 17, skin, ink);
  path('M51 115 Q64 78 122 78 Q181 78 193 114 L192 143 Q189 188 123 191 Q57 189 53 144Z', skin);
  const fringes = [
    'M28 105 Q39 97 41 91 Q63 65 121 65 Q179 65 203 88 Q211 100 222 109 Q218 116 207 113 L215 128 Q200 134 190 128 L188 145 Q176 128 156 90 Q139 117 111 123 L111 102 Q96 115 83 114 L85 95 Q67 109 66 133 L61 147 L51 131 Q34 133 25 122 L38 119 Q30 116 28 105Z',
    'M32 118 Q34 81 77 70 Q118 58 169 72 Q212 84 213 120 L209 153 Q198 158 190 154 L187 116 Q159 126 148 101 Q136 117 117 117 Q113 113 111 107 Q90 125 58 118 L54 152 Q40 157 35 147Z',
    'M35 116 Q32 85 76 72 Q115 62 161 71 Q207 79 213 115 L206 131 Q198 139 186 130 L183 115 Q144 117 121 92 Q97 115 59 120 L55 140 Q41 139 35 116Z',
    'M29 109 Q43 74 98 67 Q147 62 184 80 Q212 94 220 113 Q204 116 193 107 L193 139 Q168 132 152 107 Q136 123 99 127 Q108 117 110 111 Q87 122 57 123 L55 143 Q42 137 41 121 Q31 121 25 118Z'
  ];
  path(fringes[hair], brown);
  oval(77, 158, 9, 8, '#f0876c');
  oval(169, 158, 9, 8, '#f0876c');

  if (eyes === 2) {
    path('M82 143 Q91 132 100 143 M146 143 Q155 132 164 143', null);
  } else {
    for (const x of [90, 155]) {
      oval(x, 142, eyes === 1 ? 6.5 : 5, eyes === 1 ? 8 : 6, ink);
      if (eyes === 1) oval(x + 1.5, 139, 2, 2, '#fff8de');
    }
  }
  if (nose === 0) oval(123, 150, 2, 1.5, '#b96544');
  if (nose === 1) oval(123, 150, 4.5, 3, '#e68b64');
  if (nose === 2) path('M123 146 L127 152 Q123 154 119 152Z', '#d77a52', null);

  if (mouth === 0) path('M115 156 Q123 166 131 156', null);
  if (mouth === 1) path('M112 156 Q123 159 134 156 Q132 168 123 168 Q114 168 112 156Z', '#a5463f');
  if (mouth === 2) oval(123, 160, 3.4, 4, '#9e4d38');
}
