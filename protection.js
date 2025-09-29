const { PermissionFlagsBits, EmbedBuilder, AuditLogEvent } = require('discord.js');

class ProtectionSystem {
    constructor(bot) {
        this.bot = bot;
        this.client = bot.client;
        this.config = bot.config;
        
        // إعدادات الحماية
        this.protectionSettings = {
            antiSpam: {
                enabled: true,
                maxMessages: 5,
                timeWindow: 5000, // 5 ثوانٍ
                punishment: 'timeout', // mute, kick, ban
                duration: 300000 // 5 دقائق
            },
            antiRaid: {
                enabled: true,
                maxJoins: 10,
                timeWindow: 60000, // دقيقة واحدة
                lockdown: true
            },
            antiLink: {
                enabled: true,
                allowedDomains: ['discord.gg', 'youtube.com', 'youtu.be'],
                punishment: 'delete'
            },
            antiMention: {
                enabled: true,
                maxMentions: 5,
                punishment: 'timeout'
            },
            autoMod: {
                enabled: true,
                badWords: [
                    'كلمة سيئة 1', 'كلمة سيئة 2' // ضع الكلمات المحظورة هنا
                ],
                punishment: 'warn'
            }
        };

        // تخزين البيانات المؤقتة
        this.userMessages = new Map();
        this.joinTimes = [];
        this.warnings = new Map();
        this.lockdownMode = false;

        this.init();
    }

    init() {
        this.setupEventListeners();
        console.log('✅ تم تفعيل نظام الحماية المتقدم');
    }

    setupEventListeners() {
        this.client.on('messageCreate', this.handleMessage.bind(this));
        this.client.on('guildMemberAdd', this.handleMemberJoin.bind(this));
        this.client.on('guildMemberRemove', this.handleMemberLeave.bind(this));
        this.client.on('channelDelete', this.handleChannelDelete.bind(this));
        this.client.on('roleDelete', this.handleRoleDelete.bind(this));
        this.client.on('guildBanAdd', this.handleBanAdd.bind(this));
        this.client.on('messageDelete', this.handleMessageDelete.bind(this));
        this.client.on('messageUpdate', this.handleMessageUpdate.bind(this));
    }

    async handleMessage(message) {
        if (message.author.bot || !message.guild) return;

        // تجاهل الإدارة
        if (message.member.permissions.has(PermissionFlagsBits.Administrator)) return;

        try {
            // فحص السبام
            if (this.protectionSettings.antiSpam.enabled) {
                await this.checkSpam(message);
            }

            // فحص الروابط
            if (this.protectionSettings.antiLink.enabled) {
                await this.checkLinks(message);
            }

            // فحص المنشنات الكثيرة
            if (this.protectionSettings.antiMention.enabled) {
                await this.checkMentions(message);
            }

            // فحص الكلمات السيئة
            if (this.protectionSettings.autoMod.enabled) {
                await this.checkBadWords(message);
            }

        } catch (error) {
            console.error('خطأ في نظام الحماية:', error);
        }
    }

    async checkSpam(message) {
        const userId = message.author.id;
        const now = Date.now();
        
        if (!this.userMessages.has(userId)) {
            this.userMessages.set(userId, []);
        }

        const userMsgs = this.userMessages.get(userId);
        
        // إضافة الرسالة الحالية
        userMsgs.push(now);
        
        // إزالة الرسائل القديمة
        const validMessages = userMsgs.filter(
            time => now - time < this.protectionSettings.antiSpam.timeWindow
        );
        
        this.userMessages.set(userId, validMessages);

        // فحص إذا تجاوز الحد المسموح
        if (validMessages.length > this.protectionSettings.antiSpam.maxMessages) {
            await this.punishUser(message, 'spam', 'السبام');
            
            // حذف الرسائل الزائدة
            try {
                const messagesToDelete = Math.min(validMessages.length, 10);
                const messages = await message.channel.messages.fetch({ limit: messagesToDelete });
                const userMessages = messages.filter(msg => msg.author.id === userId);
                
                for (const msg of userMessages.values()) {
                    try {
                        await msg.delete();
                    } catch (e) {}
                }
            } catch (error) {}

            // إعطاء تايم أوت
            try {
                await message.member.timeout(
                    this.protectionSettings.antiSpam.duration,
                    'السبام - نظام الحماية التلقائي'
                );
            } catch (error) {}
        }
    }

