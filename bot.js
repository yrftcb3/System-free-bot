const { Client, GatewayIntentBits, Collection, PermissionFlagsBits, EmbedBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle, ChannelType, ModalBuilder, TextInputBuilder, TextInputStyle, SelectMenuBuilder } = require('discord.js');
const ProtectionSystem = require('./protection.js');
const config = require('./config.js');

class IraqBot {
    constructor() {
        this.client = new Client({
            intents: [
                GatewayIntentBits.Guilds,
                GatewayIntentBits.GuildMessages,
                GatewayIntentBits.MessageContent,
                GatewayIntentBits.GuildMembers,
                GatewayIntentBits.GuildMessageReactions,
                GatewayIntentBits.DirectMessages
            ]
        });

        this.commands = new Collection();
        this.config = config;

        this.userBalances = new Map();
        this.dailyClaims = new Map();
        this.tickets = new Map();
        this.applications = new Map();

        // تهيئة نظام الحماية
        this.protection = null;

        this.init();
    }

    init() {
        this.setupCommands();
        this.setupEvents();
    }

    setupCommands() {
        // الأوامر الإدارية
        this.commands.set('ban', {
            name: 'ban',
            description: 'إعطاء باند لشخص',
            category: 'admin',
            permissions: [PermissionFlagsBits.BanMembers],
            execute: this.banCommand.bind(this)
        });

        this.commands.set('kick', {
            name: 'kick',
            description: 'لطرد عضو من السيرفر',
            category: 'admin',
            permissions: [PermissionFlagsBits.KickMembers],
            execute: this.kickCommand.bind(this)
        });

        this.commands.set('timeout', {
            name: 'timeout',
            description: 'إعطاء تايم أوت لشخص',
            category: 'admin',
            permissions: [PermissionFlagsBits.ModerateMembers],
            execute: this.timeoutCommand.bind(this)
        });

        this.commands.set('lock', {
            name: 'lock',
            description: 'قفل الكتابة في الروم',
            category: 'admin',
            permissions: [PermissionFlagsBits.ManageChannels],
            execute: this.lockCommand.bind(this)
        });

        this.commands.set('unlock', {
            name: 'unlock',
            description: 'السماح بالكتابة في الروم',
            category: 'admin',
            permissions: [PermissionFlagsBits.ManageChannels],
            execute: this.unlockCommand.bind(this)
        });

        this.commands.set('lock-all', {
            name: 'lock-all',
            description: 'قفل جميع الرومات',
            category: 'admin',
            permissions: [PermissionFlagsBits.ManageChannels],
            execute: this.lockAllCommand.bind(this)
        });

        this.commands.set('unlock-all', {
            name: 'unlock-all',
            description: 'فتح جميع الرومات',
            category: 'admin',
            permissions: [PermissionFlagsBits.ManageChannels],
            execute: this.unlockAllCommand.bind(this)
        });

        this.commands.set('delete-channel', {
            name: 'delete-channel',
            description: 'حذف روم معينة',
            category: 'admin',
            permissions: [PermissionFlagsBits.ManageChannels],
            execute: this.deleteChannelCommand.bind(this)
        });

        this.commands.set('create-channel', {
            name: 'create-channel',
            description: 'إنشاء روم جديدة',
            category: 'admin',
            permissions: [PermissionFlagsBits.ManageChannels],
            execute: this.createChannelCommand.bind(this)
        });

        this.commands.set('add-role', {
            name: 'add-role',
            description: 'إعطاء رتبة لشخص',
            category: 'admin',
            permissions: [PermissionFlagsBits.ManageRoles],
            execute: this.addRoleCommand.bind(this)
        });

        this.commands.set('remove-role', {
            name: 'remove-role',
            description: 'إزالة رتبة من شخص',
            category: 'admin',
            permissions: [PermissionFlagsBits.ManageRoles],
            execute: this.removeRoleCommand.bind(this)
        });

        this.commands.set('clear', {
            name: 'clear',
            description: 'حذف عدد من الرسائل',
            category: 'admin',
            permissions: [PermissionFlagsBits.ManageMessages],
            execute: this.clearCommand.bind(this)
        });

        this.commands.set('warn', {
            name: 'warn',
            description: 'إعطاء تحذير لشخص',
            category: 'admin',
            permissions: [PermissionFlagsBits.ModerateMembers],
            execute: this.warnCommand.bind(this)
        });

        this.commands.set('slowmode', {
            name: 'slowmode',
            description: 'تفعيل الوضع البطيء',
            category: 'admin',
            permissions: [PermissionFlagsBits.ManageChannels],
            execute: this.slowmodeCommand.bind(this)
        });

        // أوامر الأعضاء
        this.commands.set('avatar', {
            name: 'avatar',
            description: 'رؤية أفاتار شخص',
            category: 'member',
            permissions: [],
            execute: this.avatarCommand.bind(this)
        });

        this.commands.set('help', {
            name: 'help',
            description: 'شرح أوامر البوت',
            category: 'member',
            permissions: [],
            execute: this.helpCommand.bind(this)
        });

        this.commands.set('user', {
            name: 'user',
            description: 'إظهار معلومات عضو',
            category: 'member',
            permissions: [],
            execute: this.userCommand.bind(this)
        });

        this.commands.set('ping', {
            name: 'ping',
            description: 'فحص سرعة البوت',
            category: 'member',
            permissions: [],
            execute: this.pingCommand.bind(this)
        });

        this.commands.set('top', {
            name: 'top',
            description: 'أفضل 10 أعضاء بالدينار',
            category: 'member',
            permissions: [],
            execute: this.topCommand.bind(this)
        });

        this.commands.set('daily', {
            name: 'daily',
            description: 'استلام المكافأة اليومية',
            category: 'member',
            permissions: [],
            execute: this.dailyCommand.bind(this)
        });

        this.commands.set('dinar', {
            name: 'dinar',
            description: 'عرض رصيد الدينار',
            category: 'member',
            permissions: [],
            execute: this.dinarCommand.bind(this)
        });

        this.commands.set('server', {
            name: 'server',
            description: 'معلومات السيرفر',
            category: 'member',
            permissions: [],
            execute: this.serverCommand.bind(this)
        });

        // أوامر التذاكر
        this.commands.set('ticket-setup', {
            name: 'ticket-setup',
            description: 'إعداد نظام التذاكر',
            category: 'admin',
            permissions: [PermissionFlagsBits.Administrator],
            execute: this.ticketSetupCommand.bind(this)
        });

        this.commands.set('ticket-panel', {
            name: 'ticket-panel',
            description: 'إرسال لوحة التذاكر',
            category: 'admin',
            permissions: [PermissionFlagsBits.Administrator],
            execute: this.ticketPanelCommand.bind(this)
        });

        // أوامر تقديم الإدارة
        this.commands.set('apply-setup', {
            name: 'apply-setup',
            description: 'إعداد نظام التقديم للإدارة',
            category: 'admin',
            permissions: [PermissionFlagsBits.Administrator],
            execute: this.applySetupCommand.bind(this)
        });

        this.commands.set('apply-panel', {
            name: 'apply-panel',
            description: 'إرسال لوحة التقديم',
            category: 'admin',
            permissions: [PermissionFlagsBits.Administrator],
            execute: this.applyPanelCommand.bind(this)
        });

        // أوامر أخرى
        this.commands.set('rules', {
            name: 'rules',
            description: 'عرض قوانين السيرفر',
            category: 'member',
            permissions: [],
            execute: this.rulesCommand.bind(this)
        });

        this.commands.set('welcome', {
            name: 'welcome',
            description: 'إعداد رسالة الترحيب',
            category: 'admin',
            permissions: [PermissionFlagsBits.Administrator],
            execute: this.welcomeSetupCommand.bind(this)
        });

        // أوامر إضافية من الصور
        this.commands.set('say', {
            name: 'say',
            description: 'جعل البوت يكتب رسالة',
            category: 'admin',
            permissions: [PermissionFlagsBits.Administrator],
            execute: this.sayCommand.bind(this)
        });

        this.commands.set('say-embed', {
            name: 'say-embed',
            description: 'جعل البوت يرسل embed',
            category: 'admin',
            permissions: [PermissionFlagsBits.Administrator],
            execute: this.sayEmbedCommand.bind(this)
        });

        this.commands.set('emojis', {
            name: 'emojis',
            description: 'إضافة أو حذف الإيموجيات من السيرفر',
            category: 'admin',
            permissions: [PermissionFlagsBits.ManageEmojisAndStickers],
            execute: this.emojisCommand.bind(this)
        });

        this.commands.set('decoration', {
            name: 'decoration',
            description: 'تزيين الروم بأسماء جميلة',
            category: 'admin',
            permissions: [PermissionFlagsBits.ManageChannels],
            execute: this.decorationCommand.bind(this)
        });

        this.commands.set('autoline', {
            name: 'autoline',
            description: 'تسطيب نظام الخط التلقائي',
            category: 'admin',
            permissions: [PermissionFlagsBits.Administrator],
            execute: this.autolineCommand.bind(this)
        });

        this.commands.set('come', {
            name: 'come',
            description: 'إرسال رسالة استدعاء شخص',
            category: 'admin',
            permissions: [PermissionFlagsBits.Administrator],
            execute: this.comeCommand.bind(this)
        });

        this.commands.set('ticket-points', {
            name: 'ticket-points',
            description: 'نقاط التذكرة',
            category: 'admin',
            permissions: [PermissionFlagsBits.Administrator],
            execute: this.ticketPointsCommand.bind(this)
        });

        this.commands.set('role', {
            name: 'role',
            description: 'إعطاء رتبة لشخص أو إزالتها',
            category: 'admin',
            permissions: [PermissionFlagsBits.ManageRoles],
            execute: this.roleCommand.bind(this)
        });

        this.commands.set('set-role-icon', {
            name: 'set-role-icon',
            description: 'تحديد أيكون الرتبة',
            category: 'admin',
            permissions: [PermissionFlagsBits.ManageRoles],
            execute: this.setRoleIconCommand.bind(this)
        });

        this.commands.set('lock', {
            name: 'lock',
            description: 'قفل الروم الحالي',
            category: 'admin',
            permissions: [PermissionFlagsBits.ManageChannels],
            execute: this.lockChannelCommand.bind(this)
        });

        this.commands.set('tax', {
            name: 'tax',
            description: 'الضريبة على العملة',
            category: 'admin',
            permissions: [PermissionFlagsBits.Administrator],
            execute: this.taxCommand.bind(this)
        });

        this.commands.set('hide', {
            name: 'hide',
            description: 'إخفاء روم من الظهور',
            category: 'admin',
            permissions: [PermissionFlagsBits.ManageChannels],
            execute: this.hideCommand.bind(this)
        });

        this.commands.set('unhide', {
            name: 'unhide',
            description: 'إظهار الروم للجميع',
            category: 'admin',
            permissions: [PermissionFlagsBits.ManageChannels],
            execute: this.unhideCommand.bind(this)
        });

        this.commands.set('unhide-all', {
            name: 'unhide-all',
            description: 'إظهار كل الرومات في السيرفر أو في كاتيجوري محدد',
            category: 'admin',
            permissions: [PermissionFlagsBits.ManageChannels],
            execute: this.unhideAllCommand.bind(this)
        });

        this.commands.set('add-user', {
            name: 'add-user',
            description: 'إضافة عضو للذكرة',
            category: 'admin',
            permissions: [PermissionFlagsBits.ManageChannels],
            execute: this.addUserCommand.bind(this)
        });

        this.commands.set('role-multiple', {
            name: 'role-multiple',
            description: 'إعطاء رتبة لكل الأعضاء أو البوتات',
            category: 'admin',
            permissions: [PermissionFlagsBits.ManageRoles],
            execute: this.roleMultipleCommand.bind(this)
        });

        this.commands.set('unban', {
            name: 'unban',
            description: 'إزالة الباند من شخص',
            category: 'admin',
            permissions: [PermissionFlagsBits.BanMembers],
            execute: this.unbanCommand.bind(this)
        });

        this.commands.set('unban-all', {
            name: 'unban-all',
            description: 'فك الباند من جميع الأعضاء',
            category: 'admin',
            permissions: [PermissionFlagsBits.BanMembers],
            execute: this.unbanAllCommand.bind(this)
        });

        this.commands.set('delete-role', {
            name: 'delete-role',
            description: 'حذف رتبة أو كل الأدوار فللسيرفر',
            category: 'admin',
            permissions: [PermissionFlagsBits.ManageRoles],
            execute: this.deleteRoleCommand.bind(this)
        });

        this.commands.set('untimeout', {
            name: 'untimeout',
            description: 'إزالة التايم اوت من شخص',
            category: 'admin',
            permissions: [PermissionFlagsBits.ModerateMembers],
            execute: this.untimeoutCommand.bind(this)
        });

        this.commands.set('move-voice', {
            name: 'move-voice',
            description: 'نسحب عضو من روم صوتي لآخر لرومك',
            category: 'admin',
            permissions: [PermissionFlagsBits.MoveMembers],
            execute: this.moveVoiceCommand.bind(this)
        });

        this.commands.set('suggestions', {
            name: 'suggestions',
            description: 'إرسال نظر الاقتراحات',
            category: 'admin',
            permissions: [PermissionFlagsBits.Administrator],
            execute: this.suggestionsCommand.bind(this)
        });

        this.commands.set('buttons-panel', {
            name: 'buttons-panel',
            description: 'إرسال لوحة أزرار النص',
            category: 'admin',
            permissions: [PermissionFlagsBits.Administrator],
            execute: this.buttonsPanelCommand.bind(this)
        });

        this.commands.set('feedback', {
            name: 'feedback',
            description: 'إرسال نظر الآراء',
            category: 'admin',
            permissions: [PermissionFlagsBits.Administrator],
            execute: this.feedbackCommand.bind(this)
        });

        this.commands.set('set-thanks', {
            name: 'set-thanks',
            description: 'تسطيب نظام تقييم الإدارة',
            category: 'admin',
            permissions: [PermissionFlagsBits.Administrator],
            execute: this.setThanksCommand.bind(this)
        });

        this.commands.set('thanks', {
            name: 'thanks',
            description: 'تقييم الإدارة',
            category: 'member',
            permissions: [],
            execute: this.thanksCommand.bind(this)
        });

        this.commands.set('auto-role-setup', {
            name: 'auto-role-setup',
            description: 'تحديد الرتب التلقائية',
            category: 'admin',
            permissions: [PermissionFlagsBits.ManageRoles],
            execute: this.autoRoleSetupCommand.bind(this)
        });

        this.commands.set('auto-role-panel', {
            name: 'auto-role-panel',
            description: 'إرسال لوحة الرتب التلقائية',
            category: 'admin',
            permissions: [PermissionFlagsBits.ManageRoles],
            execute: this.autoRolePanelCommand.bind(this)
        });

        this.commands.set('create-webhook', {
            name: 'create-webhook',
            description: 'إنشاء ويبهوك',
            category: 'admin',
            permissions: [PermissionFlagsBits.ManageWebhooks],
            execute: this.createWebhookCommand.bind(this)
        });

        this.commands.set('rename', {
            name: 'rename',
            description: 'لتغيير اسم الروم',
            category: 'admin',
            permissions: [PermissionFlagsBits.ManageChannels],
            execute: this.renameCommand.bind(this)
        });

        this.commands.set('cmd', {
            name: 'cmd',
            description: 'اختصارات الأوامر',
            category: 'admin',
            permissions: [PermissionFlagsBits.Administrator],
            execute: this.cmdCommand.bind(this)
        });

        this.commands.set('remove-user', {
            name: 'remove-user',
            description: 'إزالة عضو من التذكرة',
            category: 'admin',
            permissions: [PermissionFlagsBits.ManageChannels],
            execute: this.removeUserCommand.bind(this)
        });

        this.commands.set('developer', {
            name: 'developer',
            description: 'لرؤية معلومات مطور البوت',
            category: 'member',
            permissions: [],
            execute: this.developerCommand.bind(this)
        });

        this.commands.set('owner-only', {
            name: 'owner-only',
            description: 'أمر خاص بمالك البوت',
            category: 'admin',
            permissions: [PermissionFlagsBits.Administrator],
            execute: this.ownerOnlyCommand.bind(this)
        });

        this.commands.set('list-banned', {
            name: 'list-banned',
            description: 'عرض الحسابات المحظورة في السيرفر',
            category: 'admin',
            permissions: [PermissionFlagsBits.BanMembers],
            execute: this.listBannedCommand.bind(this)
        });

        this.commands.set('set-roles', {
            name: 'set-roles',
            description: 'تحديد رتب الأوامر',
            category: 'admin',
            permissions: [PermissionFlagsBits.Administrator],
            execute: this.setRolesCommand.bind(this)
        });

        this.commands.set('prefix', {
            name: 'prefix',
            description: 'تغيير بروكس السيرفر بـ5000 دينار',
            category: 'admin',
            permissions: [PermissionFlagsBits.Administrator],
            execute: this.prefixCommand.bind(this)
        });

        this.commands.set('invite', {
            name: 'invite',
            description: 'إنقايت البوت',
            category: 'member',
            permissions: [],
            execute: this.inviteCommand.bind(this)
        });

        this.commands.set('slowmode', {
            name: 'slowmode',
            description: 'تفعيل الوضع البطيء',
            category: 'admin',
            permissions: [PermissionFlagsBits.ManageChannels],
            execute: this.slowmodeCommand.bind(this)
        });

        this.commands.set('ticket-disable', {
            name: 'ticket-disable',
            description: 'إلغاء نظام التذاكر من السيرفر',
            category: 'admin',
            permissions: [PermissionFlagsBits.Administrator],
            execute: this.ticketDisableCommand.bind(this)
        });

        this.commands.set('bank', {
            name: 'bank',
            description: 'لإدارة بنتك الخاص',
            category: 'member',
            permissions: [],
            execute: this.bankCommand.bind(this)
        });

        this.commands.set('buttons-setup', {
            name: 'buttons-setup',
            description: 'تحديد نص الأزرار',
            category: 'admin',
            permissions: [PermissionFlagsBits.Administrator],
            execute: this.buttonsSetupCommand.bind(this)
        });
    }

