export const PARTS = {
  eyes: [
    { id:'eyes-hitomi', label:'線と瞳', affinity:'free', kind:'hitomi' },
    { id:'eyes-hitomi-large', label:'線と大きな瞳', affinity:'free', kind:'hitomi-large' },
    { id:'eyes-hitoe', label:'一重', affinity:'naruko', kind:'hitoe' },
    { id:'eyes-futae', label:'二重', affinity:'togatta', kind:'futae' },
    { id:'eyes-kirenaga', label:'切れ長', affinity:'yajiro', kind:'kirenaga' },
    { id:'eyes-maru', label:'丸目', affinity:'free', kind:'maru' },
    { id:'eyes-fushi', label:'伏し目', affinity:'naruko', kind:'fushi' },
    { id:'eyes-smile', label:'笑い目', affinity:'free', kind:'smile' },
    { id:'eyes-straight', label:'横一文字', affinity:'free', kind:'straight' },
    { id:'eyes-shojo-double', label:'少女漫画・ダブル', affinity:'free', kind:'shojo-double' },
    { id:'eyes-shojo-tear', label:'少女漫画・うるうる', affinity:'free', kind:'shojo-tear' },
  ],
  nose: [
    { id:'nose-u', label:'U字鼻＋小口', affinity:'free', kind:'u' },
    { id:'nose-ware', label:'割れ鼻＋小口', affinity:'naruko', kind:'ware' },
    { id:'nose-dot', label:'点鼻', affinity:'togatta', kind:'dot' },
    { id:'nose-he', label:'への字', affinity:'yajiro', kind:'he' },
    { id:'nose-ochobo', label:'おちょぼ口', affinity:'free', kind:'ochobo' },
    { id:'nose-u-epsilon', label:'U字鼻＋ε口', affinity:'free', kind:'u-epsilon' },
  ],
  hair: [
    { id:'hair-naruko', label:'前髪と鬢（びん）', affinity:'naruko', kind:'naruko' },
    { id:'hair-togatta', label:'放射状手絡', affinity:'togatta', kind:'togatta' },
    { id:'hair-yajiro', label:'ベレー帽風', affinity:'yajiro', kind:'yajiro' },
    { id:'hair-none', label:'なし', affinity:'free', kind:'none' },
    { id:'hair-butterfly', label:'蝶々', affinity:'free', kind:'butterfly' },
  ],
  body: [
    { id:'body-kiku', label:'菊', affinity:'naruko', kind:'kiku' },
    { id:'body-ume', label:'梅', affinity:'togatta', kind:'ume' },
    { id:'body-sakura', label:'桜', affinity:'free', kind:'sakura' },
    { id:'body-kaede', label:'楓', affinity:'yajiro', kind:'kaede' },
    { id:'body-kasanekiku', label:'重ね菊', affinity:'naruko', kind:'kasanekiku' },
    { id:'body-none', label:'なし', affinity:'free', kind:'none' },
  ],
};

export const TAB_LABELS = {
  eyes: '目',
  nose: '鼻と口',
  hair: '髪・飾り',
  body: '胴模様',
};

export function getPart(category, id) {
  return PARTS[category].find(p => p.id === id) || PARTS[category][0];
}

export function getStyleDefaultPart(category, styleId) {
  return PARTS[category].find(p => p.affinity === styleId) || PARTS[category][0];
}
