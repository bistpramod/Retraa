import bcrypt from 'bcryptjs'

// Title, category, condition, price (NPR), artwork, seller, description
const catalogue = [
  [
    'PS5 DualSense Controller',
    6,
    'Like New',
    6500,
    'dualsense.webp',
    3,
    'White DualSense with USB-C cable. Both sticks centre properly and the adaptive triggers work. Used for a month on my PS5.',
  ],
  [
    'Nintendo Switch V2',
    5,
    'Good',
    28500,
    'switch.webp',
    4,
    'Neon red and blue Joy-Cons, TV dock, charger and HDMI cable included. A few marks on the back, with a protector on the screen since day one.',
  ],
  [
    'Red Dead Redemption 2',
    2,
    'Like New',
    2400,
    'red-dead.svg',
    5,
    'PS4 physical edition with both data and play discs, fold-out map and original blue case. Finished the story once. Also playable on PS5 with a disc drive.',
  ],
  [
    'Xbox Series S 512GB',
    5,
    'Like New',
    32500,
    'xbox.webp',
    6,
    'All-digital white console with one matching wireless controller, power cord and HDMI cable. Factory reset and ready for your own account.',
  ],
  [
    'Game Boy Advance',
    7,
    'Good',
    8900,
    'advance.webp',
    3,
    'Indigo handheld with original shell, battery cover and speaker. Screen has light marks near the edge. Takes two AA batteries. No cartridges included.',
  ],
  [
    'PlayStation 5 Disc Edition',
    5,
    'Good',
    63500,
    'ps5.webp',
    5,
    'Original 825 GB model with disc drive, one controller, HDMI and power cables. Quiet fan and tested with both PS4 and PS5 discs.',
  ],
  [
    'Forza Horizon 5',
    3,
    'Like New',
    3500,
    'forza.svg',
    6,
    'Xbox One and Series X physical copy in its green case. Clean disc, standard edition. Requires a console with an optical drive.',
  ],
  [
    'Nintendo Switch Lite',
    5,
    'Like New',
    17800,
    'lite.webp',
    7,
    'Turquoise handheld with original charger and a black travel case. Screen is scratch free and all buttons have been tested.',
  ],
  [
    'Grand Theft Auto V',
    2,
    'Good',
    1700,
    'gta.svg',
    3,
    'Standard PS4 disc with Los Santos paper map. The plastic case has shelf wear, disc installs without errors. No online bonuses.',
  ],
  [
    'Xbox Wireless Controller',
    6,
    'Good',
    5100,
    'pad.webp',
    7,
    'Shock Blue controller for Xbox Series and Windows. Includes battery cover. Slight wear on the left stick grip. Bluetooth pairing works.',
  ],
  [
    'The Witcher 3: Wild Hunt',
    1,
    'Good',
    2100,
    'witcher.svg',
    4,
    'Boxed PC DVD set with the printed world map, soundtrack disc and booklet. Discs are clean, with a small dent on the cardboard sleeve.',
  ],
  [
    'Minecraft – Nintendo Switch',
    4,
    'Brand New',
    4200,
    'minecraft.svg',
    6,
    'Sealed physical Switch cartridge, English packaging. A duplicate birthday gift. Works on both the standard Switch and Switch Lite.',
  ],
  [
    'Nintendo Game Boy DMG-01',
    7,
    'Fair',
    7500,
    'gameboy.webp',
    5,
    'Original grey handheld from my collection. Sound and controls work. Small scuffs on the screen lens and some yellowing around the battery cover.',
  ],
  [
    'Halo Infinite',
    3,
    'Good',
    1900,
    'halo.svg',
    4,
    'Xbox disc for Series X or Xbox One in the original case. Campaign tested. Internet connection needed to install the latest game data.',
  ],
  [
    'PlayStation 4 Slim 1TB',
    5,
    'Good',
    26500,
    'ps4.webp',
    3,
    'Glacier White PS4 Slim bundled with one matching DualShock 4 and cables. Freshly reset. No games or accounts included.',
  ],
  [
    'God of War Ragnarök',
    2,
    'Like New',
    3600,
    'ragnarok.svg',
    7,
    'PS5 launch edition disc with original case. Completed once, kept in a closed cabinet. Any bonus content has been redeemed.',
  ],
  [
    'Arcade Cabinet Miniature',
    8,
    'Brand New',
    1850,
    'arcade.svg',
    4,
    'Hand-painted 14 cm miniature arcade cabinet for a shelf or desk. Wooden body with tiny red joystick and printed screen. Display model only.',
  ],
  [
    'Nintendo Switch Pro Controller',
    6,
    'Good',
    4900,
    'pro.webp',
    5,
    'Original black Pro Controller. Comes with a USB cable and a hard pouch. Motion controls, rumble and NFC tested.',
  ],
  [
    'Age of Empires II',
    1,
    'Good',
    1250,
    'empires.svg',
    7,
    'Classic PC CD-ROM release of The Age of Kings, complete with paper manual. Intended for an older Windows PC with an optical drive.',
  ],
  [
    'Sony PSP 1000',
    7,
    'Good',
    8400,
    'psp.webp',
    6,
    'Piano Black PSP with working UMD drive and charger. Includes a 2 GB Memory Stick. A few scratches on the shiny back panel.',
  ],
  [
    'Mario Kart 8 Deluxe',
    4,
    'Like New',
    4950,
    'kart.svg',
    3,
    'Switch game card and case, purchased last year. Tested in handheld and docked mode. No expansion pass included.',
  ],
  [
    'Metal D20 Display Dice',
    8,
    'Like New',
    1450,
    'dice.svg',
    7,
    'Oversized purple twenty-sided die in a velvet pouch. A hefty metal desk collectible for tabletop and RPG fans.',
  ],
  [
    'FIFA 23',
    3,
    'Good',
    1650,
    'fifa.svg',
    5,
    'Xbox One physical football game in its retail case. Used for local matches with friends. Minor scratches on the plastic cover.',
  ],
  [
    'RollerCoaster Tycoon 2',
    1,
    'Fair',
    850,
    'tycoon.svg',
    6,
    'Classic PC game CD with jewel case and printed insert. Case has a small crack near the hinge but the disc reads well.',
  ],
  [
    'Pixel Heart Desk Lamp',
    8,
    'Brand New',
    2200,
    'heart.svg',
    3,
    'Red pixel heart light with black base and USB cable. A soft glow for your gaming desk. Unopened spare unit.',
  ],
  [
    'The Legend of Zelda: Breath of the Wild',
    4,
    'Like New',
    4300,
    'zelda.svg',
    4,
    'English language Switch cartridge with retail box. Label is intact and the case closes properly. No DLC included.',
  ],
  [
    'Nintendo GameCube Set',
    7,
    'Good',
    15400,
    'cube.webp',
    5,
    'Indigo console with one matching controller, AV lead and power supply. Tested with US discs. Requires a step-down transformer for the US power adapter.',
  ],
  [
    'The Last of Us Part II',
    2,
    'Good',
    2200,
    'last.svg',
    4,
    'Two-disc PS4 set. Both discs in good condition, original case has a small sticker mark.',
  ],
  [
    'Xbox Controller – Carbon Black',
    6,
    'Like New',
    5800,
    'carbon.webp',
    3,
    'Original Xbox Series controller, used as a spare for local multiplayer. No visible marks and all buttons tested.',
  ],
  [
    'Tekken 7',
    2,
    'Good',
    1600,
    'tekken.svg',
    6,
    'PS4 standard edition in a replacement case. Disc tested in two consoles. Perfect for local tournaments.',
  ],
  [
    'Nintendo Joy-Con Pair',
    6,
    'Good',
    5900,
    'joycon.webp',
    3,
    'Left and right grey Joy-Cons with wrist straps. Both charge on the Switch and connect wirelessly.',
  ],
]

