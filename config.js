// إعدادات البوت الرئيسية
module.exports = {
    // رقم توكن البوت - ضع توكن بوتك هنا
    token: "YOUR_BOT_TOKEN_HERE",
    
    // بريفكس الأوامر
    prefix: '/',
    
    // معرفات الرتب والقنوات (يجب تغييرها حسب سيرفرك)
    roles: {
        admin: '1234567890123456789',        // رقم رتبة الإدارة
        support: '1234567890123456789',      // رقم رتبة الدعم
        moderator: '1234567890123456789',    // رقم رتبة المشرف
        member: '1234567890123456789',       // رقم رتبة العضو العادي
        bot: '1234567890123456789'           // رقم رتبة البوتات
    },
    
    // معرفات القنوات
    channels: {
        welcome: '1234567890123456789',      // قناة الترحيب
        goodbye: '1234567890123456789',      // قناة الوداع
        rules: '1234567890123456789',        // قناة القوانين
        applications: '1234567890123456789', // قناة التقديمات
        logs: '1234567890123456789',         // قناة اللوگز
        suggestions: '1234567890123456789',  // قناة الاقتراحات
        feedback: '1234567890123456789'      // قناة التقييمات
    },
    
    // معرفات الكاتيجوريات
    categories: {
        tickets: '1234567890123456789',      // كاتيجوري التذاكر
        staff: '1234567890123456789',        // كاتيجوري الإدارة
        archive: '1234567890123456789'       // كاتيجوري الأرشيف
    },
    
    // إعدادات العملة
    currency: {
        name: 'دينار',                      // اسم العملة
        symbol: '💰',                        // رمز العملة
        dailyReward: 100,                    // المكافأة اليومية
        welcomeBonus: 500,                   // مكافأة الانضمام
        maxBalance: 1000000                  // أقصى رصيد
    },
    
    // إعدادات نظام الحماية
    protection: {
        antiSpam: {
            enabled: true,
            maxMessages: 5,                  // أقصى عدد رسائل
            timeWindow: 5000,                // خلال 5 ثوانٍ
            punishment: 'timeout',           // نوع العقوبة: timeout, kick, ban
            duration: 300000                 // مدة التايم أوت (5 دقائق)
        },
        antiRaid: {
            enabled: true,
            maxJoins: 10,                    // أقصى عدد انضمامات
            timeWindow: 60000,               // خلال دقيقة واحدة
            lockdown: true                   // تفعيل الحجر الصحي
        },
        antiLink: {
            enabled: true,
            allowedDomains: [                // الدومينات المسموحة
                'discord.gg',
                'youtube.com',
                'youtu.be',
                'github.com'
            ],
            punishment: 'delete'             // حذف الرسالة
        },
        antiMention: {
            enabled: true,
            maxMentions: 5,                  // أقصى عدد منشنات
            punishment: 'timeout'
        },
        autoMod: {
            enabled: true,
            badWords: [                      // الكلمات المحظورة
                // ضع الكلمات المحظورة هنا
            ],
            punishment: 'warn'
        }
    },
    
    // إعدادات التذاكر
    tickets: {
        maxPerUser: 3,                       // أقصى عدد تذاكر لكل عضو
        autoClose: 24,                       // إغلاق تلقائي بعد 24 ساعة خمول
        logChannel: '1234567890123456789',   // قناة سجل التذاكر
        categories: [
            {
                name: 'تفعيل',
                emoji: '🔒',
                description: 'طلب تفعيل حساب أو خدمة'
            },
            {
                name: 'استفسار',
                emoji: '❓',
                description: 'طرح استفسار عام أو سؤال'
            },
            {
                name: 'حل مشكلة',
                emoji: '🔧',
                description: 'الإبلاغ عن مشكلة وطلب المساعدة'
            },
            {
                name: 'شكوى',
                emoji: '⚠️',
                description: 'تقديم شكوى أو بلاغ'
            }
        ]
    },
    
    // إعدادات التقديمات للإدارة
    applications: {
        minAge: 7,                           // الحد الأدنى لعمر الحساب (بالأيام)
        minServerTime: 3,                    // الحد الأدنى للوقت في السيرفر (بالأيام)
        cooldown: 30,                        // فترة انتظار بين التقديمات (بالأيام)
        autoAssignRole: true,                // إعطاء الرتبة تلقائياً عند القبول
        targetRole: '1234567890123456789'    // الرتبة المراد إعطاؤها
    },
    
    // إعدادات الترحيب والوداع
    welcome: {
        enabled: true,
        embedColor: '#00ff00',
        showMemberCount: true,
        showJoinDate: true,
        showAvatar: true,
        pingUser: true
    },
    
    goodbye: {
        enabled: true,
        embedColor: '#ff0000',
        showMemberCount: true,
        showLeaveDate: true,
        showAvatar: true
    },
    
    // إعدادات عامة
    general: {
        embedColor: '#5865f2',               // لون الـ embed الافتراضي
        footerText: 'IraqBot - بوت إدارة احترافي',
        timezone: 'Asia/Baghdad',            // المنطقة الزمنية
        language: 'ar',                      // اللغة
        dateFormat: 'DD/MM/YYYY',            // تنسيق التاريخ
        timeFormat: 'HH:mm'                  // تنسيق الوقت
    },
    
    // إعدادات اللوگز
    logging: {
        enabled: true,
        events: {
            messageDelete: true,
            messageUpdate: true,
            memberJoin: true,
            memberLeave: true,
            memberBan: true,
            memberUnban: true,
            channelCreate: true,
            channelDelete: true,
            roleCreate: true,
            roleDelete: true,
            memberTimeout: true,
            memberKick: true
        }
    },
    
    // أوامر مخصصة يمكن إضافتها
    customCommands: {
        // يمكن إضافة أوامر مخصصة هنا
        'مرحبا': 'أهلاً وسهلاً بك في السيرفر!',
        'السلام': 'وعليكم السلام ورحمة الله وبركاته'
    },
    
    // رسائل النظام
    messages: {
        noPermission: '❌ ليس لديك الصلاحية لاستخدام هذا الأمر',
        commandError: '❌ حدث خطأ أثناء تنفيذ الأمر',
        userNotFound: '❌ لم يتم العثور على العضو',
        roleNotFound: '❌ لم يتم العثور على الرتبة',
        channelNotFound: '❌ لم يتم العثور على القناة',
        invalidUsage: '❌ استخدام خاطئ للأمر',
        success: '✅ تم التنفيذ بنجاح',
        failed: '❌ فشل في التنفيذ'
    }
};