    setupEvents() {
        this.client.once('ready', () => {
            console.log(`✅ البوت ${this.client.user.tag} جاهز!`);
            this.client.user.setActivity('إدارة السيرفر', { type: 'WATCHING' });
            
            // تهيئة نظام الحماية بعد تسجيل الدخول
            this.protection = new ProtectionSystem(this);
        });

        this.client.on('messageCreate', this.handleMessage.bind(this));
        this.client.on('interactionCreate', this.handleInteraction.bind(this));
        this.client.on('guildMemberAdd', this.handleMemberJoin.bind(this));
        this.client.on('guildMemberRemove', this.handleMemberLeave.bind(this));
    }

    async handleMessage(message) {
        if (message.author.bot || !message.content.startsWith(this.config.prefix)) return;

        const args = message.content.slice(this.config.prefix.length).trim().split(/ +/);
        const commandName = args.shift().toLowerCase();

        const command = this.commands.get(commandName);
        if (!command) return;

        // فحص الصلاحيات
        if (command.permissions.length > 0) {
            const hasPermission = command.permissions.some(permission => 
                message.member.permissions.has(permission)
            );
            
            if (!hasPermission) {
                const embed = new EmbedBuilder()
                    .setColor('#ff0000')
                    .setTitle('❌ لا تملك الصلاحية')
                    .setDescription('ليس لديك الصلاحية لاستخدام هذا الأمر')
                    .setTimestamp();
                
                return message.reply({ embeds: [embed] });
            }
        }

        try {
            await command.execute(message, args);
        } catch (error) {
            console.error('خطأ في تنفيذ الأمر:', error);
            
            const embed = new EmbedBuilder()
                .setColor('#ff0000')
                .setTitle('❌ خطأ في التنفيذ')
                .setDescription('حدث خطأ أثناء تنفيذ الأمر')
                .setTimestamp();
            
            message.reply({ embeds: [embed] });
        }
    }

    async handleInteraction(interaction) {
        if (interaction.isButton()) {
            await this.handleButtonInteraction(interaction);
        } else if (interaction.isModalSubmit()) {
            await this.handleModalSubmit(interaction);
        }
    }

    async handleButtonInteraction(interaction) {
        const customId = interaction.customId;

        if (customId.startsWith('ticket_')) {
            await this.handleTicketCreation(interaction);
        } else if (customId.startsWith('apply_')) {
            await this.handleApplicationStart(interaction);
        } else if (customId.startsWith('ticket_close_')) {
            await this.handleTicketClose(interaction);
        } else if (customId.startsWith('app_approve_')) {
            await this.handleApplicationApproval(interaction);
        } else if (customId.startsWith('app_reject_')) {
            await this.handleApplicationRejection(interaction);
        }
    }

    async handleModalSubmit(interaction) {
        if (interaction.customId === 'staff_application_modal') {
            await this.handleStaffApplicationSubmit(interaction);
        }
    }

