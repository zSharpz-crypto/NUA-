// ====================================================
// NUA✦ CINEMA PLATFORM — DATA STORE & PERSISTENCE LAYER
// ====================================================
const ASSET_PREFIX = window.NUA_BASE_PATH || '';

function resolveAssetPath(path) {
  if (!path) return '';
  if (path.startsWith('data:') || path.startsWith('http://') || path.startsWith('https://') || path.startsWith('../') || path.startsWith('/')) {
    return path;
  }
  return ASSET_PREFIX + path;
}

let isVipMember = false;

    // ====================================================
    // DATA STORE: MOVIES, REVIEWS, NUA+ CONTENT, COMMUNITY
    // ====================================================
    const MOVIES = [
      {
        id: 'dune-2',
        title: 'Dune: Part Two',
        year: 2024,
        genres: ['Action', 'Adventure', 'Drama', 'Sci-Fi'],
        genreLine: '2024 • Action / Adventure / Drama',
        score: 8.8,
        reviewsCountText: 'from 125K reviews',
        poster: 'assets/images/poster-dune-2.jpg',
        detailPoster: 'assets/images/poster-dune-2-detail.jpg',
        director: 'Denis Villeneuve',
        writer: 'Jon Spaihts',
        studio: 'Legendary Pictures',
        releaseDate: '1 Mar 2024',
        runtime: '166 mins',
        watched: true,
        liked: true,
        inWatchlist: true,
        synopsis: 'หลังจากการล่มสลายของตระกูลอาเทรดีส พอล อาเทรดีส ได้รวมพลังกับชานีและชาวเฟรเมนแห่งดาวอาร์ราคิส เพื่อออกเดินทางล้างแค้นผู้สมรู้ร่วมคิดที่ทำลายครอบครัวของเขา ท่ามกลางทางเลือกอันหนักหน่วงระหว่างความรักและชะตากรรมของจักรวาล',
        synopsisExtra: 'งานสร้างระดับมหากาพย์โดยผู้กำกับ Denis Villeneuve ที่ยกระดับงานภาพของ Greig Fraser และดนตรีประกอบอันทรงพลังของ Hans Zimmer จนกลายเป็นหนึ่งในภาพยนตร์ไซไฟที่ได้รับการยกย่องสูงสุดแห่งทศวรรษในคอมมูนิตี้ nua✦',
        cast: [
          { name: 'Timothée Chalamet', role: 'Paul Atreides', type: '(Actor)', img: 'assets/images/avatar-1.jpg' },
          { name: 'Zendaya', role: 'Chani', type: '(Actor)', img: 'assets/images/avatar-2.jpg' },
          { name: 'Rebecca Ferguson', role: 'Lady Jessica', type: '(Actor)', img: 'assets/images/avatar-3.jpg' },
          { name: 'Austin Butler', role: 'Feyd-Rautha', type: '(Actor)', img: 'assets/images/avatar-4.jpg' }
        ],
        featuredReview: {
          quote: 'ภาพสวย เนื้อเรื่องเข้มข้น นักแสดงยอดเยี่ยม',
          author: 'MovieLoverTH',
          avatar: 'assets/images/avatar-1.jpg'
        },
        reviews: [
          { score: '9.2', text: 'อลังการมาก เป็นภาคต่อที่สมบูรณ์แบบ', author: 'FilmFan', date: '12 Oct 2026', liked: true },
          { score: '8.5', text: 'เนื้อเรื่องอาจจะช้าไปหน่อย แต่ภาพคือที่สุด', author: 'Cinephile', date: '10 Oct 2026', liked: true }
        ],
        bts: [
          { title: 'Arrakis Desert IMAX 65mm Filming', img: 'assets/images/bts-arrakis-desert.jpg', note: 'การถ่ายทำกลางทะเลทรายจอร์แดนและอาบูดาบีด้วยกล้อง IMAX ตลอดทั้งเรื่อง' },
          { title: 'Paul & Chani Sandworm Sequence', img: 'assets/images/bts-sandworm-rig.jpg', note: 'เบื้องหลังฉากขี่หนอนทะเลทรายที่ใช้เวลาออกแบบและถ่ายทำนานกว่า 3 เดือน' },
          { title: 'Denis Villeneuve & Greig Fraser on Set', img: 'assets/images/bts-camera-crew.jpg', note: 'การจัดแสงธรรมชาติและการวางเฟรมภาพอันเป็นเอกลักษณ์ของ Denis Villeneuve' }
        ]
      },
      {
        id: 'the-substance',
        title: 'The Substance',
        year: 2024,
        genres: ['Drama', 'Horror', 'Sci-Fi'],
        genreLine: '2024 • Body Horror / Satire / Drama',
        score: 7.6,
        reviewsCountText: 'from 84K reviews',
        poster: 'assets/images/poster-the-substance.jpg',
        detailPoster: 'assets/images/poster-the-substance.jpg',
        director: 'Coralie Fargeat',
        writer: 'Coralie Fargeat',
        studio: 'Working Title Films',
        releaseDate: '20 Sep 2024',
        runtime: '141 mins',
        watched: true,
        liked: false,
        inWatchlist: false,
        synopsis: 'อลิซาเบธ สปาร์คเกิล อดีตดาราฮอลลีวูดผู้ตัดสินใจทดลองใช้สารปริศนาในตลาดมืดที่สามารถสร้างร่างโคลนของตัวเองในเวอร์ชันที่สาวกว่า สวยกว่า และสมบูรณ์แบบกว่า โดยมีกฎเหล็กเพียงข้อเดียวคือต้องสลับร่างทุก 7 วัน',
        synopsisExtra: 'ภาพยนตร์รางวัลบทภาพยนตร์ยอดเยี่ยมจากเทศกาลหนังเมืองคานส์ ที่วิพากษ์มาตรฐานความงามของวงการบันเทิงอย่างแสบสันและบ้าคลั่ง พร้อมการแสดงระดับท็อปฟอร์มของ Demi Moore และ Margaret Qualley',
        cast: [
          { name: 'Demi Moore', role: 'Elisabeth Sparkle', type: '(Actor)', img: 'assets/images/avatar-3.jpg' },
          { name: 'Margaret Qualley', role: 'Sue', type: '(Actor)', img: 'assets/images/avatar-2.jpg' },
          { name: 'Dennis Quaid', role: 'Harvey', type: '(Actor)', img: 'assets/images/avatar-4.jpg' },
          { name: 'Coralie Fargeat', role: 'Director', type: '(Director)', img: 'assets/images/avatar-1.jpg' }
        ],
        featuredReview: {
          quote: 'แรง บ้าคลั่ง และเสียดสีวงการความงามได้แสบถึงทรวง',
          author: 'A24ClubTH',
          avatar: 'assets/images/avatar-3.jpg'
        },
        reviews: [
          { score: '8.8', text: 'Demi Moore สมควรได้รับทุกคำชม การแสดงทรงพลังมาก', author: 'MidnightScreen', date: '14 Oct 2026', liked: true },
          { score: '7.5', text: 'มุมกล้องและงานเสียงชวนอึดอัดแต่หยุดดูไม่ได้เลย', author: 'FilmBuffBKK', date: '09 Oct 2026', liked: false }
        ],
        bts: [
          { title: 'Practical Prosthetics & Makeup Lab', img: 'assets/images/bts-prosthetics-lab.jpg', note: 'การใช้เทคนิค Practical Effects กว่า 80% แทนการใช้ CGI เพื่อความสมจริง' },
          { title: 'Wide-Angle Corridor Set Design', img: 'assets/images/bts-arrakis-desert.jpg', note: 'การสร้างฉากทางเดินและห้องน้ำที่ได้แรงบันดาลใจจาก Stanley Kubrick' },
          { title: 'Cannes Screenplay Winner Notes', img: 'assets/images/bts-camera-crew.jpg', note: 'บันทึกการเขียนบทและสตอรี่บอร์ดโดยผู้กำกับ Coralie Fargeat' }
        ]
      },
      {
        id: 'past-lives',
        title: 'Past Lives',
        year: 2023,
        genres: ['Drama', 'Romance'],
        genreLine: '2023 • Romance / Drama',
        score: 8.1,
        reviewsCountText: 'from 98K reviews',
        poster: 'assets/images/poster-past-lives.jpg',
        detailPoster: 'assets/images/poster-past-lives.jpg',
        director: 'Celine Song',
        writer: 'Celine Song',
        studio: 'A24',
        releaseDate: '2 Jun 2023',
        runtime: '106 mins',
        watched: true,
        liked: true,
        inWatchlist: false,
        synopsis: 'นอร่า และ แฮซอง เพื่อนสนิทในวัยเด็กที่ต้องพรากจากกันเมื่อครอบครัวของนอร่าย้ายจากโซลไปแคนาดา สองทศวรรษต่อมาทั้งคู่ได้กลับมาพบกันอีกครั้งในนิวยอร์กตลอดหนึ่งสัปดาห์ที่ทำให้ได้ทบทวนเรื่องราวของโชคชะตา ความรัก และคำว่า In-Yun (อินยอน)',
        synopsisExtra: 'ผลงานการกำกับเรื่องแรกของ Celine Song ที่ถ่ายทอดความสัมพันธ์อันละเมียดละไมบนฟิล์ม 35mm จนได้รับการเสนอชื่อเข้าชิงรางวัลออสการ์สาขาภาพยนตร์ยอดเยี่ยม',
        cast: [
          { name: 'Greta Lee', role: 'Nora Moon', type: '(Actor)', img: 'assets/images/avatar-2.jpg' },
          { name: 'Teo Yoo', role: 'Hae Sung', type: '(Actor)', img: 'assets/images/avatar-1.jpg' },
          { name: 'John Magaro', role: 'Arthur', type: '(Actor)', img: 'assets/images/avatar-4.jpg' },
          { name: 'Celine Song', role: 'Writer / Director', type: '(Director)', img: 'assets/images/avatar-3.jpg' }
        ],
        featuredReview: {
          quote: 'เงียบงาม ลึกซึ้ง และทิ้งความรู้สึกค้างอยู่ในใจไปอีกหลายวัน',
          author: 'SeoulCinema',
          avatar: 'assets/images/avatar-2.jpg'
        },
        reviews: [
          { score: '9.4', text: 'ฉากริมแม่น้ำฮัดสันตอนท้ายเรื่องคือหนึ่งในฉากจบที่ดีที่สุดของทศวรรษ', author: 'IndieHeart', date: '15 Oct 2026', liked: true },
          { score: '8.2', text: 'บทพูดน้อยแต่สายตาของนักแสดงเล่าเรื่องได้หมดจด', author: 'NuaMember', date: '08 Oct 2026', liked: true }
        ],
        bts: [
          { title: '35mm Kodak Film Look in NYC', img: 'assets/images/bts-sandworm-rig.jpg', note: 'การถ่ายทำด้วยฟิล์ม 35 มม. เพื่อให้ได้โทนสีที่อบอุ่นและโหยหาอดีต' },
          { title: 'East Village Bar Dialogue Scene', img: 'assets/images/bts-master-scene.jpg', note: 'การซ้อมบทสนทนา 3 ภาษาระหว่าง Greta Lee, Teo Yoo และ John Magaro' },
          { title: 'Director Celine Song Script Notes', img: 'assets/images/bts-camera-crew.jpg', note: 'แรงบันดาลใจจากประสบการณ์จริงของผู้กำกับ Celine Song' }
        ]
      },
      {
        id: 'flow',
        title: 'Flow',
        year: 2024,
        genres: ['Animation', 'Adventure', 'Drama'],
        genreLine: '2024 • Animation / Adventure / Fantasy',
        score: 8.4,
        reviewsCountText: 'from 62K reviews',
        poster: 'assets/images/poster-flow.jpg',
        detailPoster: 'assets/images/poster-flow.jpg',
        director: 'Gints Zilbalodis',
        writer: 'Gints Zilbalodis',
        studio: 'Dream Well Studio',
        releaseDate: '29 Aug 2024',
        runtime: '85 mins',
        watched: false,
        liked: true,
        inWatchlist: true,
        synopsis: 'เรื่องราวของเจ้าแมวดำผู้รักสันโดษที่ต้องเอาชีวิตรอดจากมหาอุทกภัยครั้งใหญ่ ด้วยการลงเรือลำเล็กไปพร้อมกับคาปิบาร่า ลีเมอร์ สุนัขโกลเด้นรีทรีฟเวอร์ และนกเลขานุการ โดยปราศจากบทพูดตลอดทั้งเรื่อง',
        synopsisExtra: 'แอนิเมชันอิสระจากลัตเวียที่สร้างสรรค์ด้วยโปรแกรมโอเพนซอร์ส Blender จนคว้ารางวัลลูกโลกทองคำและออสการ์สาขาแอนิเมชันยอดเยี่ยม ด้วยการเคลื่อนกล้องแบบ Long Take ที่งดงามราวกับบทกวี',
        cast: [
          { name: 'Gints Zilbalodis', role: 'Director & Composer', type: '(Director)', img: 'assets/images/avatar-1.jpg' },
          { name: 'Matīss Kaža', role: 'Producer & Co-Writer', type: '(Producer)', img: 'assets/images/avatar-4.jpg' },
          { name: 'Rihards Zaļupe', role: 'Original Score', type: '(Composer)', img: 'assets/images/avatar-3.jpg' },
          { name: 'Gurwal Coïc-Gallas', role: 'Sound Designer', type: '(Sound)', img: 'assets/images/avatar-2.jpg' }
        ],
        featuredReview: {
          quote: 'ไม่มีบทพูดแม้แต่คำเดียว แต่ทำให้น้ำตาซึมและอบอุ่นหัวใจที่สุดแห่งปี',
          author: 'CatLoverCinema',
          avatar: 'assets/images/avatar-4.jpg'
        },
        reviews: [
          { score: '9.0', text: 'งานแสงเงาผืนน้ำและธรรมชาติสวยงามมาก คาปิบาร่าขโมยซีนสุดๆ', author: 'AnimArtTH', date: '16 Oct 2026', liked: true },
          { score: '8.4', text: 'เล่าเรื่องมิตรภาพและการก้าวข้ามความกลัวได้อย่างมีคลาส', author: 'PureCinema', date: '11 Oct 2026', liked: true }
        ],
        bts: [
          { title: 'Rendered Entirely in Blender Eevee', img: 'assets/images/bts-arrakis-desert.jpg', note: 'เบื้องหลังการเรนเดอร์ฉากน้ำและแสงอาทิตย์ด้วยเอนจิน Blender' },
          { title: 'Real Animal Voice Recording', img: 'assets/images/bts-sandworm-rig.jpg', note: 'การบันทึกเสียงร้องของแมวและสัตว์จริงโดยทีมออกแบบเสียง' },
          { title: 'Orchestral Score Session', img: 'assets/images/bts-camera-crew.jpg', note: 'การประพันธ์ดนตรีประกอบร่วมกันโดยผู้กำกับ Gints Zilbalodis' }
        ]
      },
      {
        id: 'anora',
        title: 'Anora',
        year: 2024,
        genres: ['Drama', 'Comedy', 'Romance'],
        genreLine: '2024 • Comedy / Drama / Romance',
        score: 7.9,
        reviewsCountText: 'from 79K reviews',
        poster: 'assets/images/poster-anora.jpg',
        detailPoster: 'assets/images/poster-anora.jpg',
        director: 'Sean Baker',
        writer: 'Sean Baker',
        studio: 'Neon',
        releaseDate: '18 Oct 2024',
        runtime: '139 mins',
        watched: true,
        liked: false,
        inWatchlist: false,
        synopsis: 'อโนร่า นักเต้นสาวจากบรูคลินที่ได้พบรักและแต่งงานสายฟ้าแลบกับลูกชายมหาเศรษฐีชาวรัสเซีย แต่เทพนิยายซินเดอเรลล่ากลับกลายเป็นความโกลาหลเมื่อพ่อแม่ของฝ่ายชายบินตรงมานิวยอร์กเพื่อสั่งยกเลิกการแต่งงาน',
        synopsisExtra: 'ภาพยนตร์รางวัลปาล์มทองคำ (Palme d’Or) จากเทศกาลหนังเมืองคานส์ และรางวัลออสการ์ภาพยนตร์ยอดเยี่ยม โดยผู้กำกับ Sean Baker ที่ผสมผสานจังหวะตลกร้ายเข้ากับดราม่าที่จริงใจและทรงพลัง',
        cast: [
          { name: 'Mikey Madison', role: 'Anora "Ani" Mikheeva', type: '(Actor)', img: 'assets/images/avatar-2.jpg' },
          { name: 'Yura Borisov', role: 'Igor', type: '(Actor)', img: 'assets/images/avatar-4.jpg' },
          { name: 'Mark Eydelshteyn', role: 'Ivan "Vanya"', type: '(Actor)', img: 'assets/images/avatar-1.jpg' },
          { name: 'Sean Baker', role: 'Director & Editor', type: '(Director)', img: 'assets/images/avatar-3.jpg' }
        ],
        featuredReview: {
          quote: 'ครึ่งแรกสนุกสุดเหวี่ยง ครึ่งหลังตลกร้าย และฉากจบในรถที่ทรงพลังจนจุกอก',
          author: 'PalmeDorClub',
          avatar: 'assets/images/avatar-3.jpg'
        },
        reviews: [
          { score: '8.7', text: 'Mikey Madison และ Yura Borisov แสดงรับส่งอารมณ์กันได้ไร้ที่ติ', author: 'BrooklynReel', date: '15 Oct 2026', liked: true },
          { score: '7.9', text: 'จังหวะการตัดต่อของ Sean Baker สดใหม่และมีชีวิตชีวามาก', author: 'CineCriticTH', date: '07 Oct 2026', liked: false }
        ],
        bts: [
          { title: 'Brighton Beach Winter Location Shoot', img: 'assets/images/bts-location-set.jpg', note: 'การถ่ายทำในย่าน Brighton Beach ท่ามกลางหิมะจริงของนิวยอร์ก' },
          { title: '35mm Anamorphic Lenses', img: 'assets/images/bts-anamorphic-lenses.jpg', note: 'การใช้เลนส์ Anamorphic ยุค 1970s เพื่อสร้างโทนภาพแบบหนังคลาสสิก' },
          { title: '25-Minute Mansion Confrontation Scene', img: 'assets/images/bts-master-scene.jpg', note: 'ฉากปะทะคารมในคฤหาสน์ที่ใช้เวลาถ่ายทำต่อเนื่องถึง 10 วันเต็ม' }
        ]
      }
    ];

    // Enhance each movie's BTS items with distinct visuals, tags, camera specs, and director quotes
    const _IMG_ARRAKIS = MOVIES[0].bts[0].img;
    const _IMG_SANDWORM = MOVIES[0].bts[1].img;
    const _IMG_CAMCREW = MOVIES[0].bts[2].img;
    const _IMG_SUBST = MOVIES[1].bts[0].img;
    const _IMG_MASTER = MOVIES[2].bts[1].img;
    const _IMG_SET = MOVIES[4].bts[0].img;
    const _IMG_TIM = MOVIES[4].bts[1].img;
    const _IMG_FLOW = MOVIES[3].poster;
    const _IMG_PAST = MOVIES[2].poster;

    const MOVIE_PRODUCTION_SPECS = {
      'dune-2': {
        camera: 'ARRI Alexa LF & Alexa Mini LF (IMAX 65mm)',
        lens: 'Panavision Ultra Vista & H-Series Lenses',
        sound: 'Dolby Atmos / 12-Track IMAX Sound',
        location: 'Wadi Rum (Jordan), Abu Dhabi & Budapest',
        aspectRatio: '1.90:1 (IMAX) / 2.39:1'
      },
      'the-substance': {
        camera: 'ARRI Alexa Mini LF',
        lens: 'Cooke Anamorphic /i & Laowa Macro Probe',
        sound: 'Dolby Atmos Hyper-Sensory Sound Mix',
        location: 'Paris Studios & Antibes, France',
        aspectRatio: '2.39:1 Anamorphic'
      },
      'past-lives': {
        camera: 'Arriflex 416 & Panavision Panaflex Millennium XL2',
        lens: 'Panavision Primo 35mm Film Lenses',
        sound: 'Dolby Digital 5.1 Natural Ambience',
        location: 'Seoul (South Korea) & East Village, NYC',
        aspectRatio: '1.85:1 (35mm Kodak Vision3 500T)'
      },
      'flow': {
        camera: 'Blender 3.6 Virtual Handheld Camera System',
        lens: '24mm Virtual Wide-Angle Long-Take Rig',
        sound: 'Real Animal Field Recordings + 50-Piece Orchestra',
        location: 'Riga (Latvia) & Marseille Sound Studios',
        aspectRatio: '2.00:1 Univisium'
      },
      'anora': {
        camera: 'Arricam LT (4-Perf 35mm Film)',
        lens: '1970s Lomo Round-Front Anamorphic',
        sound: 'Dolby 5.1 Live Overlapping Location Audio',
        location: 'Brighton Beach, Coney Island & Manhattan',
        aspectRatio: '2.39:1 (35mm Kodak Film)'
      }
    };

    // Enrich MOVIES BTS items so every movie has distinct, accurate images & rich commentary
    if (MOVIES[0] && MOVIES[0].bts) {
      MOVIES[0].bts = [
        {
          title: 'Arrakis Desert IMAX 65mm Filming',
          img: _IMG_ARRAKIS,
          tag: 'IMAX 65mm Camera',
          duration: '04:15 Featurette',
          specs: 'ARRI Alexa LF • Wadi Rum Desert, Jordan',
          note: 'การถ่ายทำกลางทะเลทรายจอร์แดนและอาบูดาบีด้วยกล้อง IMAX ตลอดทั้งเรื่อง โดยเน้นแสงอาทิตย์จริงช่วง Golden Hour เพื่อสร้างมิติของผืนทราย',
          quote: '“เราต้องการให้ผู้ชมสัมผัสถึงความเวิ้งว้างและอุณหภูมิของดาวอาร์ราคิสผ่านเฟรมภาพ IMAX ที่ถ่ายทำจากสถานที่จริง 100%” — Denis Villeneuve'
        },
        {
          title: 'Paul & Chani Sandworm Practical Rig',
          img: _IMG_SANDWORM,
          tag: 'Practical SFX Rig',
          duration: '05:40 Featurette',
          specs: 'Hydraulic Gimbal Set • 3 Months Shoot',
          note: 'เบื้องหลังฉากขี่หนอนทะเลทรายที่ใช้เวลาออกแบบและถ่ายทำนานกว่า 3 เดือน ด้วยแท่นจำลองแรงสั่นสะเทือนขนาดยักษ์กลางแจ้ง',
          quote: '“ฉากขี่หนอนทะเลทรายคือหัวใจของภาคนี้ ทิมโมธีต้องฝึกทรงตัวบนแท่นไฮดรอลิกท่ามกลางพายุทรายจำลองจริงๆ” — Greig Fraser (DP)'
        },
        {
          title: 'Denis Villeneuve & Greig Fraser on Set',
          img: _IMG_CAMCREW,
          tag: 'Cinematography',
          duration: '03:50 Featurette',
          specs: 'Infrared Monochrome Look • Giedi Prime',
          note: 'การจัดแสงธรรมชาติและการใช้กล้องอินฟราเรดขาว-ดำถ่ายทำฉากดาว Giedi Prime ของตระกูลฮาร์คอนเนนเพื่อให้ได้ภาพที่แปลกตาเหมือนอยู่อีกจักรวาล',
          quote: '“การใช้ฟิลเตอร์อินฟราเรดกลางแสงแดดจริงทำให้ผิวของตัวละครและท้องฟ้ากลายเป็นสีดำสนิทสะท้อนความโหดเหี้ยมของฮาร์คอนเนน” — Greig Fraser'
        }
      ];
    }

    if (MOVIES[1] && MOVIES[1].bts) {
      MOVIES[1].bts = [
        {
          title: 'Practical Prosthetics & Makeup Lab',
          img: _IMG_SUBST,
          tag: 'Practical Effects',
          duration: '06:10 Featurette',
          specs: '80% Practical Prosthetics • Pierre Olivier Persin',
          note: 'การใช้เทคนิค Practical Effects และหุ่นซิลิโคนทำมือกว่า 80% แทนการใช้ CGI เพื่อให้ทุกการเปลี่ยนแปลงของร่างกายดูสมจริงและทรงพลัง',
          quote: '“ฉันต้องการให้ทุกหยดเหงื่อและผิวหนังมีอยู่จริงหน้ากล้อง เพื่อให้นักแสดงส่งอารมณ์ได้อย่างเต็มที่” — Coralie Fargeat'
        },
        {
          title: 'Kubrickian Wide-Angle Corridor Set',
          img: _IMG_MASTER,
          tag: 'Production Design',
          duration: '04:05 Featurette',
          specs: '18mm Wide Lens • Custom Paris Studio Set',
          note: 'การสร้างฉากทางเดินและห้องน้ำสีขาวสดตัดกับสีแดง-เหลืองที่ได้แรงบันดาลใจจาก Stanley Kubrick พร้อมระบบท่อซ่อนสายยางรอบฉาก',
          quote: '“ห้องน้ำสีขาวในเรื่องเปรียบเสมือนห้องทดลองทางจิตวิทยาที่สะท้อนความหมกมุ่นของอลิซาเบธ” — Coralie Fargeat'
        },
        {
          title: 'Cannes Best Screenplay Storyboard Notes',
          img: _IMG_CAMCREW,
          tag: 'Screenplay & Sound',
          duration: '03:30 Featurette',
          specs: '138-Page Annotated Script • Cannes Winner',
          note: 'บันทึกการเขียนบทที่ระบุจังหวะเสียงประกอบ (Sound Design) ลงในตัวบททุกบรรทัด จนคว้ารางวัลบทภาพยนตร์ยอดเยี่ยมจากเมืองคานส์',
          quote: '“บทหนังของเรื่องนี้มีบทพูดน้อยมาก แต่ฉันเขียนเสียงหัวใจเต้นและเสียงเข็มฉีดยาลงไปเหมือนโน้ตดนตรี” — Coralie Fargeat'
        }
      ];
    }

    if (MOVIES[2] && MOVIES[2].bts) {
      MOVIES[2].bts = [
        {
          title: '35mm Kodak Film Look in NYC & Seoul',
          img: _IMG_PAST,
          tag: '35mm Kodak Film',
          duration: '04:30 Featurette',
          specs: 'Kodak Vision3 500T • DP Shabier Kirchner',
          note: 'การถ่ายทำด้วยฟิล์ม 35 มม. ตลอดทั้งเรื่องเพื่อให้ได้เกรนฟิล์มและโทนสีที่อบอุ่น นุ่มนวล เหมือนความทรงจำที่ยังมีชีวิต',
          quote: '“ฟิล์ม 35 มม. มีความอ่อนโยนต่อใบหน้ามนุษย์ และเก็บรายละเอียดของแสงไฟยามค่ำคืนในนิวยอร์กได้งดงามที่สุด” — Shabier Kirchner (DP)'
        },
        {
          title: 'East Village Bar 3-Language Dialogue Scene',
          img: _IMG_SET,
          tag: 'Directing Actors',
          duration: '05:15 Featurette',
          specs: 'Single-Room Long Take • East Village NYC',
          note: 'เบื้องหลังการซ้อมและถ่ายทำฉากพูดคุยในบาร์ระหว่าง Greta Lee, Teo Yoo และ John Magaro ที่ห้ามนักแสดงทั้งสองฝ่ายพบกันก่อนเข้าฉากจริง',
          quote: '“ฉันแยกให้ Teo Yoo และ John Magaro ซ้อมคนละเวลา เพื่อให้ความเก้อเขินเมื่อเจอกันครั้งแรกหน้ากล้องเป็นของจริง” — Celine Song'
        },
        {
          title: 'Director Celine Song Personal Script Notes',
          img: _IMG_TIM,
          tag: 'Screenwriting',
          duration: '03:45 Featurette',
          specs: 'Oscar Nominee • Original Screenplay',
          note: 'แรงบันดาลใจจากเหตุการณ์จริงของผู้กำกับ Celine Song และการตีความปรัชญา “In-Yun (อินยอน)” ออกมาเป็นภาพยนตร์',
          quote: '“อินยอนไม่ใช่แค่เรื่องของคนรัก แต่มันคือสายใยของผู้คนที่เคยเดินสวนกันในอดีตชาติ” — Celine Song'
        }
      ];
    }

    if (MOVIES[3] && MOVIES[3].bts) {
      MOVIES[3].bts = [
        {
          title: 'Rendered Entirely in Open-Source Blender Eevee',
          img: _IMG_FLOW,
          tag: 'Blender 3D Pipeline',
          duration: '05:20 Featurette',
          specs: 'Blender Real-Time Eevee Renderer • Zero Storyboards',
          note: 'เบื้องหลังการสร้างโลกหลังน้ำท่วมและจำลองผืนน้ำ-แสงอาทิตย์แบบเรียลไทม์ด้วยโปรแกรมโอเพนซอร์ส Blender โดยไม่ใช้สตอรี่บอร์ดแบบดั้งเดิม',
          quote: '“แทนที่จะวาดสตอรี่บอร์ด ผมวางกล้องเสมือนจริงเข้าไปในฉาก 3 มิติแล้วเดินตามตัวละครเหมือนถ่ายหนังสารคดี” — Gints Zilbalodis'
        },
        {
          title: 'Real Animal Voice & Ambience Recording',
          img: _IMG_CAMCREW,
          tag: 'Sound Design',
          duration: '03:55 Featurette',
          specs: 'Authentic Animal Vocals • Gurwal Coïc-Gallas',
          note: 'การบันทึกเสียงร้องของแมวจริง คาปิบาร่า และสัตว์ป่าโดยไม่ใช้เสียงพากย์มนุษย์แม้แต่คำเดียว เพื่อรักษาความเป็นธรรมชาติสูงสุด',
          quote: '“คาปิบาร่าตัวจริงแทบไม่ส่งเสียงเลย เราจึงต้องใช้ไมโครโฟนความไวสูงอัดเสียงลมหายใจและเสียงเคี้ยวหญ้าของมันใกล้ๆ” — Gurwal Coïc-Gallas'
        },
        {
          title: 'Orchestral Score Session by Gints Zilbalodis',
          img: _IMG_MASTER,
          tag: 'Original Score',
          duration: '04:10 Featurette',
          specs: '7-Hour Draft Music • Symphonic Recording',
          note: 'การประพันธ์ดนตรีประกอบควบคู่ไปกับการเขียนบทโดยผู้กำกับ Gints Zilbalodis เพื่อใช้ท่วงทำนองเล่าอารมณ์แทนคำพูด',
          quote: '“ผมแต่งดนตรีก่อนเริ่มทำแอนิเมชันแต่ละฉาก เพื่อให้จังหวะการเคลื่อนไหวของเรือและสายน้ำสอดประสานกับเสียงดนตรี” — Gints Zilbalodis'
        }
      ];
    }

    if (MOVIES[4] && MOVIES[4].bts) {
      MOVIES[4].bts = [
        {
          title: 'Brighton Beach Winter Location Shoot',
          img: _IMG_SET,
          tag: 'Location Filming',
          duration: '04:50 Featurette',
          specs: 'Brighton Beach & Coney Island • Sub-Zero Shoot',
          note: 'การถ่ายทำในย่าน Brighton Beach ท่ามกลางหิมะและลมหนาวจริงของนิวยอร์ก โดยใช้ผู้คนและร้านค้าจริงในชุมชนมาร่วมเข้าฉาก',
          quote: '“บรูคลินในฤดูหนาวมีเสน่ห์และสีสันเฉพาะตัวที่สร้างในสตูดิโอไม่ได้เลย” — Sean Baker'
        },
        {
          title: '1970s 35mm Lomo Anamorphic Lenses',
          img: _IMG_MASTER,
          tag: 'Anamorphic 35mm',
          duration: '03:40 Featurette',
          specs: 'Vintage Russian Lomo Lenses • DP Drew Daniels',
          note: 'การเลือกใช้เลนส์ Lomo Anamorphic ยุค 1970s คู่กับฟิล์ม 35mm เพื่อสร้างแสงแฟลร์และโทนภาพแบบภาพยนตร์อเมริกันยุค 70s',
          quote: '“เลนส์ Lomo เก่าชุดนี้ให้โบเก้และขอบภาพที่มีชีวิตชีวามาก เหมาะกับพลังงานที่ไม่หยุดนิ่งของอโนร่า” — Drew Daniels (DP)'
        },
        {
          title: '25-Minute Mansion Confrontation Sequence',
          img: _IMG_CAMCREW,
          tag: 'Ensemble Choreography',
          duration: '06:00 Featurette',
          specs: '10 Full Shooting Days • Overlapping Dialogue',
          note: 'เบื้องหลังฉากปะทะคารมสุดโกลาหลในคฤหาสน์ความยาว 25 นาทีที่ใช้เวลาถ่ายทำต่อเนื่องถึง 10 วันเต็มด้วยกล้อง 2 ตัวรับส่งจังหวะกัน',
          quote: '“เราถ่ายทำฉากในคฤหาสน์เรียงตามลำดับเวลาจริง 10 วันรวด เพื่อให้นักแสดงค่อยๆ หมดแรงไปพร้อมกับตัวละครจริงๆ” — Sean Baker'
        }
      ];
    }

    const VIP_ITEMS = [
      {
        id: 'vip-1',
        movieId: 'dune-2',
        category: 'Behind the Scenes',
        title: 'Dune: Part Two — Designing Arrakis',
        duration: '42 MIN DOCUMENTARY',
        img: _IMG_ARRAKIS,
        desc: 'สารคดีเจาะลึกการออกแบบเสียงของชาวเฟรเมน การสร้างหนอนทะเลทราย และการถ่ายทำในทะเลทราย Wadi Rum พร้อมบทวิเคราะห์จาก Denis Villeneuve',
        chapters: [
          { time: '00:00', title: 'Part 1: Filming in Wadi Rum & Abu Dhabi', img: _IMG_ARRAKIS, detail: 'การขนย้ายกองถ่าย IMAX เข้าสู่หุบเขาหินทรายในจอร์แดน และการวางแผนรับมืออุณหภูมิ 45 องศาเซลเซียสเพื่อจับภาพแสงอาทิตย์ยามเช้า', script: 'EXT. ARRAKIS DEEP DESERT - DAWN\nแสงสีทองทาบลงบนสันทรายสุดลูกหูลูกตา พอลและชานีก้าวเดินตามจังหวะ Sandwalk เพื่อหลบเลี่ยงการตรวจจับของหนอนทะเลทราย...' },
          { time: '14:20', title: 'Part 2: Building the Sandworm Hydraulic Rig', img: _IMG_SANDWORM, detail: 'ทีมเทคนิคพิเศษสร้างแท่นไฮดรอลิกความยาว 20 เมตรที่จำลองแรงบิดและพายุทรายขณะพอลกระโดดขึ้นขี่ Shai-Hulud ครั้งแรก', script: 'DIRECTOR NOTE (Denis Villeneuve):\n“ห้ามใช้ฉากเขียวเด็ดขาด เราต้องเห็นเม็ดทรายจริงปะทะใบหน้าของทิมโมธีและแสงแดดจริงที่ส่องทะลุฝุ่นทราย”' },
          { time: '28:45', title: 'Part 3: Infrared Monochrome on Giedi Prime', img: _IMG_CAMCREW, detail: 'เบื้องหลังการดัดแปลงเซนเซอร์กล้อง ARRI Alexa LF ให้รับเฉพาะคลื่นแสงอินฟราเรดสำหรับฉากสนามประลองของ Feyd-Rautha', script: 'EXT. GIEDI PRIME ARENA - DAY (INFRARED)\nภายใต้ดวงอาทิตย์สีดำ ท้องฟ้าไร้สีสัน เสียงโห่ร้องของฝูงชนนับแสนสะท้อนก้องในสนามประลองทรงสามเหลี่ยม...' }
        ]
      },
      {
        id: 'vip-2',
        movieId: 'dune-2',
        category: 'Interview',
        title: 'Timothée Chalamet & Zendaya Exclusive',
        duration: '28 MIN EXCLUSIVE',
        img: _IMG_TIM,
        desc: 'บทสัมภาษณ์พิเศษแบบเจาะลึกถึงการเตรียมตัวรับบทผู้นำแห่งดาวอาร์ราคิส การฝึกภาษา Chakobsa และมุมมองต่อศิลปะการแสดง',
        chapters: [
          { time: '00:00', title: 'Ch. 1: Becoming Paul Muad’Dib', img: _IMG_TIM, detail: 'ทิมโมธีเล่าถึงการเปลี่ยนผ่านบุคลิกของพอลจากเด็กหนุ่มผู้ลังเลสู่ผู้นำที่ทรงอำนาจและน่าเกรงขามในครึ่งหลังของเรื่อง', script: 'Q: อะไรคือความท้าทายที่สุดในการกลับมาสวมบท Paul Atreides ในภาคนี้?\nTIMOTHÉE: “ในภาคแรกพอลคือผู้สังเกตการณ์ แต่ในภาคสองเขาต้องแบกรับชะตากรรมที่เขารู้ดีว่าจะนำไปสู่สงครามศักดิ์สิทธิ์ การใช้สายตาและน้ำเสียงในฉากสภาเผ่าเฟรเมนจึงต้องเปลี่ยนไปโดยสิ้นเชิงครับ”' },
          { time: '11:15', title: 'Ch. 2: Learning the Fremen Chakobsa Language', img: _IMG_SANDWORM, detail: 'การฝึกพูดภาษาเฟรเมนร่วมกับโค้ชภาษาศาสตร์เป็นเวลา 4 เดือนเพื่อให้บทปราศรัยในถ้ำทางใต้ทรงพลังเหมือนเจ้าของภาษา', script: 'TIMOTHÉE: “ฉากปราศรัยต่อหน้าชาวเฟรเมนหลายร้อยคนเป็นภาษา Chakobsa คือวันที่ผมตื่นเต้นที่สุดในกองถ่าย เพราะทุกคนในห้องส่งพลังกลับมาให้เหมือนอยู่ในพิธีกรรมจริงๆ”' },
          { time: '20:30', title: 'Ch. 3: Chemistry & Final Duel Choreography', img: _IMG_CAMCREW, detail: 'การซ้อมคิวต่อสู้ด้วยมีด Crysknife ร่วมกับ Austin Butler นานกว่า 8 สัปดาห์ในลอสแอนเจลิสและบูดาเปสต์', script: 'TIMOTHÉE: “ออสตินทุ่มเทมาก เราซ้อมคิวดาบสั้นกันตั้งแต่วันแรกที่ไปถึงบูดาเปสต์จนสามารถถ่ายทำแบบ Long Take โดยไม่ต้องพึ่งสตั๊นท์แมนในระยะใกล้ได้เลย”' }
        ]
      },
      {
        id: 'vip-3',
        movieId: 'anora',
        category: 'Masterclass',
        title: 'Film Making 101: Light, Lens & Blocking',
        duration: '6 EPISODES + PDF NOTES',
        img: _IMG_MASTER,
        desc: 'คลาสเรียนการจัดองค์ประกอบภาพ การเลือกใช้เลนส์ Anamorphic การใช้แสงสีเพื่อเล่าอารมณ์ และการกำกับนักแสดงหน้างาน',
        chapters: [
          { time: 'EP 01', title: 'Episode 1: Visual Storytelling & Aspect Ratios', img: _IMG_MASTER, detail: 'เข้าใจความแตกต่างของการจัดเฟรมภาพแบบ 1.85:1, 2.00:1 และ 2.39:1 Anamorphic ว่าส่งผลต่อความรู้สึกใกล้ชิดหรือเวิ้งว้างของผู้ชมอย่างไร', script: 'MASTERCLASS LECTURE NOTE #1:\n• 1.85:1 เหมาะกับดราม่าที่เน้นสายตาและใบหน้า (เช่น Past Lives)\n• 2.39:1 Anamorphic เหมาะกับการวางตัวละครหลายตัวในฉากเดียวกันโดยไม่ตัดสลับบ่อย (เช่น Anora)' },
          { time: 'EP 02', title: 'Episode 2: Natural Light vs Practical Lamps', img: _IMG_SET, detail: 'เทคนิคการซ่อนไฟเสริมให้กลมกลืนกับโคมไฟจริงในสถานที่ถ่ายทำ เพื่อให้ภาพดูสมจริงแต่ยังมีมิติของแสงเงาแบบภาพยนตร์', script: 'MASTERCLASS LECTURE NOTE #2:\n“จงเริ่มจากการปิดไฟกองถ่ายทั้งหมดก่อน แล้วดูว่าแสงจริงจากหน้าต่างหรือโคมไฟในห้องตกกระทบใบหน้านักแสดงอย่างไร จากนั้นจึงค่อยเติม Negative Fill เพื่อสร้างเงา”' },
          { time: 'EP 03', title: 'Episode 3: Directing Overlapping Dialogue', img: _IMG_CAMCREW, detail: 'วิธีการวางไมโครโฟนไร้สายและการตั้งกล้อง 2 มุมพร้อมกันเมื่อต้องการให้นักแสดงพูดแทรกกันอย่างเป็นธรรมชาติเหมือนชีวิตจริง', script: 'MASTERCLASS LECTURE NOTE #3:\n“เมื่อเปิดโอกาสให้นักแสดงด้นสดในกรอบของซีน กล้องตัวที่สองที่จับปฏิกิริยารีแอคชันมักจะได้ฟุตเทจที่ทรงพลังที่สุดในห้องตัดต่อ”' }
        ]
      },
      {
        id: 'vip-4',
        movieId: 'the-substance',
        category: 'Exclusive Content',
        title: 'The Substance — Original Cannes Screenplay',
        duration: 'ORIGINAL SCREENPLAY',
        img: _IMG_SUBST,
        desc: 'เปิดอ่านบทภาพยนตร์ต้นฉบับและโน้ตกำกับเสียงของ Coralie Fargeat ที่คว้ารางวัล Best Screenplay จากเทศกาลหนังเมืองคานส์',
        chapters: [
          { time: 'SCENE 12', title: 'Scene 12: The Bathroom Activation Packet', img: _IMG_SUBST, detail: 'หน้าบทภาพยนตร์ฉากที่อลิซาเบธเปิดกล่องพัสดุหมายเลข 503 ในห้องน้ำสีขาว พร้อมคำอธิบายจังหวะการตัดต่อแบบ Extreme Close-Up', script: 'INT. ELISABETH’S BATHROOM - NIGHT\n\nแสงไฟนีออนสีขาวสว่างจ้าจนแสบตา\nบนพื้นกระเบื้องสีขาวสะอาดสะอ้าน มีเพียงกล่องกระดาษสีดำสนิทวางอยู่\n\nป้ายคำเตือนตัวพิมพ์ใหญ่สีเหลืองสด:\n“REMEMBER: YOU ARE ONE.”\n\nเสียงหัวใจเต้นดังขึ้นเรื่อยๆ — ตึก... ตึก... ตึก...' },
          { time: 'SCENE 45', title: 'Scene 45: The Secret Closet Door Room', img: _IMG_MASTER, detail: 'การเขียนบทบรรยายงานสร้างฉากห้องลับหลังผนังห้องน้ำโดยใช้ตัวอักษรขนาดใหญ่และจังหวะเคาะบรรทัดแทนจังหวะการหายใจของตัวละคร', script: 'INT. SECRET TILE ROOM - DAY\n\nอลิซาเบธใช้ค้อนทุบกระเบื้องแผ่นที่สามจากด้านล่าง\nฝุ่นปูนฟุ้งกระจาย เผยให้เห็นโครงเหล็กมืดทึบด้านหลังผนัง...' },
          { time: 'SCENE 88', title: 'Scene 88: New Year’s Eve Mirror Sequence', img: _IMG_CAMCREW, detail: 'บันทึกของผู้กำกับ Coralie Fargeat เกี่ยวกับการออกแบบฉากหน้ากระจกในคืนวันสิ้นปีที่ Demi Moore แสดงได้อย่างทรงพลังที่สุด', script: 'CORALIE FARGEAT SCRIPT MARGIN NOTE:\n“ฉากหน้ากระจกนี้คือหัวใจสำคัญที่สุดของเรื่อง ไม่ใช่ฉากสยองขวัญ แต่เป็นโศกนาฏกรรมของผู้หญิงคนหนึ่งที่กำลังต่อสู้กับเงาสะท้อนของตัวเอง”' }
        ]
      },
      {
        id: 'vip-5',
        movieId: 'anora',
        category: 'Behind the Scenes',
        title: 'Anora — Shooting on 35mm in Brooklyn',
        duration: '34 MIN DOCUMENTARY',
        img: _IMG_SET,
        desc: 'ตามติดกองถ่ายของ Sean Baker ในบรูคลินและไบรท์ตันบีช เบื้องหลังการถ่ายทำด้วยฟิล์ม 35mm และฉากค้นหาตัวท่ามกลางหิมะ',
        chapters: [
          { time: '00:00', title: 'Part 1: Casting & Rehearsing in Brighton Beach', img: _IMG_SET, detail: 'การลงพื้นที่ใช้ชีวิตในย่าน Brighton Beach ของ Mikey Madison ก่อนเปิดกล้องถ่ายทำจริง', script: 'BEHIND THE SCENES LOG — DAY 4:\nกองถ่ายขนาดกะทัดรัดของ Sean Baker ใช้ทีมงานเพียง 30 คน เพื่อให้สามารถเข้าไปถ่ายทำในร้านอาหารและสถานีรถไฟใต้ดินจริงได้โดยไม่รบกวนผู้คนในย่านนั้น' },
          { time: '16:10', title: 'Part 2: The 10-Day Mansion Shoot', img: _IMG_MASTER, detail: 'เบื้องหลังการออกแบบคิวแอ็กชันปนตลกร้ายในคฤหาสน์หรูที่ใช้เวลาถ่ายทำถึง 10 วันเต็ม', script: 'SEAN BAKER ON SET:\n“เราปล่อยให้นักแสดงทั้งสี่คนเคลื่อนที่ไปทั่วบ้านได้อย่างอิสระ แล้วให้ตากล้องเคลื่อนตามเหมือนกำลังถ่ายสารคดีสถานการณ์จริง”' },
          { time: '26:40', title: 'Part 3: The Silent Final Car Scene in Snow', img: _IMG_CAMCREW, detail: 'เรื่องราวเบื้องหลังฉากจบในรถยนต์ท่ามกลางหิมะตกหนักที่สะกดอารมณ์ผู้ชมทั่วโลก', script: 'INT. IGOR’S GRAND CHEROKEE - DAWN\nหิมะเกาะหนาบนกระจกหน้ารถ ไม่มีดนตรีประกอบ มีเพียงเสียงที่ปัดน้ำฝนและเสียงลมหายใจ...' }
        ]
      },
      {
        id: 'vip-6',
        movieId: 'past-lives',
        category: 'Exclusive Content',
        title: 'Past Lives — Annotated Screenplay & In-Yun Essay',
        duration: 'SCREENPLAY + AUDIO ESSAY',
        img: _IMG_PAST,
        desc: 'เปิดอ่านบทภาพยนตร์ Past Lives ฉบับมีโน้ตกำกับของ Celine Song พร้อมบทความวิเคราะห์เรื่องมิติของเวลาและคำว่า In-Yun',
        chapters: [
          { time: 'ACT I', title: 'Act I: Childhood in Seoul & The Forking Path', img: _IMG_PAST, detail: 'วิเคราะห์การจัดวางเฟรมภาพฉากทางแยกที่นอร่าเดินขึ้นบันไดไปคนละทิศกับแฮซองในกรุงโซล', script: 'EXT. SEOUL HILLSIDE STAIRS - DAY (2000)\n\nแฮซองยืนอยู่บนทางราบ ขณะที่นา-ยองเดินขึ้นบันไดหินสูงขึ้นไปทีละขั้น\nเส้นทางของทั้งคู่แยกออกจากกันอย่างเงียบเชียบ...' },
          { time: 'ACT II', title: 'Act II: Skype Calls Across Continents', img: _IMG_TIM, detail: 'เทคนิคการถ่ายทำฉากวิดีโอคอลระหว่างโซลและนิวยอร์กให้ดูมีชีวิตและเต็มไปด้วยความคิดถึง', script: 'CELINE SONG ANNOTATION:\n“เราฉายภาพจริงของอีกฝ่ายขึ้นบนหน้าจอคอมพิวเตอร์ขณะถ่ายทำ เพื่อให้นักแสดงมองเห็นแววตาของคู่สนทนาจริงๆ ในวินาทีนั้น”' },
          { time: 'ACT III', title: 'Act III: Waiting for the Uber in East Village', img: _IMG_SET, detail: 'หน้าบทภาพยนตร์ฉากเดินส่งขึ้นรถริมถนนในนิวยอร์กที่ได้รับการยกย่องว่าเป็นฉากจบที่งดงามที่สุดแห่งปี', script: 'EXT. EAST VILLAGE STREET - NIGHT\n\nทั้งสองยืนหันหน้าเข้าหากันริมทางเท้าในความเงียบยาวนานกว่า 40 วินาที\n\nHAE SUNG: “สมมติว่าชาตินี้คือชาติที่แล้วของเรา... แล้วในชาติหน้า เราสองคนจะเป็นอะไรกันนะ?”' }
        ]
      },
      {
        id: 'vip-7',
        movieId: 'flow',
        category: 'Masterclass',
        title: 'Flow — Independent Animation in Blender',
        duration: '5 EPISODES + 3D BREAKDOWN',
        img: _IMG_FLOW,
        desc: 'คลาสเรียนพิเศษจากผู้กำกับ Gints Zilbalodis เจาะลึกขั้นตอนการทำแอนิเมชันรางวัลออสการ์ด้วยโปรแกรม Blender และการเล่าเรื่องไร้บทพูด',
        chapters: [
          { time: 'EP 01', title: 'Episode 1: Animating Without Dialogue', img: _IMG_FLOW, detail: 'การออกแบบภาษากายของแมว คาปิบาร่า และลีเมอร์ ให้สื่อสารอารมณ์ได้อย่างชัดเจนโดยไม่ต้องทำให้สัตว์กลายเป็นมนุษย์', script: 'KEY PRINCIPLE:\n“สัตว์ในเรื่อง Flow ต้องเคลื่อนไหวและตอบสนองเหมือนสัตว์จริงๆ เมื่อแมวกลัวน้ำ เราดูจากใบหูที่ลู่ลงและจังหวะการก้าวเท้า ไม่ใช่การทำสีหน้าเหมือนการ์ตูน”' },
          { time: 'EP 02', title: 'Episode 2: Water & Reflections in Blender Eevee', img: _IMG_MASTER, detail: 'การตั้งค่า Shader ผืนน้ำและแสงสะท้อนในเอนจิน Eevee ให้เรนเดอร์ได้รวดเร็วแต่สวยงามระดับฉายโรงภาพยนตร์', script: 'TECHNICAL BREAKDOWN:\nการใช้ Screen-Space Reflections ผสมกับคลื่น Procedural Wave ช่วยให้ทีมงานขนาดเล็กสามารถเรนเดอร์ฉาก Long Take ความยาว 4 นาทีได้ภายในไม่กี่ชั่วโมง' }
        ]
      },
      {
        id: 'vip-8',
        movieId: 'the-substance',
        category: 'Interview',
        title: 'Coralie Fargeat & Demi Moore Roundtable',
        duration: '32 MIN EXCLUSIVE',
        img: _IMG_SUBST,
        desc: 'บทสนทนาเจาะลึกระหว่างผู้กำกับ Coralie Fargeat และนักแสดงนำ Demi Moore ถึงความกล้าหาญในการทลายกรอบภาพลักษณ์บนจอภาพยนตร์',
        chapters: [
          { time: '00:00', title: 'Part 1: Reading the Script for the First Time', img: _IMG_SUBST, detail: 'เดมี มัวร์ เล่าถึงความประทับใจแรกเมื่อได้อ่านบทภาพยนตร์ที่ท้าทายและตรงไปตรงมาที่สุดในชีวิตการแสดง', script: 'DEMI MOORE:\n“ทันทีที่อ่านบทจบ ฉันรู้เลยว่านี่คือบทที่ท้าทายความกลัวในใจของนักแสดงทุกคน และความเปราะบางของอลิซาเบธคือสิ่งที่ทำให้ผู้ชมเอาใจช่วยเธอ”' },
          { time: '18:00', title: 'Part 2: Sound Design as Psychological Tension', img: _IMG_MASTER, detail: 'คอราลีอธิบายการใช้เสียงความถี่ต่ำและมุมกล้อง Extreme Close-Up เพื่อดึงผู้ชมเข้าสู่โลกภายในของตัวละคร', script: 'CORALIE FARGEAT:\n“โรงภาพยนตร์คือพื้นที่แห่งประสบการณ์ทางประสาทสัมผัส ฉันจึงออกแบบเสียงและภาพให้ผู้ชมรู้สึกเหมือนกำลังผ่านกระบวนการนั้นไปพร้อมกับตัวละคร”' }
        ]
      }
    ];

    const COMMUNITY_THREADS = [
      {
        id: 'thread-1',
        img: 'assets/images/bts-arrakis-desert.jpg',
        tag: 'Film Analysis',
        title: 'วิเคราะห์การใช้สีทองและเงามืดใน Dune: Part Two กับการเปลี่ยนผ่านของ Paul Atreides',
        author: 'MovieLoverTH',
        avatar: 'assets/images/avatar-1.jpg',
        time: '2 ชั่วโมงที่แล้ว',
        likes: 142,
        comments: 38,
        liked: false,
        excerpt: 'สังเกตไหมว่าทุกครั้งที่พอลเริ่มเข้าใกล้เส้นทางอำนาจ โทนสีของภาพจะเปลี่ยนจากสีทรายธรรมชาติไปเป็นสีทองจัดและเงาดำที่คมขึ้น...'
      },
      {
        id: 'thread-2',
        img: 'assets/images/bts-camera-crew.jpg',
        tag: 'Curated List',
        title: '10 หนัง A24 & Neon ที่งานภาพสวยสะกดอารมณ์ในโทนมืดแบบ nua✦',
        author: 'Cinephile',
        avatar: 'assets/images/avatar-2.jpg',
        time: '5 ชั่วโมงที่แล้ว',
        likes: 98,
        comments: 24,
        liked: true,
        excerpt: 'รวบรวมลิสต์ภาพยนตร์ที่มีการจัดแสงและองค์ประกอบภาพระดับมาสเตอร์พีซ ตั้งแต่ Past Lives, Anora, The Green Knight ไปจนถึง Aftersun'
      },
      {
        id: 'thread-3',
        img: 'assets/images/poster-flow.jpg',
        tag: 'Cinematography',
        title: 'ทำไม Flow ถึงเลือกเล่าเรื่องด้วยกล้อง Long Take แบบไร้บทพูด?',
        author: 'FilmFan',
        avatar: 'assets/images/avatar-4.jpg',
        time: '1 วันที่แล้ว',
        likes: 76,
        comments: 19,
        liked: false,
        excerpt: 'การที่กล้องเคลื่อนตามเจ้าแมวดำในระดับสายตาของสัตว์ ทำให้ผู้ชมรู้สึกเหมือนลอยอยู่บนเรือลำเดียวกันโดยไม่ต้องพึ่งพาบทสนทนาเลย'
      },
      {
        id: 'thread-4',
        img: 'assets/images/bts-master-scene.jpg',
        tag: 'Director Spotlight',
        title: 'เปรียบเทียบการกำกับตัวละครหญิงของ Coralie Fargeat ใน The Substance และ Sean Baker ใน Anora',
        author: 'PalmeDorClub',
        avatar: 'assets/images/avatar-3.jpg',
        time: '2 วันที่แล้ว',
        likes: 115,
        comments: 31,
        liked: false,
        excerpt: 'สองภาพยนตร์ตัวเต็งรางวัลใหญ่ปีนี้ที่ถ่ายทอดแรงกดดันของสังคมผ่านการแสดงที่ทุ่มสุดตัวของนักแสดงนำหญิงทั้งสองคน'
      }
    ];


    // ====================================================
    // PEOPLE DATABASE (ACTORS, DIRECTORS, WRITERS) & FILMOGRAPHY ENGINE
    // ====================================================
    const DEFAULT_MOVIES_SNAPSHOT = JSON.parse(JSON.stringify(MOVIES));

    const AVATAR_PRESETS = [
      MOVIES[0].cast[0].img,
      MOVIES[0].cast[1].img,
      MOVIES[0].cast[2].img,
      MOVIES[0].cast[3].img
    ];

    const POSTER_PRESETS = [
      MOVIES[0].poster,
      MOVIES[1].poster,
      MOVIES[2].poster,
      MOVIES[3].poster,
      MOVIES[4].poster
    ];

    // Demo producers per movie (replaced by real TMDB crew once TMDB is connected)
    const DEMO_PRODUCERS = {
      'dune-2': ['Mary Parent', 'Cale Boyter'], 'the-substance': ['Tim Bevan', 'Eric Fellner'],
      'past-lives': ['Christine Vachon', 'Pamela Koffler'], 'flow': ['Matīss Kaža', 'Ron Dyens'], 'anora': ['Alex Coco', 'Samantha Quan']
    };
    MOVIES.forEach(m => { if (!m.producers && DEMO_PRODUCERS[m.id]) m.producers = DEMO_PRODUCERS[m.id]; });

    const INITIAL_PEOPLE_DB = {
      'Timothée Chalamet': {
        name: 'Timothée Chalamet',
        type: 'Actor',
        gender: 'M',
        avatar: MOVIES[0].cast[0].img,
        bio: 'นักแสดงหนุ่มแถวหน้าของฮอลลีวูดผู้ได้รับการเสนอชื่อเข้าชิงรางวัลออสการ์ มีเสน่ห์ในการถ่ายทอดตัวละครที่มีความซับซ้อนทางอารมณ์ทั้งในภาพยนตร์ไซไฟมหากาพย์และดราม่าอินดี้',
        notableWorks: ['Call Me by Your Name (2017)', 'Dune: Part One (2021)', 'Bones and All (2022)', 'Wonka (2023)', 'A Complete Unknown (2024)']
      },
      'Zendaya': {
        name: 'Zendaya',
        type: 'Actor / Producer',
        gender: 'F',
        avatar: MOVIES[0].cast[1].img,
        bio: 'นักแสดงและโปรดิวเซอร์เจ้าของรางวัล Emmy Awards 2 สมัย โดดเด่นด้วยพลังการแสดงผ่านสายตาและบทบาทที่ท้าทายในภาพยนตร์ระดับโลก',
        notableWorks: ['Dune: Part One (2021)', 'Spider-Man: No Way Home (2021)', 'Challengers (2024)', 'Euphoria (Series)']
      },
      'Rebecca Ferguson': {
        name: 'Rebecca Ferguson',
        type: 'Actor',
        gender: 'F',
        avatar: MOVIES[0].cast[2].img,
        bio: 'นักแสดงสาวชาวสวีเดนผู้มีเอกลักษณ์เฉพาะตัวในการรับบทตัวละครหญิงที่ทรงพลัง ลึกลับ และเด็ดเดี่ยว',
        notableWorks: ['Mission: Impossible – Fallout (2018)', 'Doctor Sleep (2019)', 'Dune: Part One (2021)', 'Silo (Series)']
      },
      'Austin Butler': {
        name: 'Austin Butler',
        type: 'Actor',
        gender: 'M',
        avatar: MOVIES[0].cast[3].img,
        bio: 'นักแสดงหนุ่มเจ้าของรางวัล Golden Globe และ BAFTA ผู้ทุ่มเทให้กับการเปลี่ยนโฉมและน้ำเสียงเพื่อสวมวิญญาณตัวละครอย่างสมบูรณ์แบบ',
        notableWorks: ['Once Upon a Time in Hollywood (2019)', 'Elvis (2022)', 'The Bikeriders (2024)']
      },
      'Denis Villeneuve': {
        name: 'Denis Villeneuve',
        type: 'Director',
        avatar: MOVIES[0].cast[0].img,
        bio: 'ผู้กำกับภาพยนตร์ชาวแคนาดาระดับมาสเตอร์พีซ ผู้เชี่ยวชาญการสร้างโลกไซไฟและทริลเลอร์ที่มีงานภาพยิ่งใหญ่ ลุ่มลึก และเปี่ยมด้วยปรัชญา',
        notableWorks: ['Prisoners (2013)', 'Sicario (2015)', 'Arrival (2016)', 'Blade Runner 2049 (2017)', 'Dune: Part One (2021)']
      },
      'Jon Spaihts': {
        name: 'Jon Spaihts',
        type: 'Writer',
        avatar: MOVIES[0].cast[3].img,
        bio: 'นักเขียนบทภาพยนตร์ไซไฟแถวหน้าของวงการ ผู้อยู่เบื้องหลังการดัดแปลงวรรณกรรมวิทยาศาสตร์ระดับตำนานสู่จอภาพยนตร์',
        notableWorks: ['Prometheus (2012)', 'Doctor Strange (2016)', 'Dune: Part One (2021)']
      },
      'Demi Moore': {
        name: 'Demi Moore',
        type: 'Actor',
        gender: 'F',
        avatar: MOVIES[1].cast[0].img,
        bio: 'นักแสดงหญิงระดับไอคอนแห่งยุค 90s ที่กลับมาสร้างปรากฏการณ์ครั้งสำคัญด้วยการแสดงที่กล้าหาญและทรงพลังที่สุดในชีวิตการแสดง',
        notableWorks: ['Ghost (1990)', 'A Few Good Men (1992)', 'G.I. Jane (1997)', 'Margin Call (2011)']
      },
      'Margaret Qualley': {
        name: 'Margaret Qualley',
        type: 'Actor',
        gender: 'F',
        avatar: MOVIES[1].cast[1].img,
        bio: 'นักแสดงสาวมากความสามารถที่มีพื้นฐานนักบัลเลต์ โดดเด่นในการเลือกรับบทบาทสุดท้าทายในภาพยนตร์ผู้กำกับแถวหน้า',
        notableWorks: ['Once Upon a Time in Hollywood (2019)', 'Maid (2021)', 'Poor Things (2023)', 'Kinds of Kindness (2024)']
      },
      'Dennis Quaid': {
        name: 'Dennis Quaid',
        type: 'Actor',
        gender: 'M',
        avatar: MOVIES[1].cast[2].img,
        bio: 'นักแสดงรุ่นใหญ่ฝีมือเก๋าที่มีผลงานหลากหลายแนวตลอดระยะเวลากว่า 4 ทศวรรษในฮอลลีวูด',
        notableWorks: ['The Right Stuff (1983)', 'Far from Heaven (2002)', 'The Day After Tomorrow (2004)']
      },
      'Coralie Fargeat': {
        name: 'Coralie Fargeat',
        type: 'Writer / Director',
        avatar: MOVIES[1].cast[3].img,
        bio: 'ผู้กำกับและนักเขียนบทชาวฝรั่งเศสเจ้าของรางวัลบทภาพยนตร์ยอดเยี่ยมจากเทศกาลหนังเมืองคานส์ โดดเด่นด้วยสไตล์ภาพจัดจ้านและการเสียดสีสังคม',
        notableWorks: ['Revenge (2017)', 'Reality+ (2014)']
      },
      'Greta Lee': {
        name: 'Greta Lee',
        type: 'Actor',
        gender: 'F',
        avatar: MOVIES[2].cast[0].img,
        bio: 'นักแสดงชาวอเมริกันเชื้อสายเกาหลีที่ถ่ายทอดความรู้สึกซับซ้อนของการจากลาและการเติบโตได้อย่างละเมียดละไม',
        notableWorks: ['Russian Doll (Series)', 'The Morning Show (Series)', 'Spider-Man: Across the Spider-Verse (2023)']
      },
      'Teo Yoo': {
        name: 'Teo Yoo',
        type: 'Actor',
        gender: 'M',
        avatar: MOVIES[2].cast[1].img,
        bio: 'นักแสดงหนุ่มชาวเกาหลีใต้ที่เติบโตในเยอรมนี เจ้าของรางวัลและคำชมระดับนานาชาติจากการแสดงที่ละเอียดอ่อน',
        notableWorks: ['Leto (2018)', 'Vertigo (2019)', 'Decision to Leave (2022)']
      },
      'John Magaro': {
        name: 'John Magaro',
        type: 'Actor',
        gender: 'M',
        avatar: MOVIES[2].cast[2].img,
        bio: 'นักแสดงสายอินดี้คุณภาพที่มีผลงานร่วมกับผู้กำกับชื่อดังมากมาย โดดเด่นในการถ่ายทอดความเป็นมนุษย์ที่อบอุ่นและจริงใจ',
        notableWorks: ['Carol (2015)', 'The Big Short (2015)', 'First Cow (2019)', 'September 5 (2024)']
      },
      'Celine Song': {
        name: 'Celine Song',
        type: 'Writer / Director',
        avatar: MOVIES[2].cast[3].img,
        bio: 'นักเขียนบทละครเวทีและผู้กำกับชาวแคนาดาเชื้อสายเกาหลี ผู้สร้างชื่อจากภาพยนตร์เรื่องแรกที่เข้าชิงรางวัลออสการ์สาขาภาพยนตร์ยอดเยี่ยมและบทภาพยนตร์ดั้งเดิมยอดเยี่ยม',
        notableWorks: ['Endlings (Play)', 'The Wheel of Time (Series Writer)']
      },
      'Gints Zilbalodis': {
        name: 'Gints Zilbalodis',
        type: 'Director',
        avatar: MOVIES[3].cast[0].img,
        bio: 'ผู้กำกับ แอนิเมเตอร์ และนักประพันธ์ดนตรีชาวลัตเวีย ผู้สร้างแอนิเมชันอิสระจนคว้ารางวัลออสการ์และลูกโลกทองคำ',
        notableWorks: ['Away (2019)', 'Priorities (2014)']
      },
      'Mikey Madison': {
        name: 'Mikey Madison',
        type: 'Actor',
        gender: 'F',
        avatar: MOVIES[4].cast[0].img,
        bio: 'นักแสดงสาวดาวรุ่งเจ้าของรางวัลออสการ์และ BAFTA สาขานักแสดงนำหญิงยอดเยี่ยมจากบทบาทอันทรงพลังใน Anora',
        notableWorks: ['Better Things (Series)', 'Once Upon a Time in Hollywood (2019)', 'Scream (2022)']
      },
      'Yura Borisov': {
        name: 'Yura Borisov',
        type: 'Actor',
        gender: 'M',
        avatar: MOVIES[4].cast[1].img,
        bio: 'นักแสดงยอดฝีมือผู้ได้รับการเสนอชื่อเข้าชิงรางวัลออสการ์สาขานักแสดงสมทบชายยอดเยี่ยม ถ่ายทอดอารมณ์ผ่านความเงียบได้อย่างน่าทึ่ง',
        notableWorks: ['Compartment No. 6 (2021)', 'Captain Volkonogov Escaped (2021)']
      },
      'Mark Eydelshteyn': {
        name: 'Mark Eydelshteyn',
        type: 'Actor',
        gender: 'M',
        avatar: MOVIES[4].cast[2].img,
        bio: 'นักแสดงหนุ่มรุ่นใหม่ที่มีพลังงานล้นเหลือและจังหวะคอมเมดี้ที่เป็นธรรมชาติ',
        notableWorks: ['The Land of Sasha (2022)', 'One Hundred Years Ahead (2024)']
      },
      'Sean Baker': {
        name: 'Sean Baker',
        type: 'Director',
        avatar: MOVIES[4].cast[3].img,
        bio: 'ผู้กำกับภาพยนตร์อิสระชาวอเมริกันเจ้าของรางวัล Palme d’Or และ 4 รางวัลออสการ์จาก Anora โดดเด่นด้วยการเล่าเรื่องผู้คนชายขอบด้วยความเข้าใจและมีอารมณ์ขัน',
        notableWorks: ['Tangerine (2015)', 'The Florida Project (2017)', 'Red Rocket (2021)']
      },
      'Mary Parent': {
        name: 'Mary Parent',
        type: 'Producer',
        avatar: AVATAR_PRESETS[0 % AVATAR_PRESETS.length],
        bio: 'โปรดิวเซอร์ภาพยนตร์เรื่อง Dune: Part Two',
        notableWorks: ['Dune: Part Two (2024)', 'Dune: Part One (2021)']
      },
      'Cale Boyter': {
        name: 'Cale Boyter',
        type: 'Producer',
        avatar: AVATAR_PRESETS[1 % AVATAR_PRESETS.length],
        bio: 'โปรดิวเซอร์ภาพยนตร์เรื่อง Dune: Part Two',
        notableWorks: ['Dune: Part Two (2024)', 'Dune: Part One (2021)']
      },
      'Tim Bevan': {
        name: 'Tim Bevan',
        type: 'Producer',
        avatar: AVATAR_PRESETS[2 % AVATAR_PRESETS.length],
        bio: 'โปรดิวเซอร์ภาพยนตร์เรื่อง The Substance',
        notableWorks: ['The Substance']
      },
      'Eric Fellner': {
        name: 'Eric Fellner',
        type: 'Producer',
        avatar: AVATAR_PRESETS[3 % AVATAR_PRESETS.length],
        bio: 'โปรดิวเซอร์ภาพยนตร์เรื่อง The Substance',
        notableWorks: ['The Substance']
      },
      'Christine Vachon': {
        name: 'Christine Vachon',
        type: 'Producer',
        avatar: AVATAR_PRESETS[4 % AVATAR_PRESETS.length],
        bio: 'โปรดิวเซอร์ภาพยนตร์เรื่อง Past Lives',
        notableWorks: ['Past Lives']
      },
      'Pamela Koffler': {
        name: 'Pamela Koffler',
        type: 'Producer',
        avatar: AVATAR_PRESETS[5 % AVATAR_PRESETS.length],
        bio: 'โปรดิวเซอร์ภาพยนตร์เรื่อง Past Lives',
        notableWorks: ['Past Lives']
      },
      'Matīss Kaža': {
        name: 'Matīss Kaža',
        type: 'Producer',
        avatar: AVATAR_PRESETS[6 % AVATAR_PRESETS.length],
        bio: 'โปรดิวเซอร์ภาพยนตร์เรื่อง Flow',
        notableWorks: ['Flow']
      },
      'Ron Dyens': {
        name: 'Ron Dyens',
        type: 'Producer',
        avatar: AVATAR_PRESETS[7 % AVATAR_PRESETS.length],
        bio: 'โปรดิวเซอร์ภาพยนตร์เรื่อง Flow',
        notableWorks: ['Flow']
      },
      'Alex Coco': {
        name: 'Alex Coco',
        type: 'Producer',
        avatar: AVATAR_PRESETS[8 % AVATAR_PRESETS.length],
        bio: 'โปรดิวเซอร์ภาพยนตร์เรื่อง Anora',
        notableWorks: ['Anora']
      },
      'Samantha Quan': {
        name: 'Samantha Quan',
        type: 'Producer',
        avatar: AVATAR_PRESETS[9 % AVATAR_PRESETS.length],
        bio: 'โปรดิวเซอร์ภาพยนตร์เรื่อง Anora',
        notableWorks: ['Anora']
      }
    };

    let PEOPLE_DB = JSON.parse(JSON.stringify(INITIAL_PEOPLE_DB));

    // Only per-user state is stored (watched / liked / watchlist / reviews), keyed by movie id.
    // Movie facts and people come from this file now and from TMDB later — never from localStorage.
    function loadPersistedData() {
      if (window.NuaTMDB) MOVIES.forEach(m => NuaTMDB.applyFlags(m));
    }

    function savePersistedData() {
      if (window.NuaTMDB) NuaTMDB.saveFlags(MOVIES);
    }

    if (window.NuaSite) { NuaSite.appendCustomMovies(MOVIES); NuaSite.appendCustomPeople(PEOPLE_DB); NuaSite.applyLinks(MOVIES, PEOPLE_DB); NuaSite.applyRelated(MOVIES); }
    loadPersistedData();

    // Sync any cast/director/writer in MOVIES into PEOPLE_DB so every name has a profile entry
    function syncPeopleFromMovies() {
      MOVIES.forEach((m, mIdx) => {
        if (m.director) {
          const dName = m.director.trim();
          if (dName && !PEOPLE_DB[dName]) {
            PEOPLE_DB[dName] = {
              name: dName,
              type: 'Director',
              avatar: AVATAR_PRESETS[mIdx % AVATAR_PRESETS.length],
              bio: `ผู้กำกับภาพยนตร์เรื่อง ${m.title} (${m.year}) ในระบบ nua✦`,
              notableWorks: []
            };
          }
        }
        if (m.writer) {
          const wName = m.writer.trim();
          if (wName && !PEOPLE_DB[wName]) {
            PEOPLE_DB[wName] = {
              name: wName,
              type: 'Writer',
              avatar: AVATAR_PRESETS[(mIdx + 1) % AVATAR_PRESETS.length],
              bio: `ผู้เขียนบทภาพยนตร์เรื่อง ${m.title} (${m.year}) ในระบบ nua✦`,
              notableWorks: []
            };
          }
        }
        (m.producers || []).forEach((pn, pIdx) => {
          const n = (pn || '').trim();
          if (n && !PEOPLE_DB[n]) {
            PEOPLE_DB[n] = {
              name: n,
              type: 'Producer',
              avatar: AVATAR_PRESETS[(mIdx + pIdx + 2) % AVATAR_PRESETS.length],
              bio: `โปรดิวเซอร์ภาพยนตร์เรื่อง ${m.title} (${m.year}) ในระบบ nua✦`,
              notableWorks: []
            };
          }
        });
        (m.cast || []).forEach((c, cIdx) => {
          const cName = (c.name || '').trim();
          if (cName && !PEOPLE_DB[cName]) {
            PEOPLE_DB[cName] = {
              name: cName,
              gender: c.gender,
              type: (c.type || 'Actor').replace(/[()]/g, ''),
              avatar: c.img || AVATAR_PRESETS[cIdx % AVATAR_PRESETS.length],
              bio: `นักแสดงและทีมงานจากภาพยนตร์เรื่อง ${m.title} (${m.year}) รับบทเป็น ${c.role || 'Main Cast'}`,
              notableWorks: []
            };
          }
        });
      });
    }


// Normalize asset paths when running inside /pages/*.html
function normalizeAssetPathsInStore() {
  if (!ASSET_PREFIX) return;
  MOVIES.forEach(m => {
    m.poster = resolveAssetPath(m.poster);
    m.detailPoster = resolveAssetPath(m.detailPoster);
    if (m.featuredReview && m.featuredReview.avatar) {
      m.featuredReview.avatar = resolveAssetPath(m.featuredReview.avatar);
    }
    (m.cast || []).forEach(c => { c.img = resolveAssetPath(c.img); });
    (m.bts || []).forEach(b => { b.img = resolveAssetPath(b.img); });
  });
  VIP_ITEMS.forEach(v => {
    v.img = resolveAssetPath(v.img);
    (v.chapters || []).forEach(ch => { ch.img = resolveAssetPath(ch.img); });
  });
  COMMUNITY_THREADS.forEach(t => {
    t.avatar = resolveAssetPath(t.avatar);
    if (t.img) t.img = resolveAssetPath(t.img);
  });
  Object.values(PEOPLE_DB).forEach(p => {
    if (p && p.avatar) p.avatar = resolveAssetPath(p.avatar);
  });
}

syncPeopleFromMovies();
normalizeAssetPathsInStore();
