// خرائط الترجمة
const translations = {
    ar: {
        title: "🌊 نظام مراقبة LUNIX",
        subtitle: "نظام مراقبة روبوت تنظيف الشباك – فريق LUNIX",
        uptime: "⏱️ التشغيل",
        alerts: "🔔 التنبيهات",
        vibration: "📊 مستوى الاهتزاز",
        status: "📡 الحالة",
        normal: "🟢 النظام يعمل بشكل طبيعي",
        warning: "🟡 اهتزاز عالي – الروبوت علق مؤقتاً",
        stuck: "🔴 <strong>تنبيه: الروبوت علق كلياً!</strong> تدخل مطلوب",
        auto_recovered: "🟡 علق مؤقت – الروبوت تحرر تلقائياً",
        fully_stuck: "🔴 تنبيه: الروبوت علق كلياً",
        depth: "🌊 عمق الروبوت",
        battery12: "🔋 بطارية 12V",
        battery74: "🔋 بطارية 7.4V",
        map: "🗺️ خريطة 2D LiDAR",
        logs: "📋 السجل (Recent Events)",
        update_note: "🔄 يتم التحديث التلقائي كل ثانيتين",
        btn_sound_off: "🔇 إيقاف/تشغيل الصوت",
        btn_sound_on: "🔊 تشغيل الصوت",
        btn_excel: "📥 تحميل البيانات (Excel)",
        btn_reset: "🗑️ إعادة تعيين السجل",
        btn_report: "📄 توليد تقرير يومي",
        btn_mode_dark: "🌙 تبديل الوضع",
        btn_mode_light: "☀️ الوضع النهاري",
        btn_lang_ar: "🌐 تبديل اللغة",
        btn_lang_en: "🌐 Switch Language",
        login_title: "🔐 تسجيل دخول",
        login_username: "اسم المستخدم",
        login_password: "كلمة المرور",
        login_submit: "دخول",
        login_error: "❌ بيانات خاطئة",
        report_generated: "تم إنشاء التقرير",
        report_saved: "تم حفظ التقرير في التقويم",
        alert_sent: "✉️ تم إرسال تنبيه إلى الإيميل",
        video_caption: "الروبوت علق",
        video_caption_en: "The robot is stuck"
    },
    en: {
        title: "🌊 LUNIX Monitoring System",
        subtitle: "Fishnet Cleaning Robot Monitoring – Team LUNIX",
        uptime: "⏱️ Uptime",
        alerts: "🔔 Alerts",
        vibration: "📊 Vibration Level",
        status: "📡 Status",
        normal: "🟢 System Running Normally",
        warning: "🟡 High Vibration – Robot Temporarily Stuck",
        stuck: "🔴 <strong>Alert: Robot Fully Stuck!</strong> Intervention Required",
        auto_recovered: "🟡 Temporary Stuck – Robot Recovered Automatically",
        fully_stuck: "🔴 Alert: Robot Fully Stuck",
        depth: "🌊 Robot Depth",
        battery12: "🔋 Battery 12V",
        battery74: "🔋 Battery 7.4V",
        map: "🗺️ 2D LiDAR Map",
        logs: "📋 Recent Events Log",
        update_note: "🔄 Auto-updating every 2 seconds",
        btn_sound_off: "🔇 Mute/Unmute Sound",
        btn_sound_on: "🔊 Sound On",
        btn_excel: "📥 Download Data (Excel)",
        btn_reset: "🗑️ Clear Log",
        btn_report: "📄 Generate Daily Report",
        btn_mode_dark: "🌙 Dark Mode",
        btn_mode_light: "☀️ Light Mode",
        btn_lang_ar: "🌐 تبديل اللغة",
        btn_lang_en: "🌐 Switch Language",
        login_title: "🔐 Login",
        login_username: "Username",
        login_password: "Password",
        login_submit: "Login",
        login_error: "❌ Invalid credentials",
        report_generated: "Report generated",
        report_saved: "Report saved to calendar",
        alert_sent: "✉️ Alert email sent",
        video_caption: "The robot is stuck",
        video_caption_en: "The robot is stuck"
    }
};

