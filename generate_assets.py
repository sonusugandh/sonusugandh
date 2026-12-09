import html
import os
import xml.etree.ElementTree as ET

os.makedirs("assets/images/products", exist_ok=True)
os.makedirs("assets/images/hero", exist_ok=True)
os.makedirs("assets/images/categories", exist_ok=True)

def create_product_svg(path, title_hi, title_en, subtitle, bg_color1, bg_color2, accent_color, motif_type, badge_text):
    t_hi = html.escape(title_hi, quote=False)
    t_en = html.escape(title_en, quote=False)
    sub = html.escape(subtitle, quote=False)
    badge = html.escape(badge_text.upper(), quote=False)

    svg = f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 600" width="100%" height="100%">
  <defs>
    <linearGradient id="bg" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="{bg_color1}"/>
      <stop offset="50%" stop-color="{bg_color2}"/>
      <stop offset="100%" stop-color="#120204"/>
    </linearGradient>
    <linearGradient id="gold" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#fdf6ba"/>
      <stop offset="30%" stop-color="#d4af37"/>
      <stop offset="70%" stop-color="#aa771c"/>
      <stop offset="100%" stop-color="#fcf6ba"/>
    </linearGradient>
    <filter id="glow" x="-20%" y="-20%" width="140%" height="140%">
      <feGaussianBlur stdDeviation="8" result="blur"/>
      <feComposite in="SourceGraphic" in2="blur" operator="over"/>
    </filter>
  </defs>

  <!-- Background Card -->
  <rect width="600" height="600" fill="url(#bg)"/>
  
  <!-- Outer Gold Luxury Border -->
  <rect x="25" y="25" width="550" height="550" rx="16" fill="none" stroke="url(#gold)" stroke-width="2.5" opacity="0.85"/>
  <rect x="35" y="35" width="530" height="530" rx="12" fill="none" stroke="url(#gold)" stroke-width="1" stroke-dasharray="6,4" opacity="0.6"/>

  <!-- Corner Indian Temple Ornaments -->
  <path d="M 45 65 Q 65 65 65 45" fill="none" stroke="url(#gold)" stroke-width="2"/>
  <path d="M 555 65 Q 535 65 535 45" fill="none" stroke="url(#gold)" stroke-width="2"/>
  <path d="M 45 535 Q 65 535 65 555" fill="none" stroke="url(#gold)" stroke-width="2"/>
  <path d="M 555 535 Q 535 535 535 555" fill="none" stroke="url(#gold)" stroke-width="2"/>

  <!-- Lotus Logo Emblem at Top -->
  <g transform="translate(300, 95) scale(0.7)">
    <path d="M 0 -35 C 15 -15 25 15 0 35 C -25 15 -15 -15 0 -35 Z" fill="url(#gold)" filter="url(#glow)"/>
    <path d="M 0 30 C 25 20 45 -5 40 -30 C 30 0 10 20 0 30 Z" fill="url(#gold)"/>
    <path d="M 0 30 C -25 20 -45 -5 -40 -30 C -30 0 -10 20 0 30 Z" fill="url(#gold)"/>
    <path d="M 0 32 C 40 30 65 10 60 -15 C 45 12 20 25 0 32 Z" fill="url(#gold)" opacity="0.8"/>
    <path d="M 0 32 C -40 30 -65 10 -60 -15 C -45 12 -20 25 0 32 Z" fill="url(#gold)" opacity="0.8"/>
  </g>

  <!-- Brand Title Hindi -->
  <text x="300" y="155" font-family="'Cinzel', 'Playfair Display', serif" font-size="28" font-weight="bold" fill="url(#gold)" text-anchor="middle" letter-spacing="4">सोनू सुगंध</text>
  <text x="300" y="178" font-family="'Poppins', sans-serif" font-size="11" font-weight="600" fill="#eedca4" text-anchor="middle" letter-spacing="3">SONU SUGANDH • RAIPUR</text>

  <!-- Central Packaging Box Representation -->
  <g transform="translate(300, 310)">
    <!-- Box Shadow &amp; Outer -->
    <rect x="-140" y="-80" width="280" height="170" rx="10" fill="#200408" stroke="url(#gold)" stroke-width="2"/>
    <rect x="-130" y="-70" width="260" height="150" rx="8" fill="{bg_color1}" opacity="0.9"/>
    
    <!-- Box Header Accent Strip -->
    <rect x="-130" y="-70" width="260" height="35" rx="6" fill="url(#gold)"/>
    <text x="0" y="-47" font-family="'Poppins', sans-serif" font-size="12" font-weight="bold" fill="#250409" text-anchor="middle" letter-spacing="1.5">{badge}</text>

    <!-- Product Title inside Box -->
    <text x="0" y="-12" font-family="'Cinzel', serif" font-size="18" font-weight="bold" fill="#ffffff" text-anchor="middle">{t_hi}</text>
    <text x="0" y="14" font-family="'Poppins', sans-serif" font-size="13" font-weight="600" fill="url(#gold)" text-anchor="middle">{t_en}</text>
    <text x="0" y="34" font-family="'Poppins', sans-serif" font-size="10.5" fill="#f0dfcf" text-anchor="middle">{sub}</text>
    
    <!-- Purity Seal -->
    <circle cx="0" cy="56" r="14" fill="#250409" stroke="url(#gold)" stroke-width="1.5"/>
    <text x="0" y="60" font-family="'Poppins', sans-serif" font-size="8" font-weight="bold" fill="#ffdb78" text-anchor="middle">100%</text>
  </g>

  <!-- Two Burning Incense / Dhoop Sticks on Stand -->
  <g transform="translate(300, 440)">
    <!-- Brass Stand -->
    <ellipse cx="0" cy="60" rx="70" ry="12" fill="url(#gold)" filter="url(#glow)"/>
    <ellipse cx="0" cy="56" rx="50" ry="8" fill="#886012"/>
    
    <!-- Dhoop Stick 1 (Left tilt) -->
    <line x1="-12" y1="55" x2="-22" y2="-15" stroke="#4a2810" stroke-width="8" stroke-linecap="round"/>
    <line x1="-12" y1="55" x2="-22" y2="-15" stroke="#6b3a16" stroke-width="5" stroke-linecap="round"/>
    <!-- Glowing Ember Tip 1 -->
    <circle cx="-22" cy="-16" r="5" fill="#ff4500" filter="url(#glow)"/>
    <circle cx="-22" cy="-16" r="2.5" fill="#ffeb3b"/>

    <!-- Dhoop Stick 2 (Right tilt) -->
    <line x1="12" y1="55" x2="22" y2="-20" stroke="#4a2810" stroke-width="8" stroke-linecap="round"/>
    <line x1="12" y1="55" x2="22" y2="-20" stroke="#6b3a16" stroke-width="5" stroke-linecap="round"/>
    <!-- Glowing Ember Tip 2 -->
    <circle cx="22" cy="-21" r="5" fill="#ff4500" filter="url(#glow)"/>
    <circle cx="22" cy="-21" r="2.5" fill="#ffeb3b"/>

    <!-- Sacred Incense Smoke Swirls -->
    <path d="M -22 -20 Q -35 -50 -15 -80 T -30 -130 T 5 -170" fill="none" stroke="rgba(255,235,190,0.6)" stroke-width="3" stroke-linecap="round" filter="url(#glow)"/>
    <path d="M 22 -25 Q 35 -60 10 -90 T 25 -140 T -10 -180" fill="none" stroke="rgba(255,235,190,0.5)" stroke-width="2.5" stroke-linecap="round" filter="url(#glow)"/>
    <path d="M 0 -30 Q 15 -70 -10 -110 T 15 -160" fill="none" stroke="rgba(255,255,255,0.4)" stroke-width="2" stroke-linecap="round"/>
  </g>

  <!-- Bottom Trust Tag -->
  <text x="300" y="530" font-family="'Poppins', sans-serif" font-size="11" font-weight="600" fill="url(#gold)" text-anchor="middle" letter-spacing="2">TEMPLE GRADE • 100% CHARCOAL FREE • RAIPUR</text>
