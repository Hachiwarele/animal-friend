const collectionRewards = [
  { slot: 'hat', threshold: 5, name: '帽子ワッペン' },
  { slot: 'pin', threshold: 10, name: '胸元バッジ' },
  { slot: 'garden', threshold: 15, name: '庭の飾り' }
];

const bugBehaviors = {
  lady: {
    tip: 'テントウムシは葉の上をゆっくり歩くよ。',
    alarmDistance: 7, alarmLimit: .72,
    motion: t => ({ x: 72 + Math.sin(t * 1.1) * 8 })
  },
  white: {
    tip: 'チョウが花にとまったら、網を振ろう。',
    alarmDistance: 7, alarmLimit: .72,
    motion(t) {
      const phase = t % 4;
      const airborne = phase < 2.35;
      return { x: 70 + (airborne ? Math.sin(phase * Math.PI / 2.35) * 14 : 0),
        lift: airborne ? -24 * Math.sin(phase * Math.PI / 2.35) : 0, airborne,
        cue: '花にとまるのを待とう' };
    }
  },
  cricket: {
    tip: 'コオロギは跳ねるよ。着地したところを狙おう。',
    alarmDistance: 6, alarmLimit: .68,
    motion(t) {
      const phase = t % 2.4;
      const jump = Math.max(0, (phase - 1.95) / .45);
      const direction = Math.floor(t / 2.4) % 2 ? -1 : 1;
      return { x: 72 + direction * (10 - 20 * jump), lift: -31 * Math.sin(Math.PI * jump),
        airborne: jump > 0, cue: 'ジャンプ中！' };
    }
  },
  mantis: {
    tip: 'カマキリはじっとしているけど、近くで動くと気づくよ。',
    alarmDistance: 11, alarmLimit: .62,
    motion: t => ({ x: 71 + Math.sin(t * 1.9) * 2 })
  },
  dragon: {
    tip: 'トンボは素早いよ。空中で止まる瞬間を狙おう。',
    alarmDistance: 7, alarmLimit: .55,
    motion(t) {
      const phase = t % 2.8;
      const progress = Math.max(0, (phase - 1.35) / 1.45);
      const direction = Math.floor(t / 2.8) % 2 ? -1 : 1;
      const eased = progress * progress * (3 - 2 * progress);
      return { x: 72 + direction * (13 - 26 * eased), lift: -12 - 16 * Math.sin(Math.PI * progress),
        airborne: progress > 0, cue: '止まる瞬間を狙おう' };
    }
  },
  beetle: {
    tip: 'クワガタは警戒心が強いよ。枠に入ったらそこで止まろう。',
    alarmDistance: 12, alarmLimit: .48,
    motion: t => ({ x: 75 + Math.sin(t * .65) * 4 })
  }
};

let catchAudio;

function prepareCatchAudio() {
  const Audio = window.AudioContext || window.webkitAudioContext;
  if (!Audio) return;
  try {
    catchAudio ??= new Audio();
    if (catchAudio.state === 'suspended') catchAudio.resume().catch(() => {});
  } catch {
    // Audio availability does not affect the game.
  }
}

function playCatchSound(kind) {
  if (catchAudio?.state !== 'running') return;
  const now = catchAudio.currentTime;
  const notes = kind === 'fish' ? [[330, 0], [659, .075], [880, .14]] : [[490, 0], [784, .095], [1047, .17]];
  for (const [pitch, delay] of notes) {
    const tone = catchAudio.createOscillator();
    const volume = catchAudio.createGain();
    const start = now + delay;
    tone.type = kind === 'fish' ? 'sine' : 'triangle';
    tone.frequency.setValueAtTime(pitch, start);
    tone.frequency.exponentialRampToValueAtTime(pitch * (kind === 'fish' ? .78 : 1.09), start + .10);
    volume.gain.setValueAtTime(.001, start);
    volume.gain.linearRampToValueAtTime(.14, start + .014);
    volume.gain.exponentialRampToValueAtTime(.001, start + .14);
    tone.connect(volume).connect(catchAudio.destination);
    tone.start(start);
    tone.stop(start + .15);
  }
}
