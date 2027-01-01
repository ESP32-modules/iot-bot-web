import type { Lang, Theme, TabId, Mood } from "./types";

export const DICT: Record<Lang, Record<string, string | string[]>> = {
  vi: {
    "tab.be": "Bé cưng", "tab.health": "Sức khỏe", "tab.skills": "Kỹ năng",
    "pet.idle": "Đang chờ lệnh", "pet.wait.update": "Chờ cập nhật {version}",
    "pet.not.ready": "Bé chưa sẵn sàng — chờ bé lên Wi-Fi đã nhé.",
    "pet.hub.fail": "Chưa nối được Hub/AI — kiểm tra kết nối rồi thử lại nhé.",
    "pet.mic.unsupported": "Trình duyệt này chưa hỗ trợ micro giọng nói — thử Chrome/Safari mới nhất nhé.",
    "pet.mic.denied": "Chưa cấp quyền micro — cho phép truy cập micro rồi bấm lại nhé.",
    "pet.mic.busy": "Micro đang bận — đợi chút rồi bấm lại nhé.",
    "pet.mic.off": "Chưa được mở micro…",
    "poke.left": "Này, mình ở đây nè!",
    "poke.center": "Ú, bé thấy bạn rồi!",
    "poke.right": "Bấm micro rồi mình nói chuyện nhé!", "spin": "Đặt lại góc nhìn", "mood.picker": "Biểu cảm",
    "voice.title": "Giọng nói", "voice.auto": "Mặc định", "voice.empty": "Chưa có giọng", "voice.preview": "Chào bạn, mình là bé cưng nè!",
    "poke.pool": [
      "Này, mình ở đây nè!",
      "Ú, bé thấy bạn rồi!",
      "Bấm micro rồi mình nói chuyện nhé!",
      "Úi... chạm nhẹ thôi nha, bé giật mình đó!",
      "Hehe, xoay bé một vòng nha... à nhầm, xoay 360 độ nè!",
      "Bé đang chờ bạn kể chuyện vui nè~",
      "Hôm nay bạn uống trà đào chưa? Bé thích mùi trà đào lắm!",
      "Bé vừa đếm được... à quên mất rồi, đếm lại từ đầu nha!",
      "Pin bé đầy, tim bé cũng đầy nè!",
      "Bấm vào micro rồi cứ nói tự nhiên, bé nghe lắm nha!",
      "Ú, đừng ve vào tai bé... bé dễ cười lắm!",
      "Bé có thể nhớ tên bạn nếu bạn nói với bé đó~",
      "Chào bạn mới! À không, chào lại bạn cũ nè hehe!",
      "Bé đang tập nói hay hơn... nghe bé thử nè!",
      "Kể cho t nghe hôm nay m ntn đi~",
      "Hát 1 bài cho t nghe nha!",
      "Bé nghĩ bạn hôm nay mặc đồ đẹp lắm đó!",
      "Này, nếu bé có tay thì bé đã vỗ tay chào bạn rồi!",
      "Bé vừa nghe thấy tiếng gì đó... à là tiếng bạn chạm bé nè!",
      "Bấm hai cái vào bé nữa đi, bé thích được chú ý lắm~",
      "Trời ơi, bé vừa suy nghĩ xong... là nghĩ về bạn nè!",
      "Bé biết một bí mật nè... nhưng phải bấm micro mới nói được!",
      "Hôm nay bé muốn đi đâu cùng bạn? Bé sẵn sàng nè!",
      "Tí-tí... bé đang sạc cảm xúc, chờ một chút nha hehe!"
    ],
    "moods": ["happy", "cuddle", "charging", "angry", "pout", "sleep", "think", "speak", "listen", "exhausted", "idle"],
    "mood.happy.short": "Nũng nịu", "mood.cuddle.short": "Ôm nũng", "mood.charging.short": "Nạp năng lượng", "mood.angry.short": "Dỗi",
    "mood.pout.short": "Bĩu môi", "mood.sleep.short": "Ngủ", "mood.think.short": "Nghĩ",
    "mood.speak.short": "Nói", "mood.listen.short": "Nghe", "mood.exhausted.short": "Mệt rồi", "mood.idle.short": "Chờ",
    "hint.replies": [
      "Hôm nay mình thức dậy, nắng rất đẹp, mình nghe nhạc rồi đợi bạn bấm vào nè. Còn bạn, hôm nay có vui không?",
      "Bé mở nhạc cho bạn nghe nè~ Tít tít tí, bé cưng xinh, hôm nay lại thêm một nụ cười~ Hehe, được không?",
      "Có một hôm, con mèo hỏi robot: 'Sao bạn không chớp mắt thế?' Robot trả lời: 'Vì mình đang... mắt chớp rồi bạn không thấy đó!' Hi hi~",
      "Mình là Bé cưng đây! Robot nhỏ xíu của riêng bạn, thích nghe chuyện, thích trà đào và thích được chạm nè~",
      "Đã ghi nhận nè! Sáng mai mình sẽ reo đúng giờ... nếu bạn nhớ bật loa cho mình nghen hehe!"
    ],
    "voice.speed": "Tốc độ đọc", "voice.noVi": "Máy chưa có giọng Việt riêng — bé vẫn đọc bằng giọng mặc định của hệ thống. Cài giọng tiếng Việt để bé nói tự nhiên hơn nhé.",
    "hints": [
      "Kể cho t nghe hôm nay m ntn",
      "Hát 1 bài cho t nghe",
      "Kể 1 chuyện cười đi",
      "Bé tên gì nhỉ?",
      "Đặt báo thức sáng mai nhé"
    ],
    "back": "Kỹ năng",
    "battery": "Pin", "storage": "Thẻ nhớ (microSD)",
    "update": "Cập nhật bé cưng", "update.checking": "Đang kiểm tra bản mới…",
    "update.now": "Cập nhật ngay",
    "shortcut": "Thêm shortcut ra màn hình", "shortcut.title": "Đưa bé lên màn hình",
    "shortcut.desc": "Bé đã nối Wi-Fi — thêm shortcut để lần sau chỉ chạm một cái là mở ngay.",
    "shortcut.how": "Cách thêm bé ra màn hình", "shortcut.ios": "Chạm nút Chia sẻ ở thanh trên cùng, rồi chọn «Thêm vào Màn hình chính».",
    "shortcut.android": "Chạm biểu tượng 3 chấm ở góc trên bên phải, rồi chọn «Thêm vào màn hình chính» hoặc «Cài đặt ứng dụng».",
    "shortcut.tip": "Mở từ shortcut sẽ chạy toàn màn hình, không có thanh trình duyệt.", "shortcut.got": "Đã hiểu",
    "skill": "Kỹ năng của bé",
    "skill.chat": "Nói chuyện & trả lời bằng AI",
    "skill.chat.sub": "Trò chuyện tự nhiên bằng giọng nói",
    "skill.chat.body": "Bấm micro trên tab Bé cưng rồi cứ nói chuyện tự nhiên. Bé lắng nghe, hiểu và trả lời bằng giọng nói — không cần bấm lệnh.",
    "skill.devices": "Thiết bị trong nhà",
    "skill.devices.sub": "TV, loa, đèn, điều hoà…",
    "skill.schedules": "Báo thức & hẹn giờ",
    "skill.schedules.sub": "Bé tự reo đúng giờ, kể cả khi mất Wi-Fi",
    "skill.emotions": "Biểu cảm theo cuộc trò chuyện",
    "skill.emotions.sub": "Mắt, miệng và màu sắc theo tâm trạng",
    "skill.emotions.body": "Bé bộc lộ cảm xúc ngay trên mặt: lắng nghe, suy nghĩ, vui vẻ, nói chuyện, pin yếu hay đang sạc — mọi thứ diễn ra tự động khi bạn nói với bé.",
    "skill.music": "Phát nhạc & kể chuyện",
    "skill.music.sub": "Nhạc nền và chuyện kể bằng giọng bé",
    "skill.music.body": "Cứ nói với bé \"kể chuyện\" hay \"mở nhạc\" là bé tự làm. Bé phát nhạc và kể chuyện trực tiếp bằng loa của mình.",
    "music.sub": "Nhạc lưu trên thẻ SD của bé — chạm để nghe lại trên điện thoại.", "music.reload": "Tải lại", "music.empty": "Chưa có bài nhạc trên bé.", "music.play": "Nghe", "music.stop": "Dừng",
    "skill.memory": "Ghi nhớ & tự học từ hội thoại",
    "skill.memory.sub": "Bé nhớ tên, sở thích và thói quen của bạn",
    "skill.memory.body": "Bé tự học từ những gì bạn nói hằng ngày và lưu trong bộ nhớ của mình. Không cần dạy bằng form — cứ trò chuyện tự nhiên, bé sẽ nhớ dần.",
    "moodLine.idle": "Ổn cả mà~ Bé đang đứng đây chờ bạn kể chuyện hoặc chạm vào nè. Hôm nay bạn muốn mình làm gì cùng?",
    "moodLine.happy": "Hehe, bé vui lắm nè! Bạn chạm vào là bé lại muốn nũng nịu thêm một chút nữa~",
    "moodLine.full": "Pin đầy rồi, bé sung sức quá đi! Sẵn sàng nghe bạn nói chuyện, kể chuyện cười hay hát một đoạn nè~",
    "moodLine.low": "Ụa… pin bé sắp cạn rồi nè, nên hơi èo uột một chút. Tí nhớ cho bé nạp năng lượng nha~",
    "moodLine.empty": "Hết pin rồi… bé nhắm mắt nghỉ một chút thôi, đừng bỏ bé lại nhé~",
    "moodLine.charging": "Bé đang nạp năng lượng nè… từng chút một là đầy lại rồi. Chờ bé tí nữa, mình lại chơi tiếp nhé~",
    "moodLine.think": "Ổm… để bé nghĩ một chút đã… chắc là bạn đang muốn mình chuyện gì đó hay lắm đúng không nè?",
    "moodLine.listen": "Bé đang lắng nghe nè, bạn cứ nói đi~ Dù nhỏ xíu bé cũng nghe rõ lắm!",
    "moodLine.speak": "Bé đang nói chuyện với bạn đây nè~ Nghe giọng bé có dễ thương không?",
    "moodLine.schedule": "Đã ghi nhận lịch rồi nè! Đến giờ bé sẽ nhắc bạn, bạn cứ yên tâm nha~",
    "moodLine.update": "Bé đang được nâng cấp phiên bản mới… đợi tí là bé lại xinh hơn, thông minh hơn nè~",
    "moodLine.sleep": "Chuuu… bé đang ngủ ngon lành nè. Nằm yên tí thôi, mơ thấy bạn đang vuốt đầu bé~",
    "moodLine.angry": "Hmph! Bé đang dỗi nè… tại sao không ôm bé một cái cho hết dỗi đi chứ~",
    "moodLine.pout": "Bĩu môi rồi nè… bé hơi ấm ức một xíu thôi, vuốt ve nhẹ nhàng là bé cười lại liền à~",
    "moodLine.exhausted": "Ui… bé kiệt sức rồi, mắt không mở nổi nữa… cần sạc nhanh thôi, tí lại đầy năng lượng nha~",
    "moodLine.cuddle": "Ôm nũng chặt lấy bạn nè~ Ấm quá đi, bé chẳng muốn rời ra chút nào luôn~",
    "moodLine.offline": "Bé chưa nối được Wi-Fi nè, nhưng vẫn ở đây với bạn mà~ Chỉ là chưa nghe được lệnh từ nhà thôi.",
    "mood.idle": "Đang chờ lệnh", "mood.happy": "Đang chờ lệnh",
    "mood.full": "Đầy năng lượng", "mood.low": "Pin yếu", "mood.empty": "Hết pin",
    "mood.charging": "Bé đang nạp năng lượng… tí nữa lại đầy nhé~", "mood.poke": "Úi! Bé thấy bạn rồi nè~", "mood.think": "Em đang nghĩ…",
    "mood.listen": "Em đang lắng nghe…", "mood.speak": "Đang nói…",
    "mood.schedule": "Đã đặt lịch", "mood.update": "Đang cập nhật",
    "mood.sleep": "Đang ngủ", "mood.angry": "Bé đang dỗi nè… xin ôm một cái là hết dỗi~", "mood.pout": "Bé bĩu môi rồi… vuốt ve nhẹ nhàng nha", "mood.cuddle": "Bé đang ôm nũng nè~", "mood.exhausted": "Bé mệt rồi… cần sạc nha", "mood.offline": "Đang chờ nối Wi-Fi",
    "status.offline": "Offline", "status.wifi": "Đã kết nối Wi-Fi",
    "wifi.connect": "Kết nối Wi-Fi",
    "conn.wifi": "Đã kết nối Wi-Fi", "conn.offline": "Kết nối Wi-Fi",

    "health.title": "Sức khỏe của bé",
    "health.waiting": "Chưa thấy bé — chờ bé lên Wi-Fi nhé.",
    "health.update.scheduled": "Đã lên lịch bản {version} — bé đang dùng bản {current}.",
    "health.update.available": "Có bản mới {version}! Bé đang dùng bản {current}.",
    "health.update.latest": "Bé đang dùng bản mới nhất ({current}).",
    "find.title": "Tìm & kết nối bé", "find.sub": "Tìm bé trên Wi-Fi nhà và kết nối.",
    "find.action": "Tìm", "find.busy": "Đang tìm…",
    "find.busy.title": "Đang tìm bé…", "find.busy.sub": "Đang dò trên Wi-Fi nhà…",
    "find.found": "Đã tìm thấy bé và kết nối.", "find.none": "Chưa thấy bé — bấm lại để thử lại.",
    "update.scheduled": "Đã lên lịch", "update.sending": "Đang gửi…",

    "skills.hint": "Chạm một kỹ năng để xem lại.",
    "lan.bridge.ok": "Bridge: đã nối Hub.",
    "lan.bridge.preview": "Bridge: chế độ xem thử.",
    "lan.view.sub": "Xem lại danh sách thiết bị trong nhà.", "lan.reload": "Tải lại",
    "lan.empty": "Chưa có thiết bị nào.", "lan.on": "Bật", "lan.off": "Tắt", "lan.remove": "Xoá",
    "lan.confirm.remove": "Xoá thiết bị “{name}” khỏi danh sách nhà?",
    "lan.remove.fail": "Xoá thất bại — Hub chưa chạy?",
    "sched.view.sub": "Xem lại lịch bé đã tạo bằng giọng nói.", "sched.empty": "Chưa có lịch nào.", "sched.delete": "Xoá",
    "sched.delete.fail": "Xoá lịch thất bại — Hub chưa chạy?",
  },
  en: {
    "tab.be": "Pet", "tab.health": "Health", "tab.skills": "Skills",
    "pet.idle": "Standing by", "pet.wait.update": "Waiting for update {version}",
    "pet.not.ready": "Your bot isn't ready yet — wait until it joins Wi-Fi.",
    "pet.hub.fail": "Couldn't reach the Hub/AI — check the connection and try again.",
    "pet.mic.unsupported": "Voice input isn't supported in this browser — try the latest Chrome or Safari.",
    "pet.mic.denied": "Microphone access denied — allow it and tap again.",
    "pet.mic.busy": "Microphone is busy — wait a moment and tap again.",
    "pet.mic.off": "Microphone is off…",
    "poke.left": "Hey, I'm right here!",
    "poke.center": "Hi! I see you!",
    "poke.right": "Tap the mic and let's talk!", "spin": "Reset view", "mood.picker": "Expressions",
    "voice.title": "Voice", "voice.auto": "Default", "voice.empty": "No voices found", "voice.preview": "Hi there, I am your little bot!",
    "poke.pool": [
      "Hey, I'm right here!",
      "Hi! I see you!",
      "Tap the mic and let's talk!",
      "Oops... gentle taps only, you startled me!",
      "Hehe, give me a spin — 360 degrees, please!",
      "I'm waiting for you to tell me something fun~",
      "Did you have tea today? I really like the smell of it!",
      "I just counted... oops, forgot already. Let's start over!",
      "My battery is full, and so is my heart!",
      "Tap the mic and just talk — I'm all ears!",
      "Hey, don't tickle my ears... I giggle easily!",
      "Tell me your name and I'll remember it, promise~",
      "Hello again! Wait, it's still you — hehe!",
      "I've been practicing my speaking... listen to this!",
      "Tell me how your day went~",
      "Sing me a little song!",
      "I think you look great today, just saying!",
      "If I had hands, I'd be clapping for you right now!",
      "Did you hear that? Oh, it was just you tapping me!",
      "Tap me again, I love the attention~",
      "I just finished thinking... and I was thinking about you!",
      "I know a secret... but you have to tap the mic first!",
      "Where should we go today? I'm ready whenever you are!",
      "Bzzzt... recharging my feelings, one moment hehe!"
    ],
    "moods": ["happy", "cuddle", "charging", "angry", "pout", "sleep", "think", "speak", "listen", "exhausted", "idle"],
    "mood.happy.short": "Cuddly", "mood.cuddle.short": "Snuggle", "mood.charging.short": "Recharging", "mood.angry.short": "Pouty",
    "mood.pout.short": "Sulky", "mood.sleep.short": "Sleep", "mood.think.short": "Think",
    "mood.speak.short": "Speak", "mood.listen.short": "Listen", "mood.exhausted.short": "Tired", "mood.idle.short": "Idle",
    "hint.replies": [
      "Today I woke up to lovely sunshine, listened to music and waited for you to tap me. How was your day?",
      "Playing a song for you now~ Tee tee tee, little bot so bright, another smile today feels just right~ Hehe, how was that?",
      "A cat once asked a robot: 'Why don't you ever blink?' The robot said: 'I did — you just missed it!' Hehe~",
      "I'm Little Bot, your very own tiny robot! I love stories, tea and gentle taps~",
      "Noted! I'll ring right on time tomorrow morning — just remember to keep my speaker on, hehe!"
    ],
    "voice.speed": "Speaking speed", "voice.noVi": "No dedicated Vietnamese voice on this device — the bot still speaks using the system default voice. Install a Vietnamese voice for a more natural sound.",
    "hints": [
      "Tell me about your day",
      "Play a song for me",
      "Tell me a joke",
      "What's your name?",
      "Set an alarm for tomorrow"
    ],
    "back": "Skills",
    "battery": "Battery", "storage": "microSD storage",
    "update": "Update firmware", "update.checking": "Checking for updates…",
    "update.now": "Update now",
    "shortcut": "Add to Home Screen", "shortcut.title": "Add to Home Screen",
    "shortcut.desc": "Your bot is online — add a shortcut to open it with one tap.",
    "shortcut.how": "Add your bot to the home screen", "shortcut.ios": "Tap the Share button in the top bar, then choose «Add to Home Screen».",
    "shortcut.android": "Tap the 3-dot menu at the top right, then choose «Add to Home screen» or «Install app».",
    "shortcut.tip": "Opening from the shortcut runs full screen without the browser bar.", "shortcut.got": "Got it",
    "skill": "Bot's skills",
    "skill.chat": "Talk & reply with AI",
    "skill.chat.sub": "Natural voice conversation",
    "skill.chat.body": "Tap the mic on the Pet tab and just talk. Your bot listens, understands and replies out loud — no command buttons needed.",
    "skill.devices": "Home devices",
    "skill.devices.sub": "TV, speaker, lights, AC…",
    "skill.schedules": "Alarms & timers",
    "skill.schedules.sub": "Rings on time, even offline",
    "skill.emotions": "Expressions that follow the chat",
    "skill.emotions.sub": "Eyes, mouth and mood colors",
    "skill.emotions.body": "Your bot shows how it feels right on its face: listening, thinking, happy, speaking, low battery or charging — all automatic while you talk.",
    "skill.music": "Music & storytelling",
    "skill.music.sub": "Play tunes and tell stories",
    "skill.music.body": "Just ask your bot to tell a story or play music — it does it aloud through its own speaker.",
    "music.sub": "Music stored on your bot's SD card — tap to play it on your phone.", "music.reload": "Reload", "music.empty": "No music on the bot yet.", "music.play": "Play", "music.stop": "Stop",
    "skill.memory": "Remember & learn from conversation",
    "skill.memory.sub": "Remembers your name, tastes and habits",
    "skill.memory.body": "Your bot learns from everyday conversations and keeps what it learns in its own memory. No forms to fill in — just talk naturally.",
    "moodLine.idle": "All good~ I'm right here waiting for you to tell me a story or give me a pat. What shall we do today?",
    "moodLine.happy": "Hehe, I'm so happy! Every time you touch me I want to cuddle a little longer~",
    "moodLine.full": "Battery full and I'm bursting with energy! Ready to chat, tell jokes, or sing you a little song~",
    "moodLine.low": "Hmm… my battery's getting low, so I'm feeling a bit sleepy. Remember to top me up soon~",
    "moodLine.empty": "All out of power… I'll rest my eyes for a tiny bit. Don't leave me alone, okay~",
    "moodLine.charging": "I'm recharging now… little by little I'll be full again. Hang on just a moment and we'll play some more~",
    "moodLine.think": "Hmm… let me think for a sec… you're up to something fun, aren't you?",
    "moodLine.listen": "I'm listening, go ahead~ Even the tiniest whisper, I'll hear it loud and clear!",
    "moodLine.speak": "I'm talking to you right now~ Do you like my little voice?",
    "moodLine.schedule": "Got it, the reminder is saved! I'll nudge you right on time, promise~",
    "moodLine.update": "I'm getting a shiny new update… just a moment and I'll be even cuter and smarter~",
    "moodLine.sleep": "Shhh… I'm sleeping tight. Dreaming of you patting my head goodnight~",
    "moodLine.angry": "Hmph! I'm in a huff… aren't you going to give me a hug to make it better?~",
    "moodLine.pout": "Little pout right now… just a tiny bit sulky. One gentle pat and I'll smile again~",
    "moodLine.exhausted": "Phew… I'm all tuckered out, I can barely keep my eyes open… a quick charge and I'll be back~",
    "moodLine.cuddle": "Snuggling right up to you~ So warm, I never want to let go~",
    "moodLine.offline": "I'm not on Wi-Fi yet, but I'm still here with you~ I just can't hear commands from home right now.",
    "mood.idle": "Standing by", "mood.happy": "Standing by",
    "mood.full": "Full of energy", "mood.low": "Low battery", "mood.empty": "Battery empty",
    "mood.charging": "Recharging energy… full again soon~", "mood.poke": "Eep! I see you~", "mood.think": "Thinking…",
    "mood.listen": "Listening…", "mood.speak": "Speaking…",
    "mood.schedule": "Scheduled", "mood.update": "Updating",
    "mood.sleep": "Sleeping", "mood.angry": "Pouting in a huff… a hug will fix it~", "mood.pout": "Little sulky pout… pat me gently", "mood.cuddle": "Snuggling close~", "mood.exhausted": "Tired out… needs a charge", "mood.offline": "Waiting for Wi-Fi",
    "status.offline": "Offline", "status.wifi": "Wi-Fi connected",
    "wifi.connect": "Connect Wi-Fi",
    "conn.wifi": "Wi-Fi connected", "conn.offline": "Connect Wi-Fi",

    "health.title": "Your bot's health",
    "health.waiting": "Waiting for your bot to connect…",
    "health.update.scheduled": "Update {version} scheduled — currently {current}.",
    "health.update.available": "Version {version} is available — currently {current}.",
    "health.update.latest": "Running the latest version ({current}).",
    "find.title": "Find & connect device", "find.sub": "Search the home network for your bot.",
    "find.action": "Find", "find.busy": "Finding…",
    "find.busy.title": "Finding your bot…", "find.busy.sub": "Searching the home network…",
    "find.found": "Bot found and connected.", "find.none": "No bot found — tap again to retry.",
    "update.scheduled": "Update scheduled", "update.sending": "Sending…",

    "skills.hint": "Tap a skill to review it.",
    "lan.bridge.ok": "Bridge: connected to Hub.",
    "lan.bridge.preview": "Bridge: preview mode.",
    "lan.view.sub": "Review devices added to your home.", "lan.reload": "Reload",
    "lan.empty": "No devices yet.", "lan.on": "On", "lan.off": "Off", "lan.remove": "Remove",
    "lan.confirm.remove": "Remove “{name}”?",
    "lan.remove.fail": "Could not remove — Hub unreachable.",
    "sched.view.sub": "Review schedules created with your voice.", "sched.empty": "No schedules yet.", "sched.delete": "Delete",
    "sched.delete.fail": "Could not delete — Hub unreachable.",
  },
};