// تهيئة EmailJS
(function() {
    emailjs.init("YOUR-USER-ID-HERE");
})();

// العناصر
const logList = document.getElementById('log-list');
const alertSound = document.getElementById('alert-sound');
const videoOverlay = document.getElementById('video-overlay');
const alertVideo = document.getElementById('alert-video');
const videoCaption = document.getElementById('video-caption');
const loginScreen = document.getElementById('login-screen');
const loginForm = document.getElementById('login-form');
const loginError = document.getElementById('login-error');

let logCount = 0;
let alertCount = 0;
let soundEnabled = true;
let isFullyStuck = false;
let stuckTimer = 0;
const maxStuckDuration = 5;

let startTime = new Date();

// بطاريات
let battery12 = 100;
let battery74 = 100;

// خريطة LiDAR
const canvas = document.getElementById('robot-map');
const ctx = canvas.getContext('2d');
let robotX = 500;
let robotY = 150;
let angle = 0;

const obstacles = [
    { x: 200, y: 100, w: 40, h: 80 },
    { x: 700, y: 120, w: 60, h: 100 },
    { x: 400, y: 200, w: 100, h: 30 },
    { x: 900, y: 180, w: 30, h: 60 }
];

// تحميل التفضيلات
document.addEventListener('DOMContentLoaded', () => {
    loadLanguagePreference();
    loadModePreference();
});

// تحميل الواجهة بعد الدخول
function loadDashboard() {
    updateUptime();
    updateBatteries();
    updateDepth();
    updateData();
    updateMap();
    updateReportList();
}

// تسجيل الدخول
loginForm.addEventListener('submit', function(e) {
    e.preventDefault();
    const username = document.getElementById('username').value;
    const password = document.getElementById('password').value;

    if (username === 'lunix' && password === 'squad10') {
        loginScreen.style.display = 'none';
        loadDashboard();
    } else {
        loginError.style.display = 'block';
    }
});

// تحديث وقت التشغيل
function updateUptime() {
    const now = new Date();
    const diff = new Date(now - startTime);
    const h = String(diff.getUTCHours()).padStart(2, '0');
    const m = String(diff.getUTCMinutes()).padStart(2, '0');
    const s = String(diff.getUTCSeconds()).padStart(2, '0');
    document.getElementById('uptime').textContent = `${h}:${m}:${s}`;
}

// تحديث البطاريات
function updateBatteries() {
    battery12 = Math.max(0, battery12 - 0.1);
    battery74 = Math.max(0, battery74 - 0.05);

    document.getElementById('battery-12').innerHTML = `<div style="width:${battery12}%"></div>`;
    document.getElementById('battery-74').innerHTML = `<div style="width:${battery74}%"></div>`;
    document.getElementById('battery-12-text').textContent = `${Math.round(battery12)}%`;
    document.getElementById('battery-74-text').textContent = `${Math.round(battery74)}%`;
}

// تحديث العمق
function updateDepth() {
    const depth = (Math.random() * 4.5 + 0.5).toFixed(1);
    document.getElementById('depth').textContent = `${depth} م`;
}

// خريطة LiDAR
function drawEnvironment() {
    ctx.strokeStyle = '#39CCCC';
    ctx.lineWidth = 2;
    ctx.strokeRect(10, 10, canvas.width - 20, canvas.height - 20);

    ctx.fillStyle = '#FF4136';
    obstacles.forEach(obs => {
        ctx.fillRect(obs.x, obs.y, obs.w, obs.h);
    });
}

function drawLidarBeam() {
    const beamLength = 150;
    const beamAngle = Math.sin(angle * 0.05) * Math.PI;

    const endX = robotX + Math.cos(beamAngle) * beamLength;
    const endY = robotY + Math.sin(beamAngle) * beamLength;

    ctx.beginPath();
    ctx.moveTo(robotX, robotY);
    ctx.lineTo(endX, endY);
    ctx.strokeStyle = 'rgba(0, 255, 0, 0.7)';
    ctx.lineWidth = 1;
    ctx.stroke();

    let hit = null;
    for (let obs of obstacles) {
        if (checkLineRect(robotX, robotY, endX, endY, obs.x, obs.y, obs.w, obs.h)) {
            hit = { x: endX, y: endY };
            break;
        }
    }

    if (hit) {
        ctx.fillStyle = 'red';
        ctx.beginPath();
        ctx.arc(hit.x, hit.y, 4, 0, Math.PI * 2);
        ctx.fill();
    }
}