    async checkLinks(message) {
        const linkRegex = /(https?:\/\/[^\s]+)|(www\.[^\s]+)|([a-zA-Z0-9-]+\.(com|net|org|io|me|gg|co)[^\s]*)/gi;
        const links = message.content.match(linkRegex);

        if (links) {
            const allowedDomains = this.protectionSettings.antiLink.allowedDomains;
            const hasDisallowedLink = links.some(link => {
                return !allowedDomains.some(domain => link.includes(domain));
            });

            if (hasDisallowedLink) {
                await message.delete().catch(() => {});
                
                const embed = new EmbedBuilder()
                    .setColor('#ff0000')
                    .setTitle('🔗 رابط محظور')
                    .setDescription(`${message.author}, لا يُسمح بإرسال روابط غير مسموحة`)
                    .addFields({
                        name: 'الروابط المسموحة',
                        value: allowedDomains.map(domain => `• ${domain}`).join('\n')
                    })
                    .setTimestamp();

                const warning = await message.channel.send({ embeds: [embed] });
                setTimeout(() => warning.delete().catch(() => {}), 10000);

                await this.addWarning(message.member, 'إرسال رابط محظور');
            }
        }
    }

    async checkMentions(message) {
        const mentions = message.mentions.users.size + message.mentions.roles.size;
        
        if (mentions > this.protectionSettings.antiMention.maxMentions) {
            await message.delete().catch(() => {});
            
            const embed = new EmbedBuilder()
                .setColor('#ff0000')
                .setTitle('📢 منشنات كثيرة')
                .setDescription(`${message.author}, لا يُسمح بمنشن أكثر من ${this.protectionSettings.antiMention.maxMentions} أشخاص`)
                .setTimestamp();

            const warning = await message.channel.send({ embeds: [embed] });
            setTimeout(() => warning.delete().catch(() => {}), 10000);

            await this.punishUser(message, 'mention_spam', 'منشنات كثيرة');
        }
    }

    async checkBadWords(message) {
        const content = message.content.toLowerCase();
        const hasBadWord = this.protectionSettings.autoMod.badWords.some(word => 
            content.includes(word.toLowerCase())
        );

        if (hasBadWord) {
            await message.delete().catch(() => {});
            
            const embed = new EmbedBuilder()
                .setColor('#ff0000')
                .setTitle('🚫 كلمة محظورة')
                .setDescription(`${message.author}, لا يُسمح باستخدام كلمات غير مهذبة`)
                .setTimestamp();

            const warning = await message.channel.send({ embeds: [embed] });
            setTimeout(() => warning.delete().catch(() => {}), 10000);

            await this.addWarning(message.member, 'استخدام كلمة محظورة');
        }
    }

    async handleMemberJoin(member) {
        const now = Date.now();
        
        // إضافة وقت الانضمام
        this.joinTimes.push(now);
        
        // إزالة الأوقات القديمة
        this.joinTimes = this.joinTimes.filter(
            time => now - time < this.protectionSettings.antiRaid.timeWindow
        );

        // فحص الرايد
        if (this.protectionSettings.antiRaid.enabled) {
            if (this.joinTimes.length > this.protectionSettings.antiRaid.maxJoins) {
                await this.activateLockdown(member.guild, 'رايد محتمل');
            }
        }

        // فحص الحسابات الجديدة (أقل من يوم)
        const accountAge = Date.now() - member.user.createdTimestamp;
        if (accountAge < 24 * 60 * 60 * 1000) { // يوم واحد
            const embed = new EmbedBuilder()
                .setColor('#ffff00')
                .setTitle('⚠️ حساب جديد')
                .setDescription(`انضم حساب جديد: ${member.user.tag}`)
                .addFields(
                    { name: 'عمر الحساب', value: `${Math.floor(accountAge / (1000 * 60 * 60))} ساعة`, inline: true },
                    { name: 'تاريخ الإنشاء', value: `<t:${Math.floor(member.user.createdTimestamp / 1000)}:F>`, inline: true }
                )
                .setTimestamp();

            const logChannel = member.guild.channels.cache.get(this.config.logChannel);
            if (logChannel) {
                logChannel.send({ embeds: [embed] });
            }
        }
    }