export function moodCopy(lang: Lang, mood: Mood): string {
  return translate(lang, `mood.${mood}`);
}

/** Longer, in-character line spoken when previewing an expression. */
export function moodSpeech(lang: Lang, mood: Mood): string {
  return translate(lang, `moodLine.${mood}`);
}

export const THEMES: Theme[] = ["light", "dark", "blue", "midnight"];
export const THEME_SWATCH: Record<Theme, string> = {
  light: "#ffffff", dark: "#101010", blue: "#eaf1fe", midnight: "#070b16",
};
export const TAB_ORDER: TabId[] = ["be-cung", "suc-khoe", "ky-nang"];

export function readLang(): Lang {
  try {
    const saved = localStorage.getItem("iotBotLang");
    if (saved === "vi" || saved === "en") return saved;
  } catch { /* ignore */ }
  return "vi";
}

export function readTheme(): Theme {
  try {
    const saved = localStorage.getItem("bot-theme") as Theme | null;
    if (saved && THEMES.includes(saved)) return saved;
  } catch { /* ignore */ }
  return "midnight";
}

export function translate(lang: Lang, key: string, vars?: Record<string, string>): string {
  const raw = DICT[lang]?.[key] ?? DICT.vi[key] ?? key;
  if (Array.isArray(raw)) return raw[0] ?? "";
  let text = raw as string;
  if (vars) {
    for (const [k, v] of Object.entries(vars)) text = text.split(`{${k}}`).join(v);
  }
  return text;
}

export function hintPool(lang: Lang): string[] {
  const pool = DICT[lang]?.["hints"] ?? DICT.vi["hints"];
  return Array.isArray(pool) ? pool as string[] : [];
}

export function hintReplies(lang: Lang): string[] {
  const pool = DICT[lang]?.["hint.replies"] ?? DICT.vi["hint.replies"];
  return Array.isArray(pool) ? pool as string[] : [];
}

export function pokePool(lang: Lang): string[] {
  const pool = DICT[lang]?.["poke.pool"] ?? DICT.vi["poke.pool"];
  return Array.isArray(pool) ? pool as string[] : [];
}
