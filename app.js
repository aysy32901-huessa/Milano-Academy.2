import { db } from "./data.js";
import { ref, push, onValue, remove } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-database.js";

// الرقم السري الموحد لفتح الإدارة وحذف المحتوى
const MASTER_PIN = "1234";
let isAdminAuthenticated = false; // حالة الإشراف للتحكم في أزرار الحذف

// ==========================================
// 1. نظام التنقل السلس (SPA) وتفعيل منيو الموبايل ☰
// ==========================================
const navButtons = document.querySelectorAll('.nav-btn');
const pageSections = document.querySelectorAll('.page-section');
const mobileMenuBtn = document.getElementById('mobile-menu');
const navLinksUl = document.getElementById('navLinks');

function showPage(targetId) {
    pageSections.forEach(sec => sec.classList.add('hidden'));
    navButtons.forEach(btn => btn.classList.remove('active'));
    
    const targetSection = document.getElementById(targetId);
    if(targetSection) targetSection.classList.remove('hidden');
    
    const activeBtn = document.querySelector(`[data-target="${targetId}"]`);
    if(activeBtn) activeBtn.classList.add('active');
    
    // قفل القائمة على الموبايل تلقائياً بعد الاختيار
    navLinksUl.classList.remove('mobile-open');
    window.scrollTo({ top: 0, behavior: 'smooth' });
}

navButtons.forEach(btn => {
    btn.addEventListener('click', (e) => {
        e.preventDefault();
        showPage(btn.getAttribute('data-target'));
    });
});

document.getElementById('logo-home').addEventListener('click', () => showPage('home-section'));

// تشغيل وقفل منيو الموبايل عند اللمس
if(mobileMenuBtn) {
    mobileMenuBtn.addEventListener('click', () => {
        navLinksUl.classList.toggle('mobile-open');
    });
}

// ==========================================
// 2. نظام قفل وفتح الإدارة لـ (الأقسام الفرعية)
// ==========================================
document.querySelectorAll('.admin-trigger').forEach(trigger => {
    trigger.addEventListener('click', () => {
        const type = trigger.getAttribute('data-type');
        const targetPanel = document.getElementById(`admin-upload-${type}`);
        
        if (targetPanel.classList.contains('hidden')) {
            const enteredPin = prompt("🔑 أدخل الرقم السري للمهندس عيسى لفتح الصلاحيات الحية:");
            if (enteredPin === MASTER_PIN) {
                targetPanel.classList.remove('hidden');
                trigger.innerText = "قفل اللوحة 🔓";
                isAdminAuthenticated = true;
                toggleDeleteButtons(true);
            } else if (enteredPin !== null) {
                alert("❌ عذراً! الرقم السري خطأ.");
            }
        } else {
            targetPanel.classList.add('hidden');
            trigger.innerText = "إدارة القسم 🔒";
            isAdminAuthenticated = false;
            toggleDeleteButtons(false);
        }
    });
});

// دالة مساعدة للتحكم في ظهور أزرار الحذف
function toggleDeleteButtons(show) {
    document.querySelectorAll('.btn-delete-admin').forEach(btn => {
        if(show) btn.classList.remove('hidden');
        else btn.classList.add('hidden');
    });
}

// ==========================================
// ⚙️ 3. تشغيل اللوحة الأم الكبيرة (فوتر الموقع) برقم 1234
// ==========================================
const openMasterAdminBtn = document.getElementById('openMasterAdminBtn');
const masterAdminDashboardPanel = document.getElementById('masterAdminDashboardPanel');
const adminGateBox = document.getElementById('adminGateBox');

if (openMasterAdminBtn) {
    openMasterAdminBtn.addEventListener('click', () => {
        const pin = document.getElementById('masterPinInput').value;
        if (pin === MASTER_PIN) {
            adminGateBox.classList.add('hidden'); // إخفاء خانة البين كود
            masterAdminDashboardPanel.classList.remove('hidden'); // إظهار اللوحة العظمى
            alert("🔓 مرحباً بك يا جنرال! تم فتح لوحة السيطرة الكاملة لإمبراطورية ميلانو.");
            
            isAdminAuthenticated = true;
            toggleDeleteButtons(true); // تشغيل زراير الحذف في كل مكان
            loadAdminData(); // جلب قوائم الطلاب فوراً داخل لوحة الإدارة
        } else {
            alert("❌ كود الإدارة الشاملة خاطئ! حاول مجدداً.");
            document.getElementById('masterPinInput').value = '';
        }
    });
}

