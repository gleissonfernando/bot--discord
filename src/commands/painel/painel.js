const { SlashCommandBuilder, PermissionFlagsBits, EmbedBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle } = require('discord.js');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('painel')
        .setDescription('Envia o painel principal de informações do servidor')
        .setDefaultMemberPermissions(PermissionFlagsBits.Administrator),

async execute(interaction) {
        if (!interaction.member.permissions.has(PermissionFlagsBits.Administrator)) {
            return interaction.reply({ content: '❌ Apenas administradores podem usar este painel.', ephemeral: true });
        }

        const embed = new EmbedBuilder()
            .setTitle('🏛️ Painel Admin Magnatas')
            .setDescription('**Gerencie o servidor com eficiência!**\nSelecione uma categoria abaixo:')
            .setColor(0xFFD700)
            .setThumbnail(interaction.guild.iconURL({ size: 1024 }))
            .addFields({ name: '🔐 Protegido', value: 'Apenas Admins', inline: true })
            .setFooter({ text: 'Painel Admin • Bot Magnatas' })
            .setTimestamp();

        const row1 = new ActionRowBuilder().addComponents(
            new ButtonBuilder().setCustomId('admin_alerts').setLabel('Alertas 🔊').setStyle(ButtonStyle.Primary),
            new ButtonBuilder().setCustomId('admin_bans').setLabel('Ban/Unban ⚖️').setStyle(ButtonStyle.Secondary),
            new ButtonBuilder().setCustomId('admin_logs').setLabel('Logs 📋').setStyle(ButtonStyle.Secondary)
        );

        const row2 = new ActionRowBuilder().addComponents(
            new ButtonBuilder().setCustomId('admin_lives').setLabel('Lives 📺').setStyle(ButtonStyle.Primary),
            new ButtonBuilder().setCustomId('admin_automsg').setLabel('Auto-Msgs 💬').setStyle(ButtonStyle.Secondary),
            new ButtonBuilder().setCustomId('admin_calls').setLabel('Calls 🎧').setStyle(ButtonStyle.Success)
        );

        const row3 = new ActionRowBuilder().addComponents(
            new ButtonBuilder().setCustomId('btn_restart_bot').setLabel('Reiniciar 🔄').setEmoji('🔄').setStyle(ButtonStyle.Danger)
        );

        await interaction.reply({ embeds: [embed], components: [row1, row2, row3] });
    },
};
