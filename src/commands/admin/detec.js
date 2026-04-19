const { SlashCommandBuilder, PermissionsBitField } = require('discord.js');
const jsonManager = require('../../utils/jsonManager');
const suspicionManager = require('../../utils/suspicionManager');
const fivemChecker = require('../../utils/fivemChecker');
const { EmbedBuilder } = require('discord.js');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('detec')
        .setDescription('Verifica usuário Discord no sistema de suspeita + FiveM anticheat')
        .addStringOption(option =>
            option.setName('user_id')
                .setDescription('ID do Discord do usuário')
                .setRequired(true)
        ),
    async execute(interaction) {
        if (!interaction.member.permissions.has(PermissionsBitField.Flags.Administrator)) {
            return interaction.reply({ content: '❌ Sem permissão!', ephemeral: true });
        }

        await interaction.deferReply({ ephemeral: true });

        const userId = interaction.options.getString('user_id');
        const guildId = interaction.guild.id;

        // Discord suspicion data
        const suspicionData = suspicionManager.getSuspectData(guildId, userId) || { detections: 0, servers: [] };
        const isSuspicious = suspicionManager.isSuspicious(suspicionData);

        // Real FiveM checks
        const fivemChecks = await fivemChecker.checkUser(userId);

        const bannedServers = fivemChecks.filter(c => c.status === 'BANIDO');
        const suspiciousServers = fivemChecks.filter(c => c.cheats.length > 0);

        const embed = new EmbedBuilder()
            .setTitle('🔍 Relatório Completo de Detecção')
            .setColor(isSuspicious || bannedServers.length > 0 || suspiciousServers.length > 0 ? '#ff0000' : '#00ff00')
            .addFields(
                { name: '👤 Usuário', value: `\`Discord ID: ${userId}\``, inline: true },
                { name: '🚨 Discord Suspeita', value: isSuspicious ? '❌ SUSPEITO' : '✅ Limpo', inline: true },
                { name: '📊 Detecções Discord', value: suspicionData.detections.toString(), inline: true },
                { name: '🕵️ Servidores Discord', value: suspicionData.servers.join('\\n') || 'Nenhum', inline: false },
                { name: '🎮 FiveM Bans', value: bannedServers.length > 0 ? bannedServers.map(s => s.server).join('\\n') : 'Nenhum', inline: false },
                { name: '💻 FiveM Cheats Detectados', value: suspiciousServers.length > 0 ? suspiciousServers.map(s => `${s.server}: ${s.cheats.join(', ')}`).join('\\n') : 'Nenhum', inline: false }
            )
            .setTimestamp();

        await interaction.editReply({ embeds: [embed] });
    },
};