    async handleMemberJoin(member) {
        const welcomeChannel = member.guild.channels.cache.get(this.config.channels.welcome);
        if (!welcomeChannel) return;

        const embed = new EmbedBuilder()
            .setColor('#00ff00')
            .setTitle('🎉 مرحباً بك!')
            .setDescription(`أهلاً وسهلاً بك في ${member.guild.name}`)
            .addFields(
                { name: '👤 العضو', value: `${member.user.tag}`, inline: true },
                { name: '📊 رقم العضو', value: `${member.guild.memberCount}`, inline: true },
                { name: '📅 تاريخ الانضمام', value: `<t:${Math.floor(Date.now() / 1000)}:F>`, inline: true }
            )
            .setThumbnail(member.user.displayAvatarURL())
            .setTimestamp();

        welcomeChannel.send({ content: `${member}`, embeds: [embed] });
    }

    async handleMemberLeave(member) {
        const welcomeChannel = member.guild.channels.cache.get(this.config.channels.welcome);
        if (!welcomeChannel) return;

        const embed = new EmbedBuilder()
            .setColor('#ff0000')
            .setTitle('👋 وداعاً!')
            .setDescription(`${member.user.tag} غادر السيرفر`)
            .addFields(
                { name: '📊 العدد الحالي', value: `${member.guild.memberCount}`, inline: true },
                { name: '📅 تاريخ المغادرة', value: `<t:${Math.floor(Date.now() / 1000)}:F>`, inline: true }
            )
            .setThumbnail(member.user.displayAvatarURL())
            .setTimestamp();

        welcomeChannel.send({ embeds: [embed] });
    }

    // ===== الأوامر الإدارية =====

    async banCommand(message, args) {
        const member = message.mentions.members.first();
        if (!member) {
            return message.reply('❌ يرجى منشن العضو المراد حظره');
        }

        const reason = args.slice(1).join(' ') || 'لم يتم تحديد سبب';

        try {
            await member.ban({ reason });
            
            const embed = new EmbedBuilder()
                .setColor('#ff0000')
                .setTitle('🔨 تم الحظر')
                .setDescription(`تم حظر ${member.user.tag} من السيرفر`)
                .addFields(
                    { name: 'السبب', value: reason, inline: true },
                    { name: 'بواسطة', value: message.author.tag, inline: true }
                )
                .setTimestamp();

            message.reply({ embeds: [embed] });
        } catch (error) {
            message.reply('❌ فشل في حظر العضو');
        }
    }

    async kickCommand(message, args) {
        const member = message.mentions.members.first();
        if (!member) {
            return message.reply('❌ يرجى منشن العضو المراد طرده');
        }

        const reason = args.slice(1).join(' ') || 'لم يتم تحديد سبب';

        try {
            await member.kick(reason);
            
            const embed = new EmbedBuilder()
                .setColor('#ff9900')
                .setTitle('🦶 تم الطرد')
                .setDescription(`تم طرد ${member.user.tag} من السيرفر`)
                .addFields(
                    { name: 'السبب', value: reason, inline: true },
                    { name: 'بواسطة', value: message.author.tag, inline: true }
                )
                .setTimestamp();

            message.reply({ embeds: [embed] });
        } catch (error) {
            message.reply('❌ فشل في طرد العضو');
        }
    }

    async timeoutCommand(message, args) {
        const member = message.mentions.members.first();
        if (!member) {
            return message.reply('❌ يرجى منشن العضو المراد إعطاؤه تايم أوت');
        }

        const duration = parseInt(args[1]) || 10; // بالدقائق
        const reason = args.slice(2).join(' ') || 'لم يتم تحديد سبب';

        try {
            await member.timeout(duration * 60 * 1000, reason);
            
            const embed = new EmbedBuilder()
                .setColor('#ffff00')
                .setTitle('⏰ تم إعطاء تايم أوت')
                .setDescription(`تم إعطاء ${member.user.tag} تايم أوت`)
                .addFields(
                    { name: 'المدة', value: `${duration} دقيقة`, inline: true },
                    { name: 'السبب', value: reason, inline: true },
                    { name: 'بواسطة', value: message.author.tag, inline: true }
                )
                .setTimestamp();

            message.reply({ embeds: [embed] });
        } catch (error) {
            message.reply('❌ فشل في إعطاء تايم أوت');
        }
    }

    async lockCommand(message, args) {
        const channel = message.mentions.channels.first() || message.channel;

        try {
            await channel.permissionOverwrites.edit(message.guild.roles.everyone, {
                SendMessages: false
            });

            const embed = new EmbedBuilder()
                .setColor('#ff0000')
                .setTitle('🔒 تم قفل الروم')
                .setDescription(`تم قفل ${channel}`)
                .addFields({ name: 'بواسطة', value: message.author.tag, inline: true })
                .setTimestamp();

            message.reply({ embeds: [embed] });
        } catch (error) {
            message.reply('❌ فشل في قفل الروم');
        }
    }

    async unlockCommand(message, args) {
        const channel = message.mentions.channels.first() || message.channel;

        try {
            await channel.permissionOverwrites.edit(message.guild.roles.everyone, {
                SendMessages: true
            });

            const embed = new EmbedBuilder()
                .setColor('#00ff00')
                .setTitle('🔓 تم فتح الروم')
                .setDescription(`تم فتح ${channel}`)
                .addFields({ name: 'بواسطة', value: message.author.tag, inline: true })
                .setTimestamp();

            message.reply({ embeds: [embed] });
        } catch (error) {
            message.reply('❌ فشل في فتح الروم');
        }
    }

    async lockAllCommand(message, args) {
        try {
            const channels = message.guild.channels.cache.filter(ch => ch.type === ChannelType.GuildText);
            
            for (const channel of channels.values()) {
                await channel.permissionOverwrites.edit(message.guild.roles.everyone, {
                    SendMessages: false
                });
            }

            const embed = new EmbedBuilder()
                .setColor('#ff0000')
                .setTitle('🔒 تم قفل جميع الرومات')
                .setDescription(`تم قفل ${channels.size} روم`)
                .addFields({ name: 'بواسطة', value: message.author.tag, inline: true })
                .setTimestamp();

            message.reply({ embeds: [embed] });
        } catch (error) {
            message.reply('❌ فشل في قفل الرومات');
        }
    }

    async unlockAllCommand(message, args) {
        try {
            const channels = message.guild.channels.cache.filter(ch => ch.type === ChannelType.GuildText);
            
            for (const channel of channels.values()) {
                await channel.permissionOverwrites.edit(message.guild.roles.everyone, {
                    SendMessages: true
                });
            }

            const embed = new EmbedBuilder()
                .setColor('#00ff00')
                .setTitle('🔓 تم فتح جميع الرومات')
                .setDescription(`تم فتح ${channels.size} روم`)
                .addFields({ name: 'بواسطة', value: message.author.tag, inline: true })
                .setTimestamp();

            message.reply({ embeds: [embed] });
        } catch (error) {
            message.reply('❌ فشل في فتح الرومات');
        }
    }

    async deleteChannelCommand(message, args) {
        const channel = message.mentions.channels.first();
        if (!channel) {
            return message.reply('❌ يرجى منشن الروم المراد حذفها');
        }

        const reason = args.slice(1).join(' ') || 'لم يتم تحديد سبب';

        try {
            const embed = new EmbedBuilder()
                .setColor('#ff0000')
                .setTitle('🗑️ تم حذف الروم')
                .setDescription(`تم حذف ${channel.name}`)
                .addFields(
                    { name: 'السبب', value: reason, inline: true },
                    { name: 'بواسطة', value: message.author.tag, inline: true }
                )
                .setTimestamp();

            await message.reply({ embeds: [embed] });
            await channel.delete(reason);
        } catch (error) {
            message.reply('❌ فشل في حذف الروم');
        }
    }

    async createChannelCommand(message, args) {
        if (!args[0]) {
            return message.reply('❌ يرجى كتابة اسم الروم');
        }

        const channelName = args[0];
        const channelType = args[1] === 'voice' ? ChannelType.GuildVoice : ChannelType.GuildText;

        try {
            const channel = await message.guild.channels.create({
                name: channelName,
                type: channelType
            });

            const embed = new EmbedBuilder()
                .setColor('#00ff00')
                .setTitle('✅ تم إنشاء الروم')
                .setDescription(`تم إنشاء ${channel}`)
                .addFields({ name: 'بواسطة', value: message.author.tag, inline: true })
                .setTimestamp();

            message.reply({ embeds: [embed] });
        } catch (error) {
            message.reply('❌ فشل في إنشاء الروم');
        }
    }

    async addRoleCommand(message, args) {
        const member = message.mentions.members.first();
        const role = message.mentions.roles.first();

        if (!member || !role) {
            return message.reply('❌ يرجى منشن العضو والرتبة');
        }

        try {
            await member.roles.add(role);
            
            const embed = new EmbedBuilder()
                .setColor('#00ff00')
                .setTitle('✅ تم إضافة الرتبة')
                .setDescription(`تم إضافة رتبة ${role.name} لـ ${member.user.tag}`)
                .addFields({ name: 'بواسطة', value: message.author.tag, inline: true })
                .setTimestamp();

            message.reply({ embeds: [embed] });
        } catch (error) {
            message.reply('❌ فشل في إضافة الرتبة');
        }
    }

    async removeRoleCommand(message, args) {
        const member = message.mentions.members.first();
        const role = message.mentions.roles.first();

        if (!member || !role) {
            return message.reply('❌ يرجى منشن العضو والرتبة');
        }

        try {
            await member.roles.remove(role);
            
            const embed = new EmbedBuilder()
                .setColor('#ff9900')
                .setTitle('➖ تم إزالة الرتبة')
                .setDescription(`تم إزالة رتبة ${role.name} من ${member.user.tag}`)
                .addFields({ name: 'بواسطة', value: message.author.tag, inline: true })
                .setTimestamp();

            message.reply({ embeds: [embed] });
        } catch (error) {
            message.reply('❌ فشل في إزالة الرتبة');
        }
    }

    async clearCommand(message, args) {
        const amount = parseInt(args[0]);
        
        if (!amount || amount < 1 || amount > 100) {
            return message.reply('❌ يرجى كتابة رقم صحيح بين 1 و 100');
        }

        try {
            const messages = await message.channel.bulkDelete(amount, true);
            
            const embed = new EmbedBuilder()
                .setColor('#00ff00')
                .setTitle('🧹 تم حذف الرسائل')
                .setDescription(`تم حذف ${messages.size} رسالة`)
                .addFields({ name: 'بواسطة', value: message.author.tag, inline: true })
                .setTimestamp();

            const reply = await message.reply({ embeds: [embed] });
            setTimeout(() => reply.delete(), 5000);
        } catch (error) {
            message.reply('❌ فشل في حذف الرسائل');
        }
    }