function checkLineRect(x1, y1, x2, y2, rx, ry, rw, rh) {
    const lines = [
        [rx, ry, rx + rw, ry],
        [rx + rw, ry, rx + rw, ry + rh],
        [rx + rw, ry + rh, rx, ry + rh],
        [rx, ry + rh, rx, ry]
    ];

    for (let [x3, y3, x4, y4] of lines) {
        if (lineLine(x1, y1, x2, y2, x3, y3, x4, y4)) {
            return true;
        }
    }
    return false;
}

function lineLine(x1, y1, x2, y2, x3, y3, x4, y4) {
    const uA = ((x4 - x3) * (y1 - y3) - (y4 - y3) * (x1 - x3)) / ((y4 - y3) * (x2 - x1) - (x4 - x3) * (y2 - y1));
    const uB = ((x2 - x1) * (y1 - y3) - (y2 - y1) * (x1 - x3)) / ((y4 - y3) * (x2 - x1) - (x4 - x3) * (y2 - y1));
    return (uA >= 0 && uA <= 1 && uB >= 0 && uB <= 1);
}

function updateMap() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    robotX += Math.sin(angle * 0.02) * 0.5;
    robotY += Math.cos(angle * 0.03) * 0.3;
    robotX = Math.max(20, Math.min(canvas.width - 20, robotX));
    robotY = Math.max(20, Math.min(canvas.height - 20, robotY));

    drawEnvironment();
    drawLidarBeam();

    ctx.fillStyle = '#FFDC00';
    ctx.beginPath();
    ctx.arc(robotX, robotY, 8, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#3D9970';
    ctx.lineWidth = 2;
    ctx.stroke();

    angle++;
}

// تبديل الصوت
function toggleSound() {
    soundEnabled = !soundEnabled;
    alertSound.muted = !soundEnabled;
    const btn = document.querySelector('.btn-sound');
    btn.textContent = soundEnabled ? translations[getLang()].btn_sound_off : translations[getLang()].btn_sound_on;
}

// عرض الفيديو
function showVideo() {
    const lang = getLang();
    const caption = lang === 'ar' ? translations.ar.video_caption : translations.en.video_caption;
    videoCaption.textContent = caption;

    alertVideo.src = 'alert.mp4';
    videoOverlay.style.display = 'flex';
    alertVideo.play();
}

function closeVideo() {
    videoOverlay.style.display = 'none';
    alertVideo.pause();
    alertVideo.currentTime = 0;
}

// تنزيل Excel
function downloadExcel() {
    const data = [];
    for (let i = 0; i < logList.children.length; i++) {
        const item = logList.children[i];
        data.push(`"${item.textContent}"`);
    }
    const csv = "الوقت,الحدث\n" + data.join("\n");
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement("a");
    const url = URL.createObjectURL(blob);
    link.setAttribute("href", url);
    link.setAttribute("download", `LUNIX_Data_${new Date().toISOString().split('T')[0]}.csv`);
    link.click();
}