    async handleMemberLeave(member) {
        // تسجيل خروج العضو
        const embed = new EmbedBuilder()
            .setColor('#ff9900')
            .setTitle('📤 غادر عضو')
            .setDescription(`${member.user.tag} غادر السيرفر`)
            .addFields(
                { name: 'الايدي', value: member.user.id, inline: true },
                { name: 'تاريخ الانضمام', value: `<t:${Math.floor(member.joinedTimestamp / 1000)}:F>`, inline: true },
                { name: 'المدة في السيرفر', value: `${Math.floor((Date.now() - member.joinedTimestamp) / (1000 * 60 * 60 * 24))} يوم`, inline: true }
            )
            .setThumbnail(member.user.displayAvatarURL())
            .setTimestamp();

        const logChannel = member.guild.channels.cache.get(this.config.logChannel);
        if (logChannel) {
            logChannel.send({ embeds: [embed] });
        }
    }

    async handleChannelDelete(channel) {
        if (!channel.guild) return;

        try {
            const auditLogs = await channel.guild.fetchAuditLogs({
                type: AuditLogEvent.ChannelDelete,
                limit: 1
            });

            const deleteLog = auditLogs.entries.first();
            if (!deleteLog) return;

            const executor = deleteLog.executor;

            const embed = new EmbedBuilder()
                .setColor('#ff0000')
                .setTitle('🗑️ تم حذف روم')
                .setDescription(`تم حذف الروم ${channel.name}`)
                .addFields(
                    { name: 'بواسطة', value: executor.tag, inline: true },
                    { name: 'نوع الروم', value: channel.type.toString(), inline: true },
                    { name: 'الوقت', value: `<t:${Math.floor(Date.now() / 1000)}:F>`, inline: true }
                )
                .setTimestamp();

            const logChannel = channel.guild.channels.cache.get(this.config.logChannel);
            if (logChannel) {
                logChannel.send({ embeds: [embed] });
            }

        } catch (error) {
            console.error('خطأ في تسجيل حذف الروم:', error);
        }
    }

    async handleRoleDelete(role) {
        try {
            const auditLogs = await role.guild.fetchAuditLogs({
                type: AuditLogEvent.RoleDelete,
                limit: 1
            });

            const deleteLog = auditLogs.entries.first();
            if (!deleteLog) return;

            const executor = deleteLog.executor;

            const embed = new EmbedBuilder()
                .setColor('#ff0000')
                .setTitle('🗑️ تم حذف رتبة')
                .setDescription(`تم حذف الرتبة ${role.name}`)
                .addFields(
                    { name: 'بواسطة', value: executor.tag, inline: true },
                    { name: 'لون الرتبة', value: role.hexColor, inline: true },
                    { name: 'الوقت', value: `<t:${Math.floor(Date.now() / 1000)}:F>`, inline: true }
                )
                .setTimestamp();

            const logChannel = role.guild.channels.cache.get(this.config.logChannel);
            if (logChannel) {
                logChannel.send({ embeds: [embed] });
            }

        } catch (error) {
            console.error('خطأ في تسجيل حذف الرتبة:', error);
        }
    }

    async handleBanAdd(ban) {
        try {
            const auditLogs = await ban.guild.fetchAuditLogs({
                type: AuditLogEvent.MemberBanAdd,
                limit: 1
            });

            const banLog = auditLogs.entries.first();
            if (!banLog) return;

            const executor = banLog.executor;
            const reason = banLog.reason || 'لم يتم تحديد سبب';

            const embed = new EmbedBuilder()
                .setColor('#ff0000')
                .setTitle('🔨 تم حظر عضو')
                .setDescription(`تم حظر ${ban.user.tag}`)
                .addFields(
                    { name: 'بواسطة', value: executor.tag, inline: true },
                    { name: 'السبب', value: reason, inline: true },
                    { name: 'الوقت', value: `<t:${Math.floor(Date.now() / 1000)}:F>`, inline: true }
                )
                .setThumbnail(ban.user.displayAvatarURL())
                .setTimestamp();

            const logChannel = ban.guild.channels.cache.get(this.config.logChannel);
            if (logChannel) {
                logChannel.send({ embeds: [embed] });
            }

        } catch (error) {
            console.error('خطأ في تسجيل الحظر:', error);
        }
    }