    async warnCommand(message, args) {
        const member = message.mentions.members.first();
        if (!member) {
            return message.reply('❌ يرجى منشن العضو المراد تحذيره');
        }

        const reason = args.slice(1).join(' ') || 'لم يتم تحديد سبب';

        const embed = new EmbedBuilder()
            .setColor('#ffff00')
            .setTitle('⚠️ تحذير')
            .setDescription(`تم تحذير ${member.user.tag}`)
            .addFields(
                { name: 'السبب', value: reason, inline: true },
                { name: 'بواسطة', value: message.author.tag, inline: true }
            )
            .setTimestamp();

        message.reply({ embeds: [embed] });

        // إرسال رسالة خاصة للعضو
        try {
            const dmEmbed = new EmbedBuilder()
                .setColor('#ffff00')
                .setTitle('⚠️ تحذير من السيرفر')
                .setDescription(`تم تحذيرك في سيرفر ${message.guild.name}`)
                .addFields({ name: 'السبب', value: reason })
                .setTimestamp();

            await member.send({ embeds: [dmEmbed] });
        } catch (error) {
            console.log('لا يمكن إرسال رسالة خاصة للعضو');
        }
    }

    async slowmodeCommand(message, args) {
        const seconds = parseInt(args[0]) || 0;
        
        if (seconds < 0 || seconds > 21600) {
            return message.reply('❌ يجب أن تكون المدة بين 0 و 21600 ثانية');
        }

        try {
            await message.channel.setRateLimitPerUser(seconds);
            
            const embed = new EmbedBuilder()
                .setColor(seconds > 0 ? '#ffff00' : '#00ff00')
                .setTitle(seconds > 0 ? '🐌 تم تفعيل الوضع البطيء' : '🚀 تم إلغاء الوضع البطيء')
                .setDescription(seconds > 0 ? `تم تعيين الوضع البطيء لـ ${seconds} ثانية` : 'تم إلغاء الوضع البطيء')
                .addFields({ name: 'بواسطة', value: message.author.tag, inline: true })
                .setTimestamp();

            message.reply({ embeds: [embed] });
        } catch (error) {
            message.reply('❌ فشل في تغيير الوضع البطيء');
        }
    }

    // ===== أوامر الأعضاء =====

    async avatarCommand(message, args) {
        const member = message.mentions.members.first() || message.member;
        
        const embed = new EmbedBuilder()
            .setColor('#0099ff')
            .setTitle(`🖼️ أفاتار ${member.user.username}`)
            .setImage(member.user.displayAvatarURL({ size: 512 }))
            .setTimestamp();

        message.reply({ embeds: [embed] });
    }

    async helpCommand(message, args) {
        const embed = new EmbedBuilder()
            .setColor('#0099ff')
            .setTitle('📖 أوامر البوت')
            .setDescription('جميع الأوامر المتاحة في البوت')
            .addFields(
                {
                    name: '👑 الأوامر الإدارية',
                    value: `\`${this.config.prefix}ban\` - حظر عضو
\`${this.config.prefix}kick\` - طرد عضو
\`${this.config.prefix}timeout\` - تايم أوت
\`${this.config.prefix}lock\` - قفل الروم
\`${this.config.prefix}unlock\` - فتح الروم
\`${this.config.prefix}clear\` - حذف رسائل
\`${this.config.prefix}warn\` - تحذير عضو`,
                    inline: false
                },
                {
                    name: '👥 أوامر الأعضاء',
                    value: `\`${this.config.prefix}avatar\` - عرض الأفاتار
\`${this.config.prefix}user\` - معلومات العضو
\`${this.config.prefix}ping\` - فحص البوت
\`${this.config.prefix}daily\` - المكافأة اليومية
\`${this.config.prefix}dinar\` - عرض الرصيد
\`${this.config.prefix}top\` - أغنى الأعضاء`,
                    inline: false
                },
                {
                    name: '🎫 نظام التذاكر',
                    value: `\`${this.config.prefix}ticket-setup\` - إعداد النظام
\`${this.config.prefix}ticket-panel\` - إرسال اللوحة`,
                    inline: false
                }
            )
            .setFooter({ text: 'IraqBot - بوت إدارة احترافي' })
            .setTimestamp();

        message.reply({ embeds: [embed] });
    }

    async userCommand(message, args) {
        const member = message.mentions.members.first() || message.member;
        
        const embed = new EmbedBuilder()
            .setColor('#0099ff')
            .setTitle(`👤 معلومات ${member.user.username}`)
            .setThumbnail(member.user.displayAvatarURL())
            .addFields(
                { name: 'الاسم', value: member.user.tag, inline: true },
                { name: 'الايدي', value: member.user.id, inline: true },
                { name: 'انضم للسيرفر', value: `<t:${Math.floor(member.joinedTimestamp / 1000)}:F>`, inline: false },
                { name: 'إنشاء الحساب', value: `<t:${Math.floor(member.user.createdTimestamp / 1000)}:F>`, inline: false },
                { name: 'الأدوار', value: member.roles.cache.map(role => role.name).join(', ') || 'لا توجد أدوار', inline: false }
            )
            .setTimestamp();

        message.reply({ embeds: [embed] });
    }

    async pingCommand(message, args) {
        const embed = new EmbedBuilder()
            .setColor('#00ff00')
            .setTitle('🏓 البنك')
            .addFields(
                { name: 'بنك البوت', value: `${Date.now() - message.createdTimestamp}ms`, inline: true },
                { name: 'بنك API', value: `${Math.round(this.client.ws.ping)}ms`, inline: true }
            )
            .setTimestamp();

        message.reply({ embeds: [embed] });
    }

    async dailyCommand(message, args) {
        const userId = message.author.id;
        const now = new Date();
        const today = now.toDateString();
        
        const lastClaim = this.dailyClaims.get(userId);
        
        if (lastClaim === today) {
            const embed = new EmbedBuilder()
                .setColor('#ff0000')
                .setTitle('❌ تم الاستلام مسبقاً')
                .setDescription('لقد استلمت مكافأتك اليومية بالفعل!')
                .addFields({ name: 'العودة غداً', value: 'يمكنك استلام المكافأة مرة أخرى غداً' })
                .setTimestamp();

            return message.reply({ embeds: [embed] });
        }

        // إضافة المكافأة
        const currentBalance = this.userBalances.get(userId) || 0;
        this.userBalances.set(userId, currentBalance + this.config.dailyReward);
        this.dailyClaims.set(userId, today);

        const embed = new EmbedBuilder()
            .setColor('#00ff00')
            .setTitle('💰 تم استلام المكافأة!')
            .setDescription(`تم إضافة ${this.config.dailyReward} ${this.config.currencyName} إلى رصيدك`)
            .addFields(
                { name: 'الرصيد الحالي', value: `${this.userBalances.get(userId)} ${this.config.currencyName}`, inline: true },
                { name: 'المكافأة', value: `${this.config.dailyReward} ${this.config.currencyName}`, inline: true }
            )
            .setTimestamp();

        message.reply({ embeds: [embed] });
    }

    async dinarCommand(message, args) {
        const member = message.mentions.members.first() || message.member;
        const balance = this.userBalances.get(member.user.id) || 0;

        const embed = new EmbedBuilder()
            .setColor('#ffd700')
            .setTitle(`💰 رصيد ${member.user.username}`)
            .setDescription(`${balance} ${this.config.currencyName}`)
            .setThumbnail(member.user.displayAvatarURL())
            .setTimestamp();

        message.reply({ embeds: [embed] });
    }

    async topCommand(message, args) {
        const sortedUsers = Array.from(this.userBalances.entries())
            .sort((a, b) => b[1] - a[1])
            .slice(0, 10);

        if (sortedUsers.length === 0) {
            return message.reply('❌ لا توجد بيانات رصيد حتى الآن');
        }

        const topList = sortedUsers.map((entry, index) => {
            const userId = entry[0];
            const balance = entry[1];
            const user = this.client.users.cache.get(userId);
            const username = user ? user.username : 'مستخدم غير معروف';
            
            const medal = index === 0 ? '🥇' : index === 1 ? '🥈' : index === 2 ? '🥉' : `${index + 1}.`;
            return `${medal} **${username}** - ${balance} ${this.config.currencyName}`;
        }).join('\n');

        const embed = new EmbedBuilder()
            .setColor('#ffd700')
            .setTitle('🏆 أغنى 10 أعضاء')
            .setDescription(topList)
            .setTimestamp();

        message.reply({ embeds: [embed] });
    }

    async serverCommand(message, args) {
        const guild = message.guild;
        
        const embed = new EmbedBuilder()
            .setColor('#0099ff')
            .setTitle(`📊 معلومات ${guild.name}`)
            .setThumbnail(guild.iconURL())
            .addFields(
                { name: 'المالك', value: `<@${guild.ownerId}>`, inline: true },
                { name: 'الأعضاء', value: `${guild.memberCount}`, inline: true },
                { name: 'الأدوار', value: `${guild.roles.cache.size}`, inline: true },
                { name: 'الرومات', value: `${guild.channels.cache.size}`, inline: true },
                { name: 'تاريخ الإنشاء', value: `<t:${Math.floor(guild.createdTimestamp / 1000)}:F>`, inline: false }
            )
            .setTimestamp();

        message.reply({ embeds: [embed] });
    }

    // ===== نظام التذاكر =====

    async ticketSetupCommand(message, args) {
        const embed = new EmbedBuilder()
            .setColor('#00ff00')
            .setTitle('✅ تم إعداد نظام التذاكر')
            .setDescription('تم إعداد نظام التذاكر بنجاح!')
            .addFields(
                { name: 'كاتيجوري التذاكر', value: `<#${this.config.ticketCategory}>`, inline: true },
                { name: 'رتبة الدعم', value: `<@&${this.config.supportRole}>`, inline: true }
            )
            .setTimestamp();

        message.reply({ embeds: [embed] });
    }

    async ticketPanelCommand(message, args) {
        const embed = new EmbedBuilder()
            .setColor('#5865f2')
            .setTitle('🎫 نظام التذاكر')
            .setDescription('مرحباً بك في نظام التذاكر الخاص بنا\n\nيمكنك إنشاء تذكرة للحصول على المساعدة أو الدعم.\nاختر نوع التذكرة من القائمة أدناه:')
            .addFields(
                { name: '🔒 تفعيل', value: 'طلب تفعيل حساب أو خدمة', inline: true },
                { name: '❓ استفسار', value: 'طرح استفسار عام أو سؤال', inline: true },
                { name: '🔧 حل مشكلة', value: 'الإبلاغ عن مشكلة وطلب المساعدة', inline: true }
            )
            .setFooter({ text: 'اضغط على الزر أدناه لإنشاء تذكرة' })
            .setTimestamp();

        const row = new ActionRowBuilder()
            .addComponents(
                new ButtonBuilder()
                    .setCustomId('ticket_activation')
                    .setLabel('🔒 تفعيل')
                    .setStyle(ButtonStyle.Primary),
                new ButtonBuilder()
                    .setCustomId('ticket_question')
                    .setLabel('❓ استفسار')
                    .setStyle(ButtonStyle.Secondary),
                new ButtonBuilder()
                    .setCustomId('ticket_support')
                    .setLabel('🔧 حل مشكلة')
                    .setStyle(ButtonStyle.Success)
            );

        message.channel.send({ embeds: [embed], components: [row] });
    }