// توليد تقرير PDF
function generateDailyReport() {
    const { jsPDF } = window.jspdf;
    const doc = new jsPDF();

    const now = new Date();
    const uptime = document.getElementById('uptime').textContent;
    const alerts = document.getElementById('alert-count').textContent;
    const currentVibration = document.getElementById('vibration').textContent;
    const depth = document.getElementById('depth').textContent;

    doc.setFontSize(20);
    doc.text(translations[getLang()].report_generated, 105, 20, null, null, 'center');

    doc.setFontSize(12);
    doc.text(`${translations[getLang()].uptime}: ${uptime}`, 20, 40);
    doc.text(`${translations[getLang()].alerts}: ${alerts}`, 20, 50);
    doc.text(`${translations[getLang()].vibration}: ${currentVibration}`, 20, 60);
    doc.text(`${translations[getLang()].depth}: ${depth}`, 20, 70);
    doc.text(`${translations[getLang()].battery12}: ${Math.round(battery12)}%`, 20, 80);
    doc.text(`${translations[getLang()].battery74}: ${Math.round(battery74)}%`, 20, 90);

    doc.autoTable({
        startY: 100,
        head: [['العنصر', 'القيمة']],
        body: [
            [translations[getLang()].uptime, uptime],
            [translations[getLang()].alerts, alerts],
            [translations[getLang()].vibration, currentVibration],
            [translations[getLang()].depth, depth],
            [translations[getLang()].battery12, `${Math.round(battery12)}%`],
            [translations[getLang()].battery74, `${Math.round(battery74)}%`],
            [translations[getLang()].status, document.getElementById('status').innerText]
        ],
        theme: 'striped',
        headStyles: { fillColor: [41, 128, 185] },
        margin: { top: 10, bottom: 10, left: 20, right: 20 }
    });

    const finalY = doc.lastAutoTable.finalY + 10;
    doc.setFontSize(14);
    doc.text("التوصيات:", 20, finalY);
    doc.setFontSize(12);
    const recommendations = [
        "• تأكد من نظافة الشبكة لتجنب العوائق.",
        "• راقب مستوى البطارية بانتظام.",
        "• تحقق من كابل الاتصال إن وُجد.",
        "• صيانة دورية كل 7 أيام."
    ];
    recommendations.forEach((rec, i) => {
        doc.text(rec, 20, finalY + 10 + i * 10);
    });

    doc.save(`تقرير_روبوت_LUNIX_${now.toISOString().split('T')[0]}.pdf`);
    addReportToCalendar();
}

// تقويم التقارير
let reports = JSON.parse(localStorage.getItem('lunixReports') || '[]');
function addReportToCalendar() {
    const now = new Date();
    const dateStr = now.toLocaleDateString('ar-SA');
    const timeStr = now.toLocaleTimeString('ar-SA');
    const filename = `تقرير_${now.toISOString().split('T')[0]}.pdf`;

    reports.push({ date: dateStr, time: timeStr, filename });
    localStorage.setItem('lunixReports', JSON.stringify(reports));
    updateReportList();
}

function updateReportList() {
    const list = document.getElementById('report-list');
    list.innerHTML = '';
    reports.forEach(r => {
        const li = document.createElement('li');
        li.textContent = `📅 ${r.date} | ⏰ ${r.time} | 📄 ${r.filename}`;
        list.appendChild(li);
    });
}

// مسح السجل
function clearLogs() {
    logList.innerHTML = '';
    logCount = 0;
    alertCount = 0;
    document.getElementById('alert-count').textContent = '0';
    const li = document.createElement('li');
    li.textContent = `[${new Date().toLocaleTimeString()}] 📝 السجل أُعيد تعيينه`;
    logList.appendChild(li);
}

// تبديل الوضع
function toggleMode() {
    const body = document.body;
    const isDark = body.classList.toggle('dark-mode');
    localStorage.setItem('darkMode', isDark);
    const btn = document.querySelector('.btn-mode');
    btn.textContent = isDark ? translations[getLang()].btn_mode_light : translations[getLang()].btn_mode_dark;
}

function loadModePreference() {
    const isDark = localStorage.getItem('darkMode') === 'true';
    if (isDark) {
        document.body.classList.add('dark-mode');
        document.querySelector('.btn-mode').textContent = translations[getLang()].btn_mode_light;
    }
}

// تبديل اللغة
function toggleLanguage() {
    const currentLang = getLang();
    const newLang = currentLang === 'ar' ? 'en' : 'ar';
    document.documentElement.lang = newLang;
    localStorage.setItem('appLang', newLang);
    applyLanguage(newLang);
}

function getLang() {
    return localStorage.getItem('appLang') || 'ar';
}