export function seed(db) {
  const members = [
    ['Aarya Shrestha', 'admin', 'Admin123!'],
    ['Nisha Karki', 'buyer', 'Buyer123!'],
    ['Aayush Bista', 'seller', 'Seller123!'],
    ['Kritika Thapa', 'kritika_plays', 'Seller123!'],
    ['Sagar Rai', 'sagar8bit', 'Seller123!'],
    ['Riya Joshi', 'riya_j', 'Seller123!'],
    ['Nabin Gurung', 'nabin_arcade', 'Seller123!'],
  ]
  const addMember = db.prepare(
    'INSERT INTO users(full_name,username,email,password_hash,role) VALUES(?,?,?,?,?)'
  )
  for (const [name, handle, password] of members) {
    addMember.run(
      name,
      handle,
      handle + '@retraa.com',
      bcrypt.hashSync(password, 10),
      handle === 'admin' ? 'admin' : 'user'
    )
  }
  const insert = db.prepare(`INSERT INTO products
    (title,category_id,condition,price,image,seller_id,description,approval,featured,created_at)
    VALUES(?,?,?,?,?,?,?,'approved',?,datetime('now',?))`)
  catalogue.forEach(([title, category, condition, price, image, seller, description], i) => {
    const age = i < 4 ? 48 + i : i < 27 ? (i - 3) * 2 : 360
    insert.run(
      title,
      category,
      condition,
      price,
      '/images/catalogue/' + image,
      seller,
      description,
      Number(i < 4),
      '-' + age + ' hours'
    )
  })
  const samples = [
    [28, 'Delivered', '-10 days'],
    [29, 'Shipped', '-3 days'],
    [30, 'Processing', '-1 day'],
    [31, 'Order Placed', '-2 hours'],
  ]
  for (const [id, stage, date] of samples) {
    const item = db.prepare('SELECT * FROM products WHERE id=?').get(id)
    const pending = stage === 'Order Placed'
    const order = db
      .prepare(
        `INSERT INTO orders(buyer_id,full_name,phone,address,city,total,delivery_status,created_at)
      VALUES(2,'Nisha Karki','9800000000','Demo Road 12','Pokhara',?,?,datetime('now',?))`
      )
      .run(item.price, stage, date)
    db.prepare(
      `INSERT INTO order_items(order_id,product_id,seller_id,title,image,price,created_at)
      VALUES(?,?,?,?,?,?,datetime('now',?))`
    ).run(order.lastInsertRowid, id, item.seller_id, item.title, item.image, item.price, date)
    db.prepare(
      `INSERT INTO payments(order_id,method,reference,status,reviewed_by,created_at)
      VALUES(?,'Demo QR',?,?,?,datetime('now',?))`
    ).run(
      order.lastInsertRowid,
      'DEMO-100' + id,
      pending ? 'Pending Verification' : 'Verified',
      pending ? null : 1,
      date
    )
    db.prepare('UPDATE products SET status=? WHERE id=?').run(pending ? 'reserved' : 'sold', id)
  }
}