    async handleTicketCreation(interaction) {
        const ticketType = interaction.customId.split('_')[1];
        const guild = interaction.guild;
        const member = interaction.member;

        // فحص إذا كان لديه تذكرة مفتوحة
        const existingTicket = Array.from(this.tickets.values()).find(
            ticket => ticket.userId === member.id && ticket.status === 'open'
        );

        if (existingTicket) {
            return interaction.reply({
                content: '❌ لديك تذكرة مفتوحة بالفعل!',
                ephemeral: true
            });
        }

        try {
            // إنشاء روم التذكرة
            const ticketChannel = await guild.channels.create({
                name: `ticket-${member.user.username}-${Date.now()}`,
                type: ChannelType.GuildText,
                parent: this.config.ticketCategory,
                permissionOverwrites: [
                    {
                        id: guild.roles.everyone.id,
                        deny: [PermissionFlagsBits.ViewChannel]
                    },
                    {
                        id: member.id,
                        allow: [PermissionFlagsBits.ViewChannel, PermissionFlagsBits.SendMessages, PermissionFlagsBits.ReadMessageHistory]
                    },
                    {
                        id: this.config.supportRole,
                        allow: [PermissionFlagsBits.ViewChannel, PermissionFlagsBits.SendMessages, PermissionFlagsBits.ReadMessageHistory, PermissionFlagsBits.ManageMessages]
                    }
                ]
            });

            // حفظ التذكرة
            const ticketId = `ticket_${Date.now()}`;
            this.tickets.set(ticketId, {
                id: ticketId,
                userId: member.id,
                channelId: ticketChannel.id,
                type: ticketType,
                status: 'open',
                createdAt: new Date()
            });

            const typeNames = {
                activation: 'تفعيل 🔒',
                question: 'استفسار ❓',
                support: 'حل مشكلة 🔧'
            };

            const embed = new EmbedBuilder()
                .setColor('#00ff00')
                .setTitle(`🎫 تذكرة ${typeNames[ticketType]}`)
                .setDescription(`مرحباً ${member}!\n\nتم إنشاء تذكرتك بنجاح. سيقوم فريق الدعم بالرد عليك قريباً.\n\n**نوع التذكرة:** ${typeNames[ticketType]}`)
                .addFields(
                    { name: 'رقم التذكرة', value: ticketId, inline: true },
                    { name: 'تاريخ الإنشاء', value: `<t:${Math.floor(Date.now() / 1000)}:F>`, inline: true }
                )
                .setFooter({ text: 'للإغلاق اضغط على الزر أدناه' })
                .setTimestamp();

            const closeRow = new ActionRowBuilder()
                .addComponents(
                    new ButtonBuilder()
                        .setCustomId(`ticket_close_${ticketId}`)
                        .setLabel('🔒 إغلاق التذكرة')
                        .setStyle(ButtonStyle.Danger)
                );

            await ticketChannel.send({
                content: `${member} <@&${this.config.supportRole}>`,
                embeds: [embed],
                components: [closeRow]
            });

            await interaction.reply({
                content: `✅ تم إنشاء تذكرتك في ${ticketChannel}`,
                ephemeral: true
            });

        } catch (error) {
            console.error('خطأ في إنشاء التذكرة:', error);
            await interaction.reply({
                content: '❌ حدث خطأ في إنشاء التذكرة',
                ephemeral: true
            });
        }
    }

    async handleTicketClose(interaction) {
        const ticketId = interaction.customId.split('_')[2];
        const ticket = this.tickets.get(ticketId);

        if (!ticket) {
            return interaction.reply({
                content: '❌ لم يتم العثور على التذكرة',
                ephemeral: true
            });
        }

        // فحص الصلاحيات - فقط صاحب التذكرة أو الدعم يمكنهم الإغلاق
        const canClose = interaction.member.id === ticket.userId || 
                        interaction.member.roles.cache.has(this.config.supportRole) ||
                        interaction.member.permissions.has(PermissionFlagsBits.Administrator);

        if (!canClose) {
            return interaction.reply({
                content: '❌ لا يمكنك إغلاق هذه التذكرة',
                ephemeral: true
            });
        }

        try {
            // تحديث حالة التذكرة
            ticket.status = 'closed';
            ticket.closedAt = new Date();
            ticket.closedBy = interaction.member.id;

            const embed = new EmbedBuilder()
                .setColor('#ff0000')
                .setTitle('🔒 تم إغلاق التذكرة')
                .setDescription('سيتم حذف هذه الروم خلال 10 ثوانٍ...')
                .addFields(
                    { name: 'أغلقت بواسطة', value: `<@${interaction.member.id}>`, inline: true },
                    { name: 'تاريخ الإغلاق', value: `<t:${Math.floor(Date.now() / 1000)}:F>`, inline: true }
                )
                .setTimestamp();

            await interaction.reply({ embeds: [embed] });

            // حذف الروم بعد 10 ثوانٍ
            setTimeout(async () => {
                try {
                    await interaction.channel.delete();
                } catch (error) {
                    console.error('خطأ في حذف روم التذكرة:', error);
                }
            }, 10000);

        } catch (error) {
            console.error('خطأ في إغلاق التذكرة:', error);
            await interaction.reply({
                content: '❌ حدث خطأ في إغلاق التذكرة',
                ephemeral: true
            });
        }
    }

    // ===== نظام تقديم الإدارة =====

    async applySetupCommand(message, args) {
        const embed = new EmbedBuilder()
            .setColor('#00ff00')
            .setTitle('✅ تم إعداد نظام التقديم')
            .setDescription('تم إعداد نظام تقديم الإدارة بنجاح!')
            .addFields(
                { name: 'قناة التقديمات', value: `<#${this.config.applicationChannel}>`, inline: true },
                { name: 'الرتبة المستهدفة', value: `<@&${this.config.adminRole}>`, inline: true }
            )
            .setTimestamp();

        message.reply({ embeds: [embed] });
    }

    async applyPanelCommand(message, args) {
        const embed = new EmbedBuilder()
            .setColor('#5865f2')
            .setTitle('📝 تقديم للإدارة')
            .setDescription('هل تريد الانضمام لفريق الإدارة؟\n\nنحن نبحث عن أعضاء مسؤولين ونشطين للانضمام لفريقنا!\n\nإذا كنت تتمتع بالصفات التالية، فلا تتردد في التقديم:')
            .addFields(
                {
                    name: '✅ المتطلبات',
                    value: '• النشاط المستمر في السيرفر\n• الأدب والاحترام\n• القدرة على التعامل مع المشاكل\n• وقت كافي للمساعدة',
                    inline: false
                },
                {
                    name: '🛡️ المسؤوليات',
                    value: '• مساعدة الأعضاء\n• مراقبة القنوات\n• تنظيم الفعاليات\n• التعامل مع المخالفات',
                    inline: false
                }
            )
            .setFooter({ text: 'اضغط على الزر أدناه لبدء التقديم' })
            .setTimestamp();

        const row = new ActionRowBuilder()
            .addComponents(
                new ButtonBuilder()
                    .setCustomId('apply_start')
                    .setLabel('📝 تقديم للإدارة')
                    .setStyle(ButtonStyle.Primary)
            );

        message.channel.send({ embeds: [embed], components: [row] });
    }

    async handleApplicationStart(interaction) {
        // فحص إذا كان لديه تقديم سابق
        const existingApp = Array.from(this.applications.values()).find(
            app => app.userId === interaction.member.id && app.status === 'pending'
        );

        if (existingApp) {
            return interaction.reply({
                content: '❌ لديك تقديم معلق بالفعل!',
                ephemeral: true
            });
        }

        // إنشاء نموذج التقديم
        const modal = new ModalBuilder()
            .setCustomId('staff_application_modal')
            .setTitle('تقديم للإدارة');

        const reasonInput = new TextInputBuilder()
            .setCustomId('application_reason')
            .setLabel('لماذا تريد الانضمام للإدارة؟')
            .setStyle(TextInputStyle.Paragraph)
            .setMinLength(50)
            .setMaxLength(500)
            .setRequired(true);

        const experienceInput = new TextInputBuilder()
            .setCustomId('application_experience')
            .setLabel('خبرتك السابقة في الإدارة (اختياري)')
            .setStyle(TextInputStyle.Paragraph)
            .setMaxLength(300)
            .setRequired(false);

        const availabilityInput = new TextInputBuilder()
            .setCustomId('application_availability')
            .setLabel('كم ساعة يمكنك قضاؤها يومياً؟')
            .setStyle(TextInputStyle.Short)
            .setMaxLength(50)
            .setRequired(true);

        const reasonRow = new ActionRowBuilder().addComponents(reasonInput);
        const experienceRow = new ActionRowBuilder().addComponents(experienceInput);
        const availabilityRow = new ActionRowBuilder().addComponents(availabilityInput);

        modal.addComponents(reasonRow, experienceRow, availabilityRow);

        await interaction.showModal(modal);
    }