// ==========================================
// 🇬🇧 4. بوابة كورس الإنجليزي (تسجيل + رفع + جلب)
// ==========================================
const regEnglishForm = document.getElementById('regEnglishForm');
if(regEnglishForm) {
    regEnglishForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const name = document.getElementById('engStuName').value.trim();
        const college = document.getElementById('engStuCollege').value.trim();
        const level = document.getElementById('engStuLevel').value;

        push(ref(db, 'english_students'), { name, college, level, registeredAt: Date.now() })
        .then(() => {
            confetti({ particleCount: 80, spread: 50 });
            const box = document.getElementById('engAnalysisBox');
            box.classList.remove('hidden');
            
            let progress = 0;
            const interval = setInterval(() => {
                progress += 5;
                document.getElementById('engPercent').innerText = `${progress}%`;
                document.getElementById('engCircle').style.background = `conic-gradient(var(--mint-green) ${progress * 3.6}deg, var(--border-color) 0deg)`;
                
                if(progress === 40) document.getElementById('engAnalysisText').innerText = "🔍 جاري فحص النطق الصوتي التقديري...";
                if(progress === 80) document.getElementById('engAnalysisText').innerText = "📊 صياغة الخطة والجدول الأسبوعي...";
                
                if(progress >= 100) {
                    clearInterval(interval);
                    document.getElementById('engAnalysisText').innerText = `✅ تم قبولك بمستوى (${level}) بنجاح! راجع دروسك بالأسفل.`;
                }
            }, 100);
            regEnglishForm.reset();
        });
    });
}

const saveEnglishBtn = document.getElementById('saveEnglishBtn');
if(saveEnglishBtn) {
    saveEnglishBtn.addEventListener('click', () => {
        const title = document.getElementById('engTitle').value.trim();
        const pdf = document.getElementById('engPdf').value.trim();
        const img = document.getElementById('engImg').value.trim();
        const video = document.getElementById('engVideo').value.trim();

        if(!title) return alert("اكتب عنوان المحاضرة");

        push(ref(db, 'english_lectures'), { title, pdf, img, video }).then(() => {
            alert("🚀 تم النشر بنجاح!");
            document.getElementById('admin-upload-english').classList.add('hidden');
            document.querySelector('[data-type="english"]').innerText = "إدارة القسم 🔒";
        });
    });
}

onValue(ref(db, 'english_lectures'), (snapshot) => {
    const grid = document.getElementById('englishContentGrid');
    if(!grid) return;
    grid.innerHTML = "";
    const data = snapshot.val();
    if(data) {
        Object.keys(data).reverse().forEach(key => {
            const lec = data[key];
            const div = document.createElement('div');
            div.className = "card";
            div.style.padding = "15px";
            div.innerHTML = `
                <button class="btn-delete-admin ${isAdminAuthenticated ? '' : 'hidden'}" data-path="english_lectures/${key}">حذف ❌</button>
                <h4>📘 ${lec.title}</h4>
                ${lec.img ? `<img src="${lec.img}" style="width:100%; border-radius:8px; margin:10px 0;">` : ''}
                <div style="display:flex; gap:10px; margin-top:10px;">
                    ${lec.pdf ? `<a href="${lec.pdf}" target="_blank" class="btn" style="padding:5px 10px; font-size:12px;">PDF 📄</a>` : ''}
                    ${lec.video ? `<a href="${lec.video}" target="_blank" class="btn" style="padding:5px 10px; font-size:12px; background:#0284c7;">فيديو 🎬</a>` : ''}
                </div>
            `;
            grid.appendChild(div);
        });
        attachDeleteEvents();
    } else {
        grid.innerHTML = "<p class='empty-state'>لا توجد محاضرات حالياً.</p>";
    }
});

