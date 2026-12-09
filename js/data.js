/* ==========================================================================
   PEACH PAW SPA — GAME DATA & CATALOGS
   ========================================================================== */

window.GAME_DATA = {
  RARITY_META: {
    common:   { label: 'Thường',   className: 'rarity-common',   tipBonus: 1.0,  fameBonus: 1.0 },
    uncommon: { label: 'Khá hiếm', className: 'rarity-uncommon', tipBonus: 1.15, fameBonus: 1.15 },
    rare:     { label: 'Hiếm',     className: 'rarity-rare',     tipBonus: 1.35, fameBonus: 1.35 },
    epic:     { label: 'Sử thi',   className: 'rarity-epic',     tipBonus: 1.65, fameBonus: 1.65 },
    mythic:   { label: 'Bí ẩn ???',className: 'rarity-mythic',   tipBonus: 2.1,  fameBonus: 2.2 }
  },

  PETS: [
    { id: 'corgi',     name: 'Corgi Mông Tròn',   species: 'dog', rarity: 'common',   size: 'M', fur: '#e8a86b', accent: '#fff7ee', ear: '#c87e42', patience: 92, unlockDay: 1 },
    { id: 'calico',    name: 'Mèo Tam Thể',       species: 'cat', rarity: 'common',   size: 'S', fur: '#fffaf4', accent: '#e79557', ear: '#4c3e3a', patience: 88, unlockDay: 1 },
    { id: 'poodle',    name: 'Poodle Kem Bông',   species: 'dog', rarity: 'common',   size: 'S', fur: '#f3d9c0', accent: '#fff6ec', ear: '#d9b08c', patience: 90, unlockDay: 1 },
    { id: 'shiba',     name: 'Shiba Cười Tươi',   species: 'dog', rarity: 'uncommon', size: 'M', fur: '#df8d4d', accent: '#fff6ea', ear: '#bd6d33', patience: 84, unlockDay: 1 },
    { id: 'scottish',  name: 'Mèo Tai Cụp Xám',   species: 'cat', rarity: 'uncommon', size: 'S', fur: '#b8bec7', accent: '#eef1f5', ear: '#8e96a3', patience: 86, unlockDay: 2 },
    { id: 'pom',       name: 'Phốc Sóc Bông Gòn', species: 'dog', rarity: 'uncommon', size: 'S', fur: '#f7c986', accent: '#fff9ef', ear: '#d99c52', patience: 82, unlockDay: 2 },
    { id: 'ragdoll',   name: 'Mèo Ragdoll Mắt Xanh', species: 'cat', rarity: 'rare',  size: 'M', fur: '#f7f2ec', accent: '#8e7c72', ear: '#76655c', patience: 80, unlockDay: 3 },
    { id: 'golden',    name: 'Golden Ngoan Hiền', species: 'dog', rarity: 'rare',     size: 'L', fur: '#e6b86a', accent: '#faebd0', ear: '#c99645', patience: 95, unlockDay: 3 },
    { id: 'samoyed',   name: 'Samoyed Đám Mây',   species: 'dog', rarity: 'epic',     size: 'L', fur: '#ffffff', accent: '#f0ece8', ear: '#f2ded8', patience: 88, unlockDay: 5 },
    { id: 'alaskan',   name: 'Alaskan Tuyết Xám', species: 'dog', rarity: 'epic',     size: 'L', fur: '#848d9b', accent: '#f9fafc', ear: '#5d6673', patience: 86, unlockDay: 6 },
    { id: 'fennec',    name: 'Cáo Fennec Tai To', species: 'fox', rarity: 'mythic',   size: 'S', fur: '#f4cfa6', accent: '#fff8ee', ear: '#e59a7d', patience: 78, unlockDay: 7 },
    { id: 'cloudcat',  name: 'Mèo Mây Ánh Đào',   species: 'cat', rarity: 'mythic',   size: 'S', fur: '#ffd8de', accent: '#fff5f7', ear: '#f09db0', patience: 80, unlockDay: 8 }
  ],

  PET_NICKNAMES: [
    'Mochi', 'Bông', 'Đậu Đỏ', 'Kem', 'Sữa', 'Cà Phê', 'Bơ', 'Mì Tôm',
    'Na', 'Bánh Mì', 'Pudding', 'Gạo', 'Táo', 'Cam', 'Mây', 'Chíp', 'Nấm', 'Lúa'
  ],

  OWNER_NAMES: [
    'Linh', 'Minh', 'Hân', 'Khánh', 'Thảo', 'Nam', 'Vy', 'Quân',
    'Nhi', 'Đức', 'Trang', 'Bảo', 'Ngọc', 'Huy', 'An', 'Tú'
  ],

  SUPPLIES: [
    // Shampoos
    { id: 'shampoo_oat',      cat: 'shampoo',    name: 'Sữa tắm Yến mạch',   icon: '🧴', cost: 12000, price: 20000, unlocked: true,  desc: 'Dịu nhẹ cho mọi loại da' },
    { id: 'shampoo_peach',    cat: 'shampoo',    name: 'Sữa tắm Hoa đào',    icon: '🍑', cost: 18000, price: 32000, unlocked: false, desc: 'Mềm mượt và thơm ngọt nhẹ' },
    { id: 'shampoo_herbal',   cat: 'shampoo',    name: 'Sữa tắm Thảo mộc',   icon: '🌿', cost: 24000, price: 42000, unlocked: false, desc: 'Dưỡng lông dày & khử mùi tốt' },
    // Scents
    { id: 'scent_lavender',   cat: 'scent',      name: 'Tinh dầu Oải hương', icon: '🪻', cost: 15000, price: 28000, unlocked: true,  desc: 'Giúp bé thư giãn, dễ chịu' },
    { id: 'scent_chamomile',  cat: 'scent',      name: 'Xịt thơm Hoa cúc',   icon: '🌼', cost: 22000, price: 40000, unlocked: false, desc: 'Hương thanh mát kéo dài' },
    // Accessories
    { id: 'acc_ribbon',       cat: 'accessory',  name: 'Nơ lụa hồng đào',    icon: '🎀', cost: 14000, price: 25000, unlocked: true,  desc: 'Điệu đà xinh xắn' },
    { id: 'acc_scarf',        cat: 'accessory',  name: 'Khăn choàng cổ',     icon: '🧣', cost: 20000, price: 36000, unlocked: false, desc: 'Ấm áp, phong cách' },
    { id: 'acc_glasses',      cat: 'accessory',  name: 'Kính râm tí hon',    icon: '🕶️', cost: 26000, price: 48000, unlocked: false, desc: 'Sành điệu cực ngầu' },
    { id: 'acc_crown',        cat: 'accessory',  name: 'Vương miện mini',    icon: '👑', cost: 35000, price: 65000, unlocked: false, desc: 'Dành cho các bé hoàng gia' },
    // Consumables
    { id: 'towel',            cat: 'consumable', name: 'Khăn bông mềm',      icon: '🧺', cost: 6000,  price: 0,     unlocked: true,  desc: 'Dùng 1 khăn cho mỗi khách' }
  ],

  UPGRADES: [
    // Unlock Supplies
    { id: 'u_shampoo_peach',  tab: 'shampoo',   name: 'Mở Sữa tắm Hoa đào',    cost: 160000, desc: 'Thêm lựa chọn sữa tắm cao cấp, tăng giá trị đơn hàng.', unlockSupply: 'shampoo_peach' },
    { id: 'u_shampoo_herbal', tab: 'shampoo',   name: 'Mở Sữa tắm Thảo mộc',   cost: 280000, desc: 'Chuyên dụng cho bé lông dày, cộng thêm tip.', unlockSupply: 'shampoo_herbal' },
    { id: 'u_scent_cam',      tab: 'scent',     name: 'Mở Xịt thơm Hoa cúc',   cost: 220000, desc: 'Thêm dịch vụ xịt thơm cao cấp cuối buổi.', unlockSupply: 'scent_chamomile' },
    { id: 'u_acc_scarf',      tab: 'accessory', name: 'Mở Khăn choàng cổ',     cost: 180000, desc: 'Phụ kiện được khách cực thích.', unlockSupply: 'acc_scarf' },
    { id: 'u_acc_glasses',    tab: 'accessory', name: 'Mở Kính râm tí hon',    cost: 290000, desc: 'Phụ kiện siêu ngầu tăng thêm tip.', unlockSupply: 'acc_glasses' },
    { id: 'u_acc_crown',      tab: 'accessory', name: 'Mở Vương miện mini',    cost: 450000, desc: 'Phụ kiện sang chảnh cho khách VIP.', unlockSupply: 'acc_crown' },

    // Equipment
    { id: 'eq_shower',  tab: 'equipment', name: 'Vòi sen tạo bọt êm',    cost: 250000, desc: 'Mở rộng vùng xanh lá khi xả nước (+30% dễ căn).', effect: 'rinseEasy' },
    { id: 'eq_dryer',   tab: 'equipment', name: 'Máy sấy ion mát',       cost: 320000, desc: 'Sấy nhanh hơn 35% và ít bị tăng nhiệt hơn.', effect: 'dryerFast' },
    { id: 'eq_scissors',tab: 'equipment', name: 'Bộ kéo Nhật bén ngọt',  cost: 360000, desc: 'Vùng xanh cắt tỉa & cắt móng rộng hơn +25%.', effect: 'trimEasy' },
    { id: 'eq_table',   tab: 'equipment', name: 'Bàn spa chống trượt',   cost: 420000, desc: 'Tất cả các bé có thêm +15 giây kiên nhẫn.', effect: 'extraPatience' },

    // Decor
    { id: 'dec_plant',  tab: 'decor',     name: 'Chậu cây Monstera',     cost: 140000, desc: 'Tăng +10% tiền tip từ khách hàng.', decorIcon: '🪴', pos: 'left:18px;bottom:86px' },
    { id: 'dec_diffuser',tab: 'decor',    name: 'Đèn xông tinh dầu',     cost: 210000, desc: 'Các bé thư giãn hơn (+8s kiên nhẫn).', decorIcon: '🕯️', pos: 'right:22px;top:76px' },
    { id: 'dec_frame',  tab: 'decor',     name: 'Khung ảnh thú cưng',    cost: 280000, desc: 'Tăng tỉ lệ gặp bé Hiếm & Sử thi.', decorIcon: '🖼️', pos: 'left:118px;top:28px' },

    // Themes
    { id: 'th_peach',   tab: 'themes',    name: 'Hồng Đào Tối Giản',     cost: 0,      desc: 'Bảng màu mặc định nhẹ nhàng hiện đại.', themeId: 'peach-minimal' },
    { id: 'th_matcha',  tab: 'themes',    name: 'Matcha & Kem Bơ',       cost: 150000, desc: 'Xanh matcha dịu mắt kết hợp kem ấm.', themeId: 'matcha-cream' },
    { id: 'th_lavender',tab: 'themes',    name: 'Lavender & Bầu Trời',   cost: 200000, desc: 'Tím oải hương pastel thanh lịch.', themeId: 'lavender-sky' },
    { id: 'th_honey',   tab: 'themes',    name: 'Cà Phê Mật Ong',        cost: 250000, desc: 'Tông vàng mật ong ấm áp như tiệm bánh.', themeId: 'honey-cafe' },

    // Staff
    { id: 'st_helper1', tab: 'staff',     name: 'Phụ việc Mèo Con (Lv.1)', cost: 350000, desc: 'Tự động chăm 1 khách đang chờ mỗi 38 giây.', staffLevel: 1 },
    { id: 'st_helper2', tab: 'staff',     name: 'Kỹ thuật viên (Lv.2)',    cost: 680000, desc: 'Tốc độ chăm khách tự động nhanh hơn (26 giây) và đạt 5★.', staffLevel: 2 },

    // Campaign
    { id: 'camp_social',tab: 'campaign',  name: 'Quảng cáo Reels/TikTok',  cost: 120000, desc: 'Tăng +2 khách và tăng tỉ lệ gặp bé Hiếm hôm nay (1 ngày).', daily: true }
  ],

  DAILY_EVENTS: [
    { id: 'sunny',   icon: '☀️', title: 'Ngày Nắng Đẹp',      desc: 'Trời quang đãng, khách đến đều đặn và rất vui vẻ (+10% tip).', customerMod: 0, tipMod: 1.1 },
    { id: 'rainy',   icon: '🌧️', title: 'Mưa Nhẹ Đầu Ngày',   desc: 'Khách ít hơn chút nhưng các bé đều cần tắm nước ấm (+15% giá dịch vụ).', customerMod: -1, tipMod: 1.15 },
    { id: 'weekend', icon: '🎉', title: 'Cuối Tuần Rộn Ràng', desc: 'Lượng khách tăng thêm +2 bé, cơ hội kiếm doanh thu lớn!', customerMod: 2, tipMod: 1.05 },
    { id: 'bloom',   icon: '🌸', title: 'Lễ Hội Hoa Đào',     desc: 'Nhiều khách muốn thêm tinh dầu và phụ kiện, +20% danh tiếng!', customerMod: 1, tipMod: 1.2 },
    { id: 'vipday',  icon: '👑', title: 'Ngày Hội Thú Cưng',  desc: 'Tỉ lệ xuất hiện bé Hiếm và khách VIP tăng mạnh!', customerMod: 1, tipMod: 1.15, rareBoost: true }
  ],

  FAME_TIERS: [
    { fame: 0,    title: 'Tiệm Mới Khai Trương',   perk: 'Bắt đầu hành trình chăm sóc thú cưng' },
    { fame: 350,  title: 'Tiệm Quen Khu Phố',      perk: '+1 khách dự báo mỗi ngày' },
    { fame: 500,  title: 'Tiệm Hot Mạng Xã Hội',   perk: 'Mở khóa khách VIP & +10% tip' },
    { fame: 750,  title: 'Spa Thú Cưng 5 Sao',     perk: 'Tỉ lệ gặp bé Sử thi & Bí ẩn tăng cao' },
    { fame: 1100, title: 'Huyền Thoại Thương Pet Spa',  perk: 'Danh hiệu cao quý nhất giới chủ tiệm!' }
  ],

  NPC_SHOPS: [
    { name: 'Tiệm Bông Xù',        avatar: '🐶', fame: 420,  money: 780000,  day: 4 },
    { name: 'Mèo Mướp Spa',        avatar: '🐱', fame: 560,  money: 1250000, day: 7 },
    { name: 'Paws & Bubbles',      avatar: '🫧', fame: 710,  money: 1850000, day: 11 },
    { name: 'Tiệm Kem Chó Mèo',    avatar: '🦊', fame: 890,  money: 2600000, day: 16 },
    { name: 'Royal Grooming Club', avatar: '👑', fame: 1180, money: 4100000, day: 24 }
  ],

  AVATARS: ['🐾', '🐶', '🐱', '🦊', '🐰', '🧸', '🌸', '🍑', '✨', '👑'],

  TUTORIAL_SLIDES: [
    {
      icon: '🛁',
      title: 'Chào mừng đến với Thương Pet Spa!',
      text: 'Mỗi ngày bạn sẽ chuẩn bị kho vật tư, mở cửa đón các bé thú cưng đáng yêu và chăm sóc theo đúng phiếu yêu cầu.',
      tips: [
        '📋 Đọc kỹ phiếu: Chú ý nhiệt độ nước (ấm/mát) và loại sữa tắm khách chọn.',
        '🧺 Luôn dự trữ đủ Khăn bông & Sữa tắm trước khi mở cửa.'
      ]
    },
    {
      icon: '🫧',
      title: 'Mini-game chạm & kéo siêu mượt',
      text: 'Mỗi bước chăm sóc là một mini-game nhẹ nhàng, dễ chơi trên cả máy tính lẫn điện thoại.',
      tips: [
        '🧼 Chà bọt / Gỡ rối: Kéo qua lại trên vùng thao tác.',
        '🚿 Xả nước: Nhấn giữ và thả tay đúng vùng xanh lá.',
        '💨 Sấy khô: Nhả tay khi thanh nhiệt gần vạch đỏ.'
      ]
    },
    {
      icon: '✂️',
      title: 'Cắt tỉa chuẩn nhịp & Phụ kiện',
      text: 'Với bước Cắt tỉa hoặc Cắt móng, hãy bấm nút (hoặc phím Space) khi kim chạy vào vùng xanh lá.',
      tips: [
        '🎀 Chọn đúng tinh dầu & phụ kiện ở cột bên phải.',
        '💛 Chạm vào bé trên bàn để vuốt ve hồi +4 giây kiên nhẫn!'
      ]
    },
    {
      icon: '🏆',
      title: 'Nâng cấp tiệm & Đua Top BXH',
      text: 'Dùng lợi nhuận để mở khóa trang bị xịn, thuê nhân viên phụ việc, đổi theme giao diện và sưu tầm đủ 12 giống thú cưng!',
      tips: [
        '📖 Sổ tay lưu lại tất cả 5 bậc hiếm (từ Thường đến Bí ẩn ???).',
        '💬 Phản hồi đánh giá thấp để hồi phục Danh Tiếng.'
      ]
    }
  ]
};