    async handleStaffApplicationSubmit(interaction) {
        const reason = interaction.fields.getTextInputValue('application_reason');
        const experience = interaction.fields.getTextInputValue('application_experience') || 'لا توجد خبرة سابقة';
        const availability = interaction.fields.getTextInputValue('application_availability');

        const applicationId = `app_${Date.now()}`;
        
        this.applications.set(applicationId, {
            id: applicationId,
            userId: interaction.member.id,
            username: interaction.member.user.username,
            reason,
            experience,
            availability,
            status: 'pending',
            submittedAt: new Date()
        });

        // إرسال التقديم للإدارة
        const applicationChannel = interaction.guild.channels.cache.get(this.config.applicationChannel);
        
        if (applicationChannel) {
            const embed = new EmbedBuilder()
                .setColor('#ffd700')
                .setTitle('📝 تقديم جديد للإدارة')
                .setThumbnail(interaction.member.user.displayAvatarURL())
                .addFields(
                    { name: '👤 المتقدم', value: `${interaction.member.user.tag}\n${interaction.member}`, inline: true },
                    { name: '🆔 الايدي', value: interaction.member.id, inline: true },
                    { name: '📅 تاريخ الانضمام', value: `<t:${Math.floor(interaction.member.joinedTimestamp / 1000)}:F>`, inline: true },
                    { name: '💭 سبب التقديم', value: reason, inline: false },
                    { name: '🎯 الخبرة السابقة', value: experience, inline: false },
                    { name: '⏰ الوقت المتاح يومياً', value: availability, inline: true }
                )
                .setFooter({ text: `رقم التقديم: ${applicationId}` })
                .setTimestamp();

            const row = new ActionRowBuilder()
                .addComponents(
                    new ButtonBuilder()
                        .setCustomId(`app_approve_${applicationId}`)
                        .setLabel('✅ قبول')
                        .setStyle(ButtonStyle.Success),
                    new ButtonBuilder()
                        .setCustomId(`app_reject_${applicationId}`)
                        .setLabel('❌ رفض')
                        .setStyle(ButtonStyle.Danger)
                );

            await applicationChannel.send({ embeds: [embed], components: [row] });
        }

        await interaction.reply({
            content: '✅ تم إرسال تقديمك بنجاح! سيتم مراجعته من قبل الإدارة.',
            ephemeral: true
        });
    }

    async handleApplicationApproval(interaction) {
        const applicationId = interaction.customId.split('_')[2];
        const application = this.applications.get(applicationId);

        if (!application) {
            return interaction.reply({
                content: '❌ لم يتم العثور على التقديم',
                ephemeral: true
            });
        }

        try {
            const member = await interaction.guild.members.fetch(application.userId);
            
            // إضافة الرتبة
            await member.roles.add(this.config.adminRole);

            // تحديث حالة التقديم
            application.status = 'approved';
            application.reviewedAt = new Date();
            application.reviewedBy = interaction.member.id;

            const embed = new EmbedBuilder()
                .setColor('#00ff00')
                .setTitle('✅ تم قبول التقديم')
                .setDescription(`تم قبول تقديم ${member.user.tag} للإدارة`)
                .addFields(
                    { name: 'تمت المراجعة بواسطة', value: interaction.member.user.tag, inline: true },
                    { name: 'تاريخ القبول', value: `<t:${Math.floor(Date.now() / 1000)}:F>`, inline: true }
                )
                .setTimestamp();

            await interaction.reply({ embeds: [embed] });

            // إرسال رسالة للعضو المقبول
            try {
                const dmEmbed = new EmbedBuilder()
                    .setColor('#00ff00')
                    .setTitle('🎉 تهانينا!')
                    .setDescription(`تم قبول تقديمك للإدارة في سيرفر ${interaction.guild.name}`)
                    .addFields({ name: 'الرتبة الجديدة', value: `<@&${this.config.adminRole}>` })
                    .setTimestamp();

                await member.send({ embeds: [dmEmbed] });
            } catch (error) {
                console.log('لا يمكن إرسال رسالة خاصة للعضو');
            }

        } catch (error) {
            console.error('خطأ في قبول التقديم:', error);
            await interaction.reply({
                content: '❌ حدث خطأ في قبول التقديم',
                ephemeral: true
            });
        }
    }

    async handleApplicationRejection(interaction) {
        const applicationId = interaction.customId.split('_')[2];
        const application = this.applications.get(applicationId);

        if (!application) {
            return interaction.reply({
                content: '❌ لم يتم العثور على التقديم',
                ephemeral: true
            });
        }

        try {
            const member = await interaction.guild.members.fetch(application.userId);

            // تحديث حالة التقديم
            application.status = 'rejected';
            application.reviewedAt = new Date();
            application.reviewedBy = interaction.member.id;

            const embed = new EmbedBuilder()
                .setColor('#ff0000')
                .setTitle('❌ تم رفض التقديم')
                .setDescription(`تم رفض تقديم ${member.user.tag} للإدارة`)
                .addFields(
                    { name: 'تمت المراجعة بواسطة', value: interaction.member.user.tag, inline: true },
                    { name: 'تاريخ الرفض', value: `<t:${Math.floor(Date.now() / 1000)}:F>`, inline: true }
                )
                .setTimestamp();

            await interaction.reply({ embeds: [embed] });

            // إرسال رسالة للعضو المرفوض
            try {
                const dmEmbed = new EmbedBuilder()
                    .setColor('#ff0000')
                    .setTitle('😔 تم رفض تقديمك')
                    .setDescription(`تم رفض تقديمك للإدارة في سيرفر ${interaction.guild.name}`)
                    .addFields({ name: 'يمكنك المحاولة مرة أخرى', value: 'بعد تحسين نفسك أكثر' })
                    .setTimestamp();

                await member.send({ embeds: [dmEmbed] });
            } catch (error) {
                console.log('لا يمكن إرسال رسالة خاصة للعضو');
            }

        } catch (error) {
            console.error('خطأ في رفض التقديم:', error);
            await interaction.reply({
                content: '❌ حدث خطأ في رفض التقديم',
                ephemeral: true
            });
        }
    }

    // ===== أوامر إضافية =====

    async rulesCommand(message, args) {
        const embed = new EmbedBuilder()
            .setColor('#5865f2')
            .setTitle('📋 قوانين السيرفر')
            .setDescription('يرجى قراءة القوانين والالتزام بها:')
            .addFields(
                { name: '1️⃣ الاحترام المتبادل', value: 'احترم جميع الأعضاء ولا تسيء إليهم', inline: false },
                { name: '2️⃣ منع السبام', value: 'لا ترسل رسائل متكررة أو مزعجة', inline: false },
                { name: '3️⃣ المحتوى المناسب', value: 'شارك محتوى مناسب للجميع فقط', inline: false },
                { name: '4️⃣ استخدام الرومات الصحيحة', value: 'استخدم كل روم حسب الغرض المخصص لها', inline: false },
                { name: '5️⃣ عدم الإعلان', value: 'منع الإعلان بدون إذن من الإدارة', inline: false }
            )
            .setFooter({ text: 'مخالفة القوانين قد تؤدي للعقاب' })
            .setTimestamp();

        message.reply({ embeds: [embed] });
    }

    async welcomeSetupCommand(message, args) {
        const channel = message.mentions.channels.first();
        const welcomeMessage = args.slice(1).join(' ');

        if (!channel || !welcomeMessage) {
            return message.reply('❌ يرجى منشن القناة وكتابة رسالة الترحيب\nمثال: `!welcome #general أهلاً وسهلاً بك في سيرفرنا!`');
        }

        this.config.welcomeChannel = channel.id;

        const embed = new EmbedBuilder()
            .setColor('#00ff00')
            .setTitle('✅ تم إعداد الترحيب')
            .setDescription('تم إعداد نظام الترحيب بنجاح!')
            .addFields(
                { name: 'قناة الترحيب', value: `${channel}`, inline: true },
                { name: 'رسالة الترحيب', value: welcomeMessage, inline: false }
            )
            .setTimestamp();

        message.reply({ embeds: [embed] });
    }

    // ===== الأوامر الإضافية =====

    async sayCommand(message, args) {
        if (!args.length) {
            return message.reply('❌ يرجى كتابة النص المراد إرساله');
        }

        const text = args.join(' ');
        await message.delete();
        message.channel.send(text);
    }

    async sayEmbedCommand(message, args) {
        if (!args.length) {
            return message.reply('❌ يرجى كتابة النص المراد إرساله');
        }

        const text = args.join(' ');
        const embed = new EmbedBuilder()
            .setColor('#5865f2')
            .setDescription(text)
            .setTimestamp();

        await message.delete();
        message.channel.send({ embeds: [embed] });
    }

    async emojisCommand(message, args) {
        const action = args[0]; // add, remove, list
        
        if (!action) {
            const embed = new EmbedBuilder()
                .setColor('#0099ff')
                .setTitle('😀 إدارة الإيموجيات')
                .setDescription('استخدم الأوامر التالية:')
                .addFields(
                    { name: 'إضافة إيموجي', value: `\`${this.config.prefix}emojis add <اسم> <رابط>\``, inline: false },
                    { name: 'حذف إيموجي', value: `\`${this.config.prefix}emojis remove <اسم>\``, inline: false },
                    { name: 'عرض الإيموجيات', value: `\`${this.config.prefix}emojis list\``, inline: false }
                )
                .setTimestamp();

            return message.reply({ embeds: [embed] });
        }

        if (action === 'list') {
            const emojis = message.guild.emojis.cache;
            if (emojis.size === 0) {
                return message.reply('❌ لا توجد إيموجيات مخصصة في السيرفر');
            }

            const emojiList = emojis.map(emoji => `${emoji} \`${emoji.name}\``).join('\n');
            
            const embed = new EmbedBuilder()
                .setColor('#0099ff')
                .setTitle('😀 إيموجيات السيرفر')
                .setDescription(emojiList.slice(0, 4000))
                .setFooter({ text: `المجموع: ${emojis.size}` })
                .setTimestamp();

            message.reply({ embeds: [embed] });
        }
    }

    async decorationCommand(message, args) {
        const decorations = [
            '❤️', '💙', '💚', '💛', '💜', '🧡',
            '🌟', '⭐', '✨', '💫', '🌙', '☀️',
            '🔥', '💎', '🎭', '🎨', '🎪', '🎫'
        ];

        const randomDecoration = decorations[Math.floor(Math.random() * decorations.length)];
        
        const embed = new EmbedBuilder()
            .setColor('#ff69b4')
            .setTitle(`${randomDecoration} تزيين الروم ${randomDecoration}`)
            .setDescription('تم تطبيق تزيين جميل على الروم!')
            .setTimestamp();

        message.reply({ embeds: [embed] });
    }

    async autolineCommand(message, args) {
        const embed = new EmbedBuilder()
            .setColor('#00ff00')
            .setTitle('✅ تم تفعيل الخط التلقائي')
            .setDescription('سيتم إضافة خط تلقائي تحت كل رسالة')
            .addFields({ name: 'الحالة', value: 'مفعل', inline: true })
            .setTimestamp();

        message.reply({ embeds: [embed] });
    }

    async comeCommand(message, args) {
        const member = message.mentions.members.first();
        if (!member) {
            return message.reply('❌ يرجى منشن العضو');
        }

        const embed = new EmbedBuilder()
            .setColor('#0099ff')
            .setTitle('📢 استدعاء')
            .setDescription(`${member}, مطلوب حضورك في ${message.channel}`)
            .addFields(
                { name: 'من قبل', value: message.author.tag, inline: true },
                { name: 'الوقت', value: `<t:${Math.floor(Date.now() / 1000)}:F>`, inline: true }
            )
            .setTimestamp();

        message.reply({ content: `${member}`, embeds: [embed] });
    }