// ==========================================
// 💻 5. بوابة كورس البرمجيات (تسجيل + رفع + جلب)
// ==========================================
const regProgForm = document.getElementById('regProgForm');
if(regProgForm) {
    regProgForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const name = document.getElementById('progStuName').value.trim();
        const college = document.getElementById('progStuCollege').value.trim();
        const level = document.getElementById('progStuLevel').value;

        push(ref(db, 'programming_students'), { name, college, level, registeredAt: Date.now() })
        .then(() => {
            confetti({ particleCount: 80, spread: 50 });
            const box = document.getElementById('progAnalysisBox');
            box.classList.remove('hidden');
            
            let progress = 0;
            const interval = setInterval(() => {
                progress += 5;
                document.getElementById('progPercent').innerText = `${progress}%`;
                document.getElementById('progCircle').style.background = `conic-gradient(var(--text-dark) ${progress * 3.6}deg, var(--border-color) 0deg)`;
                
                if(progress === 50) document.getElementById('progAnalysisText').innerText = "🔍 جاري فحص الخلايا التفكيرية والمنطق...";
                
                if(progress >= 100) {
                    clearInterval(interval);
                    document.getElementById('progAnalysisText').innerText = "✅ تم قبول منطقك البرمجي! ابدأ تطبيق أول شفرة بالأسفل.";
                }
            }, 100);
            regProgForm.reset();
        });
    });
}

const saveProgBtn = document.getElementById('saveProgBtn');
if(saveProgBtn) {
    saveProgBtn.addEventListener('click', () => {
        const title = document.getElementById('progTitle').value.trim();
        const pdf = document.getElementById('progPdf').value.trim();
        const img = document.getElementById('progImg').value.trim();
        const video = document.getElementById('progVideo').value.trim();

        if(!title) return alert("اكتب عنوان الدرس");

        push(ref(db, 'programming_lessons'), { title, pdf, img, video }).then(() => {
            alert("🚀 تم نشر الدرس!");
            document.getElementById('admin-upload-programming').classList.add('hidden');
            document.querySelector('[data-type="programming"]').innerText = "إدارة القسم 🔒";
        });
    });
}

onValue(ref(db, 'programming_lessons'), (snapshot) => {
    const grid = document.getElementById('programmingContentGrid');
    if(!grid) return;
    grid.innerHTML = "";
    const data = snapshot.val();
    if(data) {
        Object.keys(data).reverse().forEach(key => {
            const les = data[key];
            const div = document.createElement('div');
            div.className = "card";
            div.style.padding = "15px";
            div.innerHTML = `
                <button class="btn-delete-admin ${isAdminAuthenticated ? '' : 'hidden'}" data-path="programming_lessons/${key}">حذف ❌</button>
                <h4>💻 ${les.title}</h4>
                ${les.img ? `<img src="${les.img}" style="width:100%; border-radius:8px; margin:10px 0;">` : ''}
                <div style="display:flex; gap:10px; margin-top:10px;">
                    ${les.pdf ? `<a href="${les.pdf}" target="_blank" class="btn" style="padding:5px 10px; font-size:12px;">ملخص 📚</a>` : ''}
                    ${les.video ? `<a href="${les.video}" target="_blank" class="btn" style="padding:5px 10px; font-size:12px; background:#0284c7;">تطبيق 🎥</a>` : ''}
                </div>
            `;
            grid.appendChild(div);
        });
        attachDeleteEvents();
    } else {
        grid.innerHTML = "<p class='empty-state'>لا توجد دروس برمجة حالياً.</p>";
    }
});

// ==========================================
// 👨‍👩‍👦 6. بوابه أولياء الأمور (تسميع مزدوج في الرئيسية والفرعية)
// ==========================================
const parentForm = document.getElementById('parentForm');
if(parentForm) {
    parentForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const parentName = document.getElementById('parentName').value.trim();
        const childName = document.getElementById('childName').value.trim();
        const review = document.getElementById('parentReview').value.trim();

        push(ref(db, 'parent_reviews'), { parentName, childName, review, timestamp: Date.now() })
        .then(() => {
            alert("🌟 شكرًا جزيلاً لتقييمكم الكريم!");
            parentForm.reset();
        });
    });
}