function applyLanguage(lang) {
    const t = translations[lang];
    document.title = t.title;
    document.querySelector('.header h1').textContent = t.title;
    document.querySelector('.header p').textContent = t.subtitle;
    document.getElementById('uptime').previousSibling.textContent = t.uptime + ': ';
    document.getElementById('alert-count').parentElement.textContent = t.alerts + ': ';
    document.querySelector('#vibration').parentElement.querySelector('h2').textContent = t.vibration;
    document.querySelector('#status').parentElement.querySelector('h2').textContent = t.status;
    document.querySelector('#depth').parentElement.querySelector('h2').textContent = t.depth;
    document.querySelector('#battery-12').parentElement.querySelector('h3').textContent = t.battery12;
    document.querySelector('#battery-74').parentElement.querySelector('h3').textContent = t.battery74;
    document.querySelector('#robot-map').parentElement.querySelector('h3').textContent = t.map;
    document.querySelector('.logs h3').textContent = t.logs;
    document.querySelector('.update-note').textContent = t.update_note;

    document.querySelector('.btn-sound').textContent = soundEnabled ? t.btn_sound_off : t.btn_sound_on;
    document.querySelector('.btn-excel').textContent = t.btn_excel;
    document.querySelector('.btn-reset').textContent = t.btn_reset;
    document.querySelector('.btn-report').textContent = t.btn_report;
    document.querySelector('.btn-mode').textContent = document.body.classList.contains('dark-mode') ? t.btn_mode_light : t.btn_mode_dark;
    document.querySelector('.btn-lang').textContent = lang === 'ar' ? t.btn_lang_en : t.btn_lang_ar;

    if (loginScreen.style.display !== 'none') {
        document.querySelector('#login-screen h2').textContent = t.login_title;
        document.getElementById('username').placeholder = t.login_username;
        document.getElementById('password').placeholder = t.login_password;
        document.querySelector('#login-form button').textContent = t.login_submit;
    }
}

function loadLanguagePreference() {
    const savedLang = localStorage.getItem('appLang') || 'ar';
    document.documentElement.lang = savedLang;
    applyLanguage(savedLang);
}

// محاكاة الاهتزاز
function getRandomVibration() {
    if (isFullyStuck) return Math.floor(Math.random() * 10) + 80;
    if (Math.random() < 0.15) return Math.floor(Math.random() * 20) + 65;
    return Math.floor(Math.random() * 15) + 35;
}

// التحديثات الدورية
function updateData() {
    const vibration = getRandomVibration();
    const timestamp = new Date().toLocaleTimeString();
    const isHighVibration = vibration > 70;

    document.getElementById('vibration').textContent = vibration;

    if (isHighVibration) {
        stuckTimer++;
        if (stuckTimer >= maxStuckDuration && !isFullyStuck) {
            isFullyStuck = true;
            document.getElementById('status').innerHTML = translations[getLang()].stuck;
            document.getElementById('status-card').className = 'card alert';
            if (soundEnabled) alertSound.play().catch(() => {});
            showVideo();

            const li = document.createElement('li');
            li.textContent = `[${timestamp}] 🔴 ${translations[getLang()].fully_stuck} (${vibration})`;
            logList.appendChild(li);
            logList.scrollTop = logList.scrollHeight;
            logCount++;
            alertCount++;
            document.getElementById('alert-count').textContent = alertCount;
        } else if (!isFullyStuck) {
            document.getElementById('status').innerHTML = translations[getLang()].warning;
            document.getElementById('status-card').className = 'card warning';
        }
    } else {
        if (isHighVibration === false && stuckTimer > 0 && stuckTimer < maxStuckDuration) {
            const li = document.createElement('li');
            li.textContent = `[${timestamp}] 🟡 ${translations[getLang()].auto_recovered}`;
            logList.appendChild(li);
            logList.scrollTop = logList.scrollHeight;
        }
        stuckTimer = 0;
        isFullyStuck = false;
        document.getElementById('status').innerHTML = translations[getLang()].normal;
        document.getElementById('status-card').className = 'card normal';
    }
}

// التحديثات الدورية
setInterval(updateData, 2000);
setInterval(updateUptime, 1000);
setInterval(updateBatteries, 3000);
setInterval(updateDepth, 3000);
setInterval(updateMap, 50); // تحديث سريع لـ LiDAR