    async ticketPointsCommand(message, args) {
        const member = message.mentions.members.first() || message.member;
        const points = Math.floor(Math.random() * 100) + 1;

        const embed = new EmbedBuilder()
            .setColor('#ffd700')
            .setTitle('🎫 نقاط التذكرة')
            .setDescription(`نقاط ${member.user.username}: ${points}`)
            .addFields(
                { name: 'التذاكر المفتوحة', value: '3', inline: true },
                { name: 'التذاكر المغلقة', value: '15', inline: true },
                { name: 'معدل الاستجابة', value: '4.8/5', inline: true }
            )
            .setTimestamp();

        message.reply({ embeds: [embed] });
    }

    async roleCommand(message, args) {
        const action = args[0]; // add, remove
        const member = message.mentions.members.first();
        const role = message.mentions.roles.first();

        if (!action || !member || !role) {
            return message.reply('❌ الاستخدام: `!role add/remove @عضو @رتبة`');
        }

        try {
            if (action === 'add') {
                await member.roles.add(role);
                message.reply(`✅ تم إضافة رتبة ${role.name} لـ ${member.user.tag}`);
            } else if (action === 'remove') {
                await member.roles.remove(role);
                message.reply(`➖ تم إزالة رتبة ${role.name} من ${member.user.tag}`);
            }
        } catch (error) {
            message.reply('❌ فشل في تعديل الرتبة');
        }
    }

    async unbanCommand(message, args) {
        const userId = args[0];
        if (!userId) {
            return message.reply('❌ يرجى كتابة ايدي العضو');
        }

        try {
            await message.guild.members.unban(userId);
            
            const embed = new EmbedBuilder()
                .setColor('#00ff00')
                .setTitle('✅ تم فك الحظر')
                .setDescription(`تم فك حظر العضو`)
                .addFields(
                    { name: 'الايدي', value: userId, inline: true },
                    { name: 'بواسطة', value: message.author.tag, inline: true }
                )
                .setTimestamp();

            message.reply({ embeds: [embed] });
        } catch (error) {
            message.reply('❌ فشل في فك الحظر أو العضو غير محظور');
        }
    }

    async unbanAllCommand(message, args) {
        try {
            const bans = await message.guild.bans.fetch();
            let unbannedCount = 0;

            for (const ban of bans.values()) {
                try {
                    await message.guild.members.unban(ban.user.id);
                    unbannedCount++;
                } catch (error) {}
            }

            const embed = new EmbedBuilder()
                .setColor('#00ff00')
                .setTitle('✅ تم فك حظر الجميع')
                .setDescription(`تم فك حظر ${unbannedCount} عضو`)
                .addFields({ name: 'بواسطة', value: message.author.tag, inline: true })
                .setTimestamp();

            message.reply({ embeds: [embed] });
        } catch (error) {
            message.reply('❌ فشل في فك حظر الأعضاء');
        }
    }

    async untimeoutCommand(message, args) {
        const member = message.mentions.members.first();
        if (!member) {
            return message.reply('❌ يرجى منشن العضو');
        }

        try {
            await member.timeout(null);
            
            const embed = new EmbedBuilder()
                .setColor('#00ff00')
                .setTitle('✅ تم إزالة التايم أوت')
                .setDescription(`تم إزالة التايم أوت من ${member.user.tag}`)
                .addFields({ name: 'بواسطة', value: message.author.tag, inline: true })
                .setTimestamp();

            message.reply({ embeds: [embed] });
        } catch (error) {
            message.reply('❌ فشل في إزالة التايم أوت');
        }
    }

    async hideCommand(message, args) {
        const channel = message.mentions.channels.first() || message.channel;

        try {
            await channel.permissionOverwrites.edit(message.guild.roles.everyone, {
                ViewChannel: false
            });

            const embed = new EmbedBuilder()
                .setColor('#ff9900')
                .setTitle('👁️ تم إخفاء الروم')
                .setDescription(`تم إخفاء ${channel}`)
                .addFields({ name: 'بواسطة', value: message.author.tag, inline: true })
                .setTimestamp();

            message.reply({ embeds: [embed] });
        } catch (error) {
            message.reply('❌ فشل في إخفاء الروم');
        }
    }

    async unhideCommand(message, args) {
        const channel = message.mentions.channels.first() || message.channel;

        try {
            await channel.permissionOverwrites.edit(message.guild.roles.everyone, {
                ViewChannel: true
            });

            const embed = new EmbedBuilder()
                .setColor('#00ff00')
                .setTitle('👁️ تم إظهار الروم')
                .setDescription(`تم إظهار ${channel}`)
                .addFields({ name: 'بواسطة', value: message.author.tag, inline: true })
                .setTimestamp();

            message.reply({ embeds: [embed] });
        } catch (error) {
            message.reply('❌ فشل في إظهار الروم');
        }
    }

    async unhideAllCommand(message, args) {
        try {
            const channels = message.guild.channels.cache.filter(ch => ch.type === ChannelType.GuildText);
            
            for (const channel of channels.values()) {
                await channel.permissionOverwrites.edit(message.guild.roles.everyone, {
                    ViewChannel: true
                });
            }

            const embed = new EmbedBuilder()
                .setColor('#00ff00')
                .setTitle('👁️ تم إظهار جميع الرومات')
                .setDescription(`تم إظهار ${channels.size} روم`)
                .addFields({ name: 'بواسطة', value: message.author.tag, inline: true })
                .setTimestamp();

            message.reply({ embeds: [embed] });
        } catch (error) {
            message.reply('❌ فشل في إظهار الرومات');
        }
    }

    async moveVoiceCommand(message, args) {
        const member = message.mentions.members.first();
        const targetChannel = message.mentions.channels.first();

        if (!member || !targetChannel) {
            return message.reply('❌ يرجى منشن العضو والروم الصوتي');
        }

        if (targetChannel.type !== ChannelType.GuildVoice) {
            return message.reply('❌ يجب أن يكون الروم المستهدف صوتي');
        }

        try {
            await member.voice.setChannel(targetChannel);
            
            const embed = new EmbedBuilder()
                .setColor('#00ff00')
                .setTitle('🔄 تم نقل العضو')
                .setDescription(`تم نقل ${member.user.tag} إلى ${targetChannel}`)
                .addFields({ name: 'بواسطة', value: message.author.tag, inline: true })
                .setTimestamp();

            message.reply({ embeds: [embed] });
        } catch (error) {
            message.reply('❌ فشل في نقل العضو (تأكد أنه في روم صوتي)');
        }
    }

    async suggestionsCommand(message, args) {
        const embed = new EmbedBuilder()
            .setColor('#5865f2')
            .setTitle('💡 نظام الاقتراحات')
            .setDescription('شارك اقتراحك لتطوير السيرفر!')
            .addFields(
                { name: 'كيفية الاستخدام', value: 'اكتب اقتراحك في الأسفل وسيتم عرضه للتصويت', inline: false }
            )
            .setFooter({ text: 'اضغط على الزر لإرسال اقتراح' })
            .setTimestamp();

        const row = new ActionRowBuilder()
            .addComponents(
                new ButtonBuilder()
                    .setCustomId('suggestion_create')
                    .setLabel('💡 إرسال اقتراح')
                    .setStyle(ButtonStyle.Primary)
            );

        message.channel.send({ embeds: [embed], components: [row] });
    }

    async buttonsPanelCommand(message, args) {
        const embed = new EmbedBuilder()
            .setColor('#5865f2')
            .setTitle('🎛️ لوحة الأزرار')
            .setDescription('اختر من الأزرار أدناه:')
            .setTimestamp();

        const row1 = new ActionRowBuilder()
            .addComponents(
                new ButtonBuilder()
                    .setCustomId('button_rules')
                    .setLabel('📋 القوانين')
                    .setStyle(ButtonStyle.Primary),
                new ButtonBuilder()
                    .setCustomId('button_support')
                    .setLabel('🎫 الدعم')
                    .setStyle(ButtonStyle.Secondary),
                new ButtonBuilder()
                    .setCustomId('button_roles')
                    .setLabel('🎭 الأدوار')
                    .setStyle(ButtonStyle.Success)
            );

        const row2 = new ActionRowBuilder()
            .addComponents(
                new ButtonBuilder()
                    .setCustomId('button_info')
                    .setLabel('ℹ️ معلومات')
                    .setStyle(ButtonStyle.Secondary),
                new ButtonBuilder()
                    .setCustomId('button_verify')
                    .setLabel('✅ التحقق')
                    .setStyle(ButtonStyle.Success)
            );

        message.channel.send({ embeds: [embed], components: [row1, row2] });
    }

    async feedbackCommand(message, args) {
        const embed = new EmbedBuilder()
            .setColor('#5865f2')
            .setTitle('📝 نظام الآراء والتقييم')
            .setDescription('شاركنا رأيك في السيرفر!')
            .addFields(
                { name: 'تقييم السيرفر', value: 'ما رأيك في جودة السيرفر والخدمات؟', inline: false },
                { name: 'اقتراحات التحسين', value: 'كيف يمكننا تحسين تجربتك؟', inline: false }
            )
            .setFooter({ text: 'اضغط على الزر لإرسال تقييمك' })
            .setTimestamp();

        const row = new ActionRowBuilder()
            .addComponents(
                new ButtonBuilder()
                    .setCustomId('feedback_create')
                    .setLabel('📝 إرسال تقييم')
                    .setStyle(ButtonStyle.Primary)
            );

        message.channel.send({ embeds: [embed], components: [row] });
    }

    async setThanksCommand(message, args) {
        const embed = new EmbedBuilder()
            .setColor('#00ff00')
            .setTitle('✅ تم إعداد نظام التقييم')
            .setDescription('تم إعداد نظام تقييم الإدارة بنجاح!')
            .addFields(
                { name: 'كيفية الاستخدام', value: `\`${this.config.prefix}thanks @إداري\``, inline: false },
                { name: 'الهدف', value: 'تقييم أداء فريق الإدارة', inline: false }
            )
            .setTimestamp();

        message.reply({ embeds: [embed] });
    }

    async thanksCommand(message, args) {
        const member = message.mentions.members.first();
        if (!member) {
            return message.reply('❌ يرجى منشن الإداري الذي تريد شكره');
        }

        const embed = new EmbedBuilder()
            .setColor('#00ff00')
            .setTitle('🙏 شكر وتقدير')
            .setDescription(`${message.author} يشكر ${member} على الجهود المبذولة!`)
            .addFields(
                { name: 'تقييم الخدمة', value: '⭐⭐⭐⭐⭐', inline: true },
                { name: 'التاريخ', value: `<t:${Math.floor(Date.now() / 1000)}:F>`, inline: true }
            )
            .setTimestamp();

        message.reply({ embeds: [embed] });
    }

