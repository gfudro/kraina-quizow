// Fabuła: Sowa Mądrala i zwierzątka zamknięte przez czarodzieja Zamieszaja.
// Każdy rozdział = 1 zwierzątko w klatce, do otwarcia potrzeba 4 kluczy (po jednym z każdej krainy).
window.STORY = (function () {
  // [emoji, mianownik, biernik ("uratuj kogo?"), żeńska?]
  const FRIENDS = [
    ['🐰', 'Królik Kicek', 'Królika Kicka', 0],
    ['🐿️', 'Wiewiórka Ruda', 'Wiewiórkę Rudą', 1],
    ['🦔', 'Jeż Kolczaś', 'Jeża Kolczasia', 0],
    ['🐼', 'Panda Pola', 'Pandę Polę', 1],
    ['🐢', 'Żółwik Tadek', 'Żółwika Tadka', 0],
    ['🦒', 'Żyrafa Zuzia', 'Żyrafę Zuzię', 1],
    ['🐧', 'Pingwin Pik', 'Pingwina Pika', 0],
    ['🐨', 'Koala Kala', 'Koalę Kalę', 1],
    ['🐘', 'Słonik Trąbek', 'Słonika Trąbka', 0],
    ['🦦', 'Wydra Wanda', 'Wydrę Wandę', 1],
    ['🐻', 'Miś Bruno', 'Misia Bruno', 0],
    ['🦓', 'Zebra Zula', 'Zebrę Zulę', 1],
    ['🐹', 'Chomik Chrupek', 'Chomika Chrupka', 0],
    ['🦩', 'Flaming Fifi', 'Flaminga Fifi', 0],
    ['🦘', 'Kangur Skoczek', 'Kangura Skoczka', 0],
    ['🐊', 'Krokodyl Kroko', 'Krokodyla Kroko', 0],
  ];
  // Miejsca, gdzie uratowani przyjaciele bawią się w krainie
  const SPOTS = [
    { l: 12, b: 13 }, { l: 40, b: 15 }, { l: 69, b: 5 }, { l: 84, b: 15 }, { l: 25, b: 9 }, { l: 55, b: 13 },
    { l: 8, b: 20 }, { l: 93, b: 3 }, { l: 46, b: 9 }, { l: 31, b: 17 }, { l: 63, b: 18 }, { l: 77, b: 9 },
    { l: 18, b: 3 }, { l: 51, b: 2 }, { l: 87, b: 21 }, { l: 3, b: 15 },
  ];
  const friend = (chapter) => FRIENDS[(chapter - 1) % FRIENDS.length];
  const pl = (n, one, few, many) => (n === 1 ? one : (n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14)) ? few : many);
  return { FRIENDS, SPOTS, friend, pl };
})();