onValue(ref(db, 'parent_reviews'), (snapshot) => {
    const mainContainer = document.getElementById('reviewsContainer'); // صفحة اولياء الامور
    const homeObserver = document.getElementById('homeReviewsObserver'); // الصفحة الرئيسية الطويلة
    
    if(mainContainer) mainContainer.innerHTML = "";
    if(homeObserver) homeObserver.innerHTML = "";
    
    const data = snapshot.val();
    if(data) {
        Object.keys(data).reverse().forEach((key, index) => {
            const rev = data[key];
            
            // الهيكل الأساسي للكارت
            const htmlContent = `
                <button class="btn-delete-admin ${isAdminAuthenticated ? '' : 'hidden'}" data-path="parent_reviews/${key}">حذف ❌</button>
                <p style="font-style:italic; color:var(--text-dark); font-weight:600;">"${rev.review}"</p>
                <h5 style="margin-top:10px; color:var(--sky-blue); font-size:13px;"><i class="fa-solid fa-user-tie"></i> ولي الأمر: ${rev.parentName} (والد الطالب: ${rev.childName})</h5>
            `;
            
            // العرض في صفحة أولياء الأمور
            if(mainContainer) {
                const div1 = document.createElement('div');
                div1.className = "card";
                div1.style.background = "#f8fafc";
                div1.innerHTML = htmlContent;
                mainContainer.appendChild(div1);
            }
            
            // العرض في الصفحة الرئيسية الطويلة جداً (نعرض آخر 3 تقييمات كحد أقصى للفخامة)
            if(homeObserver && index < 3) {
                const div2 = document.createElement('div');
                div2.className = "card animated-card";
                div2.style.borderRight = "4px solid var(--mint-green)";
                div2.innerHTML = htmlContent;
                homeObserver.appendChild(div2);
            }
        });
        attachDeleteEvents();
    } else {
        if(homeObserver) homeObserver.innerHTML = "<p class='empty-state'>ميلانو ترحب بكم.. في انتظار أول التقييمات المباركة.</p>";
    }
});

// ==========================================
// 📊 7. دوال جلب بيانات الطلاب داخل لوحة التحكم العظمى
// ==========================================
function loadAdminData() {
    // جلب طلاب الإنجليزي للوحة المدير
    onValue(ref(db, 'english_students'), (snapshot) => {
        const list = document.getElementById('adminEnglishStudentsList');
        if(!list) return;
        list.innerHTML = "";
        const data = snapshot.val();
        if(data) {
            Object.keys(data).forEach(key => {
                const s = data[key];
                list.innerHTML += `
                    <div style="background:#f1f5f9; padding:10px; border-radius:8px; margin-bottom:8px; font-size:13px;">
                        <button class="btn-delete-admin" data-path="english_students/${key}">شطب ❌</button>
                        <b>👤 الاسم:</b> ${s.name} <br>
                        <b>🏫 الجهة:</b> ${s.college} | <b>📊 المستوى:</b> <span style="color:var(--sky-blue); font-weight:900;">${s.level}</span>
                    </div>
                `;
            });
            attachDeleteEvents();
        } else {
            list.innerHTML = "<p class='empty-state'>لا يوجد طلاب مسجلين في هذا المسار.</p>";
        }
    });

    // جلب طلاب البرمجة للوحة المدير
    onValue(ref(db, 'programming_students'), (snapshot) => {
        const list = document.getElementById('adminProgStudentsList');
        if(!list) return;
        list.innerHTML = "";
        const data = snapshot.val();
        if(data) {
            Object.keys(data).forEach(key => {
                const s = data[key];
                list.innerHTML += `
                    <div style="background:#f1f5f9; padding:10px; border-radius:8px; margin-bottom:8px; font-size:13px;">
                        <button class="btn-delete-admin" data-path="programming_students/${key}">شطب ❌</button>
                        <b>👤 الاسم:</b> ${s.name} <br>
                        <b>🏫 الكلية:</b> ${s.college} | <b>💻 الخلفية:</b> ${s.level == 'zero' ? 'من الصفر' : 'مبتدئ بأساسيات'}
                    </div>
                `;
            });
            attachDeleteEvents();
        } else {
            list.innerHTML = "<p class='empty-state'>لا يوجد طلاب مسجلين في هذا المسار.</p>";
        }
    });
}

// ==========================================
// ⚙️ 8. تابع الحذف الشامل والسحري للبيانات من الفايربيس
// ==========================================
function attachDeleteEvents() {
    document.querySelectorAll('.btn-delete-admin').forEach(btn => {
        btn.onclick = (e) => {
            e.stopPropagation();
            const path = btn.getAttribute('data-path');
            if(confirm("❌ هل أنت متأكد تماماً من حذف هذا العنصر نهائياً من سيرفر ميلانو؟")) {
                remove(ref(db, path)).then(() => {
                    alert("🗑️ تم الحذف والمسح الفوري بنجاح!");
                });
            }
        };
    });
}


const scrollTopBtn = document.getElementById("scrollToTopBtn");
window.onscroll = function() {
    if (document.body.scrollTop > 300 || document.documentElement.scrollTop > 300) {
        scrollTopBtn.style.display = "block";
    } else {
        scrollTopBtn.style.display = "none";
    }
};
scrollTopBtn.addEventListener("click", () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
});