    async handleMessageDelete(message) {
        if (!message.guild || message.author.bot) return;

        const embed = new EmbedBuilder()
            .setColor('#ff9900')
            .setTitle('🗑️ تم حذف رسالة')
            .setDescription(`تم حذف رسالة من ${message.author.tag}`)
            .addFields(
                { name: 'الروم', value: `${message.channel}`, inline: true },
                { name: 'المحتوى', value: message.content.slice(0, 1000) || 'رسالة فارغة', inline: false },
                { name: 'الوقت', value: `<t:${Math.floor(Date.now() / 1000)}:F>`, inline: true }
            )
            .setTimestamp();

        const logChannel = message.guild.channels.cache.get(this.config.logChannel);
        if (logChannel) {
            logChannel.send({ embeds: [embed] });
        }
    }

    async handleMessageUpdate(oldMessage, newMessage) {
        if (!oldMessage.guild || oldMessage.author.bot) return;
        if (oldMessage.content === newMessage.content) return;

        const embed = new EmbedBuilder()
            .setColor('#ffff00')
            .setTitle('✏️ تم تعديل رسالة')
            .setDescription(`تم تعديل رسالة من ${oldMessage.author.tag}`)
            .addFields(
                { name: 'الروم', value: `${oldMessage.channel}`, inline: true },
                { name: 'المحتوى القديم', value: oldMessage.content.slice(0, 500) || 'رسالة فارغة', inline: false },
                { name: 'المحتوى الجديد', value: newMessage.content.slice(0, 500) || 'رسالة فارغة', inline: false },
                { name: 'رابط الرسالة', value: `[اذهب للرسالة](${newMessage.url})`, inline: true }
            )
            .setTimestamp();

        const logChannel = oldMessage.guild.channels.cache.get(this.config.logChannel);
        if (logChannel) {
            logChannel.send({ embeds: [embed] });
        }
    }

    async punishUser(message, type, reason) {
        try {
            const member = message.member;
            const punishment = this.protectionSettings.antiSpam.punishment;

            switch (punishment) {
                case 'timeout':
                    await member.timeout(
                        this.protectionSettings.antiSpam.duration,
                        `${reason} - نظام الحماية التلقائي`
                    );
                    break;

                case 'kick':
                    await member.kick(`${reason} - نظام الحماية التلقائي`);
                    break;

                case 'ban':
                    await member.ban({ reason: `${reason} - نظام الحماية التلقائي` });
                    break;
            }

            // تسجيل العقوبة
            const embed = new EmbedBuilder()
                .setColor('#ff0000')
                .setTitle('⚖️ تم تطبيق عقوبة تلقائية')
                .setDescription(`تم معاقبة ${member.user.tag}`)
                .addFields(
                    { name: 'السبب', value: reason, inline: true },
                    { name: 'العقوبة', value: punishment, inline: true },
                    { name: 'النوع', value: type, inline: true }
                )
                .setTimestamp();

            const logChannel = message.guild.channels.cache.get(this.config.logChannel);
            if (logChannel) {
                logChannel.send({ embeds: [embed] });
            }

        } catch (error) {
            console.error('خطأ في تطبيق العقوبة:', error);
        }
    }