</svg>'''
    with open(path, "w", encoding="utf-8") as f:
        f.write(svg)
    ET.fromstring(svg)

# 12 Product Cards
products = [
    ("chandan-dhoop.svg", "श्री चन्दन धूप स्टिक", "Shri Chandan Luxury Dhoop", "Pure Mysore Sandalwood & Cow Ghee", "#3d0a11", "#5a111a", "#d4af37", "dhoop", "Bestseller"),
    ("guggal-loban.svg", "शुद्ध गुग्गल व लोबान", "Temple Guggal & Loban Dhoop", "Aura Cleansing & Negative Energy Shield", "#2a0409", "#430910", "#e67e22", "dhoop", "Temple Grade"),
    ("kesari-mogra.svg", "राजवाड़ी केसरी मोगरा", "Rajwadi Kesari Mogra Dhoop", "Fresh Jasmine Petals & Saffron Notes", "#4a121c", "#6e1d2b", "#f39c12", "dhoop", "Flora Special"),
    ("vedic-rose.svg", "वैदिक गुलाब अगरबत्ती", "Vedic Rose Royal Agarbatti", "Pure Damask Rose Petals & Oils", "#4c0a18", "#781429", "#e74c3c", "agarbatti", "Bestseller"),
    ("kasturi-oudh.svg", "कस्तूरी व रॉयल ऊद", "Kasturi & Royal Oudh Incense", "Mystic Oriental Woods & Deep Amber", "#23060a", "#380d12", "#9b59b6", "agarbatti", "Luxury Edition"),
    ("tulsi-neem.svg", "पवित्र तुलसी व नीम", "Pavitra Tulsi & Neem Incense", "Natural Air Purifier & Spiritual Shield", "#1c2b16", "#2d4423", "#27ae60", "agarbatti", "Herbal Care"),
    ("panchamrit-combo.svg", "पंचामृत 5-इन-1 कॉम्बो", "Panchamrit 5-in-1 Mega Combo", "Chandan + Guggal + Rose + Mogra + Oudh", "#38080f", "#520d18", "#d4af37", "combo", "Save 36%"),
    ("daily-puja-combo.svg", "दैनिक पूजा स्टार्टर किट", "Divine Daily Puja Starter Kit", "Dhoop Sticks + Hawan Cups + Brass Stand", "#35080e", "#56101c", "#e67e22", "combo", "Best Value"),
    ("meditation-trio.svg", "मेडिटेशन ट्रायो पैक", "Spiritual Meditation Trio Pack", "Bambooless Sandalwood, Loban & Lavender", "#200926", "#3e124a", "#8e44ad", "combo", "Meditation"),
    ("ganesha-hawan-box.svg", "श्री गणेश हवन धूप बॉक्स", "Shri Ganesha Festive Hawan Box", "108 Vedic Herbs & Desi Ghee Samagri", "#3d0a11", "#61121d", "#d4af37", "combo", "Festive Edition"),
    ("camphor-cones.svg", "भीमसेनी कपूर धूप कोन्स", "Bhimseni Pure Camphor Cones", "100% Edible Kapoor Positive Aura", "#15242b", "#223843", "#3498db", "cones", "Pure Kapoor"),
    ("sambrani-cups.svg", "रायपुर रॉयल समब्रानी कप", "Raipur Royal Sambrani Cups", "Bastar & Raipur Forest Herbs & Resin", "#33080e", "#4d1017", "#e67e22", "cups", "Raipur Special")
]

for p in products:
    create_product_svg(os.path.join("assets/images/products", p[0]), p[1], p[2], p[3], p[4], p[5], p[6], p[7], p[8])

# 3 Hero Banner Images with distinct palettes
def create_hero_svg(path, glow_center, glow_mid, glow_outer):
    svg = f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1600 700" width="100%" height="100%">
  <defs>
    <radialGradient id="heroGlow" cx="72%" cy="50%" r="60%">
      <stop offset="0%" stop-color="{glow_center}" stop-opacity="1"/>
      <stop offset="60%" stop-color="{glow_mid}" stop-opacity="1"/>
      <stop offset="100%" stop-color="{glow_outer}" stop-opacity="1"/>
    </radialGradient>
    <linearGradient id="goldH" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#fdf6ba"/>
      <stop offset="30%" stop-color="#d4af37"/>
      <stop offset="70%" stop-color="#aa771c"/>
      <stop offset="100%" stop-color="#fcf6ba"/>
    </linearGradient>
    <filter id="hGlow" x="-20%" y="-20%" width="140%" height="140%">
      <feGaussianBlur stdDeviation="15" result="blur"/>
      <feComposite in="SourceGraphic" in2="blur" operator="over"/>
    </filter>
  </defs>

  <rect width="1600" height="700" fill="url(#heroGlow)"/>

  <!-- Ornate Royal Gold Rings -->
  <circle cx="1200" cy="350" r="280" fill="none" stroke="url(#goldH)" stroke-width="2" opacity="0.35"/>
  <circle cx="1200" cy="350" r="240" fill="none" stroke="url(#goldH)" stroke-width="1.5" stroke-dasharray="10,8" opacity="0.45"/>
  <circle cx="1200" cy="350" r="190" fill="none" stroke="url(#goldH)" stroke-width="1" opacity="0.3"/>

  <!-- Sacred Vedic Lotus &amp; Burning Dhoop Artwork on Right -->
  <g transform="translate(1200, 350) scale(1.6)">
    <!-- Lotus Petals -->
    <path d="M 0 -60 C 30 -25 40 25 0 60 C -40 25 -30 -25 0 -60 Z" fill="url(#goldH)" filter="url(#hGlow)"/>
    <path d="M 0 50 C 40 30 70 -10 60 -50 C 45 -5 15 30 0 50 Z" fill="url(#goldH)"/>
    <path d="M 0 50 C -40 30 -70 -10 -60 -50 C -45 -5 -15 30 0 50 Z" fill="url(#goldH)"/>
    
    <!-- Burning Dhoop Stick &amp; Smoke Trails -->
    <line x1="-15" y1="80" x2="-25" y2="-20" stroke="#5a2e10" stroke-width="10" stroke-linecap="round"/>
    <circle cx="-25" cy="-22" r="6" fill="#ff3300" filter="url(#hGlow)"/>
    <circle cx="-25" cy="-22" r="3" fill="#ffea00"/>

    <path d="M -25 -25 Q -50 -80 -10 -130 T -40 -200 T 20 -260" fill="none" stroke="rgba(255,235,180,0.75)" stroke-width="4.5" stroke-linecap="round" filter="url(#hGlow)"/>
    <path d="M -25 -25 Q 0 -90 -30 -150 T 10 -220" fill="none" stroke="rgba(255,255,255,0.45)" stroke-width="3" stroke-linecap="round"/>
  </g>

  <!-- Decorative Sacred Particles -->
  <circle cx="1000" cy="220" r="3" fill="#ffdf79" opacity="0.85"/>
  <circle cx="1380" cy="180" r="4" fill="#ffdf79" opacity="0.75"/>
  <circle cx="1060" cy="480" r="2.5" fill="#ffdf79" opacity="0.65"/>
  <circle cx="1320" cy="520" r="3.5" fill="#ffdf79" opacity="0.85"/>
</svg>'''
    with open(path, "w", encoding="utf-8") as f:
        f.write(svg)
    ET.fromstring(svg)

create_hero_svg("assets/images/hero/hero-slide1.svg", "#6b1521", "#260408", "#120103")
create_hero_svg("assets/images/hero/hero-slide2.svg", "#752212", "#2b0905", "#140301")
create_hero_svg("assets/images/hero/hero-slide3.svg", "#5e270b", "#2a0808", "#120103")

print("All 15 XML-validated SVG assets generated successfully!")
