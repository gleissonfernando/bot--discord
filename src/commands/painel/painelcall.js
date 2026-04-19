const { SlashCommandBuilder, PermissionFlagsBits, EmbedBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle } = require('discord.js');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('painelcall')
        .setDescription('Envia o painel de chamada para call')
        .setDefaultMemberPermissions(PermissionFlagsBits.Administrator),

    async execute(interaction) {
        const embed = new EmbedBuilder()
            .setTitle('⌬ SISTEMA de CALLS TEMPORÁRIAS')
            .setDescription('🚀 **Atenção, Magnatas!**\n\nCrie sua própria sala de voz personalizada com cargo exclusivo e controle total de acesso.\n\n⚡ *Clique no botão abaixo para iniciar a configuração.*')
            .setColor(0x00FFFF) // Cyan Futurista
            .addFields(
                { name: '⌗ Status', value: '🟢 Sistema Online', inline: true },
                { name: '⚡ Ação', value: 'Sessões Dinâmicas', inline: true }
            )
            .setFooter({ text: 'SISTEMA de CALLS • Bot Magnatas', iconURL: interaction.guild.iconURL() })
            .setTimestamp();

        const row = new ActionRowBuilder().addComponents(
            new ButtonBuilder()
                .setCustomId('call_create_init')
                .setLabel('Criar Call')
                .setEmoji('🔊')
                .setStyle(ButtonStyle.Primary)
        );

        await interaction.reply({
            embeds: [embed],
            components: [row]
        });
    },
};
