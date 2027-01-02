const LEVEL_1 = {
  spawn: { x: 50, y: 300 },
  platforms: [
    // Tlo (sa jednom rupom u sredini)
    { x: 0, y: 400, w: 320, h: 50 },
    { x: 420, y: 400, w: 380, h: 50 },
    // Lebdeće platforme
    { x: 150, y: 310, w: 120, h: 20 },
    { x: 330, y: 240, w: 120, h: 20 },
    { x: 520, y: 180, w: 140, h: 20 }
  ],
  coins: [
    { x: 180, y: 270, r: 10, collected: false },
    { x: 220, y: 270, r: 10, collected: false },
    { x: 370, y: 200, r: 10, collected: false },
    { x: 410, y: 200, r: 10, collected: false },
    { x: 580, y: 140, r: 10, collected: false }
  ],
  enemies: [
    { x: 460, y: 370, w: 30, h: 30, vx: 2, minX: 430, maxX: 650, alive: true }
  ],
  goal: { x: 730, y: 310, w: 20, h: 90 } // Zastavica za kraj nivoa
};