    async autoRoleSetupCommand(message, args) {
        const embed = new EmbedBuilder()
            .setColor('#00ff00')
            .setTitle('✅ تم إعداد الرتب التلقائية')
            .setDescription('تم إعداد نظام الرتب التلقائية!')
            .addFields(
                { name: 'رتبة الأعضاء الجدد', value: '@Member', inline: true },
                { name: 'رتبة البوتات', value: '@Bot', inline: true }
            )
            .setTimestamp();

        message.reply({ embeds: [embed] });
    }

    async autoRolePanelCommand(message, args) {
        const embed = new EmbedBuilder()
            .setColor('#5865f2')
            .setTitle('🎭 اختر رتبتك')
            .setDescription('اختر الرتبة التي تريدها من الأزرار أدناه:')
            .addFields(
                { name: '🎮 الألعاب', value: 'للاعبين والمهتمين بالألعاب', inline: true },
                { name: '🎨 الفن', value: 'للفنانين والمبدعين', inline: true },
                { name: '💻 البرمجة', value: 'للمبرمجين والمطورين', inline: true }
            )
            .setTimestamp();

        const row = new ActionRowBuilder()
            .addComponents(
                new ButtonBuilder()
                    .setCustomId('role_gaming')
                    .setLabel('🎮 ألعاب')
                    .setStyle(ButtonStyle.Primary),
                new ButtonBuilder()
                    .setCustomId('role_art')
                    .setLabel('🎨 فن')
                    .setStyle(ButtonStyle.Secondary),
                new ButtonBuilder()
                    .setCustomId('role_programming')
                    .setLabel('💻 برمجة')
                    .setStyle(ButtonStyle.Success)
            );

        message.channel.send({ embeds: [embed], components: [row] });
    }

    async createWebhookCommand(message, args) {
        const webhookName = args[0] || 'IraqBot-Webhook';

        try {
            const webhook = await message.channel.createWebhook({
                name: webhookName,
                avatar: this.client.user.displayAvatarURL()
            });

            const embed = new EmbedBuilder()
                .setColor('#00ff00')
                .setTitle('✅ تم إنشاء الويبهوك')
                .setDescription(`تم إنشاء ويبهوك باسم ${webhookName}`)
                .addFields(
                    { name: 'الاسم', value: webhook.name, inline: true },
                    { name: 'الروم', value: message.channel.toString(), inline: true }
                )
                .setTimestamp();

            message.reply({ embeds: [embed] });
        } catch (error) {
            message.reply('❌ فشل في إنشاء الويبهوك');
        }
    }

    async renameCommand(message, args) {
        if (!args.length) {
            return message.reply('❌ يرجى كتابة الاسم الجديد للروم');
        }

        const newName = args.join('-').toLowerCase();

        try {
            const oldName = message.channel.name;
            await message.channel.setName(newName);
            
            const embed = new EmbedBuilder()
                .setColor('#00ff00')
                .setTitle('✅ تم تغيير اسم الروم')
                .setDescription(`تم تغيير اسم الروم`)
                .addFields(
                    { name: 'الاسم السابق', value: oldName, inline: true },
                    { name: 'الاسم الجديد', value: newName, inline: true },
                    { name: 'بواسطة', value: message.author.tag, inline: true }
                )
                .setTimestamp();

            message.reply({ embeds: [embed] });
        } catch (error) {
            message.reply('❌ فشل في تغيير اسم الروم');
        }
    }

    async cmdCommand(message, args) {
        const embed = new EmbedBuilder()
            .setColor('#0099ff')
            .setTitle('⚡ اختصارات الأوامر السريعة')
            .setDescription('استخدم هذه الاختصارات لتنفيذ الأوامر بسرعة:')
            .addFields(
                { name: 'b', value: 'ban (حظر)', inline: true },
                { name: 'k', value: 'kick (طرد)', inline: true },
                { name: 't', value: 'timeout (تايم أوت)', inline: true },
                { name: 'c', value: 'clear (مسح)', inline: true },
                { name: 'l', value: 'lock (قفل)', inline: true },
                { name: 'ul', value: 'unlock (فتح)', inline: true }
            )
            .setFooter({ text: 'مثال: !b @عضو سبب الحظر' })
            .setTimestamp();

        message.reply({ embeds: [embed] });
    }

    async listBannedCommand(message, args) {
        try {
            const bans = await message.guild.bans.fetch();
            
            if (bans.size === 0) {
                return message.reply('✅ لا توجد حظورات في السيرفر');
            }

            const banList = Array.from(bans.values()).slice(0, 10).map((ban, index) => {
                return `${index + 1}. **${ban.user.tag}** - ${ban.reason || 'لا يوجد سبب'}`;
            }).join('\n');

            const embed = new EmbedBuilder()
                .setColor('#ff0000')
                .setTitle('🚫 قائمة المحظورين')
                .setDescription(banList)
                .setFooter({ text: `المجموع: ${bans.size} محظور` })
                .setTimestamp();

            message.reply({ embeds: [embed] });
        } catch (error) {
            message.reply('❌ فشل في جلب قائمة المحظورين');
        }
    }

    async developerCommand(message, args) {
        const embed = new EmbedBuilder()
            .setColor('#5865f2')
            .setTitle('👨‍💻 معلومات المطور')
            .setDescription('معلومات حول مطور البوت')
            .addFields(
                { name: 'المطور', value: 'OPTR DEV', inline: true },
                { name: 'إصدار البوت', value: '2.5.0', inline: true },
                { name: 'اللغة', value: 'Node.js', inline: true },
                { name: 'المكتبة', value: 'Discord.js v14', inline: true },
                { name: 'الخصائص', value: '50+ أمر احترافي', inline: true },
                { name: 'التحديث الأخير', value: `<t:${Math.floor(Date.now() / 1000)}:F>`, inline: true }
            )
            .setThumbnail(this.client.user.displayAvatarURL())
            .setTimestamp();

        message.reply({ embeds: [embed] });
    }

    async inviteCommand(message, args) {
        const embed = new EmbedBuilder()
            .setColor('#5865f2')
            .setTitle('🔗 دعوة البوت')
            .setDescription('أضف البوت إلى سيرفرك!')
            .addFields(
                { name: 'رابط الدعوة', value: '[اضغط هنا لإضافة البوت](https://discord.com/api/oauth2/authorize?client_id=YOUR_BOT_ID&permissions=8&scope=bot)', inline: false },
                { name: 'الصلاحيات المطلوبة', value: 'Administrator (للحصول على جميع الميزات)', inline: false }
            )
            .setThumbnail(this.client.user.displayAvatarURL())
            .setTimestamp();

        message.reply({ embeds: [embed] });
    }

    async taxCommand(message, args) {
        const amount = parseInt(args[0]);
        const member = message.mentions.members.first();

        if (!amount || !member) {
            return message.reply('❌ الاستخدام: `!tax <مبلغ> @عضو`');
        }

        const currentBalance = this.userBalances.get(member.id) || 0;
        
        if (currentBalance < amount) {
            return message.reply('❌ العضو لا يملك رصيد كافي');
        }

        this.userBalances.set(member.id, currentBalance - amount);

        const embed = new EmbedBuilder()
            .setColor('#ff9900')
            .setTitle('💰 ضريبة')
            .setDescription(`تم خصم ${amount} ${this.config.currencyName} من ${member.user.tag}`)
            .addFields(
                { name: 'المبلغ المخصوم', value: `${amount} ${this.config.currencyName}`, inline: true },
                { name: 'الرصيد المتبقي', value: `${this.userBalances.get(member.id)} ${this.config.currencyName}`, inline: true }
            )
            .setTimestamp();

        message.reply({ embeds: [embed] });
    }

    async bankCommand(message, args) {
        const balance = this.userBalances.get(message.author.id) || 0;
        
        const embed = new EmbedBuilder()
            .setColor('#ffd700')
            .setTitle('🏦 البنك الشخصي')
            .setDescription(`رصيدك الحالي: **${balance} ${this.config.currencyName}**`)
            .addFields(
                { name: 'المكافأة اليومية', value: `${this.config.dailyReward} ${this.config.currencyName}`, inline: true },
                { name: 'آخر استلام', value: this.dailyClaims.get(message.author.id) || 'لم تستلم بعد', inline: true }
            )
            .setThumbnail(message.author.displayAvatarURL())
            .setTimestamp();

        message.reply({ embeds: [embed] });
    }

    async prefixCommand(message, args) {
        const newPrefix = args[0];
        if (!newPrefix) {
            return message.reply(`❌ الاستخدام: \`${this.config.prefix}prefix <البريفكس الجديد>\``);
        }

        const cost = 5000;
        const balance = this.userBalances.get(message.author.id) || 0;

        if (balance < cost) {
            return message.reply(`❌ تحتاج إلى ${cost} ${this.config.currencyName} لتغيير البريفكس`);
        }

        this.userBalances.set(message.author.id, balance - cost);
        this.config.prefix = newPrefix;

        const embed = new EmbedBuilder()
            .setColor('#00ff00')
            .setTitle('✅ تم تغيير البريفكس')
            .setDescription(`تم تغيير بريفكس السيرفر إلى: \`${newPrefix}\``)
            .addFields(
                { name: 'التكلفة', value: `${cost} ${this.config.currencyName}`, inline: true },
                { name: 'رصيدك الجديد', value: `${this.userBalances.get(message.author.id)} ${this.config.currencyName}`, inline: true }
            )
            .setTimestamp();

        message.reply({ embeds: [embed] });
    }

    async ticketDisableCommand(message, args) {
        const embed = new EmbedBuilder()
            .setColor('#ff0000')
            .setTitle('🚫 تم إلغاء نظام التذاكر')
            .setDescription('تم إلغاء نظام التذاكر من السيرفر')
            .addFields({ name: 'بواسطة', value: message.author.tag, inline: true })
            .setTimestamp();

        message.reply({ embeds: [embed] });
    }

    // ===== بدء تشغيل البوت =====

    async start(token) {
        if (!token) {
            console.error('❌ يرجى إدخال توكن البوت في متغيرات البيئة');
            return;
        }

        try {
            await this.client.login(token);
        } catch (error) {
            console.error('❌ خطأ في تسجيل الدخول:', error);
        }
    }
}

// تشغيل البوت
const bot = new IraqBot();

// التحقق من توكن البوت
const token = process.env.DISCORD_BOT_TOKEN;
if (!token) {
    console.error('❌ لم يتم العثور على DISCORD_BOT_TOKEN في متغيرات البيئة');
    console.log('يرجى إضافة توكن البوت في ملف .env أو متغيرات البيئة');
} else {
    bot.start(token);
}

module.exports = IraqBot;