    async addWarning(member, reason) {
        const userId = member.user.id;
        
        if (!this.warnings.has(userId)) {
            this.warnings.set(userId, []);
        }

        const userWarnings = this.warnings.get(userId);
        userWarnings.push({
            reason,
            timestamp: Date.now(),
            moderator: 'نظام الحماية'
        });

        // إذا وصل لـ 3 تحذيرات، إعطاء تايم أوت
        if (userWarnings.length >= 3) {
            try {
                await member.timeout(
                    15 * 60 * 1000, // 15 دقيقة
                    'تجاوز حد التحذيرات (3 تحذيرات)'
                );

                // إعادة تعيين التحذيرات
                this.warnings.set(userId, []);

                const embed = new EmbedBuilder()
                    .setColor('#ff0000')
                    .setTitle('⚖️ تايم أوت تلقائي')
                    .setDescription(`تم إعطاء ${member.user.tag} تايم أوت لتجاوز حد التحذيرات`)
                    .addFields({ name: 'المدة', value: '15 دقيقة' })
                    .setTimestamp();

                const logChannel = member.guild.channels.cache.get(this.config.logChannel);
                if (logChannel) {
                    logChannel.send({ embeds: [embed] });
                }

            } catch (error) {
                console.error('خطأ في إعطاء تايم أوت:', error);
            }
        }
    }

    async activateLockdown(guild, reason) {
        if (this.lockdownMode) return;

        this.lockdownMode = true;

        try {
            // قفل جميع القنوات
            const channels = guild.channels.cache.filter(ch => ch.type === 0); // نص فقط
            
            for (const channel of channels.values()) {
                try {
                    await channel.permissionOverwrites.edit(guild.roles.everyone, {
                        SendMessages: false
                    });
                } catch (error) {}
            }

            const embed = new EmbedBuilder()
                .setColor('#ff0000')
                .setTitle('🚨 تم تفعيل وضع الطوارئ')
                .setDescription('تم قفل السيرفر بسبب نشاط مشبوه')
                .addFields(
                    { name: 'السبب', value: reason, inline: true },
                    { name: 'المدة', value: '10 دقائق', inline: true }
                )
                .setTimestamp();

            const logChannel = guild.channels.cache.get(this.config.logChannel);
            if (logChannel) {
                logChannel.send({ content: `<@&${this.config.adminRole}>`, embeds: [embed] });
            }

            // إلغاء الحظر بعد 10 دقائق
            setTimeout(() => {
                this.deactivateLockdown(guild);
            }, 10 * 60 * 1000);

        } catch (error) {
            console.error('خطأ في تفعيل وضع الطوارئ:', error);
        }
    }

    async deactivateLockdown(guild) {
        if (!this.lockdownMode) return;

        this.lockdownMode = false;

        try {
            // فتح جميع القنوات
            const channels = guild.channels.cache.filter(ch => ch.type === 0);
            
            for (const channel of channels.values()) {
                try {
                    await channel.permissionOverwrites.edit(guild.roles.everyone, {
                        SendMessages: null
                    });
                } catch (error) {}
            }

            const embed = new EmbedBuilder()
                .setColor('#00ff00')
                .setTitle('✅ تم إلغاء وضع الطوارئ')
                .setDescription('تم فتح السيرفر مرة أخرى')
                .setTimestamp();

            const logChannel = guild.channels.cache.get(this.config.logChannel);
            if (logChannel) {
                logChannel.send({ embeds: [embed] });
            }

        } catch (error) {
            console.error('خطأ في إلغاء وضع الطوارئ:', error);
        }
    }

    // أوامر إدارة نظام الحماية
    async toggleProtection(setting, status) {
        if (this.protectionSettings[setting]) {
            this.protectionSettings[setting].enabled = status;
            return `تم ${status ? 'تفعيل' : 'إلغاء'} ${setting}`;
        }
        return 'إعداد غير موجود';
    }

    getWarnings(userId) {
        return this.warnings.get(userId) || [];
    }

    clearWarnings(userId) {
        this.warnings.delete(userId);
        return 'تم مسح التحذيرات';
    }

    getProtectionStatus() {
        return {
            antiSpam: this.protectionSettings.antiSpam.enabled,
            antiRaid: this.protectionSettings.antiRaid.enabled,
            antiLink: this.protectionSettings.antiLink.enabled,
            antiMention: this.protectionSettings.antiMention.enabled,
            autoMod: this.protectionSettings.autoMod.enabled,
            lockdownMode: this.lockdownMode
        };
    }
}

module.exports = ProtectionSystem;